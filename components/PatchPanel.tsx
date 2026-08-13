"use client";

import { numeroPuerto, totalModulos, type Plan } from "@/lib/plans";

interface Props {
  plans: Plan[];
  activo: string | null;
  onSelect: (planId: string) => void;
}

/**
 * El panel de parcheo es la pieza firma: un puerto por cada módulo de los
 * cursos, agrupados por bloque. Al cargar, los enlaces sincronizan de izquierda
 * a derecha, que es lo que se ve cuando se energiza un panel de verdad, y
 * terminan todos en link — el mismo estado que afirma el rótulo de la derecha.
 */
export default function PatchPanel({ plans, activo, onSelect }: Props) {
  const total = totalModulos(plans);
  let corrido = 0;

  return (
    <div className="min-w-0 border-2 border-riel bg-panel">
      <div className="flex items-center justify-between gap-3 border-b-2 border-riel bg-rack px-3 py-2">
        <div className="flex items-center gap-2">
          <span className="tornillo" aria-hidden="true" />
          <span className="serigrafia text-apagado">Panel de parcheo · RDL-01</span>
        </div>
        <span className="font-datos text-xs text-link">
          {total}/{total} enlaces
        </span>
      </div>

      <div className="flex flex-wrap gap-x-6 gap-y-5 p-3 sm:p-4">
        {plans.map((plan) => {
          const desde = corrido;
          corrido += plan.modules;
          const esActivo = activo === plan.id;

          return (
            <button
              key={plan.id}
              type="button"
              onClick={() => onSelect(plan.id)}
              aria-pressed={esActivo}
              className={`group min-w-0 border-2 px-2 pb-2 pt-1 text-left transition-colors ${
                esActivo ? "border-naranja bg-riel" : "border-riel bg-panel hover:border-apagado"
              }`}
            >
              <span
                className={`serigrafia block pb-2 ${esActivo ? "text-naranja" : "text-apagado"}`}
              >
                Bloque {numeroPuerto(plans.indexOf(plan))} · {plan.modules} puertos
              </span>

              <span className="flex flex-wrap gap-1.5">
                {Array.from({ length: plan.modules }, (_, i) => {
                  const indice = desde + i;
                  return (
                    <span key={indice} className="flex w-6 flex-col items-center gap-1">
                      <span
                        className="anim-sincroniza block h-1.5 w-1.5 rounded-full bg-link"
                        // Enteros a propósito: un decimal aquí desajusta la hidratación.
                        style={{ animationDelay: `${indice * 34}ms` }}
                        aria-hidden="true"
                      />
                      <span className="relative block h-7 w-6 rounded-puerto border border-riel bg-rack">
                        <span className="absolute left-1/2 top-1 block h-2 w-2.5 -translate-x-1/2 bg-panel" />
                        <span className="absolute bottom-1 left-1/2 block h-3 w-3.5 -translate-x-1/2 bg-panel" />
                      </span>
                      <span className="font-datos text-[9px] leading-none text-apagado">
                        {numeroPuerto(indice)}
                      </span>
                    </span>
                  );
                })}
              </span>
            </button>
          );
        })}
      </div>

      <div className="flex items-center justify-between border-t-2 border-riel bg-rack px-3 py-2">
        <span className="serigrafia text-apagado">
          {plans.length} bloques · {total} módulos rotulados
        </span>
        <span className="tornillo" aria-hidden="true" />
      </div>
    </div>
  );
}
