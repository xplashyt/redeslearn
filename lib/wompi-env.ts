/**
 * Este archivo no importa node:crypto a propósito: lo usa también el navegador
 * (wompi-client) y meter crypto aquí arrastraría el módulo al bundle del cliente.
 */
export function wompiBaseUrl(publicKey: string): string {
  return publicKey.startsWith("pub_test_")
    ? "https://sandbox.wompi.co/v1"
    : "https://production.wompi.co/v1";
}

export function publicKeyOrThrow(): string {
  // Next reemplaza esta expresión completa en tiempo de build, por eso va literal.
  const key = process.env.NEXT_PUBLIC_WOMPI_PUBLIC_KEY;
  if (!key) {
    throw new Error(
      "Falta NEXT_PUBLIC_WOMPI_PUBLIC_KEY. Cópiala del panel de Wompi a .env.local y reinicia el servidor.",
    );
  }
  return key;
}
