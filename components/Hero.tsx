"use client";

import PatchPanel from "@/components/PatchPanel";
import { totalModulos, formatCOP, type Plan } from "@/lib/plans";

export default function Hero({ plans, activo, onSelect }: { plans: Plan[]; activo: string | null; onSelect: (id: string) => void }) {
  return <section id="top" className="border-b-2 border-riel">
    <div className="mx-auto grid max-w-6xl items-start gap-10 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-[.95fr_1fr] lg:gap-14">
      <div className="min-w-0 lg:pt-8">
        <p className="serigrafia flex items-center gap-3 text-link"><span className="h-2 w-2 rounded-full bg-link" />Laboratorio de redes / de cero a varias sedes</p>
        <h1 className="mt-6 text-4xl font-bold leading-[1.08] tracking-tight sm:text-5xl lg:text-[60px]">Entiende la red.<br /><span className="text-naranja">Conecta cada pieza.</span></h1>
        <p className="mt-6 max-w-md text-base leading-7 text-apagado">Del primer cable a una red con VLAN, rutas y firewall. Cursos en video para aprender qué conectar, cómo configurarlo y dónde buscar cuando algo falla.</p>
        <div className="mt-8 flex flex-wrap gap-3"><a href="#cursos" className="rounded-md bg-naranja px-5 py-3.5 text-sm font-semibold text-white">Explorar los {plans.length} bloques <span aria-hidden="true">↗</span></a><a href="#hoja" className="rounded-md border border-riel bg-panel px-5 py-3.5 text-sm font-semibold">Hoja de subredes</a></div>
        <dl className="mt-9 grid grid-cols-3 gap-4 border-t-2 border-riel pt-5"><div className="min-w-0"><dt className="serigrafia text-apagado">Cursos</dt><dd className="mt-2 font-datos text-3xl">{plans.length}</dd></div><div className="min-w-0"><dt className="serigrafia text-apagado">Módulos</dt><dd className="mt-2 font-datos text-3xl">{totalModulos(plans)}</dd></div><div className="min-w-0"><dt className="serigrafia text-apagado">Desde / COP</dt><dd className="mt-2 font-datos text-2xl">{formatCOP(Math.min(...plans.map(p=>p.priceCOP)))}</dd></div></dl>
        <p className="mt-6 text-sm leading-6 text-apagado">Para empezar desde cero, practicar soporte o profundizar en administración de redes. Cada bloque indica los conocimientos que necesitas.</p>
      </div>
      <div className="min-w-0"><PatchPanel plans={plans} activo={activo} onSelect={onSelect} /><p className="mt-4 font-datos text-xs leading-5 text-apagado">Mapa de estudio · un puerto por módulo.<br />Selecciona un bloque para consultar su contenido.</p></div>
    </div>
  </section>;
}
