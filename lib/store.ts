import { promises as fs } from "fs";
import path from "path";
import crypto from "crypto";
import type { Camp, Person, PublicPerson } from "./types";
import { buildSeedCamp, buildEmptyCamp } from "./seed";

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
  const existing = await readCampFile(token);
  if (existing) return existing;
  const seeded = token === DEMO_TOKEN ? buildSeedCamp(token) : buildEmptyCamp(token);
  await writeCampFile(seeded);
  return seeded;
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
