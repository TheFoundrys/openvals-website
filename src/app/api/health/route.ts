import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

/** Answers as long as this copy of the website is running. Used by deploy/rolling-restart.sh and monitoring */
export function GET() {
  return NextResponse.json({ status: "ok" }, { headers: { "Cache-Control": "no-store" } });
}
