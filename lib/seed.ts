import type { Camp, Person } from "./types";

// Real town coordinates, ported verbatim from the design's towns-map.html so the
// seeded roster lands on the map without a live geocode round-trip.
export const TOWN_COORDS: Record<string, { lat: number; lng: number }> = {
  "Boise, ID": { lat: 43.615, lng: -116.2023 },
  "Seattle, WA": { lat: 47.6062, lng: -122.3321 },
  "Spokane, WA": { lat: 47.6588, lng: -117.426 },
  "Bend, OR": { lat: 44.0582, lng: -121.3153 },
  "Ketchum, ID": { lat: 43.6805, lng: -114.3637 },
  "Nampa, ID": { lat: 43.5407, lng: -116.5635 },
  "Caldwell, ID": { lat: 43.6629, lng: -116.6874 },
  "Twin Falls, ID": { lat: 42.5558, lng: -114.4701 },
  "Coeur d'Alene, ID": { lat: 47.6777, lng: -116.7805 },
  "Sandpoint, ID": { lat: 48.2766, lng: -116.5535 },
  "Portland, OR": { lat: 45.5152, lng: -122.6784 },
  "Tacoma, WA": { lat: 47.2529, lng: -122.4443 },
  "Missoula, MT": { lat: 46.8721, lng: -113.994 },
  "Kalispell, MT": { lat: 48.1958, lng: -114.3129 },
  "Great Falls, MT": { lat: 47.5053, lng: -111.3008 },
  "Salt Lake City, UT": { lat: 40.7608, lng: -111.891 },
  "Ogden, UT": { lat: 41.223, lng: -111.9738 },
};

// [name, church, city, phone, email, instagram, spouseName?]
const RAW: (string | undefined)[][] = [
  ["Marcus Ellery", "Boulder Creek Fellowship", "Ketchum, ID", "(208) 555-0142", "marcus@bouldercreek.org", "@marcusellery"],
  ["Dana Whitfield", "Living Water Foursquare", "Boise, ID", "(208) 555-0198", "dana@livingwater.com", "@danawhit", "Ellis Barrow"],
  ["Reuben Ortiz", "Casa de Paz", "Nampa, ID", "(208) 555-0233", "reuben@casadepaz.org", "@pastorreuben"],
  ["Priya Raman", "Cornerstone Chapel", "Spokane, WA", "(509) 555-0177", "priya@cornerstone.church", "@priyaraman"],
  ["Tom Aldridge", "Grace Harbor", "Coeur d'Alene, ID", "(208) 555-0119", "tom@graceharbor.org", "@tomaldridge"],
  ["Bethany Cole", "Riverbend Community", "Bend, OR", "(541) 555-0164", "bethany@riverbend.cc", "@bethcole", "Josiah Frame"],
  ["Samuel Kanu", "New Hope Assembly", "Portland, OR", "(503) 555-0155", "samuel@newhopepdx.org", "@samuelkanu"],
  ["Lena Vogt", "Foothills Church", "Missoula, MT", "(406) 555-0102", "lena@foothills.church", "@lenavogt"],
  ["Andre Pace", "Southside Vineyard", "Salt Lake City, UT", "(801) 555-0140", "andre@southside.org", "@andrepace"],
  ["Grace Nakamura", "Harbor Light", "Seattle, WA", "(206) 555-0188", "grace@harborlight.org", "@gracenak"],
  ["Ellis Barrow", "Living Water Foursquare", "Boise, ID", "(208) 555-0121", "ellis@livingwater.com", "@ellisbarrow", "Dana Whitfield"],
  ["Maria Delgado", "Iglesia Vida Nueva", "Twin Falls, ID", "(208) 555-0175", "maria@vidanueva.org", "@mariadelgado"],
  ["Josiah Frame", "Riverbend Community", "Bend, OR", "(541) 555-0136", "josiah@riverbend.cc", "@josiahframe", "Bethany Cole"],
  ["Naomi Bright", "Wellspring Church", "Spokane, WA", "(509) 555-0149", "naomi@wellspring.cc", "@naomibright"],
  ["Curtis Hale", "Anchor Community", "Kalispell, MT", "(406) 555-0193", "curtis@anchorcc.org", "@curtishale"],
  ["Adaeze Okoro", "City on a Hill", "Boise, ID", "(208) 555-0158", "ada@cityonahill.org", "@adaokoro"],
  ["Peter Lindqvist", "Stonegate Chapel", "Ogden, UT", "(801) 555-0111", "peter@stonegate.org", "@plindqvist"],
  ["Ruth Amaya", "Camino de Fe", "Caldwell, ID", "(208) 555-0128", "ruth@caminodefe.org", "@ruthamaya"],
  ["Silas Boone", "Northfield Church", "Great Falls, MT", "(406) 555-0182", "silas@northfield.church", "@silasboone"],
  ["Hana Petrov", "Redeemer Downtown", "Seattle, WA", "(206) 555-0107", "hana@redeemerdt.org", "@hanapetrov"],
  ["Wes Coburn", "Sandpoint Fellowship", "Sandpoint, ID", "(208) 555-0166", "wes@sandpointfellowship.org", "@wescoburn"],
  ["Imani Reeves", "Set Free Ministries", "Tacoma, WA", "(253) 555-0173", "imani@setfree.org", "@imanireeves"],
];

