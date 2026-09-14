"use client";

import { useCallback, useState } from "react";
import CheckoutPanel from "@/components/CheckoutPanel";
import CintaPares from "@/components/CintaPares";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import Hero from "@/components/Hero";
import { IconoAntena, IconoFirewall, IconoRouter, IconoSwitch } from "@/components/Iconos";
import PlanCard from "@/components/PlanCard";
import TablaReferencia from "@/components/TablaReferencia";
import TrustBar from "@/components/TrustBar";
import { CORREO_CONTACTO, HORAS_DE_ENTREGA } from "@/lib/contacto";
import { PLANS, type Plan } from "@/lib/plans";

const SALTOS = [
  {
    icono: IconoSwitch,
    titulo: "Pagas en la bandeja",
    detalle:
      "El cobro lo procesa Wompi sin sacarte de la página. Al terminar ves tu referencia y el id de la transacción en pantalla: esa pantalla es el comprobante.",
  },
  {
    icono: IconoRouter,
    titulo: "Wompi confirma el pago",
    detalle:
      "Espera el resultado del pago en esta página. Conserva la referencia y el comprobante para consultar cualquier novedad.",
  },
  {
    icono: IconoAntena,
    titulo: "Coordinamos por correo",
    detalle: `Una persona te contacta al correo que registraste dentro de las próximas ${HORAS_DE_ENTREGA} horas para coordinar la entrega o el envío del acceso.`,
  },
];

const DIAGNOSTICO = [
  {
    pregunta: "Pagué y no me llega nada. ¿Qué hago?",
    respuesta: `Escribe a ${CORREO_CONTACTO} con la referencia que quedó en la pantalla de pago aprobado, o con el comprobante de Wompi. Ese correo es el único canal de soporte y de entrega. Te contactaremos dentro de las ${HORAS_DE_ENTREGA} horas siguientes al pago para coordinar la entrega.`,
  },
  {
    pregunta: "¿Necesito equipos, un rack o un laboratorio?",
    respuesta:
      "No. Las prácticas se hacen con un simulador de topologías que corre en tu computador. Si quieres ponchar cable de verdad, en el primer curso decimos qué comprar y cuánto cuesta más o menos; es opcional.",
  },
  {
    pregunta: "¿Esto me sirve para presentar una certificación?",
    respuesta:
      "Cubre buena parte de los temas que se preguntan en las certificaciones de nivel asociado, pero no es un curso oficial, no incluye el examen ni simuladores de preguntas, y no lo respalda ningún fabricante.",
  },
  {
    pregunta: "¿Tengo que comprar todos los cursos?",
    respuesta:
      "No. Cada curso se paga una vez y por separado. Los más avanzados sí construyen sobre el contenido de los anteriores —lo dice el nivel requerido en la tarjeta de cada uno—, pero nadie te obliga a llevarlos en orden ni a comprarlos todos.",
  },
  {
    pregunta: "¿Hay clases en vivo?",
    respuesta:
      "No. El formato es video para avanzar a tu ritmo. El canal de soporte es el correo de contacto que aparece al final de esta página.",
  },
  {
    pregunta: "¿Cómo puedo pagar el curso?",
    respuesta:
      "Tarjeta de crédito o débito habilitada para compras por internet. El pago es único y se procesa con Wompi en una sola cuota.",
  },
];

