import { NextResponse } from "next/server";
import { getTokenizationKey, errorResult } from "@/lib/wompi-api";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    return NextResponse.json({ publicKey: await getTokenizationKey() }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    const result = errorResult(error);
    return NextResponse.json(result.body, { status: result.status, headers: { "Cache-Control": "no-store" } });
  }
}
