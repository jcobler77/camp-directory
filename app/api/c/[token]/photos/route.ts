import { NextRequest, NextResponse } from "next/server";
import { getCamp, mutateCamp, saveMedia, newId } from "@/lib/store";
import { decodeDataUrl } from "@/lib/media";
import { claimCookie } from "../people/route";
import type { WallPhoto } from "@/lib/types";

export const dynamic = "force-dynamic";

// GET /api/c/<token>/photos — the shared photo roll, newest first
export async function GET(_req: NextRequest, { params }: { params: { token: string } }) {
  const camp = await getCamp(params.token);
  const photos = [...camp.photos]
    .sort((a, b) => b.createdAt - a.createdAt)
    .map((ph) => ({ id: ph.id, by: ph.by, media: ph.media }));
  return NextResponse.json({ photos });
}

// POST /api/c/<token>/photos — add to the shared roll
export async function POST(req: NextRequest, { params }: { params: { token: string } }) {
  const body = await req.json().catch(() => null);
  if (!body) return NextResponse.json({ error: "Invalid body" }, { status: 400 });

  const buf = decodeDataUrl(body.photo);
  if (!buf) return NextResponse.json({ error: "A photo is required." }, { status: 400 });

  // Attribute the upload to the caller's own record when we can.
  const claim = req.cookies.get(claimCookie(params.token))?.value || "";
  const [claimedId] = claim.split(":");

  const media = await saveMedia(buf, "1024");

  const photo: WallPhoto = await mutateCamp(params.token, (camp) => {
    const me = camp.people.find((p) => p.id === claimedId);
    const by = me ? shortName(me.name) : String(body.by || "").trim() || "A camper";
    const ph: WallPhoto = { id: newId(), by, media, createdAt: Date.now() };
    camp.photos.push(ph);
    return ph;
  });

  return NextResponse.json({ photo: { id: photo.id, by: photo.by, media: photo.media } });
}

function shortName(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length < 2) return parts[0] || "A camper";
  return `${parts[0]} ${parts[parts.length - 1][0]}.`;
}
