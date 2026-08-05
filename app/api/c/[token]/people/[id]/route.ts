import { NextRequest, NextResponse } from "next/server";
import { mutateCamp, findPerson, saveMedia, toPublic } from "@/lib/store";
import { decodeDataUrl } from "@/lib/media";
import { geocodeCity } from "@/lib/geocode";
import { adminKeyMatches } from "@/lib/admin";
import { claimCookie, linkSpouse } from "../route";

export const dynamic = "force-dynamic";

// PATCH /api/c/<token>/people/<id> — edit your own record (claim-cookie gated)
export async function PATCH(
  req: NextRequest,
  { params }: { params: { token: string; id: string } }
) {
  const body = await req.json().catch(() => null);
  if (!body) return NextResponse.json({ error: "Invalid body" }, { status: 400 });

  const claim = req.cookies.get(claimCookie(params.token))?.value || "";
  const [claimedId, claimedToken] = claim.split(":");
  // An organizer holding the admin key may edit any record; otherwise the
  // claim cookie must match the record it's editing.
  const isAdmin = adminKeyMatches(req.headers.get("x-admin-key") || body.key);

  const result = await mutateCamp(params.token, async (camp) => {
    const person = findPerson(camp, params.id);
    if (!person) return { status: 404 as const, error: "Not found" };
    const ownsRecord =
      claimedId === person.id && !!person.claimToken && claimedToken === person.claimToken;
    if (!isAdmin && !ownsRecord) {
      return { status: 403 as const, error: "This isn't your card to edit." };
    }

    if (typeof body.name === "string" && body.name.trim()) person.name = body.name.trim();
    if (typeof body.church === "string") person.church = body.church.trim();
    if (typeof body.phone === "string") person.phone = body.phone.trim();
    if (typeof body.email === "string") person.email = body.email.trim();
    if (typeof body.instagram === "string") person.instagram = body.instagram.trim().replace(/^@/, "");

    if (typeof body.city === "string" && body.city.trim() !== person.city) {
      person.city = body.city.trim();
      const coords = person.city ? await geocodeCity(person.city) : null;
      person.lat = coords ? coords.lat : null;
      person.lng = coords ? coords.lng : null;
    }

    const photoBuf = decodeDataUrl(body.photo);
    if (photoBuf) {
      person.photo = await saveMedia(photoBuf, "1024");
      const thumbBuf = decodeDataUrl(body.photoThumb);
      person.photoThumb = thumbBuf ? await saveMedia(thumbBuf, "256") : person.photo;
    }

    // Allow (re)setting a spouse by name.
    if (typeof body.spouse === "string") {
      const spouseName = body.spouse.trim();
      // Clear any prior link on both sides first.
      if (person.spouseId) {
        const old = camp.people.find((x) => x.id === person.spouseId);
        if (old) {
          old.spouseId = null;
        }
      }
      person.spouseId = null;
      person.pendingSpouseName = spouseName || null;
      linkSpouse(camp, person);
    }

    return { status: 200 as const, person: toPublic(camp, person) };
  });

  if (result.status !== 200) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }
  return NextResponse.json({ person: result.person });
}
