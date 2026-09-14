import { NextResponse } from "next/server";
import { getAcceptanceTokens, errorResult } from "@/lib/wompi-api";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const tokens = await getAcceptanceTokens();
    return NextResponse.json({ terms: tokens.presigned_acceptance.permalink, personalData: tokens.presigned_personal_data_auth.permalink }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    const result = errorResult(error);
    return NextResponse.json(result.body, { status: result.status, headers: { "Cache-Control": "no-store" } });
  }
}
