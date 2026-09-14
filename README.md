# RedesLearn

Sitio de una página con siete cursos en video, pago único y checkout propio con tarjeta mediante la API REST de Wompi. Actualizado según PROMPT-PLANTILLA.md. Next.js 14.2.35, React 18.3.1, TypeScript 5.5 y Tailwind 3.4.

## Ejecutar en Windows, macOS o Linux

Todo se ejecuta con Node/npm nativos del equipo.

```sh
npm install
npm run dev
```

Detén el servidor de desarrollo antes de compilar: ambos usan la carpeta .next.

```sh
npm run build
npx tsc --noEmit
npm run start
```

La página se puede revisar sin llaves. En ese caso los contratos y el cifrado responden 503 con un mensaje de configuración legible; el botón de pagar permanece deshabilitado.

## Configuración de Wompi

.env.example y .env.local contienen exactamente cuatro asignaciones vacías, sin comentarios. Las cuatro llaves se obtienen en el panel de Wompi y deben pertenecer al mismo comercio y ambiente:

- NEXT_PUBLIC_WOMPI_PUBLIC_KEY: llave pública del comercio.
- WOMPI_PRIVATE_KEY: llave privada, solo en el servidor.
- WOMPI_INTEGRITY_SECRET: secreto para firmar montos y referencias.
- WOMPI_EVENTS_SECRET: secreto para verificar eventos entrantes.

El prefijo pub_test_ selecciona sandbox. Para cobrar tarjetas reales usa las cuatro llaves de producción. No hay otra variable de ambiente. El correo de soporte y las 24 horas previstas para contactar al comprador están centralizados en lib/contacto.ts.

En el hosting, carga las variables en su panel y vuelve a desplegar: la llave NEXT_PUBLIC se incorpora al JavaScript durante la compilación. .env.local nunca se sube al repositorio; .gitignore también excluye dependencias, compilaciones y archivos generados.

Configura la URL de eventos del comercio en tu dominio, con la ruta /api/wompi/webhook. **Un comercio de Wompi por proyecto**: cada comercio tiene una sola URL de eventos. Este proyecto solo registra ventas de sus referencias rdl-. Compartir comercio entre varios sitios deja a los demás sin su confirmación.

## Recorrido del pago

1. Se abre una bandeja inferior accesible: cinco campos (correo, titular, número, vencimiento y CVC), aceptación y pago. Escape cierra, el fondo queda inerte, el foco empieza en correo y vuelve al botón al cerrar.
2. /api/wompi/acceptance muestra solamente los enlaces de los contratos. El servidor usa GET /merchants/info con x-merchant-public-key; los tokens nunca se entregan al navegador.
3. El navegador pide /api/wompi/tokenization-key. El servidor consulta la llave pública de cifrado con un tiempo máximo de 15 segundos y sin caché. Esto evita la consulta de esa llave directamente desde el navegador y su problema de CORS.
4. La tarjeta se cifra como JWE RSA-OAEP-256 + A256GCM con Web Crypto. El POST /tokens/cards va directamente del navegador a Wompi. El número y CVC no se envían al servidor del sitio. Este diseño por sí solo no certifica cumplimiento de PCI DSS.
5. /api/wompi/pay recibe referencia, token, titular, correo y aceptación. Ignora cualquier monto del cliente: busca el curso en el catálogo y calcula priceCOP * 100 en COP. Solo crea pagos CARD, en una cuota; vuelve a obtener tokens de aceptación justo antes del cobro.
6. El navegador consulta estados PENDING cada 2.500 ms, durante un máximo de cinco minutos. Cerrar cancela las consultas. Esta pantalla es informativa: la venta solo se registra al recibir un webhook válido.
7. El webhook compara el checksum con timingSafeEqual y valida referencia, curso, monto, moneda y medio. Para APPROVED escribe una línea [VENTA PAGADA] con curso, referencia, transacción, correo, monto y medio. Firma incorrecta: 401. Firma correcta: 200, incluso si se ignora el evento.
8. La pantalla aprobada muestra correo, referencia, ID y contacto de soporte, permite copiar la referencia y abre un correo con esa referencia en el asunto. El vendedor revisa el panel de Wompi y contacta personalmente al comprador para coordinar entrega o acceso dentro de las horas indicadas. No se envían correos automáticos desde el sitio.

Las referencias siguen rdl-<idPlan>-<timestamp> y se leen desde la derecha. Los IDs de planes también tienen el prefijo, por ejemplo rdl-rdl-entrada-1789349000000. Los precios son 4.000, 10.000, 25.000, 69.900, 100.000, 150.000 y 494.000 COP; el curso de 69.900 es el destacado. El resto de la interfaz se deriva del catálogo.

## Mensajes y pagos sin confirmar

