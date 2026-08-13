# RedesLearn

Sitio de una página que vende tres cursos de redes de computadores con Wompi
integrado por API REST. Next.js 14 (App Router) + TypeScript + Tailwind 3.
Sin base de datos, sin login, sin correos transaccionales.

---

## Cómo se levanta

```bash
npm install
```

```bash
npm run dev
```

Queda en <http://localhost:3000>. Sin las llaves de `.env.local` la página se ve
completa y el checkout abre, pero `/api/wompi/acceptance` responde 502 y el pago
falla: eso es lo esperado.

No corras `npm run build` con el servidor de desarrollo levantado: pisa `.next` y
el dev server queda roto.

Todo corre nativo en el sistema operativo local. No hay `Dockerfile`,
`docker-compose.yml` ni ningún script que invoque `docker` o `wsl`.

El primer `npm run build` necesita internet, porque `next/font/google` descarga
Chakra Petch y Share Tech Mono durante el build.

---

## Qué no va al repositorio

Al repositorio va solo lo que se escribió a mano. El `.gitignore` deja fuera
`node_modules/`, `.next/`, las cachés y **los cuatro secretos**: `.env.local` se
queda en el computador, que es lo que usa `npm run dev`. `.env.example` sí se
sube, porque va sin valores reales.

En el hosting, las cuatro variables se cargan a mano en el panel del proveedor,
nunca en un archivo del repositorio, y después de cambiarlas hay que volver a
desplegar: `NEXT_PUBLIC_WOMPI_PUBLIC_KEY` se incrusta durante el build.

---

## Flujo de pago

1. **El comprador abre la bandeja** desde una tarjeta de curso.
   El navegador pide `GET /api/wompi/acceptance`, que devuelve **solo los
   permalinks** de los dos contratos de Wompi (reglamento y autorización de
   datos). Los tokens de aceptación no salen del servidor: caducan a la hora y se
   vuelven a pedir en el momento de cobrar.

2. **Si paga con tarjeta**, el número y el CVC se tokenizan **desde el navegador**
   contra `POST {base}/tokens/cards` con la llave pública. Nunca pasan por
   nuestro servidor ni por nuestros logs: eso es lo que deja el proyecto fuera
   del alcance pesado de PCI DSS. No muevas esa llamada al backend.

3. **`POST /api/wompi/pay`** recibe la referencia, el nombre, el correo, el
   método y el token (o el celular de Nequi). El servidor:
   - rechaza con 400 si `acceptedTerms !== true`;
   - deriva el plan **desde la referencia** y calcula el monto (`priceCOP * 100`).
     El monto que manda el navegador no existe: no hay forma de que el cliente
     cambie el precio;
   - pide los tokens de aceptación frescos;
   - firma con `sha256(referencia + centavos + "COP" + WOMPI_INTEGRITY_SECRET)`;
   - crea la transacción y devuelve `id` y `status`.

4. **Mientras está en `PENDING`**, el navegador consulta
   `GET /api/wompi/status/[id]` cada 2500 ms, máximo 5 minutos. Ese estado es
   **cosmético**. Si se agota el tiempo no se dice que falló: se dice que sigue
   en proceso. El sondeo muere si el comprador cierra la bandeja.

5. **`POST /api/wompi/webhook` es la única fuente de verdad.** Verifica la firma
   del evento (`sha256(valores de signature.properties + timestamp + secreto)`,
   comparada con `timingSafeEqual`), responde 401 si no cuadra, ignora las
   referencias que no empiecen por `rdl-` y, si el estado es `APPROVED`, escribe
   una línea `[VENTA PAGADA]` en el log con curso, referencia, id, correo, monto
   y medio de pago. **No manda ningún correo.**

**La referencia** es `rdl-<idPlan>-<timestamp>`. Se parsea desde la derecha
porque el id del plan lleva guiones: lo único fijo es que el último segmento es
numérico y el primero es el prefijo. El correo del comprador no cabe ahí (Wompi
exige la referencia alfanumérica): viaja como `customer_email` y vuelve intacto
en el webhook.

