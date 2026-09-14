import { wompiBaseUrl } from "./wompi-env";
import { PaymentError, safeDiagnostic, textLeaves } from "./payment-errors";

function env(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) throw new PaymentError(`Falta configurar ${name} en el comercio.`, [], false, 503);
  return value;
}

export const publicKeyOrThrow = () => env("NEXT_PUBLIC_WOMPI_PUBLIC_KEY");

interface ApiBody<T> { data?: T; error?: { reason?: string; messages?: unknown }; }

async function request<T>(path: string, init: RequestInit = {}, creating = false): Promise<T> {
  let response: Response;
  let body: ApiBody<T>;
  try {
    response = await fetch(`${wompiBaseUrl(publicKeyOrThrow())}${path}`, {
      ...init, cache: "no-store", signal: AbortSignal.timeout(15000),
    });
    body = await response.json() as ApiBody<T>;
  } catch (error) {
    if (error instanceof PaymentError) throw error;
    throw new PaymentError("No se pudo confirmar la respuesta de Wompi. Revisa la conexión y consulta el estado antes de repetir el pago.", [], creating);
  }
  if (!response.ok || !body.data) {
    console.error("[Wompi API]", { status: response.status, response: safeDiagnostic(body) });
    const details = textLeaves(body.error?.messages);
    throw new PaymentError(body.error?.reason || details[0] || `Wompi no pudo completar la solicitud (HTTP ${response.status}).`,
      details, creating && (response.status >= 500 || response.status === 409), response.status >= 500 ? 502 : 400);
  }
  return body.data;
}

interface Acceptance {
  presigned_acceptance: { acceptance_token: string; permalink: string };
  presigned_personal_data_auth: { acceptance_token: string; permalink: string };
}

export async function getAcceptanceTokens(): Promise<Acceptance> {
  // Los tokens caducan: se vuelven a pedir justo antes de cada transacción.
  const data = await request<Acceptance>("/merchants/info", { headers: { "x-merchant-public-key": publicKeyOrThrow() } });
  if (!data.presigned_acceptance?.acceptance_token || !data.presigned_personal_data_auth?.acceptance_token ||
      !data.presigned_acceptance.permalink || !data.presigned_personal_data_auth.permalink) {
    throw new PaymentError("Wompi no devolvió los contratos de aceptación del comercio.");
  }
  return data;
}

export async function getTokenizationKey(): Promise<string> {
  const data = await request<{ publicKey: string }>("/tokens/keys/tokenization", {
    headers: { Authorization: `Bearer ${publicKeyOrThrow()}` },
  });
  if (typeof data.publicKey !== "string" || !data.publicKey.includes("BEGIN PUBLIC KEY")) throw new PaymentError("Wompi no devolvió una llave de cifrado válida.");
  return data.publicKey;
}

export interface Transaction {
  id: string;
  status: string;
  status_message?: string | null;
  reference: string;
  amount_in_cents: number;
  currency: string;
  customer_email: string;
  payment_method_type: string;
  messages?: unknown;
}

export async function createTransaction(input: {
  reference: string; amount: number; email: string; token: string; signature: string;
  acceptance: Acceptance;
}): Promise<Transaction> {
  return request<Transaction>("/transactions", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${env("WOMPI_PRIVATE_KEY")}` },
    body: JSON.stringify({
      reference: input.reference, amount_in_cents: input.amount, currency: "COP", customer_email: input.email,
      payment_method: { type: "CARD", token: input.token, installments: 1 },
      signature: input.signature,
      acceptance_token: input.acceptance.presigned_acceptance.acceptance_token,
      accept_personal_auth: input.acceptance.presigned_personal_data_auth.acceptance_token,
    }),
  }, true);
}

export async function getTransaction(id: string): Promise<Transaction> {
  return request<Transaction>(`/transactions/${encodeURIComponent(id)}`, {
    headers: { Authorization: `Bearer ${env("WOMPI_PRIVATE_KEY")}` },
  });
}

export const integritySecretOrThrow = () => env("WOMPI_INTEGRITY_SECRET");

export function transactionResult(transaction: Transaction) {
  const result = { id: transaction.id, reference: transaction.reference, status: transaction.status,
    status_message: transaction.status_message ?? null, details: textLeaves(transaction.messages) };
  if (transaction.status !== "PENDING" && transaction.status !== "APPROVED") console.error("[Wompi resultado]", safeDiagnostic(result));
  return result;
}

export function errorResult(error: unknown) {
  if (error instanceof PaymentError) return { body: { error: error.message, details: error.details, uncertain: error.uncertain }, status: error.httpStatus };
  return { body: { error: "No se pudo confirmar el resultado del intento. Consulta con soporte antes de repetir el pago.", details: [], uncertain: true }, status: 502 };
}
