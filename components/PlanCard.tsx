"use client";

import { IconoPuerto } from "@/components/Iconos";
import { formatCOP, numeroPuerto, type Plan } from "@/lib/plans";

interface Props {
  plan: Plan;
  indice: number;
  activo: boolean;
  onEnfocar: (planId: string) => void;
  onComprar: (plan: Plan) => void;
}

/**
 * Cada curso es un bloque del panel: rótulo serigrafiado arriba, placa de datos
 * y el rotulado puerto por puerto. Se diferencian por lo que traen de verdad
 * —módulos, horas, prácticas y hasta dónde llegan—, no por un sticker.
 */
export default function PlanCard({ plan, indice, activo, onEnfocar, onComprar }: Props) {
  return (
    <article
      id={`curso-${plan.id}`}
      onMouseEnter={() => onEnfocar(plan.id)}
      onFocus={() => onEnfocar(plan.id)}
      className={`flex min-w-0 flex-col overflow-hidden rounded-lg border-2 bg-panel transition-colors ${plan.popular ? "lg:col-span-2" : ""} ${
        activo ? "border-naranja" : "border-riel"
      }`}
    >
      <div className="flex items-center justify-between gap-2 border-b-2 border-riel bg-rack px-4 py-3">
        <span className="serigrafia text-apagado">
          Bloque {numeroPuerto(indice)} · {plan.modules} puertos
        </span>
        {plan.popular ? (
          <span className="serigrafia border border-naranja px-1.5 py-1 text-naranja">
            Ruta intermedia
          </span>
        ) : (
          <span className="tornillo" aria-hidden="true" />
        )}
      </div>

      <div className="flex flex-1 flex-col gap-5 p-5 sm:p-7">
        <div className="min-w-0">
          <h3 className="text-xl font-bold leading-tight">{plan.name}</h3>
          <p className="mt-2 text-sm leading-relaxed text-apagado">{plan.summary}</p>
        </div>

        <dl className="grid grid-cols-2 gap-x-3 gap-y-3 border-y-2 border-riel py-4">
          <div className="min-w-0">
            <dt className="serigrafia text-apagado">Pago único · COP</dt>
            <dd className="font-datos text-3xl text-naranja">{formatCOP(plan.priceCOP)}</dd>
          </div>
          <div className="min-w-0">
            <dt className="serigrafia text-apagado">Video</dt>
            <dd className="font-datos text-xl text-rotulo">{plan.horasVideo} h</dd>
          </div>
          <div className="min-w-0">
            <dt className="serigrafia text-apagado">Prácticas</dt>
            <dd className="font-datos text-xl text-rotulo">{plan.practicas}</dd>
          </div>
          <div className="min-w-0">
            <dt className="serigrafia text-apagado">Punto de partida</dt>
            <dd className="text-sm leading-tight text-rotulo">{plan.nivel}</dd>
          </div>
        </dl>

        <div className="min-w-0">
          <h4 className="serigrafia text-apagado">Prácticas de este bloque</h4>
          <ul className="mt-3 flex flex-col gap-2">
            {plan.includes.map((linea, i) => (
              <li key={linea} className="flex min-w-0 items-start gap-2">
                <IconoPuerto className="mt-0.5 h-3.5 w-3.5 shrink-0 text-riel" />
                <span className="font-datos text-xs leading-none text-apagado">
                  {numeroPuerto(i)}
                </span>
                <span className="min-w-0 flex-1 text-sm leading-snug text-rotulo">{linea}</span>
              </li>
            ))}
          </ul>
        </div>

        <p className="min-w-0 border-t-2 border-riel pt-4 text-xs leading-relaxed text-apagado">
          <span className="serigrafia block pb-1 text-apagado">Qué necesitas</span>
          {plan.equipo}
        </p>

        <button
          type="button"
          onClick={() => onComprar(plan)}
          className="mt-auto w-full rounded-md border-2 border-naranja bg-naranja px-4 py-3 text-sm font-semibold text-rack hover:bg-rack hover:text-naranja"
        >
          Comprar bloque · {formatCOP(plan.priceCOP)}
        </button>
      </div>
    </article>
  );
}
