import { IconoRJ45 } from "@/components/Iconos";
import { PLANS } from "@/lib/plans";

export default function Header() {
  return (
    <header className="sticky top-0 z-30 border-b border-riel bg-panel">
      <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-5 sm:px-6">
        <a href="#top" className="flex items-center gap-2 text-rotulo">
          <IconoRJ45 className="h-7 w-7 text-naranja" />
          <span className="text-lg font-bold leading-none tracking-tight">RedesLearn</span>
        </a>

        <nav aria-label="Secciones" className="ml-auto hidden items-center gap-5 md:flex">
          <a href="#cursos" className="serigrafia text-apagado hover:text-rotulo">
            Cursos
          </a>
          <a href="#hoja" className="serigrafia text-apagado hover:text-rotulo">
            Hoja de referencia
          </a>
          <a href="#diagnostico" className="serigrafia text-apagado hover:text-rotulo">
            Diagnóstico
          </a>
        </nav>

        <a
          href="#cursos"
          className="ml-auto border-2 border-naranja bg-naranja rounded-md px-3 py-2 text-sm font-semibold text-rack hover:bg-rack hover:text-naranja md:ml-0"
        >
          {/* Dos etiquetas: la larga desborda el header a 360 px. */}
          <span className="sm:hidden">Cursos</span>
          <span className="hidden sm:inline">Ver los {PLANS.length} cursos</span>
        </a>
      </div>
    </header>
  );
}
