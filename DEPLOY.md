# Deploying the Pastor's Camp Directory

The app is a small Node (Next.js) server that saves camp data and uploaded photos
to a folder on disk. To keep that data, it needs a host with a **persistent disk**
and a **single always-on instance** (the file store isn't shared across multiple
machines). Render, Railway, and Fly all do this. Render is the least work.

---

## Render (recommended — GitHub-connected, no CLI)

A `render.yaml` blueprint in this repo provisions the web service **and** a 1 GB
persistent disk automatically.

1. **Render dashboard → New → Blueprint.**
2. Pick the `camp-directory` repo. Render reads `render.yaml` and shows the service
   `pastors-camp-directory` with a disk mounted at `/var/data`.
3. When prompted, set **`CAMP_HOME_TOKEN`** to your real camp token (see below).
4. **Apply.** Render runs `npm ci && npm run build`, then `npm run start`, and gives
   you a `https://pastors-camp-directory.onrender.com` URL.

That's it — every push to the deploy branch redeploys automatically, and the disk
keeps your attendees and photos across deploys.

**Plan note:** a persistent disk requires a paid instance (**Starter, ~$7/mo**).
Render's free tier has no persistent disk and sleeps when idle, so joins/photos
would reset — don't use free for a live camp.

**Branch:** the blueprint currently deploys from `claude/session-o3h4ib`. Once the
PR is merged, change `branch:` in `render.yaml` to `main` (or set it in the
dashboard) so it tracks main.

---

## Your camp token

Each camp lives at one unguessable URL, `/c/<token>`. I generated one for you:

```
wdI7alBsNyMn4U3g53TutOpp
```

- Your camp: `https://<your-app>.onrender.com/c/wdI7alBsNyMn4U3g53TutOpp`
- Set `CAMP_HOME_TOKEN=wdI7alBsNyMn4U3g53TutOpp` so the bare domain redirects there.
- Put **that full URL** on the QR poster. Anyone with the link can view and add
  themselves; keep the token off any public page.
- A real token starts with an **empty** directory. The showcase roster (22 sample
  people) only lives at `/c/demo` — safe to share as a preview, or ignore.

Want a fresh token instead? Run: `node -e "console.log(require('crypto').randomBytes(18).toString('base64url'))"`

---

## Environment variables

| Variable | Purpose | Example |
| --- | --- | --- |
| `CAMP_DATA_DIR` | Where camp JSON + photos are written. Point at the mounted disk. | `/var/data` |
| `CAMP_HOME_TOKEN` | Token the bare domain (`/`) redirects to. | `wdI7alBsNyMn4U3g53TutOpp` |
| `CAMP_NAME` | Header kicker + vCard NOTE for real camps (optional). | `Pastor's Camp 2026` |
| `CAMP_DATE` | Date shown in the vCard NOTE (optional). | `August 2026` |
| `CAMP_DEMO_TOKEN` | Which token gets the sample roster (optional). | `demo` |
| `CAMP_ADMIN_KEY` | Unlocks the reset page `/c/<token>/reset`. Unset = reset disabled. | *(a long random string)* |

---

## Resetting a camp (clearing all entries)

Set **`CAMP_ADMIN_KEY`** to a long random string in the Render dashboard, then visit:

```
https://<your-domain>/c/<token>/reset
```

Paste the admin key, tick the confirmation box, and **Reset the camp** — it deletes every
attendee and uploaded photo for that camp and returns it to an empty directory (no undo,
no redeploy). The endpoint returns 503 until `CAMP_ADMIN_KEY` is set, and 401 on a wrong
key. Keep the key private — anyone with it and the camp URL can wipe the roster.

---

## Railway or Fly (alternative — uses the Dockerfile)

Both build from the included `Dockerfile`. Keep it to **one** instance so the
volume isn't split.

**Railway:** New Project → Deploy from repo → add a **Volume** mounted at `/data` →
set `CAMP_DATA_DIR=/data` and `CAMP_HOME_TOKEN=<token>`.

**Fly:** `fly launch` (it detects the Dockerfile), then:

```bash
fly volumes create camp_data --size 1
```

and in `fly.toml` mount it and set env:

```toml
[env]
  CAMP_DATA_DIR = "/data"
  CAMP_HOME_TOKEN = "wdI7alBsNyMn4U3g53TutOpp"

[[mounts]]
  source = "camp_data"
  destination = "/data"
```

Keep `min_machines_running = 1` and don't scale past one machine.
