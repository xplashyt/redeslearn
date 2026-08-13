import { publicKeyOrThrow, wompiBaseUrl } from "@/lib/wompi-env";

export interface TokensDeAceptacion {
  acceptanceToken: string;
  personalDataToken: string;
  permalinkTerminos: string;
  permalinkDatos: string;
}

function privateKeyOrThrow(): string {
  const key = process.env.WOMPI_PRIVATE_KEY;
  if (!key) {
    throw new Error("Falta WOMPI_PRIVATE_KEY en .env.local. Next solo lee el archivo al arrancar.");
  }
  return key;
}

export function integritySecretOrThrow(): string {
  const secret = process.env.WOMPI_INTEGRITY_SECRET;
  if (!secret) {
    throw new Error("Falta WOMPI_INTEGRITY_SECRET en .env.local.");
  }
  return secret;
}

/**
 * Los tokens de aceptación caducan a la hora, por eso se piden en el servidor
 * justo antes de cobrar y nunca se le devuelven al navegador: al navegador solo
 * le llegan los permalinks para que el comprador pueda leer los contratos.
 */
export async function getAcceptanceTokens(): Promise<TokensDeAceptacion> {
  const publicKey = publicKeyOrThrow();
  const respuesta = await fetch(`${wompiBaseUrl(publicKey)}/merchants/${publicKey}`, {
    cache: "no-store",
  });

  if (!respuesta.ok) {
    const crudo = await respuesta.text();
    console.error("[wompi] merchants respondió", respuesta.status, crudo);
    throw new Error("No se pudieron leer los contratos de Wompi.");
  }

  const json = (await respuesta.json()) as {
    data?: {
      presigned_acceptance?: { acceptance_token?: string; permalink?: string };
      presigned_personal_data_auth?: { acceptance_token?: string; permalink?: string };
    };
  };

  const terminos = json.data?.presigned_acceptance;
  const datos = json.data?.presigned_personal_data_auth;

  if (!terminos?.acceptance_token || !datos?.acceptance_token) {
    throw new Error("Wompi no devolvió los tokens de aceptación.");
  }

  return {
    acceptanceToken: terminos.acceptance_token,
    personalDataToken: datos.acceptance_token,
    permalinkTerminos: terminos.permalink ?? "https://wompi.com/assets/downloadble/reglamento-Usuarios-Wompi.pdf",
    permalinkDatos: datos.permalink ?? "https://wompi.com/assets/downloadble/autorizacion-administracion-datos-personales.pdf",
  };
}

export interface MetodoTarjeta {
  type: "CARD";
  token: string;
  installments: number;
}

export interface MetodoNequi {
  type: "NEQUI";
  phone_number: string;
}

export interface CrearTransaccion {
  amountInCents: number;
  reference: string;
  customerEmail: string;
  fullName: string;
  paymentMethod: MetodoTarjeta | MetodoNequi;
  signature: string;
  acceptanceToken: string;
  personalDataToken: string;
}

export interface TransaccionWompi {
  id: string;
  status: string;
  status_message?: string | null;
  payment_method_type?: string;
  amount_in_cents?: number;
  reference?: string;
}

/** Recoge solo los textos hoja del árbol de errores de Wompi, que anida a profundidad variable. */
export function mensajesDeError(nodo: unknown, acumulado: string[] = []): string[] {
  if (typeof nodo === "string") {
    acumulado.push(nodo);
  } else if (Array.isArray(nodo)) {
    for (const hijo of nodo) mensajesDeError(hijo, acumulado);
  } else if (nodo && typeof nodo === "object") {
    for (const hijo of Object.values(nodo as Record<string, unknown>)) {
      mensajesDeError(hijo, acumulado);
    }
  }
  return acumulado;
}

export async function createTransaction(entrada: CrearTransaccion): Promise<TransaccionWompi> {
  const publicKey = publicKeyOrThrow();

  const cuerpo = {
    amount_in_cents: entrada.amountInCents,
    currency: "COP",
    customer_email: entrada.customerEmail,
    reference: entrada.reference,
    payment_method: entrada.paymentMethod,
    acceptance_token: entrada.acceptanceToken,
    accept_personal_auth: entrada.personalDataToken,
    signature: entrada.signature,
    customer_data: { full_name: entrada.fullName },
  };

  const respuesta = await fetch(`${wompiBaseUrl(publicKey)}/transactions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${privateKeyOrThrow()}`,
    },
    body: JSON.stringify(cuerpo),
    cache: "no-store",
  });

  const json = (await respuesta.json()) as {
    data?: TransaccionWompi;
    error?: { messages?: unknown; reason?: string };
  };

  if (!respuesta.ok || !json.data) {
    console.error("[wompi] transacción rechazada", respuesta.status, JSON.stringify(json));
    const hojas = mensajesDeError(json.error?.messages);
    const detalle = hojas.length > 0 ? hojas.join(" ") : json.error?.reason ?? "Wompi no aceptó la transacción.";
    throw new Error(detalle);
  }

  return json.data;
}

export async function getTransaction(id: string): Promise<TransaccionWompi> {
  const publicKey = publicKeyOrThrow();
  const respuesta = await fetch(`${wompiBaseUrl(publicKey)}/transactions/${encodeURIComponent(id)}`, {
    headers: { Authorization: `Bearer ${privateKeyOrThrow()}` },
    cache: "no-store",
  });

  const json = (await respuesta.json()) as { data?: TransaccionWompi };

  if (!respuesta.ok || !json.data) {
    console.error("[wompi] consulta de transacción falló", respuesta.status);
    throw new Error("No se pudo consultar el estado de la transacción.");
  }

  return json.data;
}
