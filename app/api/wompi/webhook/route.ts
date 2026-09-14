import { NextResponse } from "next/server";
import { parseReference } from "@/lib/orders";
import { verifyEventSignature, type WompiEvent } from "@/lib/wompi";

export const runtime = "nodejs";
// Evita duplicados por reintentos; no es garantía con varias instancias ni después de reiniciar.
const registered = new Set<string>();

export async function POST(request: Request) {
  const secret = process.env.WOMPI_EVENTS_SECRET;
  if (!secret) return NextResponse.json({ error: "Falta configurar WOMPI_EVENTS_SECRET." }, { status: 503 });
  let event: WompiEvent;
  try { event = await request.json() as WompiEvent; }
  catch { return NextResponse.json({ error: "JSON inválido." }, { status: 400 }); }
  if (!verifyEventSignature(event, secret)) return NextResponse.json({ error: "Firma inválida." }, { status: 401 });
  const transaction = event.data?.transaction;
  const order = parseReference(transaction?.reference);
  // Solo el webhook firmado confirma ventas de este catálogo con el monto y moneda correctos.
  if (event.event === "transaction.updated" && order && transaction?.status === "APPROVED" &&
      transaction.amount_in_cents === order.plan.priceCOP * 100 && transaction.currency === "COP" &&
      transaction.payment_method_type === "CARD" && typeof transaction.id === "string" &&
      typeof transaction.customer_email === "string" && !registered.has(transaction.id)) {
    registered.add(transaction.id);
    console.log("[VENTA PAGADA] " + JSON.stringify({ curso: order.plan.name, referencia: transaction.reference,
      transaccion: transaction.id, correo: transaction.customer_email, monto: transaction.amount_in_cents, moneda: "COP", medio: "CARD" }));
  }
  return NextResponse.json({ received: true });
}