const SCHEDULE = [
  {
    day: "Monday",
    date: "Aug 10",
    items: [
      { time: "3:00 PM", title: "Check-in and cabin assignments", where: "Lodge porch" },
      { time: "6:00 PM", title: "Dinner", where: "Dining hall" },
      { time: "7:30 PM", title: "Opening session", where: "Chapel" },
      { time: "9:00 PM", title: "Fire pit, no agenda", where: "Lower field" },
    ],
  },
  {
    day: "Tuesday",
    date: "Aug 11",
    items: [
      { time: "7:30 AM", title: "Coffee and silence", where: "Lodge porch" },
      { time: "9:00 AM", title: "Teaching: leading without running out", where: "Chapel" },
      { time: "11:00 AM", title: "Table groups", where: "Wherever you land" },
      { time: "2:00 PM", title: "Open afternoon", where: "Lake, trails, nap" },
      { time: "7:30 PM", title: "Evening session", where: "Chapel" },
    ],
  },
  {
    day: "Wednesday",
    date: "Aug 12",
    items: [
      { time: "9:00 AM", title: "Closing session and commissioning", where: "Chapel" },
      { time: "11:00 AM", title: "Group photo", where: "Boulder overlook" },
      { time: "12:00 PM", title: "Lunch and send-off", where: "Dining hall" },
    ],
  },
];

const MISSING = [
  { name: "Owen Frame" },
  { name: "Katya Bell" },
  { name: "Devon Marsh" },
  { name: "Lucia Ferrer" },
];

/**
 * An empty camp shell for a real (non-demo) token: no fake attendees, blank
 * schedule and roster. Name/date come from env so a real camp can rebrand the
 * header kicker and vCard NOTE without touching code.
 */
export function buildEmptyCamp(token: string): Camp {
  return {
    token,
    name: process.env.CAMP_NAME || "Pastor's Camp @ Camp of the Boulder",
    dateLabel: process.env.CAMP_DATE || "August 2026",
    people: [],
    photos: [],
    schedule: [],
    missing: [],
    organizers: [],
  };
}

// The real 2026 Pastor's Camp schedule (from the organizer). Applied once to a
// real camp whose schedule is still empty (see getCamp), then editable in /admin.
export const HOME_SCHEDULE = [
  {
    day: "Monday",
    date: "August 3",
    items: [
      { time: "3:00 PM", title: "Leave from Poetzl's house — pickups for everyone flying into Billings", where: "" },
      { time: "5:30 PM", title: "Introductions, welcome, accommodations", where: "" },
      { time: "6:00 PM", title: "Dinner", where: "" },
      { time: "7:30 PM", title: "Worship / Gather (Tim and Anna lead worship)", where: "" },
    ],
  },
  {
    day: "Tuesday & Wednesday",
    date: "August 4–5",
    items: [
      { time: "8:30 AM", title: "Breakfast", where: "" },
      { time: "9:30 AM", title: "Gather", where: "" },
      { time: "12:00 PM", title: "Lunch", where: "" },
      { time: "1:00–2:00 PM", title: "Gathering — smaller groups, men and ladies separate", where: "" },
      { time: "2:00–6:00 PM", title: "Hang out, hike, adventures, conversations, fly fish", where: "" },
      { time: "6:00 PM", title: "Dinner", where: "" },
      { time: "7:30 PM", title: "Worship / Gather (Tim and Anna lead worship)", where: "" },
      { time: "", title: "Bonfire", where: "" },
    ],
  },
  {
    day: "Thursday",
    date: "August 6",
    items: [
      { time: "8:30 AM", title: "Breakfast", where: "" },
      { time: "9:30 AM", title: "Worship / Gather", where: "" },
      { time: "11:00 AM", title: "Depart", where: "" },
    ],
  },
];

export function buildSeedCamp(token: string): Camp {
  // First pass: create every person with a stable id.
  const people: Person[] = RAW.map((r, i) => {
    const city = r[2] as string;
    const coords = TOWN_COORDS[city] || null;
    return {
      id: "p" + (i + 1),
      name: r[0] as string,
      church: (r[1] as string) || "",
      city: city || "",
      phone: (r[3] as string) || "",
      email: (r[4] as string) || "",
      instagram: ((r[5] as string) || "").replace(/^@/, ""),
      spouseId: null,
      pendingSpouseName: (r[6] as string) || null,
      lat: coords ? coords.lat : null,
      lng: coords ? coords.lng : null,
      photo: null,
      photoThumb: null,
      claimToken: null,
      createdAt: 1_000_000 + i, // deterministic; seed order preserved
    };
  });

  // Second pass: resolve spouse links both ways by name.
  const byName = new Map(people.map((p) => [p.name, p]));
  for (const p of people) {
    if (p.pendingSpouseName) {
      const partner = byName.get(p.pendingSpouseName);
      if (partner) {
        p.spouseId = partner.id;
        p.pendingSpouseName = null;
      }
    }
  }

  return {
    token,
    name: "Pastor's Camp @ Camp of the Boulder",
    dateLabel: "August 2026",
    people,
    // Contributor-credited placeholders, mirroring the prototype's roll. Real
    // uploads (with media) sort above these by createdAt.
    photos: ["Bethany C.", "Marcus E.", "Grace N.", "Wes C.", "Ruth A.", "Tom A.", "Imani R.", "Silas B."].map(
      (by, i) => ({ id: "seedph" + i, by, media: "", createdAt: 900_000 + i })
    ),
    schedule: SCHEDULE,
    missing: MISSING,
    // The signed-in demo user is an organizer so the organizer view is reachable.
    organizers: ["jon@livingwater.com"],
  };
}
