"use client";

import { wompiBaseUrl } from "./wompi-env";
import { PaymentError, safeDiagnostic, textLeaves } from "./payment-errors";

export interface CardData { number: string; month: string; year: string; cvc: string; holder: string; }

function base64url(bytes: Uint8Array): string {
  return btoa(String.fromCharCode(...Array.from(bytes))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export async function encryptCard(data: CardData, pem: string): Promise<string> {
  if (!crypto.subtle) throw new PaymentError("El cifrado de la tarjeta necesita una conexión HTTPS segura.");
  const der = Uint8Array.from(atob(pem.replace(/-----[^-]+-----|\s/g, "")), (c) => c.charCodeAt(0));
  const rsa = await crypto.subtle.importKey("spki", der, { name: "RSA-OAEP", hash: "SHA-256" }, false, ["encrypt"]);
  const key = await crypto.subtle.generateKey({ name: "AES-GCM", length: 256 }, true, ["encrypt"]);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const header = base64url(new TextEncoder().encode(JSON.stringify({ alg: "RSA-OAEP-256", enc: "A256GCM" })));
  const encryptedKey = await crypto.subtle.encrypt({ name: "RSA-OAEP" }, rsa, await crypto.subtle.exportKey("raw", key));
  const plaintext = new TextEncoder().encode(JSON.stringify({ number: data.number, cvc: data.cvc, exp_month: data.month, exp_year: data.year, card_holder: data.holder }));
  const ciphertext = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv, additionalData: new TextEncoder().encode(header), tagLength: 128 }, key, plaintext));
  return [header, base64url(new Uint8Array(encryptedKey)), base64url(iv), base64url(ciphertext.slice(0, -16)), base64url(ciphertext.slice(-16))].join(".");
}

export async function tokenizeCard(data: CardData, signal: AbortSignal): Promise<string> {
  const publicKey = process.env.NEXT_PUBLIC_WOMPI_PUBLIC_KEY;
  if (!publicKey) throw new PaymentError("El comercio aún no ha configurado su llave pública de Wompi.");
  try {
    // La consulta de la llave se hace en el servidor para evitar el fallo CORS de Wompi.
    const response = await fetch("/api/wompi/tokenization-key", { cache: "no-store", signal });
    const key: { publicKey?: string; error?: string } = await response.json();
    if (!response.ok || !key.publicKey) throw new PaymentError(key.error || "No se pudo obtener la llave de cifrado.");
    const payload = await encryptCard(data, key.publicKey);
    // Solo el navegador transmite la tarjeta cifrada directamente a Wompi. Esta arquitectura no certifica PCI DSS.
    const tokenResponse = await fetch(`${wompiBaseUrl(publicKey)}/tokens/cards`, {
      method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${publicKey}` },
      body: JSON.stringify({ payload }), signal,
    });
    const body: { data?: { id?: string }; error?: { reason?: string; messages?: unknown } } = await tokenResponse.json();
    if (!tokenResponse.ok || !body.data?.id) {
      const diagnostic = safeDiagnostic(body.error, [data.number, data.cvc]);
      console.error("[Wompi tokenización]", diagnostic);
      const details = textLeaves(safeDiagnostic(body.error?.messages, [data.number, data.cvc]));
      throw new PaymentError(String(safeDiagnostic(body.error?.reason, [data.number, data.cvc]) || details[0] || "Wompi no pudo tokenizar la tarjeta."), details);
    }
    return body.data.id;
  } catch (error) {
    if (error instanceof PaymentError) throw error;
    throw new PaymentError("No se pudo confirmar la tokenización por un problema de conexión. Revisa la conexión antes de intentarlo otra vez.");
  }
}

export function formatCard(value: string): string {
  return value.replace(/\D/g, "").slice(0, 19).replace(/(.{4})/g, "$1 ").trim();
}
export function formatExpiry(value: string): string {
  const digits = value.replace(/\D/g, "").slice(0, 4);
  return digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits;
}
export function validExpiry(value: string): boolean {
  if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(value)) return false;
  const [month, year] = value.split("/").map(Number);
  return new Date(2000 + year, month, 1) > new Date();
}
