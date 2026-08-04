# Handoff: Pastor's Camp Directory (retreat contact portal)

## Overview
A mobile-first web app for a ~40-person retreat ("Pastor's Camp @ Camp of the Boulder"). Attendees scan a QR code, add themselves with a selfie and contact details, then browse everyone else, link a spouse, see who came from where on a map, and export the whole camp into their phone's address book as a vCard file. Secondary surfaces: retreat schedule, shared photo wall, organizer view.

## About the Design Files
The files in this bundle are **design references created in HTML** — prototypes showing intended look and behavior, not production code to copy directly. The task is to **recreate these designs in the target codebase's existing environment** (React, Next, Vue, native, whatever is in use) using its established patterns, routing, and component libraries. If no codebase exists yet, choose an appropriate stack — this is a small server-backed web app: a single-page front end plus a tiny API and object storage for photos is enough.

Two files are directly reusable as reference implementations rather than just pictures:
- `towns-map.html` — a working Leaflet map with real coordinates and hotspot pins; the marker/popup logic and styling can be ported nearly as-is.
- The vCard builder inside `Camp Directory.dc.html` (`vcard()` in the logic class) — correct vCard 3.0 field set; move it server-side.

## Fidelity
**High-fidelity.** Final colors, typography, spacing, copy, and interactions. Recreate the UI faithfully. The visual system is "Modernist": Archivo throughout, near-mono red on a light ground, **zero border radius anywhere**, strong 2px rules between sections, all labels flush left (including inside buttons — never center a button label).

## Screens / Views

### 1. Welcome
- **Purpose**: What this is; entry point from the QR poster.
- **Layout**: Full-height column, `padding: 40px 24px 28px`, content top / actions bottom (`justify-content: space-between`).
- **Components**: 56x56px solid `#ec3013` square mark; kicker "Camp of the Boulder" (11px, 600, `letter-spacing: .16em`, uppercase, `#7d7979`); H1 "Pastor's Camp Directory" (40px/1.02, weight 800, `letter-spacing: -.02em`); 2px divider `rgba(32,30,29,.4)`; body 16px/1.5 max-width 300px: "You just spent a week with forty people you'd never met. Put a face to every name, and take the whole camp home in your contacts."
- **Actions**: primary "Add me to the directory" (bg `#ec3013`, text `#f3f2f2`, padding 16px 18px, 16px/600, left-aligned, hover `#dd2b0f`); secondary "Just look around first" (transparent, 2px `#201e1d` border, hover bg `#eae9e9`); footnote 12px `#7d7979`: "No account, no password. Everything you add is visible to the other campers."

### 2. Join (3 steps; a one-screen variant exists behind the `joinFlow` prop)
- **Purpose**: Add yourself. Step titles: "Your selfie", "Who you are", "How to reach you".
- **Layout**: Fixed header (18px 20px 14px, 2px bottom rule) with step title (22px/800) + "Step N of 3" meta (11px, uppercase, `.14em`), then a 4px progress track `#d7d3d3` with a `#ec3013` fill at 33/66/100%. Scrolling body, `padding: 20px`, `gap: 20px`. Footer (2px top rule) with primary next button and a ghost back/"Not now" link (13px, `#7d7979`).
- **Step 1 — selfie (required)**: square tap target, bg `#eae9e9`, 2px border `rgba(32,30,29,.4)`, centered 64px/800 initials placeholder `#bab6b6`, bottom-left label "Tap to take a selfie" / "Photo added — tap to retake". Help text: "Front camera, arm's length, whatever you're wearing right now. It only has to be recognizable." Implement with `<input type="file" accept="image/*" capture="user">`.
- **Step 2 — identity**: Name (required), Church or organization, Where you're from. Inputs: bg `#f8f4f4`, 2px border `rgba(32,30,29,.4)`, padding 12px, 16px text, radius 0. Labels 11px/600 uppercase `.14em`.
- **Step 3 — contact**: inline note on `#fff2ef` with a 2px `#ec3013` left border: "At least one way to reach you. Phone is what most people will use." Fields: Mobile, Email, **Here with your spouse?** (select listing everyone already in the directory, default "Just me", help text: "Pick them from the list and you'll both show as a couple. Everyone still gets their own card and their own contact entry."), Instagram.
- **Validation**: photo required; name required; at least one of phone / email / instagram. Errors render as 13px/600 `#ae1800` on `#fff2ef` with a 2px `#ec3013` left border.

