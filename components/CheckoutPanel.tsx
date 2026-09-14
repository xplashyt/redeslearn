"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { createPortal } from "react-dom";
import { type Plan, formatCOP } from "@/lib/plans";
import { CORREO_CONTACTO, HORAS_DE_ENTREGA } from "@/lib/contacto";
import { buildReference } from "@/lib/orders";
import { formatCard, formatExpiry, tokenizeCard, validExpiry } from "@/lib/wompi-client";
import { PaymentError, rejectionInfo } from "@/lib/payment-errors";

type Phase = "form" | "procesando" | "aprobado" | "rechazado" | "expirado";
interface Receipt { reference: string; id?: string; email: string; }
interface Result { id?: string; status?: string; status_message?: string | null; details?: string[]; error?: string; uncertain?: boolean; }
interface Props { plan: Plan; onClose?: () => void; onCerrar?: () => void; }
const pending = new Map<string, Receipt>();

export function CheckoutPanel({ plan, onClose, onCerrar }: Props) {
  const close = onClose ?? onCerrar;
  const [portal, setPortal] = useState<HTMLElement | null>(null);
  const [phase, setPhase] = useState<Phase>("form");
  const [email, setEmail] = useState("");
  const [holder, setHolder] = useState("");
  const [number, setNumber] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvc, setCvc] = useState("");
  const [accepted, setAccepted] = useState(false);
  const [contracts, setContracts] = useState<{ terms: string; personalData: string } | null>(null);
  const [contractsError, setContractsError] = useState("");
  const [receipt, setReceipt] = useState<Receipt | null>(null);
  const [result, setResult] = useState<Result | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const [copyLabel, setCopyLabel] = useState("Copiar referencia");
  const [checking, setChecking] = useState(false);
  const dialog = useRef<HTMLDivElement>(null);
  const emailInput = useRef<HTMLInputElement>(null);
  const alive = useRef(false);
  const busy = useRef(false);
  const controller = useRef<AbortController | null>(null);
  const closeRef = useRef(close);
  closeRef.current = close;
  const storageKey = `wompi-pending-${plan.id}`;

  const savePending = useCallback((value: Receipt | null) => {
    if (value) pending.set(plan.id, value); else pending.delete(plan.id);
    // Solo referencia, id y correo; nunca se conserva la tarjeta ni el token.
    try { if (value) sessionStorage.setItem(storageKey, JSON.stringify(value)); else sessionStorage.removeItem(storageKey); } catch { /* El estado en memoria sigue disponible si el navegador bloquea el almacenamiento. */ }
  }, [plan.id, storageKey]);

  const receive = useCallback((data: Result) => {
    setResult(data);
    if (data.status === "APPROVED") { savePending(null); setPhase("aprobado"); }
    else if (["DECLINED", "ERROR", "VOIDED"].includes(data.status ?? "")) { savePending(null); setPhase("rechazado"); }
    else if (data.status === "PENDING") setPhase("procesando");
    else setPhase("expirado");
  }, [savePending]);

  useEffect(() => {
    alive.current = true;
    const previousFocus = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    const host = document.createElement("div");
    document.body.appendChild(host);
    const background = Array.from(document.body.children).filter((node): node is HTMLElement => node instanceof HTMLElement && node !== host);
    const inertBefore = background.map((node) => node.inert);
    background.forEach((node) => { node.inert = true; });
    document.body.style.overflow = "hidden";
    setPortal(host);
    let saved = pending.get(plan.id);
    try { const raw = sessionStorage.getItem(storageKey); if (raw) saved = JSON.parse(raw) as Receipt; } catch { /* Recupera el estado en memoria. */ }
    if (saved?.reference && typeof saved.email === "string") {
      setReceipt(saved); setEmail(saved.email); setPhase(saved.id ? "procesando" : "expirado");
    }
    function keyboard(event: KeyboardEvent) {
      if (event.key === "Escape") { event.preventDefault(); closeRef.current?.(); }
      if (event.key !== "Tab") return;
      const fields = Array.from(dialog.current?.querySelectorAll<HTMLElement>('button:not(:disabled), input:not(:disabled), a[href], [tabindex="0"]') ?? []).filter((node) => node.getClientRects().length);
      const first = fields[0]; const last = fields[fields.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
    }
    document.addEventListener("keydown", keyboard);
    return () => {
      alive.current = false; controller.current?.abort();
      document.removeEventListener("keydown", keyboard);
      background.forEach((node, index) => { node.inert = inertBefore[index]; });
      document.body.style.overflow = previousOverflow;
      host.remove(); previousFocus?.focus({ preventScroll: true });
    };
  }, [plan.id, storageKey]);

  useEffect(() => { if (portal && phase === "form") emailInput.current?.focus(); }, [portal, phase]);
  useEffect(() => { if (portal && phase !== "form") dialog.current?.focus(); }, [portal, phase]);

  useEffect(() => {
    const abort = new AbortController();
    fetch("/api/wompi/acceptance", { cache: "no-store", signal: abort.signal })
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok || !data.terms || !data.personalData) throw new Error(data.error || "No se pudieron cargar los contratos de Wompi.");
        if (!abort.signal.aborted) setContracts(data);
      }).catch((error: unknown) => { if (!abort.signal.aborted) setContractsError(error instanceof Error ? error.message : "No se pudieron cargar los contratos de Wompi."); });
    return () => abort.abort();
  }, []);

  useEffect(() => {
    if (phase !== "procesando") return;
    const start = Date.now();
    const timer = setInterval(() => setElapsed(Math.floor((Date.now() - start) / 1000)), 1000);
    return () => clearInterval(timer);
  }, [phase]);

  useEffect(() => {
    if (phase !== "procesando" || !receipt?.id) return;
    let active = true;
    const abort = new AbortController();
    const end = Date.now() + 300000;
    let timer: ReturnType<typeof setTimeout>;
    const deadline = setTimeout(() => { if (active) { active = false; abort.abort(); clearTimeout(timer); setPhase("expirado"); } }, 300000);
    async function poll() {
      try {
        const response = await fetch(`/api/wompi/status/${encodeURIComponent(receipt!.id!)}?reference=${encodeURIComponent(receipt!.reference)}`, { cache: "no-store", signal: abort.signal });
        const data: Result = await response.json();
        if (!active) return;
        if (response.ok && data.status && data.status !== "PENDING") { receive(data); return; }
      } catch { /* Un fallo de consulta no cambia un pago pendiente a rechazado. */ }
      if (active && Date.now() < end) timer = setTimeout(poll, 2500);
    }
    timer = setTimeout(poll, 2500);
    return () => { active = false; clearTimeout(timer); clearTimeout(deadline); abort.abort(); };
  }, [phase, receipt, receive]);

  const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) && holder.trim().length >= 3 && /^\d{13,19}$/.test(number.replace(/\s/g, "")) && validExpiry(expiry) && /^\d{3,4}$/.test(cvc) && accepted && Boolean(contracts);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!valid || busy.current) return;
    busy.current = true;
    setResult(null); setElapsed(0); setPhase("procesando");
    const current: Receipt = { reference: buildReference(plan.id), email: email.trim() };
    setReceipt(current);
    const abort = new AbortController(); controller.current = abort;
    const timeout = setTimeout(() => abort.abort(), 35000);
    let sent = false;
    try {
      const [month, year] = expiry.split("/");
      const token = await tokenizeCard({ number: number.replace(/\s/g, ""), month, year, cvc, holder: holder.trim() }, abort.signal);
      if (!alive.current) return;
      setNumber(""); setCvc("");
      sent = true; savePending(current);
      const response = await fetch("/api/wompi/pay", {
        method: "POST", headers: { "Content-Type": "application/json" }, signal: abort.signal,
        body: JSON.stringify({ reference: current.reference, token, email: current.email, holder: holder.trim(), acceptedTerms: accepted }),
      });
      const data: Result = await response.json();
      if (!response.ok) throw new PaymentError(data.error || "No se pudo confirmar el resultado del intento.", data.details, data.uncertain ?? true);
      if (!data.id || !data.status) throw new PaymentError("La respuesta no permite confirmar el pago.", [], true);
      current.id = data.id; savePending(current);
      if (!alive.current) return;
      setReceipt({ ...current }); receive(data);
    } catch (error) {
      const uncertain = error instanceof PaymentError ? error.uncertain : sent;
      if (!uncertain) savePending(null);
      if (!alive.current) return;
      setResult({ error: error instanceof Error ? error.message : "No se pudo confirmar el resultado del intento.", details: error instanceof PaymentError ? error.details : [], uncertain });
      setPhase(uncertain ? "expirado" : "rechazado");
    } finally { clearTimeout(timeout); busy.current = false; }
  }

  async function checkAgain() {
    if (!receipt?.id || checking) return;
    setChecking(true);
    const abort = new AbortController(); controller.current = abort;
    const timeout = setTimeout(() => abort.abort(), 15000);
    try {
      const response = await fetch(`/api/wompi/status/${encodeURIComponent(receipt.id)}?reference=${encodeURIComponent(receipt.reference)}`, { cache: "no-store", signal: abort.signal });
      const data: Result = await response.json();
      if (!response.ok) throw new Error(data.error || "No se pudo consultar el estado.");
      if (alive.current) receive(data);
    } catch { if (alive.current) setResult({ error: "No se pudo confirmar el estado. Conserva la referencia y consulta con soporte antes de repetir el pago." }); }
    finally { clearTimeout(timeout); if (alive.current) setChecking(false); }
  }

  const support = `mailto:${CORREO_CONTACTO}?subject=${encodeURIComponent(`Consulta de pago ${receipt?.reference ?? plan.name}`)}`;
  const rejection = rejectionInfo(result?.status_message, result?.status);
  const field = "mt-2 w-full min-w-0 rounded-md border border-check-line bg-check-paper px-3 py-3 font-datos text-base text-check-ink placeholder:text-check-muted";
  if (!portal) return null;
  return createPortal(
    <div className="fixed inset-0 z-50 flex items-end bg-check-ink/50">
      <div ref={dialog} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby="checkout-title" className="max-h-[92dvh] w-full overflow-y-auto overscroll-contain rounded-t-[20px] border-t-4 border-check-accent bg-check-bg text-check-ink">
        <div className="mx-auto max-w-4xl px-5 py-6 sm:px-10 sm:py-8">
          <div className="flex items-start justify-between gap-4 border-b border-check-line pb-5">
            <div className="min-w-0">
              <p className="font-datos text-xs uppercase tracking-wider text-check-muted">Bandeja de conexión · pago con tarjeta</p>
              <h2 id="checkout-title" className="mt-2 text-xl font-bold sm:text-2xl">{plan.name}</h2>
              <p className="mt-2 font-datos text-xl">{formatCOP(plan.priceCOP)} <span className="text-xs text-check-muted">COP · pago único</span></p>
            </div>
            <button type="button" onClick={() => close?.()} aria-label="Cerrar checkout" className="shrink-0 rounded-md border border-check-line px-3 py-2 text-sm">Cerrar ×</button>
          </div>

          {phase === "form" && <form onSubmit={submit} className="mt-5">
            <p className="mb-5 text-sm leading-relaxed text-check-muted">Usaremos este correo para coordinar contigo la entrega después del pago. Los datos de tu tarjeta se envían cifrados directamente a Wompi.</p>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-6">
              <label htmlFor="pay-email" className="col-span-2 text-sm sm:col-span-3">Correo electrónico
                <input ref={emailInput} id="pay-email" type="email" inputMode="email" autoComplete="email" maxLength={254} required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="tu@correo.com" className={field} />
              </label>
              <label htmlFor="pay-holder" className="col-span-2 text-sm sm:col-span-3">Nombre del titular
                <input id="pay-holder" autoComplete="cc-name" minLength={3} maxLength={150} required value={holder} onChange={(e) => setHolder(e.target.value)} placeholder="Como aparece en la tarjeta" className={field} />
              </label>
              <label htmlFor="pay-number" className="col-span-2 text-sm sm:col-span-3">Número de tarjeta
                <input id="pay-number" inputMode="numeric" autoComplete="cc-number" required value={number} onChange={(e) => setNumber(formatCard(e.target.value))} placeholder="0000 0000 0000 0000" className={field} />
              </label>
              <label htmlFor="pay-expiry" className="text-sm sm:col-span-2">Vencimiento
                <input id="pay-expiry" inputMode="numeric" autoComplete="cc-exp" required value={expiry} onChange={(e) => setExpiry(formatExpiry(e.target.value))} placeholder="MM/AA" className={field} />
              </label>
              <label htmlFor="pay-cvc" className="text-sm">CVC/CVV
                <input id="pay-cvc" type="password" inputMode="numeric" autoComplete="cc-csc" required maxLength={4} value={cvc} onChange={(e) => setCvc(e.target.value.replace(/\D/g, "").slice(0, 4))} placeholder="•••" className={field} />
              </label>
            </div>
            {contractsError && <p role="alert" className="mt-4 rounded-md border border-check-accent p-3 text-sm">{contractsError} El pago estará disponible cuando se puedan cargar los contratos.</p>}
            <label htmlFor="pay-terms" className="mt-5 flex items-start gap-3 text-sm leading-relaxed">
              <input id="pay-terms" type="checkbox" checked={accepted} disabled={!contracts} onChange={(e) => setAccepted(e.target.checked)} className="mt-1 h-4 w-4 shrink-0 accent-check-accent" />
              <span>{contracts ? <>Acepto los <a href={contracts.terms} target="_blank" rel="noreferrer" className="underline">términos de Wompi</a> y autorizo el <a href={contracts.personalData} target="_blank" rel="noreferrer" className="underline">tratamiento de datos personales</a>.</> : contractsError ? "Los contratos de aceptación no están disponibles." : "Cargando contratos de aceptación de Wompi…"}</span>
            </label>
            <button type="submit" disabled={!valid} className="mt-5 w-full rounded-md bg-check-accent px-5 py-4 font-semibold text-white disabled:cursor-not-allowed disabled:opacity-40 sm:w-auto">Pagar {formatCOP(plan.priceCOP)} COP</button>
          </form>}

          {phase !== "form" && <div className="mt-6" aria-live="polite">
            <p className="font-datos text-xs uppercase tracking-wider text-check-muted">{phase === "aprobado" ? "Comprobante de pago" : "Resultado del intento"}</p>
            <h3 className="mt-2 text-2xl font-bold">{phase === "procesando" ? "Consultando el pago" : phase === "aprobado" ? "Recibimos tu pago" : phase === "expirado" ? "El pago sigue pendiente de confirmación" : rejection.title}</h3>
            {phase === "procesando" && <p className="mt-3 text-sm leading-relaxed">Esperamos la respuesta de Wompi. No repitas el pago mientras se confirma. <span className="font-datos">Tiempo transcurrido: {elapsed} s.</span></p>}
            {phase === "aprobado" && <p className="mt-3 leading-relaxed">Recibimos tu pago. Nos comunicaremos contigo a este correo para coordinar la entrega: <strong className="break-all">{receipt?.email}</strong>. Una persona te contactará dentro de las próximas {HORAS_DE_ENTREGA} horas. Este sitio no envía un correo automático.</p>}
            {phase === "expirado" && <p className="mt-3 text-sm leading-relaxed">{receipt?.id ? "La operación sigue en proceso. Nos comunicaremos al correo registrado cuando Wompi confirme el pago." : "No se pudo confirmar si Wompi creó la transacción. La referencia identifica el intento y no demuestra que hubo un cobro. Solicita a soporte que consulte esta referencia en el panel de Wompi antes de repetir el pago."}</p>}
            {(phase === "rechazado" || (phase === "expirado" && result?.error)) && <div className="mt-4 rounded-md border-l-4 border-check-accent bg-check-paper p-4">
              <p className="font-datos text-xs text-check-muted">Detalle del resultado{result?.status_message ? " · mensaje de Wompi" : ""}</p>
              <p className="mt-2 whitespace-pre-wrap break-words font-medium">{result?.status_message || result?.error || "Wompi no envió un motivo adicional para este resultado."}</p>
              {Boolean(result?.details?.length) && <ul className="mt-3 list-disc space-y-1 pl-5 text-sm">{result!.details!.filter((text) => text !== result?.status_message && text !== result?.error).map((text) => <li key={text}>{text}</li>)}</ul>}
              {phase === "rechazado" && <p className="mt-3 text-sm text-check-muted">{rejection.advice}</p>}
            </div>}
            {receipt && <dl className="mt-5 grid gap-3 rounded-md border border-check-line p-4 text-sm sm:grid-cols-2">
              <div className="min-w-0"><dt className="text-check-muted">Correo registrado</dt><dd className="mt-1 break-all font-datos">{receipt.email}</dd></div>
              <div className="min-w-0"><dt className="text-check-muted">Referencia del intento</dt><dd className="mt-1 break-all font-datos">{receipt.reference}</dd></div>
              <div className="min-w-0 sm:col-span-2"><dt className="text-check-muted">ID de transacción</dt><dd className="mt-1 break-all font-datos">{receipt.id ?? "Aún no confirmado por Wompi"}</dd></div>
            </dl>}
            <div className="mt-5 flex flex-wrap gap-3">
              {phase === "rechazado" && <button type="button" onClick={() => { setResult(null); setPhase("form"); }} className="rounded-md bg-check-accent px-4 py-3 text-sm font-semibold text-white">Corregir datos o usar otra tarjeta</button>}
              {phase === "expirado" && receipt?.id && <button type="button" disabled={checking} onClick={checkAgain} className="rounded-md bg-check-accent px-4 py-3 text-sm font-semibold text-white">{checking ? "Consultando…" : "Consultar estado"}</button>}
              {receipt && <button type="button" onClick={async () => { try { await navigator.clipboard.writeText(receipt.reference); setCopyLabel("Referencia copiada"); } catch { setCopyLabel("Selecciona la referencia para copiarla"); } }} className="rounded-md border border-check-line px-4 py-3 text-sm">{copyLabel}</button>}
              <a href={support} className="break-all px-1 py-3 text-sm underline">{CORREO_CONTACTO}</a>
            </div>
            {phase === "aprobado" && <p className="mt-4 text-sm text-check-muted">Si no recibes contacto dentro de {HORAS_DE_ENTREGA} horas, escribe al correo de soporte con tu referencia o comprobante.</p>}
          </div>}
        </div>
      </div>
    </div>, portal,
  );
}

export default CheckoutPanel;
