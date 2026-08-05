import type { ScheduleDay } from "./types";

/**
 * A forgiving text format for the schedule so organizers can paste/edit it:
 *
 *   Monday | Aug 10
 *   3:00 PM | Check-in and cabin assignments | Lodge porch
 *   6:00 PM | Dinner | Dining hall
 *
 *   Tuesday | Aug 11
 *   9:00 AM | Teaching: leading without running out | Chapel
 *
 * Rules: blank lines separate days. A day's first line is its header
 * ("Day | Date", or just "Day"). Each following line is an item
 * ("time | title | location"; title is the only required field).
 */
export function parseSchedule(text: string): ScheduleDay[] {
  const blocks = String(text || "")
    .replace(/\r\n/g, "\n")
    .split(/\n\s*\n/);
  const days: ScheduleDay[] = [];

  for (const block of blocks) {
    const lines = block
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean);
    if (!lines.length) continue;

    const header = lines[0].split("|").map((s) => s.trim());
    const day = header[0] || "";
    const date = header[1] || "";
    if (!day) continue;

    const items = [];
    for (const line of lines.slice(1)) {
      const parts = line.split("|").map((s) => s.trim());
      let time = "";
      let title = "";
      let where = "";
      if (parts.length >= 3) {
        time = parts[0];
        title = parts[1];
        where = parts.slice(2).join(" ").trim();
      } else if (parts.length === 2) {
        time = parts[0];
        title = parts[1];
      } else {
        title = parts[0];
      }
      if (!title && !time) continue;
      items.push({ time, title, where });
    }

    days.push({ day, date, items });
  }

  return days;
}

/** Turn a stored schedule back into the editable text format above. */
export function serializeSchedule(days: ScheduleDay[]): string {
  return (days || [])
    .map((d) => {
      const header = d.date ? `${d.day} | ${d.date}` : d.day;
      const lines = d.items.map((i) => {
        const parts = [i.time || "", i.title || "", i.where || ""];
        while (parts.length && parts[parts.length - 1] === "") parts.pop();
        return parts.join(" | ");
      });
      return [header, ...lines].join("\n");
    })
    .join("\n\n");
}