### 3. Everyone (directory)
- **Header** (shared by all app tabs): kicker "Pastor's Camp" + tab title (20px/800), right-aligned count meta (11px uppercase `#7d7979`); 2px bottom rule.
- **View switcher**: three equal buttons — Faces / List / Cards — 11px uppercase `.12em`, flush left, 2px rules between and below; selected = bg `#201e1d`, text `#f3f2f2`; unselected = bg `#f3f2f2`, text `#7d7979`.
- **Search**: single input, placeholder "Search name, church, city"; matches name, church, and town.
- **Faces**: `grid-template-columns: 1fr 1fr 1fr`, `gap: 2px` on a `rgba(32,30,29,.4)` ground (the gap IS the rule), tiles `aspect-ratio: .82`, photo fills the tile, name strip at the bottom on `#f3f2f2` with a 2px top rule (12px/600, first name only). Couples carry a top-right `#ec3013` "&" chip (10px/800, padding 3px 6px).
- **List**: rows padding 12px 20px, 1px `rgba(32,30,29,.15)` rule, 48px square avatar with 2px border, name 16px/600, sub "Church · Town" 12px `#7d7979` truncated, plus "Here with <name>" 11px uppercase `#ae1800` when linked.
- **Cards**: one attendee at a time in a 2px-bordered card on `#f8f4f4`: photo `aspect-ratio: 1.1`, name 24px/800, church 14px, town 12px uppercase `#7d7979`, spouse line 13px `#ae1800`, full-width "Open card" primary. Below: "Back" / "Next face" outlined buttons and an "N of 22" counter.
- **Footer action**: "Download everyone (.vcf)" — bg `#201e1d`, text `#f3f2f2`, hover `#444141` — with the note "One file, N contacts. Open it on your phone and your address book takes them all in at once."

### 4. Person card
- Back link "← Back to everyone" (13px/600 `#ae1800`); square photo; name 32px/800 `letter-spacing: -.02em`; church 15px; town 11px uppercase `#7d7979`; 2px rule.
- **Spouse row** (when linked): bg `#fff2ef`, hover `#ffe0d9`, 44px avatar, kicker "Here together", partner name 16px/600 — tapping opens the partner's card.
- **Contact rows**: label left (11px uppercase `#7d7979`), value right (16px/600), 1px rules; Call → `tel:`, Text → `sms:`, Email → `mailto:`, Instagram → `https://instagram.com/<handle>`. Minimum row height 44px.
- **Primary action**: "Add to my contacts" → downloads that person's .vcf. Note: "Downloads a single contact card with the photo attached."

### 5. This week (schedule)
Per-day blocks: day header bar bg `#201e1d`, text `#f3f2f2`, day name 18px/800 left, date 11px uppercase `#bab6b6` right. Items: 66px time gutter (12px/600 `#7d7979`), title 15px/600, location 12px `#7d7979`, 1px rules. Content is organizer-supplied; the prototype's three days are placeholder.

### 6. Where we're from (map)
Full-bleed **Leaflet** map on OpenStreetMap tiles, `filter: grayscale(1) contrast(1.06) brightness(1.04)` on the tile pane, bounds fit to the attendee set with 42px padding and `minZoom = fitZoom - 2`. One pin per town: solid `#ec3013` square-cornered circleless div marker, 2px `#201e1d` border, white head count inside, 28/34/40px by group size, hover `#dd2b0f`. Tap → popup (square, 2px `#201e1d` border, 186px wide) listing the campers there; tap a name → opens that person's card. Bottom legend strip: "Tap a pin, then a name" / "N towns". OpenStreetMap attribution is a license requirement — keep it. Coordinates: geocode the free-text city on save and cache lat/lng on the record.

