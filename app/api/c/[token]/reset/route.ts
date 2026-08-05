import { NextRequest, NextResponse } from "next/server";
import { resetCamp } from "@/lib/store";
import { adminEnabled, adminKeyMatches } from "@/lib/admin";

export const dynamic = "force-dynamic";

// POST /api/c/<token>/reset — clear all attendees + photos for this camp.
// Requires the admin key via `x-admin-key` header or `{ "key": "..." }` body.
export async function POST(req: NextRequest, { params }: { params: { token: string } }) {
  if (!adminEnabled()) {
    return NextResponse.json(
      { error: "Reset is disabled — set CAMP_ADMIN_KEY on the server first." },
      { status: 503 }
    );
  }

  const body = (await req.json().catch(() => ({}))) as { key?: string };
  const provided = req.headers.get("x-admin-key") || body.key || "";
  if (!adminKeyMatches(provided)) {
    return NextResponse.json({ error: "Wrong admin key." }, { status: 401 });
  }

  const result = await resetCamp(params.token);
  return NextResponse.json({ ok: true, ...result });
}
