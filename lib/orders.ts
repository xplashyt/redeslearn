import { PLANS, type Plan } from "./plans";

export const PREFIJO_REFERENCIA = "rdl";

export function buildReference(planId: string, now = Date.now()): string {
  return `${PREFIJO_REFERENCIA}-${planId}-${now}`;
}

export function parseReference(reference: unknown): { plan: Plan; timestamp: number } | null {
  if (typeof reference !== "string" || !reference.startsWith(`${PREFIJO_REFERENCIA}-`)) return null;
  // Se lee desde la derecha porque el identificador del curso contiene guiones.
  const last = reference.lastIndexOf("-");
  const suffix = reference.slice(last + 1);
  if (!/^\d+$/.test(suffix) || !Number.isSafeInteger(Number(suffix)) || Number(suffix) <= 0) return null;
  const plan = PLANS.find((p) => p.id === reference.slice(PREFIJO_REFERENCIA.length + 1, last));
  return plan ? { plan, timestamp: Number(suffix) } : null;
}
