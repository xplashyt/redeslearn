import { NextResponse } from "next/server";
import { parseReference } from "@/lib/orders";
import { integritySignature } from "@/lib/wompi";
import { createTransaction, getAcceptanceTokens, integritySecretOrThrow, transactionResult, errorResult } from "@/lib/wompi-api";

export const runtime = "nodejs";

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    const parsed: unknown = await request.json();
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error();
    body = parsed as Record<string, unknown>;
  } catch { return NextResponse.json({ error: "La solicitud no contiene un objeto JSON válido." }, { status: 400 }); }
  const invalid = (error: string) => NextResponse.json({ error, uncertain: false }, { status: 400 });
  if (body.acceptedTerms !== true) return invalid("Debes aceptar los contratos de Wompi para pagar.");
  const parsed = parseReference(body.reference);
  if (!parsed || typeof body.reference !== "string") return invalid("La referencia no corresponde a un curso de este sitio.");
  if (typeof body.holder !== "string" || body.holder.trim().length < 3 || body.holder.length > 150) return invalid("Revisa el nombre del titular de la tarjeta.");
  if (typeof body.email !== "string" || body.email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email.trim())) return invalid("Revisa el correo de contacto.");
  if (typeof body.token !== "string" || !/^tok_(test|prod)_\S+$/.test(body.token) || body.token.length > 255) return invalid("Falta un token válido de tarjeta.");
  try {
    // El monto se obtiene del catálogo; cualquier monto enviado por el navegador se ignora.
    const amount = parsed.plan.priceCOP * 100;
    const signature = integritySignature(body.reference, amount, "COP", integritySecretOrThrow());
    const acceptance = await getAcceptanceTokens();
    const transaction = await createTransaction({ reference: body.reference, amount, email: body.email.trim(), token: body.token, signature, acceptance });
    return NextResponse.json(transactionResult(transaction), { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    const result = errorResult(error);
    return NextResponse.json(result.body, { status: result.status });
  }
}
