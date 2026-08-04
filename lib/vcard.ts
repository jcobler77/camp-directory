import type { Camp, Person } from "./types";
import { readMedia } from "./store";

/**
 * Fold a single logical vCard line to 75 octets per RFC 2426, continuation
 * lines beginning with a single space. Works on bytes, not characters.
 */
function foldLine(line: string): string {
  const bytes = Buffer.from(line, "utf8");
  if (bytes.length <= 75) return line;
  const chunks: Buffer[] = [];
  let offset = 0;
  // First line: 75 octets. Continuations: leading space + 74 octets.
  chunks.push(bytes.subarray(offset, offset + 75));
  offset += 75;
  while (offset < bytes.length) {
    chunks.push(bytes.subarray(offset, offset + 74));
    offset += 74;
  }
  return chunks
    .map((c, i) => (i === 0 ? c.toString("utf8") : " " + c.toString("utf8")))
    .join("\r\n");
}

/** Escape a value for vCard 3.0 text fields. */
function esc(value: string): string {
  return (value || "")
    .replace(/\\/g, "\\\\")
    .replace(/\n/g, "\\n")
    .replace(/,/g, "\\,")
    .replace(/;/g, "\\;");
}

/**
 * Build a vCard 3.0 for one person. When the 256px derivative is available it
 * is embedded as a base64 PHOTO. `dateLabel` names the camp/date in the NOTE.
 */
export async function personVCard(
  camp: Camp,
  p: Person,
  opts: { embedPhoto?: boolean } = {}
): Promise<string> {
  const embedPhoto = opts.embedPhoto !== false;
  const parts = p.name.trim().split(/\s+/);
  const last = parts.length > 1 ? parts[parts.length - 1] : "";
  const first = parts.slice(0, parts.length > 1 ? -1 : 1).join(" ");

  const spouse = p.spouseId ? camp.people.find((x) => x.id === p.spouseId) : null;
  const spouseName = spouse ? spouse.name : p.pendingSpouseName || "";

  const lines: (string | null)[] = [
    "BEGIN:VCARD",
    "VERSION:3.0",
    `N:${esc(last)};${esc(first)};;;`,
    `FN:${esc(p.name)}`,
    p.church ? `ORG:${esc(p.church)}` : null,
    p.phone ? `TEL;TYPE=CELL:${esc(p.phone)}` : null,
    p.email ? `EMAIL:${esc(p.email)}` : null,
    p.city ? `ADR;TYPE=HOME:;;;${esc(p.city)};;;` : null,
    p.instagram
      ? `X-SOCIALPROFILE;TYPE=instagram:https://instagram.com/${p.instagram.replace(/^@/, "")}`
      : null,
    spouseName ? `X-ABRELATEDNAMES;TYPE=spouse:${esc(spouseName)}` : null,
    `NOTE:${esc(`Met at ${camp.name}, ${camp.dateLabel}`)}`,
  ];

  if (embedPhoto && p.photoThumb) {
    const buf = await readMedia(p.photoThumb);
    if (buf) {
      lines.push(`PHOTO;ENCODING=b;TYPE=JPEG:${buf.toString("base64")}`);
    }
  }

  lines.push("END:VCARD");

  return lines
    .filter((l): l is string => l !== null)
    .map(foldLine)
    .join("\r\n");
}

/** Concatenate every joined attendee into one multi-contact file. */
export async function allVCards(camp: Camp): Promise<string> {
  const cards = await Promise.all(
    camp.people.map((p) => personVCard(camp, p, { embedPhoto: true }))
  );
  return cards.join("\r\n");
}

export function vcardFilename(name: string): string {
  return name.trim().replace(/\s+/g, "-").replace(/[^a-zA-Z0-9_-]/g, "") + ".vcf";
}
