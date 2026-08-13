import { NextResponse } from "next/server";
import { getAcceptanceTokens } from "@/lib/wompi-api";

export const runtime = "nodejs";
// Sin esto Next intenta prerenderizar la ruta en el build, cuando todavía no hay llaves.
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const tokens = await getAcceptanceTokens();
    // Al navegador solo le viajan los permalinks: los tokens caducan a la hora
    // y se vuelven a pedir en el servidor en el momento de cobrar.
    return NextResponse.json({
      terminos: tokens.permalinkTerminos,
      datos: tokens.permalinkDatos,
    });
  } catch (error) {
    console.error("[acceptance]", error);
    return NextResponse.json({ error: "No se pudieron leer los contratos." }, { status: 502 });
  }
}
