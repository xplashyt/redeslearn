"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { IconoCerrar, IconoCopiar } from "@/components/Iconos";
import { CORREO_CONTACTO, HORAS_DE_ENTREGA } from "@/lib/contacto";
import { buildReference } from "@/lib/orders";
import { formatCOP, type Plan } from "@/lib/plans";
import {
  digitosDe,
  formatearNumeroTarjeta,
  formatearVencimiento,
  tokenizeCard,
  vencimientoValido,
} from "@/lib/wompi-client";

type Fase = "form" | "procesando" | "aprobado" | "rechazado" | "expirado";
type Metodo = "CARD" | "NEQUI";

interface Estado {
  fase: Fase;
  referencia: string;
  transaccionId: string;
  mensaje: string;
}

const ESTADO_INICIAL: Estado = { fase: "form", referencia: "", transaccionId: "", mensaje: "" };
const CORREO_VALIDO = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MAXIMO_SONDEO_MS = 5 * 60 * 1000;

interface Props {
  plan: Plan;
  onCerrar: () => void;
}

export default function CheckoutPanel({ plan, onCerrar }: Props) {
  const [estado, setEstado] = useState<Estado>(ESTADO_INICIAL);
  const [metodo, setMetodo] = useState<Metodo>("CARD");
  const [nombre, setNombre] = useState("");
  const [correo, setCorreo] = useState("");
  const [correo2, setCorreo2] = useState("");
  const [numero, setNumero] = useState("");
  const [vencimiento, setVencimiento] = useState("");
  const [cvc, setCvc] = useState("");
  const [celular, setCelular] = useState("");
  const [terminos, setTerminos] = useState(false);
  const [contratos, setContratos] = useState<{ terminos: string; datos: string } | null>(null);
  const [sondeoId, setSondeoId] = useState("");
  const [segundos, setSegundos] = useState(0);
  const [copiado, setCopiado] = useState(false);

  const primerCampo = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    primerCampo.current?.focus();
  }, []);

  useEffect(() => {
    const anterior = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = anterior;
    };
  }, []);

  useEffect(() => {
    function alPresionar(evento: KeyboardEvent) {
      if (evento.key === "Escape") onCerrar();
    }
    window.addEventListener("keydown", alPresionar);
    return () => window.removeEventListener("keydown", alPresionar);
  }, [onCerrar]);

  useEffect(() => {
    let vivo = true;
    fetch("/api/wompi/acceptance")
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        if (vivo && json?.terminos) setContratos(json);
      })
      .catch(() => undefined);
    return () => {
      vivo = false;
    };
  }, []);

  // Tiempo transcurrido, no barra de progreso: no sabemos cuánto falta.
  useEffect(() => {
    if (estado.fase !== "procesando") return;
    const timer = window.setInterval(() => setSegundos((s) => s + 1), 1000);
    return () => window.clearInterval(timer);
  }, [estado.fase]);

  // El sondeo muere si el comprador cierra la bandeja: el cleanup baja la bandera.
  useEffect(() => {
    if (!sondeoId) return;
    let vivo = true;
    const inicio = Date.now();

    const timer = window.setInterval(async () => {
      if (!vivo) return;

      if (Date.now() - inicio > MAXIMO_SONDEO_MS) {
        vivo = false;
        window.clearInterval(timer);
        setEstado((previo) => ({ ...previo, fase: "expirado" }));
        return;
      }

      try {
        const respuesta = await fetch(`/api/wompi/status/${encodeURIComponent(sondeoId)}`, {
          cache: "no-store",
        });
        const json = (await respuesta.json()) as { status?: string; mensaje?: string | null };
        if (!vivo) return;

        if (json.status === "APPROVED") {
          vivo = false;
          window.clearInterval(timer);
          setEstado((previo) => ({ ...previo, fase: "aprobado" }));
        } else if (json.status && ["DECLINED", "ERROR", "VOIDED"].includes(json.status)) {
          vivo = false;
          window.clearInterval(timer);
          setEstado((previo) => ({
            ...previo,
            fase: "rechazado",
            mensaje: json.mensaje ?? "El banco no autorizó el cobro.",
          }));
        }
      } catch {
        // Un fallo de red en el sondeo no significa que el pago fallara: se reintenta.
      }
    }, 2500);

    return () => {
      vivo = false;
      window.clearInterval(timer);
    };
  }, [sondeoId]);

  const correosCoinciden = correo.trim().length > 0 && correo.trim() === correo2.trim();

  const datosValidos = useMemo(() => {
    if (nombre.trim().length < 3) return false;
    if (!CORREO_VALIDO.test(correo.trim())) return false;
    if (!correosCoinciden) return false;
    if (!terminos) return false;

    if (metodo === "CARD") {
      const digitos = digitosDe(numero);
      return digitos.length >= 13 && vencimientoValido(vencimiento) && digitosDe(cvc).length >= 3;
    }
    return /^3\d{9}$/.test(digitosDe(celular));
  }, [nombre, correo, correosCoinciden, terminos, metodo, numero, vencimiento, cvc, celular]);

  const enviar = useCallback(async () => {
    if (!datosValidos) return;

    const referencia = buildReference(plan.id, Date.now());
    setSegundos(0);
    setEstado({ fase: "procesando", referencia, transaccionId: "", mensaje: "" });

    try {
      let token = "";
      if (metodo === "CARD") {
        token = await tokenizeCard({
          numero,
          vencimiento,
          cvc,
          titular: nombre.trim(),
        });
      }

      const respuesta = await fetch("/api/wompi/pay", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reference: referencia,
          nombre: nombre.trim(),
          correo: correo.trim(),
          acceptedTerms: terminos,
          metodo,
          token: token || undefined,
          celular: metodo === "NEQUI" ? digitosDe(celular) : undefined,
        }),
      });

      const json = (await respuesta.json()) as {
        id?: string;
        status?: string;
        mensaje?: string | null;
        error?: string;
      };

      if (!respuesta.ok || !json.id) {
        setEstado({
          fase: "rechazado",
          referencia,
          transaccionId: "",
          mensaje: json.error ?? "No se pudo crear el cobro.",
        });
        return;
      }

      if (json.status === "APPROVED") {
        setEstado({ fase: "aprobado", referencia, transaccionId: json.id, mensaje: "" });
        return;
      }

      if (json.status && ["DECLINED", "ERROR", "VOIDED"].includes(json.status)) {
        setEstado({
          fase: "rechazado",
          referencia,
          transaccionId: json.id,
          mensaje: json.mensaje ?? "El banco no autorizó el cobro.",
        });
        return;
      }

      setEstado({ fase: "procesando", referencia, transaccionId: json.id, mensaje: "" });
      setSondeoId(json.id);
    } catch (error) {
      setEstado({
        fase: "rechazado",
        referencia,
        transaccionId: "",
        mensaje: error instanceof Error ? error.message : "No se pudo procesar el pago.",
      });
    }
  }, [datosValidos, plan.id, metodo, numero, vencimiento, cvc, nombre, correo, terminos, celular]);

  async function copiarReferencia() {
    try {
      await navigator.clipboard.writeText(estado.referencia);
      setCopiado(true);
      window.setTimeout(() => setCopiado(false), 2000);
    } catch {
      setCopiado(false);
    }
  }

  const asunto = encodeURIComponent(`Acceso ${plan.name} — referencia ${estado.referencia}`);

  return (
    <div className="fixed inset-0 z-50">
      <div className="anim-velo absolute inset-0 bg-rack/85" onClick={onCerrar} aria-hidden="true" />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="titulo-bandeja"
        className="anim-bandeja absolute inset-x-0 bottom-0 max-h-[92vh] overflow-y-auto border-t-2 border-naranja bg-panel"
      >
        <div className="mx-auto grid max-w-4xl grid-cols-[16px_minmax(0,1fr)_16px] sm:grid-cols-[28px_minmax(0,1fr)_28px]">
          <Riel />

          <div className="min-w-0 py-4 sm:py-6">
            <div className="flex items-start gap-3 border-b-2 border-riel pb-4">
              <div className="min-w-0">
                <p className="serigrafia text-naranja">Bandeja de conexión · RDL</p>
                <h2 id="titulo-bandeja" className="mt-1 text-xl font-bold leading-tight">
                  {plan.name}
                </h2>
                <p className="mt-1 font-datos text-lg text-rotulo">{formatCOP(plan.priceCOP)}</p>
              </div>
              <button
                type="button"
                onClick={onCerrar}
                className="ml-auto border-2 border-riel p-2 text-apagado hover:border-apagado hover:text-rotulo"
                aria-label="Cerrar la bandeja"
              >
                <IconoCerrar className="h-4 w-4" />
              </button>
            </div>

            {estado.fase === "form" || estado.fase === "rechazado" ? (
              <form
                className="pt-5"
                onSubmit={(evento) => {
                  evento.preventDefault();
                  void enviar();
                }}
              >
                {estado.fase === "rechazado" ? (
                  <p className="mb-5 border-2 border-naranja px-3 py-3 text-sm leading-relaxed text-rotulo">
                    <span className="serigrafia block pb-1 text-naranja">Enlace caído</span>
                    {estado.mensaje}
                  </p>
                ) : null}

                <fieldset className="min-w-0">
                  <legend className="serigrafia pb-3 text-apagado">Datos de entrega</legend>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <Campo etiqueta="Nombre completo" id="nombre">
                      <input
                        ref={primerCampo}
                        id="nombre"
                        name="nombre"
                        type="text"
                        autoComplete="name"
                        value={nombre}
                        onChange={(e) => setNombre(e.target.value)}
                        placeholder="Como aparece en la tarjeta"
                        className={estiloInput}
                      />
                    </Campo>

                    <Campo etiqueta="Correo de entrega" id="correo">
                      <input
                        id="correo"
                        name="correo"
                        type="email"
                        inputMode="email"
                        autoComplete="email"
                        value={correo}
                        onChange={(e) => setCorreo(e.target.value)}
                        placeholder="a este correo llega el acceso"
                        className={estiloInput}
                      />
                    </Campo>

                    <Campo
                      etiqueta="Confirma el correo"
                      id="correo2"
                      ayuda={
                        correo2.length > 0 && !correosCoinciden ? "Los dos correos no son iguales." : undefined
                      }
                    >
                      <input
                        id="correo2"
                        name="correo2"
                        type="email"
                        inputMode="email"
                        autoComplete="email"
                        value={correo2}
                        onChange={(e) => setCorreo2(e.target.value)}
                        placeholder="escríbelo otra vez"
                        className={estiloInput}
                      />
                    </Campo>
                  </div>
                </fieldset>

                <fieldset className="mt-6 min-w-0">
                  <legend className="serigrafia pb-3 text-apagado">Ruta de pago</legend>

                  <div className="flex gap-2">
                    <BotonMetodo activo={metodo === "CARD"} onClick={() => setMetodo("CARD")}>
                      Tarjeta
                    </BotonMetodo>
                    <BotonMetodo activo={metodo === "NEQUI"} onClick={() => setMetodo("NEQUI")}>
                      Nequi
                    </BotonMetodo>
                  </div>

                  {metodo === "CARD" ? (
                    <div className="mt-4 grid gap-4 sm:grid-cols-2">
                      <div className="sm:col-span-2">
                        <Campo etiqueta="Número de la tarjeta" id="numero">
                          <input
                            id="numero"
                            name="numero"
                            type="text"
                            inputMode="numeric"
                            autoComplete="cc-number"
                            value={numero}
                            onChange={(e) => setNumero(formatearNumeroTarjeta(e.target.value))}
                            placeholder="0000 0000 0000 0000"
                            className={`${estiloInput} font-datos`}
                          />
                        </Campo>
                      </div>
                      <Campo etiqueta="Vence (MM/AA)" id="vencimiento">
                        <input
                          id="vencimiento"
                          name="vencimiento"
                          type="text"
                          inputMode="numeric"
                          autoComplete="cc-exp"
                          value={vencimiento}
                          onChange={(e) => setVencimiento(formatearVencimiento(e.target.value))}
                          placeholder="12/28"
                          className={`${estiloInput} font-datos`}
                        />
                      </Campo>
                      <Campo etiqueta="CVC" id="cvc">
                        <input
                          id="cvc"
                          name="cvc"
                          type="text"
                          inputMode="numeric"
                          autoComplete="cc-csc"
                          value={cvc}
                          onChange={(e) => setCvc(digitosDe(e.target.value).slice(0, 4))}
                          placeholder="123"
                          className={`${estiloInput} font-datos`}
                        />
                      </Campo>
                    </div>
                  ) : (
                    <div className="mt-4 max-w-xs">
                      <Campo
                        etiqueta="Celular Nequi"
                        id="celular"
                        ayuda="Te llega una notificación a la app para aprobar el pago."
                      >
                        <input
                          id="celular"
                          name="celular"
                          type="tel"
                          inputMode="tel"
                          autoComplete="tel-national"
                          value={celular}
                          onChange={(e) => setCelular(digitosDe(e.target.value).slice(0, 10))}
                          placeholder="3001234567"
                          className={`${estiloInput} font-datos`}
                        />
                      </Campo>
                    </div>
                  )}
                </fieldset>

                <label className="mt-6 flex min-w-0 items-start gap-3 border-2 border-riel p-3 text-xs leading-relaxed text-apagado">
                  <input
                    type="checkbox"
                    checked={terminos}
                    onChange={(e) => setTerminos(e.target.checked)}
                    className="mt-0.5 h-4 w-4 shrink-0 accent-[#F26B21]"
                  />
                  <span className="min-w-0">
                    Acepto el{" "}
                    <a
                      href={contratos?.terminos ?? "https://wompi.com"}
                      target="_blank"
                      rel="noreferrer"
                      className="text-naranja underline underline-offset-2"
                    >
                      reglamento de Wompi
                    </a>{" "}
                    y la{" "}
                    <a
                      href={contratos?.datos ?? "https://wompi.com"}
                      target="_blank"
                      rel="noreferrer"
                      className="text-naranja underline underline-offset-2"
                    >
                      autorización de datos personales
                    </a>
                    . Nunca te pedimos la contraseña de tu banco, de tu correo ni de ninguna otra
                    cuenta.
                  </span>
                </label>

                <button
                  type="submit"
                  disabled={!datosValidos}
                  className="mt-5 w-full border-2 border-naranja bg-naranja px-4 py-3 text-sm font-semibold text-rack disabled:cursor-not-allowed disabled:border-riel disabled:bg-panel disabled:text-apagado"
                >
                  Establecer enlace · {formatCOP(plan.priceCOP)}
                </button>

                <p className="mt-3 font-datos text-xs leading-relaxed text-apagado">
                  El cobro lo procesa Wompi. Los datos de la tarjeta viajan cifrados a Wompi y no
                  pasan por nuestro servidor.
                </p>
              </form>
            ) : null}

            {estado.fase === "procesando" ? (
              <div className="py-8">
                <p className="serigrafia text-naranja">Negociando enlace</p>
                <p className="mt-3 max-w-md text-sm leading-relaxed text-rotulo">
                  {metodo === "NEQUI"
                    ? "Abre la app de Nequi y aprueba el cobro. Esta pantalla se actualiza sola."
                    : "Estamos esperando la respuesta del banco. No cierres esta ventana."}
                </p>
                <p className="mt-5 font-datos text-3xl text-rotulo">
                  {String(Math.floor(segundos / 60)).padStart(2, "0")}:
                  {String(segundos % 60).padStart(2, "0")}
                </p>
                <p className="mt-1 serigrafia text-apagado">Tiempo transcurrido</p>
              </div>
            ) : null}

            {estado.fase === "aprobado" ? (
              <div className="py-6">
                <p className="serigrafia text-link">Enlace establecido</p>
                <h3 className="mt-2 text-2xl font-bold leading-tight">Pago aprobado</h3>
                <p className="mt-3 max-w-lg text-sm leading-relaxed text-rotulo">
                  El acceso a <strong>{plan.name}</strong> llega a{" "}
                  <span className="font-datos text-naranja">{correo.trim()}</span> dentro de las{" "}
                  {HORAS_DE_ENTREGA} horas siguientes. Esta pantalla es tu comprobante: guárdala o
                  copia la referencia.
                </p>

                <dl className="mt-5 grid gap-3 border-y-2 border-riel py-4 sm:grid-cols-2">
                  <div className="min-w-0">
                    <dt className="serigrafia text-apagado">Referencia</dt>
                    <dd className="break-all font-datos text-sm text-rotulo">{estado.referencia}</dd>
                  </div>
                  <div className="min-w-0">
                    <dt className="serigrafia text-apagado">Id de la transacción</dt>
                    <dd className="break-all font-datos text-sm text-rotulo">{estado.transaccionId}</dd>
                  </div>
                </dl>

                <div className="mt-5 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => void copiarReferencia()}
                    className="flex items-center gap-2 border-2 border-naranja bg-naranja px-4 py-3 text-sm font-semibold text-rack"
                  >
                    <IconoCopiar className="h-4 w-4" />
                    {copiado ? "Referencia copiada" : "Copiar la referencia"}
                  </button>
                  <a
                    href={`mailto:${CORREO_CONTACTO}?subject=${asunto}`}
                    className="border-2 border-riel px-4 py-3 text-sm font-semibold text-rotulo hover:border-apagado"
                  >
                    Escribir a {CORREO_CONTACTO}
                  </a>
                </div>

                <p className="mt-4 max-w-lg text-xs leading-relaxed text-apagado">
                  Si pasan las {HORAS_DE_ENTREGA} horas y no llega nada, escribe a{" "}
                  <span className="font-datos text-rotulo">{CORREO_CONTACTO}</span> con esta
                  referencia o con el comprobante de Wompi. Ese correo es el único canal de soporte.
                </p>

                <button
                  type="button"
                  onClick={onCerrar}
                  className="mt-6 border-2 border-riel px-4 py-2 text-sm text-apagado hover:border-apagado hover:text-rotulo"
                >
                  Cerrar la bandeja
                </button>
              </div>
            ) : null}

            {estado.fase === "expirado" ? (
              <div className="py-6">
                <p className="serigrafia text-naranja">Sin respuesta todavía</p>
                <h3 className="mt-2 text-2xl font-bold leading-tight">El cobro sigue en proceso</h3>
                <p className="mt-3 max-w-lg text-sm leading-relaxed text-rotulo">
                  Dejamos de consultar después de cinco minutos, pero eso no quiere decir que haya
                  fallado. Si el pago se aprueba, el acceso llega igual a{" "}
                  <span className="font-datos text-naranja">{correo.trim()}</span>.
                </p>

                <dl className="mt-5 grid gap-3 border-y-2 border-riel py-4 sm:grid-cols-2">
                  <div className="min-w-0">
                    <dt className="serigrafia text-apagado">Referencia</dt>
                    <dd className="break-all font-datos text-sm text-rotulo">{estado.referencia}</dd>
                  </div>
                  <div className="min-w-0">
                    <dt className="serigrafia text-apagado">Id de la transacción</dt>
                    <dd className="break-all font-datos text-sm text-rotulo">{estado.transaccionId}</dd>
                  </div>
                </dl>

                <div className="mt-5 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => void copiarReferencia()}
                    className="flex items-center gap-2 border-2 border-naranja bg-naranja px-4 py-3 text-sm font-semibold text-rack"
                  >
                    <IconoCopiar className="h-4 w-4" />
                    {copiado ? "Referencia copiada" : "Copiar la referencia"}
                  </button>
                  <a
                    href={`mailto:${CORREO_CONTACTO}?subject=${asunto}`}
                    className="border-2 border-riel px-4 py-3 text-sm font-semibold text-rotulo hover:border-apagado"
                  >
                    Escribir a {CORREO_CONTACTO}
                  </a>
                </div>
              </div>
            ) : null}
          </div>

          <Riel />
        </div>
      </div>
    </div>
  );
}

const estiloInput =
  "w-full border-2 border-riel bg-rack px-3 py-2.5 text-sm text-rotulo placeholder:text-apagado/70 focus:border-naranja";

function Riel() {
  return (
    <div className="flex flex-col items-center justify-between bg-rack py-4" aria-hidden="true">
      <span className="tornillo" />
      <span className="tornillo" />
      <span className="tornillo" />
    </div>
  );
}

function Campo({
  etiqueta,
  id,
  ayuda,
  children,
}: {
  etiqueta: string;
  id: string;
  ayuda?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="serigrafia block pb-2 text-apagado">
        {etiqueta}
      </label>
      {children}
      {ayuda ? <p className="pt-1.5 text-xs leading-snug text-naranja">{ayuda}</p> : null}
    </div>
  );
}

function BotonMetodo({
  activo,
  onClick,
  children,
}: {
  activo: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={activo}
      className={`flex-1 border-2 px-4 py-3 text-sm font-semibold transition-colors ${
        activo ? "border-naranja bg-naranja text-rack" : "border-riel text-rotulo hover:border-apagado"
      }`}
    >
      {children}
    </button>
  );
}
