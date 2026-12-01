# Deploying the website (board.scottieryan.com)

`/` is the Studio, `/play/` is the touch player, `/api/*` are Vercel functions. Vercel builds
`main` on every push (`npm run site` → `site/`). Not yet deployed as of 2026-11-30.

## 1. Vercel project
1. Vercel → Add New → Project → import `ScottieR/board-lab`. Root directory: the repo root.
   Framework preset: **Other** (`vercel.json` sets the build command and output folder). Node 22.
2. Domain: `board.scottieryan.com` (Settings → Domains), CNAME `board` → `cname.vercel-dns.com`
   at Cloudflare (DNS only, grey cloud).

## 2. Storage
- **Postgres:** give this project its own database: Vercel → Storage → Neon → create a new one and
  connect it to the project (that sets `DATABASE_URL`). Do not point it at the shared analytics
  database; that one is for app events. Tables `board_designs` and `board_ai_log` are created on
  first request.
- **Blob:** Vercel → Storage → Blob → connect (public store). Generated art goes to `board/<designId>/…`.

## 3. Environment variables (Production)
| Variable | Value |
| --- | --- |
| `FAMILY_CODE` | the secret word the kids type once per device (not case-sensitive). Without it the API refuses everything |
| `ANTHROPIC_API_KEY` | Hoot (`claude-haiku-4-5` for chat, `claude-sonnet-5-5` for drawings, the critic and "Make it amazing") |
| `GEMINI_API_KEY` | Nano Banana figures from the kids' drawings (`gemini-3-pro-image-preview`) |
| `DATABASE_URL` | set by connecting the project's own Neon database |
| `BLOB_READ_WRITE_TOKEN` or `BLOB_STORE_ID` | set by connecting the Blob store |

Workshop (building queued games without copy-paste): `WORKSHOP_TOKEN` (a long random string; the build agent sends it as `Authorization: Bearer …` to `/api/workshop` to read queued designs and report status) and, optionally, `WORKSHOP_WEBHOOK` (+ `WORKSHOP_WEBHOOK_AUTH`) which the site calls the moment someone taps Build it!, so the agent starts at once instead of on its next poll.

Optional: `HOOT_DAILY_LIMIT` (default 400 calls/day), `ART_DAILY_LIMIT` (default 40 images/day,
about US$0.13 each), `HOOT_MODEL`, `HOOT_MODEL_QUICK`, `ART_MODEL`.

## 4. Check it
`curl -s https://board.scottieryan.com/api/health` →
`{"ok":true,"hoot":true,"art":true,"storage":true,"images":true,"familyCode":true}`.
A `false` names the variable that is missing.

## Local
`npm run site && FAMILY_CODE=test node scripts/site-dev.mjs` → http://localhost:3200

## Notes
- The Studio is one file that runs both as a Claude artifact and on the website (`WEB` in
  `studio/index.html`). On the website Hoot, saving and art come from `/api`.
- Designs saved inside the Claude artifact are not copied to the website's database.
- No event tracking (Scottie, 2026-11-30: "not yet").