export default function Pagina() {
  const [activo, setActivo] = useState<string | null>(null);
  const [comprando, setComprando] = useState<Plan | null>(null);

  const irAlCurso = useCallback((planId: string) => {
    setActivo(planId);
    const destino = document.getElementById(`curso-${planId}`);
    if (!destino) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    destino.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  }, []);

  return (
    <>
      <Header />
      <main>
        <Hero plans={PLANS} activo={activo} onSelect={irAlCurso} />
        <TrustBar plans={PLANS} />

        <section id="cursos" className="border-b-2 border-riel">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
            <div className="grid gap-4 lg:grid-cols-12">
              <div className="min-w-0 lg:col-span-7">
                <p className="serigrafia text-naranja">Los {PLANS.length} bloques</p>
                <h2 className="mt-3 text-3xl font-bold leading-tight sm:text-4xl">
                  Se montan en orden, pero se compran por separado.
                </h2>
              </div>
              <p className="min-w-0 self-end text-sm leading-relaxed text-apagado lg:col-span-5">
                Cada bloque es un curso completo con su propio precio. Compara módulos, horas de video, prácticas y conocimientos previos para elegir dónde empezar.
              </p>
            </div>

            <div className="mt-9 grid gap-5 lg:grid-cols-3">
              {PLANS.map((plan, indice) => (
                <PlanCard
                  key={plan.id}
                  plan={plan}
                  indice={indice}
                  activo={activo === plan.id}
                  onEnfocar={setActivo}
                  onComprar={setComprando}
                />
              ))}
            </div>
          </div>
        </section>

        <CintaPares />

        <section id="hoja" className="border-b-2 border-riel">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
            <div className="grid gap-4 lg:grid-cols-12">
              <div className="min-w-0 lg:col-span-7">
                <p className="serigrafia text-naranja">Hoja de referencia</p>
                <h2 className="mt-3 text-3xl font-bold leading-tight sm:text-4xl">
                  La tabla que termina pegada al lado del rack.
                </h2>
              </div>
              <p className="min-w-0 self-end text-sm leading-relaxed text-apagado lg:col-span-5">
                Máscaras, tamaño de bloque y hosts usables de /16 a /32, y los puertos que se
                preguntan todos los días en soporte. Imprímela: es gratis y no hay que comprar nada
                para usarla.
              </p>
            </div>

            <div className="mt-9 min-w-0">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <p className="font-datos text-xs text-apagado">Consulta libre / selecciona la tabla que necesitas</p>
                <button type="button" onClick={() => window.print()} className="rounded-md border border-rotulo px-4 py-2 text-sm">Imprimir referencia</button>
              </div>
              <TablaReferencia />
              <p className="mt-4 text-xs leading-5 text-apagado">Fuentes: <a className="underline" href="https://www.rfc-editor.org/rfc/rfc1918">RFC 1918</a>, <a className="underline" href="https://www.rfc-editor.org/rfc/rfc3021">RFC 3021</a> y <a className="underline" href="https://www.iana.org/assignments/service-names-port-numbers/service-names-port-numbers.xhtml">registro de puertos de IANA</a>. Los usos de cada subred son ejemplos de partida; dependen del diseño de tu red.</p>
            </div>
          </div>
        </section>

        <section className="border-b-2 border-riel bg-panel">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
            <p className="serigrafia text-naranja">Ruta hasta tu correo · 3 saltos</p>
            <h2 className="mt-3 max-w-2xl text-3xl font-bold leading-tight sm:text-4xl">
              Qué pasa entre que pagas y que ves la primera clase.
            </h2>

            <ol className="mt-9 grid gap-px bg-riel sm:grid-cols-3">
              {SALTOS.map((salto, indice) => {
                const Icono = salto.icono;
                return (
                  <li key={salto.titulo} className="min-w-0 bg-panel p-5">
                    <div className="flex items-center gap-3">
                      <span className="font-datos text-2xl text-naranja">{indice + 1}</span>
                      <Icono className="h-7 w-7 text-riel" />
                    </div>
                    <h3 className="mt-3 text-lg font-bold leading-tight">{salto.titulo}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-apagado">{salto.detalle}</p>
                  </li>
                );
              })}
            </ol>
          </div>
        </section>

        <section id="diagnostico" className="border-b-2 border-riel">
          <div className="mx-auto grid max-w-6xl gap-8 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-12">
            <div className="min-w-0 lg:col-span-4">
              <p className="serigrafia text-naranja">Diagnóstico rápido</p>
              <h2 className="mt-3 text-3xl font-bold leading-tight sm:text-4xl">
                Antes de escribir, mira acá.
              </h2>
              <div className="mt-5 flex items-center gap-3 text-riel">
                <IconoFirewall className="h-8 w-8" />
                <IconoSwitch className="h-8 w-8" />
                <IconoRouter className="h-8 w-8" />
              </div>
            </div>

            <div className="min-w-0 border-t-2 border-riel lg:col-span-8">
              {DIAGNOSTICO.map((item, indice) => (
                <details key={item.pregunta} className="group border-b-2 border-riel">
                  <summary className="flex cursor-pointer list-none items-start gap-3 py-4 text-base font-semibold text-rotulo">
                    <span className="font-datos text-sm text-naranja">
                      {String(indice + 1).padStart(2, "0")}
                    </span>
                    <span className="min-w-0 flex-1">{item.pregunta}</span>
                    <span className="font-datos text-sm text-apagado group-open:text-naranja">
                      {"[+]"}
                    </span>
                  </summary>
                  <p className="pb-5 pl-9 pr-2 text-sm leading-relaxed text-apagado">
                    {item.respuesta}
                  </p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <CintaPares rotulo="Fin del tendido" />
      </main>

      <Footer />

      {comprando ? <CheckoutPanel plan={comprando} onCerrar={() => setComprando(null)} /> : null}
    </>
  );
}
