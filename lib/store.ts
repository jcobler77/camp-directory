import { promises as fs } from "fs";
import path from "path";
import crypto from "crypto";
import type { Camp, Person, PublicPerson } from "./types";
import { buildSeedCamp, buildEmptyCamp, HOME_SCHEDULE } from "./seed";

// Only this token gets the populated showcase roster; every other (real,
// unguessable) token starts empty. Override the demo token name via env.
const DEMO_TOKEN = process.env.CAMP_DEMO_TOKEN || "demo";

const DATA_DIR = process.env.CAMP_DATA_DIR || path.join(process.cwd(), "data");
const CAMPS_DIR = path.join(DATA_DIR, "camps");
const MEDIA_DIR = path.join(DATA_DIR, "media");

// Serialize writes per token so concurrent requests don't clobber the JSON file.
const locks = new Map<string, Promise<unknown>>();

async function ensureDirs() {
  await fs.mkdir(CAMPS_DIR, { recursive: true });
  await fs.mkdir(MEDIA_DIR, { recursive: true });
}

function campPath(token: string) {
  // Keep the filename filesystem-safe regardless of the token contents.
  const safe = token.replace(/[^a-zA-Z0-9_-]/g, "_");
  return path.join(CAMPS_DIR, `${safe}.json`);
}

async function readCampFile(token: string): Promise<Camp | null> {
  try {
    const raw = await fs.readFile(campPath(token), "utf8");
    return JSON.parse(raw) as Camp;
  } catch {
    return null;
  }
}

async function writeCampFile(camp: Camp): Promise<void> {
  await ensureDirs();
  const tmp = campPath(camp.token) + ".tmp";
  await fs.writeFile(tmp, JSON.stringify(camp, null, 2), "utf8");
  await fs.rename(tmp, campPath(camp.token));
}

/** Load a camp, seeding a demo roster the first time a token is seen. */
export async function getCamp(token: string): Promise<Camp> {
  await ensureDirs();
  let camp = await readCampFile(token);
  if (!camp) {
    camp = token === DEMO_TOKEN ? buildSeedCamp(token) : buildEmptyCamp(token);
    await writeCampFile(camp);
  }

  // One-time backfill: give a real camp the supplied schedule if it still has
  // none. Runs once (guarded by scheduleSeeded) and never overwrites edits, so
  // an organizer can freely change it in /admin afterward.
  if (
    token !== DEMO_TOKEN &&
    !camp.scheduleSeeded &&
    (!camp.schedule || camp.schedule.length === 0)
  ) {
    camp.schedule = HOME_SCHEDULE;
    camp.scheduleSeeded = true;
    await writeCampFile(camp);
  }

  return camp;
}

/** Run a read-modify-write against a camp under a per-token lock. */
export async function mutateCamp<T>(
  token: string,
  fn: (camp: Camp) => Promise<T> | T
): Promise<T> {
  const prev = locks.get(token) || Promise.resolve();
  let release: () => void = () => {};
  const next = new Promise<void>((res) => (release = res));
  locks.set(token, prev.then(() => next));
  await prev;
  try {
    const camp = await getCamp(token);
    const result = await fn(camp);
    await writeCampFile(camp);
    return result;
  } finally {
    release();
    if (locks.get(token) === next) locks.delete(token);
  }
}

// ---- Media (photo derivatives) --------------------------------------------

function mediaPath(key: string) {
  const safe = key.replace(/[^a-zA-Z0-9_.-]/g, "_");
  return path.join(MEDIA_DIR, safe);
}

/** Persist a JPEG buffer and return its media key. */
export async function saveMedia(buffer: Buffer, suffix: string): Promise<string> {
  await ensureDirs();
  const key = `${crypto.randomBytes(9).toString("hex")}-${suffix}.jpg`;
  await fs.writeFile(mediaPath(key), buffer);
  return key;
}

export async function readMedia(key: string): Promise<Buffer | null> {
  try {
    return await fs.readFile(mediaPath(key));
  } catch {
    return null;
  }
}

export async function deleteMedia(key: string): Promise<void> {
  try {
    await fs.unlink(mediaPath(key));
  } catch {
    /* already gone */
  }
}

/**
 * Wipe a camp back to its fresh state: remove every attendee and photo (and the
 * photo files they reference on disk), then re-seed. The demo token repopulates
 * its sample roster; every real token comes back empty.
 */
export async function resetCamp(
  token: string
): Promise<{ removedPeople: number; removedPhotos: number }> {
  return mutateCamp(token, async (camp) => {
    const removedPeople = camp.people.length;
    const removedPhotos = camp.photos.filter((p) => p.media).length;

    const keys = new Set<string>();
    for (const p of camp.people) {
      if (p.photo) keys.add(p.photo);
      if (p.photoThumb) keys.add(p.photoThumb);
    }
    for (const ph of camp.photos) if (ph.media) keys.add(ph.media);
    for (const k of keys) await deleteMedia(k);

    const fresh = token === DEMO_TOKEN ? buildSeedCamp(token) : buildEmptyCamp(token);
    camp.people = fresh.people;
    camp.photos = fresh.photos;
    camp.schedule = fresh.schedule;
    camp.missing = fresh.missing;
    camp.name = fresh.name;
    camp.dateLabel = fresh.dateLabel;
    camp.organizers = fresh.organizers;

    return { removedPeople, removedPhotos };
  });
}

// ---- Helpers ---------------------------------------------------------------

export function newId(): string {
  return "p" + crypto.randomBytes(8).toString("hex");
}

export function newToken(): string {
  return crypto.randomBytes(24).toString("base64url");
}

export function findPerson(camp: Camp, id: string): Person | undefined {
  return camp.people.find((p) => p.id === id);
}

/** Public projection: resolves spouse name, hides claim tokens. */
export function toPublic(camp: Camp, p: Person): PublicPerson {
  const spouse = p.spouseId ? camp.people.find((x) => x.id === p.spouseId) : null;
  const spouseName = spouse ? spouse.name : p.pendingSpouseName;
  return {
    id: p.id,
    name: p.name,
    church: p.church,
    city: p.city,
    phone: p.phone,
    email: p.email,
    instagram: p.instagram,
    spouseId: p.spouseId,
    spouseName: spouseName || null,
    lat: p.lat,
    lng: p.lng,
    photo: p.photo,
    photoThumb: p.photoThumb,
  };
}

export { DATA_DIR };
