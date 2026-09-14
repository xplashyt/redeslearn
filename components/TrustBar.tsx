import { IconoAntena, IconoRack, IconoRJ45 } from "@/components/Iconos";
import { HORAS_DE_ENTREGA } from "@/lib/contacto";
import { totalModulos, type Plan } from "@/lib/plans";

interface Props {
  plans: Plan[];
}

export default function TrustBar({ plans }: Props) {
  const practicas = plans.reduce((suma, plan) => suma + plan.practicas, 0);

  const hechos = [
    {
      icono: IconoRJ45,
      rotulo: "Forma de pago",
      valor: "Pago único",
      nota: "No es suscripción y no se renueva.",
    },
    {
      icono: IconoAntena,
      rotulo: "Entrega",
      valor: `${HORAS_DE_ENTREGA} h`,
      nota: "Te contactamos por correo para coordinar la entrega.",
    },
    {
      icono: IconoRack,
      rotulo: "Contenido",
      valor: `${totalModulos(plans)} módulos · ${practicas} prácticas`,
      nota: "Cursos en video con prácticas guiadas.",
    },
  ];

  return (
    <section aria-label="Tres hechos" className="border-b-2 border-riel bg-panel">
      <div className="mx-auto grid max-w-6xl gap-px bg-riel sm:grid-cols-3">
        {hechos.map((hecho) => {
          const Icono = hecho.icono;
          return (
            <div key={hecho.rotulo} className="min-w-0 bg-panel px-4 py-7 sm:px-6">
              <div className="flex items-center gap-2">
                <span className="block h-1.5 w-1.5 rounded-full bg-link" aria-hidden="true" />
                <span className="serigrafia mr-auto text-apagado">{hecho.rotulo}</span>
                <Icono className="h-5 w-5 text-riel" />
              </div>
              <p className="mt-2 font-datos text-lg leading-tight text-rotulo">{hecho.valor}</p>
              <p className="mt-1 text-sm leading-relaxed text-apagado">{hecho.nota}</p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
