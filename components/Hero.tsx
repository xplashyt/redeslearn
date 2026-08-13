"use client";

import PatchPanel from "@/components/PatchPanel";
import { totalModulos, type Plan } from "@/lib/plans";

interface Props {
  plans: Plan[];
  activo: string | null;
  onSelect: (planId: string) => void;
}

export default function Hero({ plans, activo, onSelect }: Props) {
  const total = totalModulos(plans);
  const horas = plans.reduce((suma, plan) => suma + plan.horasVideo, 0);

  return (
    <section id="top" className="border-b-2 border-riel">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-12 lg:gap-10 lg:py-14">
        <div className="min-w-0 lg:col-span-5">
          <p className="serigrafia text-naranja">Bastidor RDL · unidad 1 de 3</p>

          <h1 className="mt-4 text-3xl font-bold leading-[1.05] sm:text-4xl lg:text-5xl">
            Aprende redes ponchando, midiendo y enrutando.
            <span className="block text-apagado">No memorizando siglas.</span>
          </h1>

          <p className="mt-5 max-w-md text-base leading-relaxed text-apagado">
            Tres cursos en video que se montan uno encima del otro: del cable y la máscara de
            subred hasta OSPF, firewall y VPN. Español de Colombia, cada tema con una práctica que
            termina con algo que responde.
          </p>

          <dl className="mt-7 grid grid-cols-2 gap-x-4 gap-y-4 border-t-2 border-riel pt-5 sm:max-w-sm">
            <div className="min-w-0">
              <dt className="serigrafia text-apagado">Módulos en el panel</dt>
              <dd className="font-datos text-2xl text-rotulo">{total}</dd>
            </div>
            <div className="min-w-0">
              <dt className="serigrafia text-apagado">Horas de video</dt>
              <dd className="font-datos text-2xl text-rotulo">{horas}</dd>
            </div>
          </dl>

          <div className="mt-7 flex flex-wrap gap-3">
            <a
              href="#cursos"
              className="border-2 border-naranja bg-naranja px-4 py-3 text-sm font-semibold text-rack hover:bg-rack hover:text-naranja"
            >
              Ver los tres bloques
            </a>
            <a
              href="#hoja"
              className="border-2 border-riel px-4 py-3 text-sm font-semibold text-rotulo hover:border-apagado"
            >
              Ver la hoja de subredes
            </a>
          </div>
        </div>

        <div className="min-w-0 lg:col-span-7">
          <PatchPanel plans={plans} activo={activo} onSelect={onSelect} />
          <p className="mt-3 font-datos text-xs leading-relaxed text-apagado">
            Un puerto por módulo. Toca un bloque para ir a ese curso.
          </p>
        </div>
      </div>
    </section>
  );
}