**El ambiente se deduce de la llave pública**: `pub_test_` → sandbox, cualquier
otra cosa → producción. No hay variable de ambiente para eso.

**Aviso sobre el webhook**: un comercio de Wompi tiene **una sola** URL de
eventos. Si varios proyectos comparten comercio, cada webhook descarta lo que no
lleva su prefijo y solo uno registra su venta. Usa un comercio por proyecto.

---

## Decisiones de diseño

**Dirección**: bastidor de rack a media luz. La página es el frente de un rack de
19″: chapas oscuras, rótulos serigrafiados, tornillos de riel y radio 0.

- **Paleta**: `rack #141A18` (fondo), `panel #1E2724` (chapas), `riel #2C3733`
  (bordes), `rotulo #E6E3D8` (texto), `apagado #93A09A` (secundario),
  `naranja #F26B21` (acento: el par naranja del T568B) y `link #4FC27A` (LED de
  enlace). `parazul` y `parcafe` existen solo para la cinta de pares.
  La regla de contraste, con los valores medidos, está comentada en
  `tailwind.config.ts`: cuando el naranja o el verde son **fondo**, el texto
  encima va en `rack`, nunca en `rotulo`.
- **Tipografías**: Chakra Petch (display y cuerpo, con el bisel de los rótulos de
  panel) y Share Tech Mono (todos los datos: precios, prefijos, máscaras,
  referencias, tiempos).
- **Motivo firma**: el **patch panel de 24 puertos** del hero. No es decoración:
  hay un puerto por cada módulo de los cursos (6 + 8 + 10 = 24), agrupados en
  bloques rotulados, y tocar un bloque lleva a ese curso. Si mañana un curso
  cambia de módulos, el panel cambia solo — nada en el código asume tres planes
  ni un número fijo de puertos.
- **Animación**: al cargar, los LED de enlace sincronizan de izquierda a derecha
  con 34 ms de diferencia entre puertos (~0,8 s en total) y **terminan todos en
  link**, que es exactamente lo que afirma el rótulo `24/24 enlaces` al lado.
  Con `prefers-reduced-motion: reduce` no hay animación: aparecen ya encendidos.
- **Separador de secciones**: la cinta del cable UTP abierta pin por pin en el
  orden **T568B**, con los pares blanco/color rayados de verdad (mitad marfil,
  mitad color). Lleva `role="img"` con el código completo en el `aria-label`.
- **Checkout**: una **bandeja de conexión** que sube desde abajo, con rieles y
  tornillos a lado y lado. `role="dialog"`, `aria-modal="true"`, cierra con
  Escape, bloquea el scroll del fondo y enfoca el primer campo.
- **Nomenclatura**: bloque, puerto, rotulado, enlace, ruta de pago. Las fases del
  checkout son *negociando enlace*, *enlace establecido*, *enlace caído* y *sin
  respuesta*. Un mismo objeto se llama igual en el hero, en las tarjetas y en la
  bandeja.
- **Iconos**: SVG hechos a mano con polígonos (RJ45, puerto de panel, router,
  switch, firewall, par trenzado, rack, antena). Sin librerías, sin emojis.
- **Mientras se procesa el pago** se muestra el **tiempo transcurrido**, no una
  barra de progreso: no hay forma de saber cuánto falta.

Las tres tarjetas se diferencian por datos verificables —módulos, horas de video,
prácticas, punto de partida y equipo necesario—, no por un sticker. El campo
`popular` solo pinta un rótulo descriptivo (*el punto medio*) y el color del
riel.

---

## Estructura

