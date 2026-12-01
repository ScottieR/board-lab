import { timingSafeEqual } from "node:crypto";
import { db, fail, json } from "./_lib.js";
// The workshop's door. Only the build agent uses it, with WORKSHOP_TOKEN (never the family code).
//   GET  /api/workshop            -> every design whose status is "queued" (full rows)
//   POST /api/workshop {id, status?, note?, play?, summary?, stls?}  -> merges these into the design's row
const allowed = (request) => {
  const want = process.env.WORKSHOP_TOKEN || "", got = (request.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
  return !!want && got.length === want.length && timingSafeEqual(Buffer.from(got), Buffer.from(want));
};
export async function GET(request) {
  if (!allowed(request)) return json({ error: "locked" }, 401);
  try {
    const sql = await db();
    const rows = await sql`select id, data, updated_at from board_designs where data->>'status' = 'queued' order by updated_at asc limit 10`;
    return json(rows.map((r) => ({ id: r.id, updatedAt: r.updated_at, data: r.data })));
  } catch (e) { return fail(e); }
}
export async function POST(request) {
  if (!allowed(request)) return json({ error: "locked" }, 401);
  try {
    const b = await request.json();
    if (typeof b.id !== "string" || !/^[a-z0-9_-]{4,40}$/i.test(b.id)) return json({ error: "bad_request" }, 400);
    if (b.status && !["queued", "building", "designed", "ready", "stuck"].includes(b.status)) return json({ error: "bad_status" }, 400);
    const patch = {};
    for (const k of ["status", "note", "play", "summary"]) if (typeof b[k] === "string") patch[k] = b[k].slice(0, 400);
    if (Array.isArray(b.stls)) patch.stls = b.stls.slice(0, 20).map((x) => String(x).slice(0, 200));
    const sql = await db();
    const r = await sql`update board_designs set data = data || ${sql.json(patch)}, updated_at = now() where id = ${b.id} returning id`;
    return r.length ? json({ ok: true }) : json({ error: "not_found" }, 404);
  } catch (e) { return fail(e); }
}
