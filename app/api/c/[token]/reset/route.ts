import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { resetCamp } from "@/lib/store";

export const dynamic = "force-dynamic";

// Constant-time compare of the supplied key against CAMP_ADMIN_KEY.
function keyMatches(provided: string): boolean {
  const expected = process.env.CAMP_ADMIN_KEY || "";
  if (!expected) return false;
  const a = Buffer.from(provided);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

// POST /api/c/<token>/reset — clear all attendees + photos for this camp.
// Requires the admin key via `x-admin-key` header or `{ "key": "..." }` body.
export async function POST(req: NextRequest, { params }: { params: { token: string } }) {
  if (!process.env.CAMP_ADMIN_KEY) {
    return NextResponse.json(
      { error: "Reset is disabled — set CAMP_ADMIN_KEY on the server first." },
      { status: 503 }
    );
  }

  const body = (await req.json().catch(() => ({}))) as { key?: string };
  const provided = req.headers.get("x-admin-key") || body.key || "";
  if (!keyMatches(String(provided))) {
    return NextResponse.json({ error: "Wrong admin key." }, { status: 401 });
  }

  const result = await resetCamp(params.token);
  return NextResponse.json({ ok: true, ...result });
}
