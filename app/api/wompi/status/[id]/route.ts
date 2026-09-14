import { NextResponse } from "next/server";
import { parseReference } from "@/lib/orders";
import { getTransaction, transactionResult, errorResult } from "@/lib/wompi-api";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request, { params }: { params: { id: string } }) {
  const reference = new URL(request.url).searchParams.get("reference");
  const parsed = parseReference(reference);
  if (!parsed || !/^[\w-]{1,100}$/.test(params.id)) return NextResponse.json({ error: "Identificador o referencia inválidos." }, { status: 400 });
  try {
    const transaction = await getTransaction(params.id);
    if (transaction.reference !== reference || transaction.amount_in_cents !== parsed.plan.priceCOP * 100 || transaction.currency !== "COP") {
      return NextResponse.json({ error: "La transacción no corresponde a este pedido." }, { status: 404 });
    }
    // Esta consulta solo actualiza la pantalla. El webhook firmado confirma la venta.
    return NextResponse.json(transactionResult(transaction), { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    const result = errorResult(error);
    return NextResponse.json(result.body, { status: result.status, headers: { "Cache-Control": "no-store" } });
  }
}
