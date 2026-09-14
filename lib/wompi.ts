import { createHash, timingSafeEqual } from "node:crypto";

// Verificar la fórmula contra la documentación vigente de Wompi antes de producción.
export function integritySignature(reference: string, amount: number, currency: string, secret: string): string {
  return createHash("sha256").update(`${reference}${amount}${currency}${secret}`).digest("hex");
}

export interface WompiEvent {
  event?: string;
  data?: { transaction?: Record<string, unknown> };
  signature?: { properties?: string[]; checksum?: string };
  timestamp?: number;
}

export function verifyEventSignature(event: WompiEvent, secret: string): boolean {
  if (!event || typeof event !== "object") return false;
  const properties = event.signature?.properties;
  const checksum = event.signature?.checksum;
  if (!secret || !Array.isArray(properties) || !properties.length || !properties.every((p) => typeof p === "string") ||
      typeof checksum !== "string" || !/^[a-f\d]{64}$/i.test(checksum) || !Number.isFinite(event.timestamp)) return false;
  const values: string[] = [];
  for (const path of properties) {
    let value: unknown = event.data;
    for (const key of path.split(".")) {
      if (!value || typeof value !== "object" || !Object.prototype.hasOwnProperty.call(value, key)) return false;
      value = (value as Record<string, unknown>)[key];
    }
    if (value == null || (typeof value !== "string" && typeof value !== "number" && typeof value !== "boolean")) return false;
    values.push(String(value));
  }
  const calculated = createHash("sha256").update(`${values.join("")}${event.timestamp}${secret}`).digest();
  return timingSafeEqual(calculated, Buffer.from(checksum, "hex"));
}
