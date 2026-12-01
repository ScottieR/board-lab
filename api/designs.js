import { db, fail, gate, json } from "./_lib.js";
// The family's notebooks and shelf: one row per idea. Saves merge into the row so fields the workshop wrote (play, stls, summary) survive.
export async function GET(request) {
  const locked = gate(request); if (locked) return locked;
  try {
    const sql = await db();
    const rows = await sql`select id, data from board_designs order by updated_at desc limit 60`;
    return json(rows.map((r) => ({ id: r.id, data: r.data })));
  } catch (e) { return fail(e); }
}
export async function PUT(request) {
  const locked = gate(request); if (locked) return locked;
  try {
    const { id, data } = await request.json();
    if (typeof id !== "string" || !/^[a-z0-9_-]{4,40}$/i.test(id) || !data || typeof data !== "object") return json({ error: "bad_request" }, 400);
    const text = JSON.stringify(data);
    if (text.length > 900_000) return json({ error: "too_big" }, 413);
    const sql = await db();
    await sql`insert into board_designs (id, data, updated_at) values (${id}, ${sql.json(data)}, now())
              on conflict (id) do update set data = board_designs.data || excluded.data, updated_at = now()`;
    // Tell the build agent there is work, if a trigger is configured (best effort; the agent also polls).
    if (data.status === "queued" && process.env.WORKSHOP_WEBHOOK) {
      fetch(process.env.WORKSHOP_WEBHOOK, { method: "POST", headers: { "content-type": "application/json", ...(process.env.WORKSHOP_WEBHOOK_AUTH ? { authorization: process.env.WORKSHOP_WEBHOOK_AUTH } : {}) }, body: JSON.stringify({ text: `Studio design queued: ${id}` }) }).catch(() => {});
    }
    return json({ ok: true });
  } catch (e) { return fail(e); }
}
