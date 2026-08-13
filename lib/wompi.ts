import { createHash, timingSafeEqual } from "node:crypto";

/**
 * Firma de integridad: sha256(referencia + monto en centavos + moneda + secreto).
 * Verifica el orden contra la documentación vigente de Wompi antes de producción:
 * si cambia, la transacción se rechaza con un error poco descriptivo.
 */
export function integritySignature(
  reference: string,
  amountInCents: number,
  currency: string,
  secret: string,
): string {
  return createHash("sha256")
    .update(`${reference}${amountInCents}${currency}${secret}`)
    .digest("hex");
}

export interface WompiEvent {
  event?: string;
  data?: { transaction?: Record<string, unknown> };
  signature?: { properties?: string[]; checksum?: string };
  timestamp?: number;
}

function valorPorRuta(raiz: unknown, ruta: string): string {
  let actual: unknown = raiz;
  for (const parte of ruta.split(".")) {
    if (actual === null || typeof actual !== "object") return "";
    actual = (actual as Record<string, unknown>)[parte];
  }
  return actual === undefined || actual === null ? "" : String(actual);
}

/**
 * Checksum del evento: se concatenan los valores de signature.properties en el
 * orden en que vienen, luego el timestamp y luego el secreto de eventos.
 * timingSafeEqual exige buffers del mismo largo, por eso se compara antes.
 */
export function verifyEventSignature(evento: WompiEvent, secret: string): boolean {
  const propiedades = evento.signature?.properties;
  const checksum = evento.signature?.checksum;
  const timestamp = evento.timestamp;

  if (!Array.isArray(propiedades) || typeof checksum !== "string" || timestamp === undefined) {
    return false;
  }

  const concatenado =
    propiedades.map((ruta) => valorPorRuta(evento.data, ruta)).join("") + String(timestamp) + secret;

  const calculado = createHash("sha256").update(concatenado).digest("hex");
  const recibido = checksum.toLowerCase();

  if (calculado.length !== recibido.length) return false;

  return timingSafeEqual(Buffer.from(calculado, "utf8"), Buffer.from(recibido, "utf8"));
}