```
app/
  layout.tsx                     fuentes + metadata es_CO
  globals.css                    keyframes y utilidades cortas
  page.tsx                       arma la landing y abre la bandeja
  api/wompi/acceptance/route.ts  GET  permalinks de los contratos
  api/wompi/pay/route.ts         POST crea la transacción
  api/wompi/status/[id]/route.ts GET  estado mientras el cliente espera
  api/wompi/webhook/route.ts     POST confirmación de Wompi
components/
  Header  Hero  TrustBar  PlanCard  CheckoutPanel  Footer
  PatchPanel        la pieza firma
  TablaReferencia   la hoja de subredes y puertos
  CintaPares        el separador T568B
  Iconos            los SVG de polígonos
lib/
  contacto.ts     correo de soporte y horas de entrega
  plans.ts        catálogo y formatCOP
  redes.ts        datos de la hoja de referencia
  orders.ts       construir y parsear la referencia
  wompi.ts        firma de integridad y verificación del webhook (node:crypto)
  wompi-env.ts    wompiBaseUrl — sin crypto, para que no entre al bundle del cliente
  wompi-api.ts    servidor: tokens de aceptación, crear y consultar transacción
  wompi-client.ts navegador: tokenizar tarjeta y formatear campos
```

El correo de contacto **no es variable de entorno**: es información pública y
vive en `lib/contacto.ts`, de donde lo leen el footer, el diagnóstico y la
pantalla de enlace establecido.

---

## Pendientes reales antes de vender

1. **Grabar el contenido.** Los 24 módulos son un temario, no videos. Hoy no
   existe nada que entregar.
2. **La entrega es manual.** Nadie manda un correo automático. El vendedor se
   entera de la venta por el panel de Wompi (o por la línea `[VENTA PAGADA]` del
   log) y escribe él mismo el acceso, dentro de las 24 horas que promete la
   página. Si eso cambia, hay que cambiar el texto de la página también.
3. **El `Set` del webhook no persiste** y el log se pierde al reiniciar. Con
   varias instancias del servidor, la línea de venta puede repetirse. Para algo
   serio hace falta una base de datos, que aquí no existe a propósito.
4. **Llaves de producción.** Hoy todo está pensado para sandbox. Al cambiar a
   `pub_prod_` se cobra plata de verdad desde el primer clic. Las cuatro se
   cargan en el panel del proveedor de hosting, nunca en un archivo del
   repositorio, y hay que volver a desplegar después de cambiarlas.
   Si el proveedor es Vercel, el *Framework Preset* del proyecto tiene que decir
   **Next.js**. Con *Other* el build pasa pero el despliegue falla con
   `No Output Directory named "public" found`, y las rutas de `/api/wompi/*` no se
   publican: la página se vería y el pago no funcionaría.
5. **Registrar la URL de eventos** en el panel de Wompi apuntando a
   `https://TU-DOMINIO/api/wompi/webhook`, con un comercio propio para este
   proyecto.
6. **Verificar la firma de integridad** contra la documentación vigente de Wompi
   antes de producción: si cambia el orden de los campos, la transacción se
   rechaza con un error poco descriptivo.
7. **Revisar con un abogado**: el derecho de retracto y la reversión de pago del
   Estatuto del Consumidor (Ley 1480 de 2011) aplicados a contenido digital, y la
   política de tratamiento de datos personales de la Ley 1581 de 2012. Hoy la
   página no promete ni niega devoluciones: dice que escribas al correo.
8. **Revisar los datos de la hoja de referencia** antes de publicar. Las máscaras
   y los hosts usables son aritmética y están verificados; las notas de los
   puertos son criterio y conviene que las lea alguien más.

---

## Qué NO tiene este proyecto, a propósito

Base de datos, login, carrito, panel de administración, tests, i18n, tema claro,
PSE, envío de correos y entrega automatizada. Buscar `resend` en el proyecto no
devuelve nada y no hay ninguna dependencia de correo en `package.json`.

El soporte y la entrega pasan por un correo de contacto y por el panel de Wompi.
Es manual a propósito: mientras las ventas se cuenten con los dedos, un canal que
el dueño ya sabe usar vale más que una integración que hay que mantener, verificar
dominio y vigilar cuando falla en silencio.