- DECLINED es un rechazo en la ruta de pago. ERROR es un fallo de procesamiento. Ambos conservan íntegro status_message. Los textos de validación anidados se extraen y deduplican; el diagnóstico conserva la estructura y oculta campos de tarjeta y secretos.
- WS05 o «por motivos de seguridad» muestra «Pago rechazado por seguridad». No demuestra falta de fondos ni confirma fraude. La interfaz permite corregir datos o probar una vez con otra tarjeta y ofrece soporte con la referencia.
- «La transacción fue rechazada (Sandbox)» se presenta como un rechazo simulado. No se confunde con incompatibilidad de ambiente. Esta última solo se muestra cuando Wompi indica expresamente que la tarjeta no está admitida en sandbox, como ocurre con una tarjeta real en pruebas.
- Un error de red al crear el pago deja el resultado sin confirmar; no se afirma que no hubo cobro ni se reintenta automáticamente. Si hay ID se puede consultar el estado. Sin ID, el comprador debe pedir a soporte una consulta por referencia en el panel de Wompi antes de repetir. El intento pendiente se conserva en memoria y en el almacenamiento de la pestaña, sin datos de tarjeta ni token.
- No se añaden recopilación de huellas del dispositivo, señales de riesgo ni avisos antifraude salientes. Los avisos concretos de Wompi permanecen visibles. El webhook entrante firmado sigue confirmando pagos.

## Diseño y contenido

Laboratorio de redes claro: aluminio #EDF3F1, blanco #FFFFFF, riel #C1D3CE, tinta #173D36, naranja #A53D17 y verde #176B5B. Chakra Petch para títulos y texto; Share Tech Mono para datos. El bastidor representa un puerto por módulo y permite navegar al curso. El separador reproduce los pares T568B; las tarjetas muestran módulos, horas, prácticas y equipo. El encendido de enlaces termina en menos de un segundo.

Objetos de referencia: rack, switch, router, RJ45, cable UTP, ponchadora, probador, panel de parcheo, etiquetas, VLAN, subredes y tabla de rutas. Hoja imprimible de subredes y puertos con fuentes RFC e IANA. Se conserva el contacto público que ya existía.

El fondo del checkout se bloquea y sus cinco campos quedan asociados a etiquetas. Los estilos respetan prefers-reduced-motion. La hoja de referencia mantiene su propio desplazamiento horizontal en pantallas pequeñas. El sitio incluye propuesta, público, hechos, catálogo, hoja útil, compra y entrega, preguntas frecuentes, soporte y aviso legal, sin testimonios ni cifras de clientes inventados.

## Verificación local realizada

- npm install y npm run build: correctos en ambos proyectos por separado.
- npx tsc --noEmit: correcto con strict: true.
- Navegador real: vistas de 360 y 1440 px, sin desbordamiento horizontal; cinco campos, foco inicial en correo, cierre con Escape y restauración del desplazamiento. Sin avisos de hidratación.
- Respuestas simuladas locales en navegador: aceptación y datos completos habilitan el botón; correo inválido, tarjeta incompleta o términos sin aceptar lo mantienen deshabilitado. Pantallas de aprobado, rechazo simulado, WS05, incompatibilidad de ambiente y conexión incierta verificadas por separado en cada sitio. Copia de referencia y asunto del enlace de soporte comprobados.
- Simulación local de API: JWE generado y descifrado con autenticación correcta; monto alterado ignorado; falta de aceptación rechazada antes de llamar a Wompi; mensajes anidados deduplicados; firmas válidas, inválidas y duplicadas verificadas; monto, moneda y referencias ajenas ignorados. El sondeo dejó de recibir consultas después de cerrar ambos checkouts.
- Las simulaciones no realizaron pagos ni llamadas reales a Wompi. Sus IDs usan fixture-local-01 o local-transaction-01 y no son transacciones de sandbox.
- **Prueba real de sandbox pendiente**: los archivos originales solo contenían placeholders, no llaves válidas. No hay referencias ni IDs reales que reportar. Debe comprobarse contratos → llave de cifrado → tokenización → creación → consulta hasta APPROVED y DECLINED con las llaves autorizadas de cada proyecto.
- Servidores temporales detenidos al terminar. Cambios únicamente locales; no se desplegó una versión publicada.

## Pendientes antes de vender

1. Confirmar o grabar el contenido de los siete cursos y validar el temario, duración, módulos, prácticas y requisitos que venían en el catálogo. No hay videos incluidos en este código.
2. Confirmar que el correo de soporte existe y que se puede cumplir el plazo de contacto. La revisión de ventas en Wompi y la entrega son manuales.
3. Completar la prueba real de sandbox por proyecto. No usar tarjetas reales con llaves de pruebas.
4. Considerar que el Set del webhook no persiste, el log puede perderse al reiniciar y no hay garantía de deduplicación entre varias instancias.
5. Revisar con asesoría legal el derecho de retracto y reversión de pago para contenido digital de la Ley 1480, y la política de datos de la Ley 1581, antes de vender.
6. Configurar comercio, webhook y llaves de producción en el hosting. Volver a desplegar en Vercel si ese es el proveedor del sitio y comprobar la URL publicada. La versión local no acredita una corrección publicada ni un pago real aprobado.

## Documentación consultada

- [Tokenización de tarjetas](https://docs.wompi.co/docs/colombia/metodos-de-pago/)
- [Tokens de aceptación](https://docs.wompi.co/docs/colombia/tokens-de-aceptacion/)
- [Transacciones](https://docs.wompi.co/docs/colombia/transacciones/)
- [Datos de prueba de sandbox](https://docs.wompi.co/docs/colombia/datos-de-prueba-en-sandbox/)
