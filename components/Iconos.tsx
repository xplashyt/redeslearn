interface PropsIcono {
  className?: string;
}

const base = "shrink-0";

/** Conector RJ45 visto de frente: ventana, ocho pines y la pestaña abajo. Es la marca. */
export function IconoRJ45({ className = "h-6 w-6" }: PropsIcono) {
  return (
    <svg viewBox="0 0 24 24" className={`${base} ${className}`} fill="currentColor" aria-hidden="true">
      <path
        fillRule="evenodd"
        d="M3 5H21V19H15V22H9V19H3Z M5 7H19V13H5Z M6 8H6.9V12H6Z M7.6 8H8.5V12H7.6Z M9.2 8H10.1V12H9.2Z M10.8 8H11.7V12H10.8Z M12.4 8H13.3V12H12.4Z M14 8H14.9V12H14Z M15.6 8H16.5V12H15.6Z M17.2 8H18.1V12H17.2Z"
      />
    </svg>
  );
}

/** Puerto del patch panel: hueco con la muesca del keying arriba. */
export function IconoPuerto({ className = "h-6 w-6" }: PropsIcono) {
  return (
    <svg viewBox="0 0 24 24" className={`${base} ${className}`} fill="currentColor" aria-hidden="true">
      <path fillRule="evenodd" d="M3 6H21V18H3Z M6 9H18V15H6Z M10 9H14V11.4H10Z" />
      <path d="M4.4 7.2H5.6V8.4H4.4Z M18.4 15.6H19.6V16.8H18.4Z" />
    </svg>
  );
}

/** Router: el disco con las cuatro flechas del diagrama de siempre. */
export function IconoRouter({ className = "h-6 w-6" }: PropsIcono) {
  return (
    <svg viewBox="0 0 24 24" className={`${base} ${className}`} fill="currentColor" aria-hidden="true">
      {/* La flecha es un hueco del propio glifo: así funciona sobre cualquier superficie. */}
      <path
        fillRule="evenodd"
        d="M2 9L12 4L22 9L12 14Z M8 8.6L10.6 7.2V8.2H14V9.4H10.6V10.4Z"
        opacity="0.55"
      />
      <path d="M2 9V13L12 18L22 13V9L12 14Z" />
    </svg>
  );
}

/** Switch: la caja plana del diagrama, con las flechas de ida y vuelta. */
export function IconoSwitch({ className = "h-6 w-6" }: PropsIcono) {
  return (
    <svg viewBox="0 0 24 24" className={`${base} ${className}`} fill="currentColor" aria-hidden="true">
      <path d="M3 10L9 5H21L15 10Z" opacity="0.55" />
      <path fillRule="evenodd" d="M3 10H15V16H3Z M5.5 12H10V11L12.5 12.7L10 14.4V13.4H5.5Z" />
      <path d="M15 10L21 5V11L15 16Z" opacity="0.8" />
    </svg>
  );
}

/** Firewall: el muro de ladrillos, tal cual lo dibuja cualquier diagrama de red. */
export function IconoFirewall({ className = "h-6 w-6" }: PropsIcono) {
  return (
    <svg viewBox="0 0 24 24" className={`${base} ${className}`} fill="currentColor" aria-hidden="true">
      <path d="M3 5H11.4V9.3H3Z M12.6 5H21V9.3H12.6Z" />
      <path d="M3 9.9H6.6V14.2H3Z M7.8 9.9H16.2V14.2H7.8Z M17.4 9.9H21V14.2H17.4Z" />
      <path d="M3 14.8H11.4V19.1H3Z M12.6 14.8H21V19.1H12.6Z" />
    </svg>
  );
}

/** Par trenzado: los dos hilos cruzándose. */
export function IconoPar({ className = "h-6 w-6" }: PropsIcono) {
  return (
    <svg viewBox="0 0 24 24" className={`${base} ${className}`} fill="none" aria-hidden="true">
      <path d="M2 8L7 16L12 8L17 16L22 8" stroke="currentColor" strokeWidth="2.2" />
      <path d="M2 16L7 8L12 16L17 8L22 16" stroke="currentColor" strokeWidth="2.2" opacity="0.5" />
    </svg>
  );
}

/** Bastidor de 19 pulgadas con tres unidades montadas. */
export function IconoRack({ className = "h-6 w-6" }: PropsIcono) {
  return (
    <svg viewBox="0 0 24 24" className={`${base} ${className}`} fill="currentColor" aria-hidden="true">
      <path fillRule="evenodd" d="M4 3H20V21H4Z M6 5H18V19H6Z" />
      <path d="M6.8 6.4H17.2V8.6H6.8Z M6.8 10.4H17.2V12.6H6.8Z M6.8 14.4H17.2V16.6H6.8Z" />
    </svg>
  );
}

/** Antena sectorial: mástil y lóbulos. */
export function IconoAntena({ className = "h-6 w-6" }: PropsIcono) {
  return (
    <svg viewBox="0 0 24 24" className={`${base} ${className}`} fill="currentColor" aria-hidden="true">
      <path d="M11 9H13V21H11Z" />
      <path d="M8.4 3.6L10 5.2L8.9 7L10.4 8.4L8.9 9.9L6.9 7.6Z" />
      <path d="M15.6 3.6L14 5.2L15.1 7L13.6 8.4L15.1 9.9L17.1 7.6Z" />
      <path d="M10.6 5.6H13.4V8.4H10.6Z" />
    </svg>
  );
}

/** Etiqueta duplicada: copiar la referencia. */
export function IconoCopiar({ className = "h-4 w-4" }: PropsIcono) {
  return (
    <svg viewBox="0 0 24 24" className={`${base} ${className}`} fill="currentColor" aria-hidden="true">
      <path fillRule="evenodd" d="M8 2H22V16H8Z M10 4H20V14H10Z" />
      <path fillRule="evenodd" d="M2 8H16V22H2Z M4 10H14V20H4Z" />
    </svg>
  );
}

export function IconoCerrar({ className = "h-4 w-4" }: PropsIcono) {
  return (
    <svg viewBox="0 0 24 24" className={`${base} ${className}`} fill="currentColor" aria-hidden="true">
      <path d="M5 7L7 5L12 10L17 5L19 7L14 12L19 17L17 19L12 14L7 19L5 17L10 12Z" />
    </svg>
  );
}
