export function wompiBaseUrl(publicKey: string): string {
  if (!publicKey) throw new Error("Falta configurar NEXT_PUBLIC_WOMPI_PUBLIC_KEY en el comercio.");
  return publicKey.startsWith("pub_test_") ? "https://sandbox.wompi.co/v1" : "https://production.wompi.co/v1";
}
