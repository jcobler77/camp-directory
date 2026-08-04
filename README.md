# Pastor's Camp Directory

A mobile-first contact directory for **Pastor's Camp @ Camp of the Boulder** (~40
attendees). Scan a QR code, add yourself with a selfie and contact details, browse
everyone else, link a spouse, see who came from where on a map, and export the whole
camp into your phone's address book as a `.vcf` file.

This is a faithful recreation of the design handoff in
`design_handoff_camp_directory/` — the "Modernist" visual system (Archivo throughout,
near-mono red on a light ground, zero border radius, 2px section rules, flush-left
labels).

## Stack

- **Next.js 14 (App Router) + TypeScript** — single-page front end with real routes.
- **API route handlers** — the tiny server: roster, join/edit, photo wall, and the two
  vCard endpoints.
- **File-backed store** — camp JSON + photo derivatives on disk under `data/`
  (swap in a database for production; the `lib/store.ts` interface is the seam).
- **Leaflet 1.9.4** on OpenStreetMap tiles for the towns map.
- **lucide-react** for the tab-bar icons; **Archivo** via Google Fonts.

## Run it

```bash
npm install
npm run dev      # http://localhost:3000  → redirects to /c/demo
```

The first request to a camp token seeds a demo roster (the 22 attendees, schedule, and
town coordinates from the prototype) so every screen is populated. Add `?org=1` to the
camp URL to reveal the organizer view.

```bash
npm run build && npm run start   # production
```

## How it's put together

| Area | Where |
| --- | --- |
| Screens (welcome, join, directory, person, schedule, photos, me/organizer) | `components/screens.tsx` |
| App orchestration / state machine | `components/CampApp.tsx` |
| Leaflet towns map | `components/TownsMap.tsx` |
| Data model + persistence | `lib/types.ts`, `lib/store.ts`, `lib/seed.ts` |
| vCard 3.0 builder (CRLF, 75-octet folding, embedded photo) | `lib/vcard.ts` |
| Geocoding (Nominatim + cache, graceful fallback) | `lib/geocode.ts` |
| Client image resize → 1024/256 square JPEGs, EXIF stripped | `lib/image.ts` |
| Design tokens | `app/globals.css` |

### Endpoints

- `GET  /api/c/<token>/people` — roster, caller identity, organizer flag
- `POST /api/c/<token>/people` — join (issues a claim cookie so the same phone can edit)
- `PATCH /api/c/<token>/people/<id>` — edit your own record (claim-cookie gated)
- `GET  /api/c/<token>/person/<id>/vcf` — one contact (`text/vcard`, attachment)
- `GET  /api/c/<token>/all-vcf` — every attendee, concatenated
- `POST /api/c/<token>/photos` — add to the shared photo roll
- `GET  /api/media/<key>` — stream a stored photo derivative

## Behavior notes

- **No accounts.** Entry is one unguessable `/c/<camp-token>` URL. On first join a
  signed claim cookie ties the record to that phone for later edits.
- **Privacy.** Everything submitted is visible to everyone with the link — stated plainly
  on the join screen. No per-field toggles in v1.
- **Spouse linking.** Separate records joined by `spouseId`, written on **both** sides at
  save. A partner named before they join is held as a pending link and resolves when a
  matching record appears.
- **Person detail** gets a real history entry so the mobile back button closes it and
  returns to the list with the tab preserved.
- **Photos** resize client-side to a 1024px square (with a 256px derivative) before
  upload; the 256px derivative is what gets embedded in the vCard `PHOTO`.

## Open questions for the organizer

Carried over from the spec, still unanswered: how long the link stays live after camp and
what gets deleted; whether attendees can remove themselves; who counts as an organizer and
how they get the view; whether the photo wall is moderated.
