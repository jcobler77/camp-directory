import { NextRequest, NextResponse } from "next/server";
import { adminEnabled, adminKeyMatches } from "@/lib/admin";

export const dynamic = "force-dynamic";

// POST /api/c/<token>/admin/verify — check an admin key so the client can
// enable admin controls. 503 when admin is disabled, 401 on a wrong key.
export async function POST(req: NextRequest) {
  if (!adminEnabled()) {
    return NextResponse.json(
      { error: "Admin is disabled — set CAMP_ADMIN_KEY on the server first." },
      { status: 503 }
    );
  }
  const body = (await req.json().catch(() => ({}))) as { key?: string };
  const provided = req.headers.get("x-admin-key") || body.key || "";
  if (!adminKeyMatches(provided)) {
    return NextResponse.json({ error: "Wrong admin key." }, { status: 401 });
  }
  return NextResponse.json({ ok: true });
}
