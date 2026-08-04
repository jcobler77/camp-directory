import { NextRequest, NextResponse } from "next/server";
import { getCamp, findPerson } from "@/lib/store";
import { personVCard, vcardFilename } from "@/lib/vcard";

export const dynamic = "force-dynamic";

// GET /api/c/<token>/person/<id>/vcf — one contact as a downloadable vCard
export async function GET(
  _req: NextRequest,
  { params }: { params: { token: string; id: string } }
) {
  const camp = await getCamp(params.token);
  const person = findPerson(camp, params.id);
  if (!person) return new NextResponse("Not found", { status: 404 });

  const body = await personVCard(camp, person, { embedPhoto: true });
  return new NextResponse(body, {
    headers: {
      "Content-Type": "text/vcard; charset=utf-8",
      "Content-Disposition": `attachment; filename="${vcardFilename(person.name)}"`,
      "Cache-Control": "no-store",
    },
  });
}
