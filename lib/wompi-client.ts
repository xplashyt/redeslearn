import { publicKeyOrThrow, wompiBaseUrl } from "@/lib/wompi-env";

/**
 * La tarjeta se tokeniza desde el navegador contra la llave pública: el número
 * y el CVC nunca pasan por nuestro servidor ni por nuestros logs. Mover esta
 * llamada al backend nos metería de lleno en el alcance pesado de PCI DSS.
 */
export async function tokenizeCard(entrada: {
  numero: string;
  vencimiento: string;
  cvc: string;
  titular: string;
}): Promise<string> {
  const publicKey = publicKeyOrThrow();
  const [mes, anio] = entrada.vencimiento.split("/");

  const respuesta = await fetch(`${wompiBaseUrl(publicKey)}/tokens/cards`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${publicKey}`,
    },
    body: JSON.stringify({
      number: entrada.numero.replace(/\s+/g, ""),
      exp_month: (mes ?? "").trim(),
      exp_year: (anio ?? "").trim(),
      cvc: entrada.cvc.trim(),
      card_holder: entrada.titular.trim(),
    }),
  });

  const json = (await respuesta.json()) as {
    status?: string;
    data?: { id?: string };
    error?: { messages?: unknown; reason?: string };
  };

  if (!respuesta.ok || !json.data?.id) {
    console.error("[wompi] tokenización rechazada", respuesta.status, JSON.stringify(json.error ?? {}));
    const hojas = hojasDeError(json.error?.messages);
    throw new Error(hojas.length > 0 ? hojas.join(" ") : "La tarjeta no fue aceptada.");
  }

  return json.data.id;
}

function hojasDeError(nodo: unknown, acumulado: string[] = []): string[] {
  if (typeof nodo === "string") {
    acumulado.push(nodo);
  } else if (Array.isArray(nodo)) {
    for (const hijo of nodo) hojasDeError(hijo, acumulado);
  } else if (nodo && typeof nodo === "object") {
    for (const hijo of Object.values(nodo as Record<string, unknown>)) hojasDeError(hijo, acumulado);
  }
  return acumulado;
}

export function formatearNumeroTarjeta(valor: string): string {
  const digitos = valor.replace(/\D/g, "").slice(0, 19);
  const grupos = digitos.match(/.{1,4}/g);
  return grupos ? grupos.join(" ") : digitos;
}

export function formatearVencimiento(valor: string): string {
  const digitos = valor.replace(/\D/g, "").slice(0, 4);
  if (digitos.length <= 2) return digitos;
  return `${digitos.slice(0, 2)}/${digitos.slice(2)}`;
}

export function vencimientoValido(valor: string): boolean {
  const coincide = /^(\d{2})\/(\d{2})$/.exec(valor);
  if (!coincide) return false;
  const mes = Number(coincide[1]);
  return mes >= 1 && mes <= 12;
}

export function digitosDe(valor: string): string {
  return valor.replace(/\D/g, "");
}
