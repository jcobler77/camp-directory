import { NextRequest, NextResponse } from "next/server";
import { readMedia } from "@/lib/store";

export const dynamic = "force-dynamic";

// GET /api/media/<key> — stream a stored photo derivative
export async function GET(_req: NextRequest, { params }: { params: { key: string } }) {
  const buf = await readMedia(params.key);
  if (!buf) return new NextResponse("Not found", { status: 404 });
  return new NextResponse(new Uint8Array(buf), {
    headers: {
      "Content-Type": "image/jpeg",
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
