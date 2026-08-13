import { NextResponse } from "next/server";
import { parseReference } from "@/lib/orders";
import {
  createTransaction,
  getAcceptanceTokens,
  integritySecretOrThrow,
  type MetodoNequi,
  type MetodoTarjeta,
} from "@/lib/wompi-api";
import { integritySignature } from "@/lib/wompi";

export const runtime = "nodejs";

interface CuerpoPago {
  reference?: unknown;
  nombre?: unknown;
  correo?: unknown;
  acceptedTerms?: unknown;
  metodo?: unknown;
  token?: unknown;
  celular?: unknown;
}

const CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export async function POST(peticion: Request) {
  let cuerpo: CuerpoPago;
  try {
    cuerpo = (await peticion.json()) as CuerpoPago;
  } catch {
    return NextResponse.json({ error: "Petición ilegible." }, { status: 400 });
  }

  if (cuerpo.acceptedTerms !== true) {
    return NextResponse.json(
      { error: "Hay que aceptar los contratos de Wompi para poder cobrar." },
      { status: 400 },
    );
  }

  const referencia = typeof cuerpo.reference === "string" ? cuerpo.reference : "";
  const parseada = parseReference(referencia);
  if (!parseada) {
    return NextResponse.json({ error: "La referencia no corresponde a ningún curso." }, { status: 400 });
  }

  const nombre = typeof cuerpo.nombre === "string" ? cuerpo.nombre.trim() : "";
  const correo = typeof cuerpo.correo === "string" ? cuerpo.correo.trim() : "";

  if (nombre.length < 3) {
    return NextResponse.json({ error: "Falta el nombre de quien compra." }, { status: 400 });
  }
  if (!CORREO.test(correo)) {
    return NextResponse.json({ error: "El correo de entrega no es válido." }, { status: 400 });
  }

  let metodo: MetodoTarjeta | MetodoNequi;
  if (cuerpo.metodo === "CARD") {
    if (typeof cuerpo.token !== "string" || cuerpo.token.length === 0) {
      return NextResponse.json({ error: "Falta el token de la tarjeta." }, { status: 400 });
    }
    metodo = { type: "CARD", token: cuerpo.token, installments: 1 };
  } else if (cuerpo.metodo === "NEQUI") {
    const celular = typeof cuerpo.celular === "string" ? cuerpo.celular.replace(/\D/g, "") : "";
    if (!/^3\d{9}$/.test(celular)) {
      return NextResponse.json({ error: "El celular de Nequi no es válido." }, { status: 400 });
    }
    metodo = { type: "NEQUI", phone_number: celular };
  } else {
    return NextResponse.json({ error: "Medio de pago no soportado." }, { status: 400 });
  }

  try {
    // El monto lo pone el servidor a partir del plan que sale de la referencia.
    // Nunca se confía en un valor que venga del navegador.
    const montoEnCentavos = parseada.plan.priceCOP * 100;
    const tokens = await getAcceptanceTokens();
    const firma = integritySignature(referencia, montoEnCentavos, "COP", integritySecretOrThrow());

    const transaccion = await createTransaction({
      amountInCents: montoEnCentavos,
      reference: referencia,
      customerEmail: correo,
      fullName: nombre,
      paymentMethod: metodo,
      signature: firma,
      acceptanceToken: tokens.acceptanceToken,
      personalDataToken: tokens.personalDataToken,
    });

    return NextResponse.json({
      id: transaccion.id,
      status: transaccion.status,
      mensaje: transaccion.status_message ?? null,
    });
  } catch (error) {
    const detalle = error instanceof Error ? error.message : "No se pudo procesar el pago.";
    console.error("[pay]", detalle);
    return NextResponse.json({ error: detalle }, { status: 502 });
  }
}