### 7. Photos
Intro copy + "Add photos" primary. Two-up grid, `gap: 2px` on the divider ground, `aspect-ratio: 1` tiles, contributor credit bottom-left (11px uppercase `#7d7979`), newest first. Same upload pipeline as selfies.

### 8. You / Organizer
- **Joined**: 84px avatar + name (22px/800), church, town; outlined "Edit what people see"; note "Your phone, email and Instagram are visible to all N campers."
- **Not joined**: heading "You're not in the directory yet", body "Forty people just met you this week. Give them a way to find you again.", primary "Add me to the directory".
- **Organizer** (behind a flag): dark section label "Organizer view"; two stat cells split by a 2px rule — Joined (`#201e1d`) and Still missing (`#ec3013`), numbers 32px/800; roster rows with a "Nudge" action (12px/600 `#ae1800`); "Export the roster (.vcf)".

### Tab bar
Five tabs — People / Schedule / Towns / Photos / Me — 20px Lucide icons (user, calendar, map-pin, image, circle-user) over 10px uppercase labels, `letter-spacing: .06em`. Active: 4px `#ec3013` top border and `#201e1d` ink; inactive `#9b9797`, transparent border. 2px rule above the bar.

### Toast
Absolute, left/right 16px, 88px from the bottom, bg `#201e1d`, text `#f3f2f2`, padding 13px 16px, 13px/600, auto-dismiss 2600ms.

## Interactions & Behavior
- **Entry**: QR → one unguessable URL, `/c/<camp-token>`. No accounts, no passwords. Anyone with the link can read the directory and add themselves.
- **Identity**: on first submit issue a signed cookie / localStorage token that claims the record so the person can edit from the same phone. "Email me my edit link" covers a new device.
- **Privacy**: everything submitted is visible to everyone with the link, stated plainly on the join screen. No per-field toggles in v1.
- **Navigation**: welcome → join (3 steps) or browse; tabs switch views; opening a person pushes a detail view (back returns to the list, tab state preserved). Give the detail view its own route so back-button behavior is correct on mobile.
- **Spouse linking**: separate records joined by `spouse_id`, written on **both** records at save. Selecting a partner who has not joined yet should hold a pending link by name and resolve it when a matching record appears.
- **Map → directory**: tapping a name in a popup opens that person's card (in the prototype this is a `postMessage` from the map iframe; in a real app it is just navigation).
- **Town → directory** (optional, present in an earlier iteration): tapping a town can filter the directory by that town.
- **Validation**: as listed under Join. Errors appear inline under the fields, non-blocking layout.
- **Transitions**: none beyond instant state changes and the toast — keep it plain and fast.
- **Responsive**: designed at 390px. Above that, the same single column centered (max 390–480px) on a `#201e1d` ground. No desktop-specific layout is needed.

## State Management
Client state in the prototype: `screen` (welcome | join | app), `tab`, `view` (grid | list | cards), `person` (selected index/id), `deckIdx` (cards position), `step` (0–2), `query`, `joined`, `selfie`, `toast`, `form { name, church, city, phone, email, ig, spouse }`, `err`.
Server state: the attendee list for the camp token, the camp's schedule, the photo roll, and the caller's own record (via the claim token). Fetch the roster once on load and refresh on focus; 40 records is nothing.

## Endpoints (suggested)
- `GET /c/<token>` — camp shell + roster
- `POST /c/<token>/people` / `PATCH /c/<token>/people/<id>` — join and edit (multipart for the photo)
- `GET /c/<token>/person/<id>.vcf` — one contact
- `GET /c/<token>/all.vcf` — every joined attendee, concatenated
- `POST /c/<token>/photos` — photo wall upload
Both vCard endpoints return `text/vcard` with `Content-Disposition: attachment`.

