import { NextResponse } from "next/server";
import { getTransaction } from "@/lib/wompi-api";

export const runtime = "nodejs";

export async function GET(_peticion: Request, { params }: { params: { id: string } }) {
  try {
    const transaccion = await getTransaction(params.id);
    // Lo que ve el navegador es cosmético: la verdad la escribe el webhook.
    return NextResponse.json({
      id: transaccion.id,
      status: transaccion.status,
      mensaje: transaccion.status_message ?? null,
      medio: transaccion.payment_method_type ?? null,
    });
  } catch (error) {
    console.error("[status]", error);
    return NextResponse.json({ error: "No se pudo consultar el estado." }, { status: 502 });
  }
}
