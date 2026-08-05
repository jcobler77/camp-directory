import { NextRequest, NextResponse } from "next/server";
import { mutateCamp } from "@/lib/store";
import { adminEnabled, adminKeyMatches } from "@/lib/admin";
import { parseSchedule } from "@/lib/schedule";
import type { ScheduleDay } from "@/lib/types";

export const dynamic = "force-dynamic";

// PUT /api/c/<token>/schedule — replace the camp schedule (admin-key gated).
// Accepts { text } in the editable text format, or a structured { schedule }.
export async function PUT(req: NextRequest, { params }: { params: { token: string } }) {
  if (!adminEnabled()) {
    return NextResponse.json(
      { error: "Admin is disabled — set CAMP_ADMIN_KEY on the server first." },
      { status: 503 }
    );
  }

  const body = (await req.json().catch(() => ({}))) as {
    key?: string;
    text?: string;
    schedule?: ScheduleDay[];
  };
  const provided = req.headers.get("x-admin-key") || body.key || "";
  if (!adminKeyMatches(provided)) {
    return NextResponse.json({ error: "Wrong admin key." }, { status: 401 });
  }

  let schedule: ScheduleDay[];
  if (Array.isArray(body.schedule)) {
    schedule = sanitize(body.schedule);
  } else if (typeof body.text === "string") {
    schedule = parseSchedule(body.text);
  } else {
    return NextResponse.json({ error: "Provide `text` or `schedule`." }, { status: 400 });
  }

  await mutateCamp(params.token, (camp) => {
    camp.schedule = schedule;
  });

  return NextResponse.json({ ok: true, days: schedule.length });
}

// Coerce an arbitrary structured payload into a clean ScheduleDay[].
function sanitize(input: unknown[]): ScheduleDay[] {
  const days: ScheduleDay[] = [];
  for (const d of input) {
    const day = d as Partial<ScheduleDay>;
    if (!day || typeof day.day !== "string" || !day.day.trim()) continue;
    const items = Array.isArray(day.items)
      ? day.items
          .map((it) => ({
            time: String((it as { time?: unknown }).time ?? "").trim(),
            title: String((it as { title?: unknown }).title ?? "").trim(),
            where: String((it as { where?: unknown }).where ?? "").trim(),
          }))
          .filter((it) => it.title || it.time)
      : [];
    days.push({ day: day.day.trim(), date: String(day.date ?? "").trim(), items });
  }
  return days;
}
