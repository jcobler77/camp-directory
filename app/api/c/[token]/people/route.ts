import { NextRequest, NextResponse } from "next/server";
import { getCamp, mutateCamp, newId, newToken, toPublic } from "@/lib/store";
import { saveMedia } from "@/lib/store";
import { decodeDataUrl } from "@/lib/media";
import { geocodeCity } from "@/lib/geocode";
import type { Person } from "@/lib/types";

export const dynamic = "force-dynamic";

// GET /api/c/<token>/people — the roster + who the caller is + organizer flag
export async function GET(req: NextRequest, { params }: { params: { token: string } }) {
  const camp = await getCamp(params.token);
  const claim = req.cookies.get(claimCookie(params.token))?.value || "";
  const [claimedId] = claim.split(":");

  return NextResponse.json({
    camp: { name: camp.name, dateLabel: camp.dateLabel },
    people: camp.people.map((p) => toPublic(camp, p)),
    schedule: camp.schedule,
    photos: camp.photos.map((ph) => ({ id: ph.id, by: ph.by, media: ph.media })),
    missing: camp.missing,
    meId: camp.people.find((p) => p.id === claimedId) ? claimedId : null,
    isOrganizer: isOrganizer(req, camp.organizers),
  });
}

// POST /api/c/<token>/people — join the directory
export async function POST(req: NextRequest, { params }: { params: { token: string } }) {
  const body = await req.json().catch(() => null);
  if (!body) return NextResponse.json({ error: "Invalid body" }, { status: 400 });

  const name = String(body.name || "").trim();
  const phone = String(body.phone || "").trim();
  const email = String(body.email || "").trim();
  const instagram = String(body.instagram || "").trim().replace(/^@/, "");

  // Server-side mirror of the join validation.
  const photoBuf = decodeDataUrl(body.photo);
  const thumbBuf = decodeDataUrl(body.photoThumb);
  if (!photoBuf) return NextResponse.json({ error: "A photo is required — it's the whole point." }, { status: 400 });
  if (!name) return NextResponse.json({ error: "We need your name." }, { status: 400 });
  if (!phone && !email && !instagram)
    return NextResponse.json({ error: "Add at least one way to reach you." }, { status: 400 });

  const city = String(body.city || "").trim();
  const coords = city ? await geocodeCity(city) : null;

  const photoKey = await saveMedia(photoBuf, "1024");
  const thumbKey = thumbBuf ? await saveMedia(thumbBuf, "256") : photoKey;

  const id = newId();
  const claimToken = newToken();

  const spouseName = String(body.spouse || "").trim();

  const person: Person = {
    id,
    name,
    church: String(body.church || "").trim(),
    city,
    phone,
    email,
    instagram,
    spouseId: null,
    pendingSpouseName: spouseName || null,
    lat: coords ? coords.lat : null,
    lng: coords ? coords.lng : null,
    photo: photoKey,
    photoThumb: thumbKey,
    claimToken,
    createdAt: Date.now(),
  };

  await mutateCamp(params.token, (camp) => {
    // Newest first, matching the prototype's unshift.
    camp.people.unshift(person);
    linkSpouse(camp, person);
  });

  const res = NextResponse.json({ id });
  res.cookies.set(claimCookie(params.token), `${id}:${claimToken}`, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
  });
  return res;
}

// ---- helpers shared by the people routes -----------------------------------

export function claimCookie(token: string) {
  return "camp_claim_" + token.replace(/[^a-zA-Z0-9_-]/g, "_");
}

export function isOrganizer(req: NextRequest, organizers: string[]): boolean {
  // In this build the signed-in identity comes from a header the shell sets
  // from the session; any listed organizer email unlocks the view.
  const email = (req.headers.get("x-camp-user") || req.cookies.get("camp_user")?.value || "").toLowerCase();
  return !!email && organizers.map((o) => o.toLowerCase()).includes(email);
}

/**
 * Resolve a person's spouse link both ways. Handles the "joined second" case:
 * a pending-by-name link resolves as soon as the matching record appears, and
 * this new person also adopts anyone already pointing at them by name.
 */
export function linkSpouse(camp: import("@/lib/types").Camp, person: Person) {
  // Someone already waiting on this person by name?
  for (const other of camp.people) {
    if (other.id === person.id) continue;
    if (other.pendingSpouseName && other.pendingSpouseName === person.name) {
      other.spouseId = person.id;
      other.pendingSpouseName = null;
      person.spouseId = other.id;
      person.pendingSpouseName = null;
    }
  }
  // This person named a partner who has already joined?
  if (person.pendingSpouseName) {
    const partner = camp.people.find(
      (x) => x.id !== person.id && x.name === person.pendingSpouseName
    );
    if (partner) {
      person.spouseId = partner.id;
      person.pendingSpouseName = null;
      partner.spouseId = person.id;
      partner.pendingSpouseName = null;
    }
  }
}
