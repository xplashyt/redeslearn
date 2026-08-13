import { IconoPar } from "@/components/Iconos";
import { PARES_T568B, PINES_RAYADOS } from "@/lib/redes";

interface Props {
  rotulo?: string;
}

/**
 * Separador de secciones: la cinta del cable UTP abierta, pin por pin, en el
 * orden T568B. Los pares blanco/color se dibujan con la mitad de arriba en
 * marfil, que es como se ve el hilo rayado.
 */
export default function CintaPares({ rotulo = "T568B · pin 1 → 8" }: Props) {
  return (
    <div
      className="flex items-stretch gap-3 border-y-2 border-riel bg-panel px-3 py-2"
      role="img"
      aria-label={`Código de colores T568B: ${PARES_T568B.map((p) => `${p.pin} ${p.nombre}`).join(", ")}`}
    >
      <span className="flex shrink-0 items-center gap-2 text-apagado">
        <IconoPar className="h-4 w-6" />
        <span className="serigrafia hidden sm:inline">{rotulo}</span>
      </span>
      <span className="flex min-w-0 flex-1 gap-1">
        {PARES_T568B.map((par) => (
          <span key={par.pin} className="flex min-w-0 flex-1 flex-col gap-1">
            <span className="flex h-3 flex-col overflow-hidden rounded-puerto">
              {PINES_RAYADOS.includes(par.pin) ? (
                <>
                  <span className="block h-1/2 bg-rotulo" />
                  <span className={`block h-1/2 ${par.clase}`} />
                </>
              ) : (
                <span className={`block h-full ${par.clase}`} />
              )}
            </span>
            <span className="font-datos text-[9px] leading-none text-apagado">{par.pin}</span>
          </span>
        ))}
      </span>
    </div>
  );
}
