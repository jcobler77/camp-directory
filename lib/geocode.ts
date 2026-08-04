import { TOWN_COORDS } from "./seed";

// In-process cache so repeated joins from the same town don't re-hit Nominatim.
const cache = new Map<string, { lat: number; lng: number } | null>();

for (const [city, c] of Object.entries(TOWN_COORDS)) {
  cache.set(city.toLowerCase(), c);
}

/**
 * Geocode a free-text city to lat/lng, caching the result on the way through.
 * Falls back to null (no map pin) when the lookup fails — never blocks a join.
 */
export async function geocodeCity(
  city: string
): Promise<{ lat: number; lng: number } | null> {
  const key = city.trim().toLowerCase();
  if (!key) return null;
  if (cache.has(key)) return cache.get(key) ?? null;

  try {
    const url =
      "https://nominatim.openstreetmap.org/search?format=json&limit=1&q=" +
      encodeURIComponent(city);
    const res = await fetch(url, {
      headers: {
        // Nominatim asks for an identifying UA; keep it honest.
        "User-Agent": "PastorsCampDirectory/1.0 (camp contact directory)",
        Accept: "application/json",
      },
      // Never let a slow geocode hold up the join for long.
      signal: AbortSignal.timeout(4000),
    });
    if (!res.ok) throw new Error("geocode failed: " + res.status);
    const data = (await res.json()) as Array<{ lat: string; lon: string }>;
    const hit = data[0]
      ? { lat: parseFloat(data[0].lat), lng: parseFloat(data[0].lon) }
      : null;
    cache.set(key, hit);
    return hit;
  } catch {
    cache.set(key, null);
    return null;
  }
}
