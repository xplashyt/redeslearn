import { IconoRJ45 } from "@/components/Iconos";
import { CORREO_CONTACTO, HORAS_DE_ENTREGA } from "@/lib/contacto";

export default function Footer() {
  return (
    <footer className="border-t-2 border-riel bg-panel">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-12">
        <div className="min-w-0 lg:col-span-5">
          <div className="flex items-center gap-2">
            <IconoRJ45 className="h-6 w-6 text-naranja" />
            <span className="text-lg font-bold leading-none">RedesLearn</span>
          </div>
          <p className="mt-3 max-w-sm text-sm leading-relaxed text-apagado">
            Cursos en video sobre redes de computadores, con prácticas guiadas y pago en pesos colombianos.
          </p>
          <p className="mt-4 min-w-0 break-words">
            <span className="serigrafia block pb-1 text-apagado">Soporte y entrega</span>
            <a
              href={`mailto:${CORREO_CONTACTO}`}
              className="font-datos text-sm text-naranja underline underline-offset-4"
            >
              {CORREO_CONTACTO}
            </a>
          </p>
          <p className="mt-2 text-xs leading-relaxed text-apagado">
            Escribe a ese correo con tu referencia. Respondemos en horario laboral colombiano; te
            contactamos para coordinar la entrega dentro de las {HORAS_DE_ENTREGA} horas siguientes al pago.
          </p>
        </div>

        <div className="min-w-0 lg:col-span-7">
          <h2 className="serigrafia text-apagado">Aviso legal</h2>
          <ul className="mt-3 flex flex-col gap-2 text-xs leading-relaxed text-apagado">
            <li>
              Lo que se vende es contenido educativo en video. No se venden insumos, equipos,
              cableado, licencias ni certificaciones.
            </li>
            <li>
              No se garantizan resultados: aprobar una certificación o conseguir empleo depende de
              factores que no controlamos.
            </li>
            <li>
              Cisco, MikroTik, Ubiquiti, Wireshark y OpenWrt pertenecen a sus respectivos dueños. No
              patrocinan, no avalan y no respaldan estos cursos.
            </li>
            <li>Los pagos los procesa Wompi. RedesLearn no almacena datos de tarjetas.</li>
          </ul>
          <p className="mt-4 font-datos text-xs text-apagado">
            © {new Date().getFullYear()} RedesLearn · Colombia
          </p>
        </div>
      </div>
    </footer>
  );
}