## vCard details
vCard **3.0** for widest phone support. Fields: `N`, `FN`, `ORG`, `TEL;TYPE=CELL`, `EMAIL`, `ADR;TYPE=HOME`, `X-SOCIALPROFILE;TYPE=instagram`, `X-ABRELATEDNAMES;TYPE=spouse` when linked, `NOTE` naming the camp and date, and the selfie as `PHOTO;ENCODING=b;TYPE=JPEG` from the 256px derivative. CRLF line endings, fold lines at 75 octets. Test the bulk file on both iOS Contacts and Android (iOS prompts once for a multi-contact file; Android varies by OEM). Keep the bundle under ~4MB, which 256px photos allow for 40 people.

## Data model
| Field | Type | Rule |
| --- | --- | --- |
| name | string | required |
| photo | image | required; camera capture or library |
| phone | E.164 | one of phone / email / instagram required |
| email | string | optional |
| instagram | handle | store bare, render with @ |
| church | string | optional |
| city | string | optional; free text, geocoded (cache lat/lng) |
| spouse_id | ref | optional; self-referential, written both ways |

Photos: resize client-side to a 1024px square before upload, strip EXIF, store 1024 and 256 derivatives, cap the original at 10MB.

## Design Tokens
Colors: bg `#f3f2f2`, surface `#eae9e9`, input surface `#f8f4f4`, text `#201e1d`, accent `#ec3013`, accent hover/pressed `#dd2b0f`, accent text-safe `#ae1800`, accent tints `#fff2ef` / `#ffe0d9` / `#ffc4b8`, neutrals `#d7d3d3` `#bab6b6` `#9b9797` `#7d7979` `#605d5d` `#444141`, divider `rgba(32,30,29,.4)` (2px major) and `rgba(32,30,29,.15)` (1px row rule).
Type: **Archivo** 400/600/800 only. Sizes in use: 40, 32, 30, 24, 22, 20, 18, 16, 15, 14, 13, 12, 11, 10px. Headings 800 with `letter-spacing: -.015em` to `-.02em`; kickers and labels 600 uppercase with `.12em`–`.16em`.
Spacing: 4 / 8 / 12 / 16 / 20 / 24 / 32px. Screen gutter 20px.
Radius: **0 everywhere.**
Shadows: only two — phone shell `0 12px 32px rgba(45,43,43,.5)` and toast/popup `0 12px 32px rgba(45,43,43,.28–.4)`.
Focus: `:focus-visible { outline: 2px solid #ec3013; outline-offset: 2px }` — never the browser default.

## Assets
- **Selfies and camp photos are placeholders** in the prototype (initials monograms and empty tiles) — no image generation was used. Real photos drop into the same frames; render them at `object-fit: cover` and, per the design system, consider the grayscale treatment for the photo wall only (keep selfies in color so faces read).
- Icons: Lucide (https://lucide.dev), 20px, 2px stroke, `stroke-linecap: square`.
- Font: Archivo via Google Fonts.
- Map tiles: OpenStreetMap via Leaflet 1.9.4; attribution required.
- Attendee data in the prototype is invented, as is the schedule.

## Screenshots
`screenshots/` holds one capture per state, in flow order: welcome, the three join steps (the third shows the spouse picker), the three directory views, a person card with a spouse row, schedule, photo wall, the Me/Organizer tab, and the towns map with a pin popup open. They were taken at 62% zoom so a full 390x788 phone fits one frame — read type sizes from this README, not off the pixels.

## Files
- `Camp Directory.dc.html` — the full interactive prototype (all screens, join flow, vCard export, spouse linking). Open it in a browser.
- `towns-map.html` — the Leaflet hotspot map, loaded by the prototype's Towns tab; real town coordinates live here.
- `Camp Directory Spec.dc.html` — the shorter product spec (scope, data model, screens, vCard, open questions), printable.
- `support.js` — runtime support file the two .dc.html prototypes load; keep it beside them or they render blank.
- `doc-page.js` — support file for the spec document's print layout; not part of the app.

## Open questions for the organizer
How long does the link stay live after camp, and does anything get deleted? Can attendees remove themselves later? Who counts as an organizer and how do they get that view? Is the photo wall moderated?
