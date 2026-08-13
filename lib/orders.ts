import { getPlan, type Plan } from "@/lib/plans";

/**
 * Prefijo de este proyecto. La URL de eventos de un comercio de Wompi es una
 * sola: si otro proyecto comparte comercio, este webhook descarta lo suyo por
 * este prefijo. El id del plan ya lo lleva, así que en la referencia queda
 * repetido; se deja así para poder filtrar sin conocer el catálogo.
 */
export const PREFIJO_REFERENCIA = "rdl";

export function buildReference(planId: string, ahora: number): string {
  return `${PREFIJO_REFERENCIA}-${planId}-${ahora}`;
}

export interface ReferenciaParseada {
  plan: Plan;
  timestamp: number;
}

/**
 * Se parsea desde la derecha porque el id del plan contiene guiones: lo único
 * fijo es que el último segmento es el timestamp y el primero es el prefijo.
 */
export function parseReference(referencia: string): ReferenciaParseada | null {
  if (typeof referencia !== "string") return null;

  const partes = referencia.split("-");
  if (partes.length < 3) return null;
  if (partes[0] !== PREFIJO_REFERENCIA) return null;

  const ultimo = partes[partes.length - 1];
  if (!/^\d+$/.test(ultimo)) return null;

  const planId = partes.slice(1, partes.length - 1).join("-");
  const plan = getPlan(planId);
  if (!plan) return null;

  return { plan, timestamp: Number(ultimo) };
}

export function esReferenciaDeEsteProyecto(referencia: unknown): boolean {
  return typeof referencia === "string" && referencia.startsWith(`${PREFIJO_REFERENCIA}-`);
}
