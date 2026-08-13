import { NextResponse } from "next/server";
import { esReferenciaDeEsteProyecto, parseReference } from "@/lib/orders";
import { verifyEventSignature, type WompiEvent } from "@/lib/wompi";

export const runtime = "nodejs";

/**
 * Evita repetir la línea de venta cuando Wompi reintenta el evento.
 * No es garantía con varias instancias del servidor ni sobrevive a un reinicio:
 * para eso haría falta una base de datos, que este proyecto no tiene.
 */
const yaRegistradas = new Set<string>();

export async function POST(peticion: Request) {
  const secreto = process.env.WOMPI_EVENTS_SECRET;
  if (!secreto) {
    console.error("[webhook] falta WOMPI_EVENTS_SECRET");
    return NextResponse.json({ error: "sin configurar" }, { status: 500 });
  }

  let evento: WompiEvent;
  try {
    evento = (await peticion.json()) as WompiEvent;
  } catch {
    return NextResponse.json({ error: "cuerpo ilegible" }, { status: 400 });
  }

  if (!verifyEventSignature(evento, secreto)) {
    console.error("[webhook] firma inválida");
    return NextResponse.json({ error: "firma inválida" }, { status: 401 });
  }

  // El webhook es la única fuente de verdad del pago.
  const transaccion = evento.data?.transaction as
    | {
        id?: string;
        status?: string;
        reference?: string;
        customer_email?: string;
        amount_in_cents?: number;
        payment_method_type?: string;
      }
    | undefined;

  const referencia = transaccion?.reference;

  // Un comercio de Wompi tiene una sola URL de eventos: lo de otros proyectos se ignora.
  if (!esReferenciaDeEsteProyecto(referencia)) {
    return NextResponse.json({ ok: true });
  }

  if (transaccion?.status === "APPROVED" && transaccion.id && referencia) {
    if (!yaRegistradas.has(transaccion.id)) {
      yaRegistradas.add(transaccion.id);
      const parseada = parseReference(referencia);
      console.log(
        `[VENTA PAGADA] curso=${parseada?.plan.name ?? "desconocido"} referencia=${referencia} transaccion=${transaccion.id} correo=${transaccion.customer_email ?? "sin correo"} monto=${transaccion.amount_in_cents ?? 0} medio=${transaccion.payment_method_type ?? "?"}`,
      );
    }
  }

  // Si la firma cuadró ya no hay nada que pueda fallar: 200 para que Wompi no reintente.
  return NextResponse.json({ ok: true });
}
