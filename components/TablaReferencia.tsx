"use client";

import { useState } from "react";
import { PUERTOS, RANGOS_PRIVADOS, SUBREDES } from "@/lib/redes";

type Hoja = "subredes" | "puertos";

/**
 * La hoja que termina pegada al lado del rack. Va dentro de un contenedor con
 * overflow-x-auto y la columna del grid lleva min-w-0: si no, un hijo de grid
 * no baja de su ancho de contenido y aparece scroll horizontal en toda la página.
 */
export default function TablaReferencia() {
  const [hoja, setHoja] = useState<Hoja>("subredes");

  return (
    <div className="min-w-0 border-2 border-riel bg-panel">
      <div className="flex flex-wrap items-center gap-2 border-b-2 border-riel bg-rack px-3 py-2">
        <span className="tornillo" aria-hidden="true" />
        <span className="serigrafia mr-auto text-apagado">Hoja de referencia · imprimible</span>
        <div className="flex gap-1">
          <button
            type="button"
            onClick={() => setHoja("subredes")}
            aria-pressed={hoja === "subredes"}
            className={`border px-3 py-1 text-xs uppercase tracking-serigrafia transition-colors ${
              hoja === "subredes"
                ? "border-naranja bg-naranja text-rack"
                : "border-riel text-apagado hover:border-apagado"
            }`}
          >
            Subredes
          </button>
          <button
            type="button"
            onClick={() => setHoja("puertos")}
            aria-pressed={hoja === "puertos"}
            className={`border px-3 py-1 text-xs uppercase tracking-serigrafia transition-colors ${
              hoja === "puertos"
                ? "border-naranja bg-naranja text-rack"
                : "border-riel text-apagado hover:border-apagado"
            }`}
          >
            Puertos
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        {hoja === "subredes" ? (
          <table className="w-full min-w-[36rem] border-collapse text-left">
            <caption className="sr-only">Máscaras IPv4, tamaño de bloque y hosts usables</caption>
            <thead>
              <tr className="border-b-2 border-riel bg-rack">
                <th scope="col" className="serigrafia px-3 py-2 text-apagado">Prefijo</th>
                <th scope="col" className="serigrafia px-3 py-2 text-apagado">Máscara</th>
                <th scope="col" className="serigrafia px-3 py-2 text-apagado">Comodín</th>
                <th scope="col" className="serigrafia px-3 py-2 text-right text-apagado">Bloque</th>
                <th scope="col" className="serigrafia px-3 py-2 text-right text-apagado">Hosts</th>
                <th scope="col" className="serigrafia px-3 py-2 text-apagado">Dónde se usa</th>
              </tr>
            </thead>
            <tbody>
              {SUBREDES.map((fila) => (
                <tr key={fila.prefijo} className="border-b border-riel last:border-b-0">
                  <th scope="row" className="px-3 py-2 font-datos text-sm text-naranja">
                    {fila.prefijo}
                  </th>
                  <td className="px-3 py-2 font-datos text-sm text-rotulo">{fila.mascara}</td>
                  <td className="px-3 py-2 font-datos text-sm text-apagado">{fila.comodin}</td>
                  <td className="px-3 py-2 text-right font-datos text-sm text-rotulo">{fila.bloque}</td>
                  <td className="px-3 py-2 text-right font-datos text-sm text-rotulo">{fila.hosts}</td>
                  <td className="px-3 py-2 text-sm text-apagado">{fila.uso}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <table className="w-full min-w-[36rem] border-collapse text-left">
            <caption className="sr-only">Puertos y protocolos que se preguntan en soporte</caption>
            <thead>
              <tr className="border-b-2 border-riel bg-rack">
                <th scope="col" className="serigrafia px-3 py-2 text-apagado">Puerto</th>
                <th scope="col" className="serigrafia px-3 py-2 text-apagado">Transporte</th>
                <th scope="col" className="serigrafia px-3 py-2 text-apagado">Servicio</th>
                <th scope="col" className="serigrafia px-3 py-2 text-apagado">Nota</th>
              </tr>
            </thead>
            <tbody>
              {PUERTOS.map((fila) => (
                <tr key={fila.puerto} className="border-b border-riel last:border-b-0">
                  <th scope="row" className="px-3 py-2 font-datos text-sm text-naranja">
                    {fila.puerto}
                  </th>
                  <td className="px-3 py-2 font-datos text-sm text-apagado">{fila.transporte}</td>
                  <td className="px-3 py-2 font-datos text-sm text-rotulo">{fila.servicio}</td>
                  <td className="px-3 py-2 text-sm text-apagado">{fila.nota}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <p className="border-t-2 border-riel bg-rack px-3 py-2 font-datos text-xs leading-relaxed text-apagado">
        {hoja === "subredes"
          ? RANGOS_PRIVADOS
          : "Los puertos por debajo de 1024 son los bien conocidos. Que un puerto esté abierto no dice que el servicio esté sano: siempre confirma con una petición real."}
      </p>
    </div>
  );
}
