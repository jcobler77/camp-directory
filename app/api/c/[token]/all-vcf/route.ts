import { NextRequest, NextResponse } from "next/server";
import { getCamp } from "@/lib/store";
import { allVCards } from "@/lib/vcard";

export const dynamic = "force-dynamic";

// GET /api/c/<token>/all-vcf — every joined attendee, concatenated
export async function GET(_req: NextRequest, { params }: { params: { token: string } }) {
  const camp = await getCamp(params.token);
  const body = await allVCards(camp);
  return new NextResponse(body, {
    headers: {
      "Content-Type": "text/vcard; charset=utf-8",
      "Content-Disposition": `attachment; filename="pastors-camp-2026.vcf"`,
      "Cache-Control": "no-store",
    },
  });
}
