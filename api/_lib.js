// Shared helpers for the site's API (Vercel functions). Files starting with "_" are not routes.
import { createHmac, timingSafeEqual } from "node:crypto";
import postgres from "postgres";

export const json = (data, status = 200, headers = {}) =>
  new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json", "cache-control": "no-store", ...headers } });

// ---- the family code: one shared passcode keeps strangers from spending the API keys ----
const sign = (code) => createHmac("sha256", code).update("board-lab-family").digest("hex");
export const cookieFor = (code) => `bl=${sign(code)}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=31536000`;
export function codeMatches(given) {
  const code = process.env.FAMILY_CODE || "";
  const a = Buffer.from(String(given ?? "").trim().toLowerCase()), b = Buffer.from(code.trim().toLowerCase());
  return !!code && a.length === b.length && timingSafeEqual(a, b);
}
/** Returns a Response to send back when the caller may not use the API, or null when they may. */
export function gate(request) {
  const code = process.env.FAMILY_CODE;
  if (!code) return json({ error: "not_configured", message: "Set FAMILY_CODE in Vercel." }, 503);
  const got = /(?:^|;\s*)bl=([0-9a-f]{64})/.exec(request.headers.get("cookie") || "")?.[1] || "";
  const want = sign(code);
  if (got.length !== want.length || !timingSafeEqual(Buffer.from(got), Buffer.from(want))) return json({ error: "locked" }, 401);
  return null;
}

// ---- Postgres (the shared database; our tables are prefixed board_) ----
// Vercel's Neon and Postgres integrations name the pooled connection string differently.
export const dbUrl = () => process.env.DATABASE_URL || process.env.POSTGRES_URL || process.env.DATABASE_URL_UNPOOLED || process.env.POSTGRES_PRISMA_URL || "";
let _sql = null, _ready = null;
export async function db() {
  if (!dbUrl()) throw Object.assign(new Error("DATABASE_URL is not set"), { status: 503 });
  _sql ??= postgres(dbUrl(), { max: 1, prepare: false, idle_timeout: 20 });
  _ready ??= (async () => {
    await _sql`create table if not exists board_designs (id text primary key, data jsonb not null, updated_at timestamptz not null default now())`;
    await _sql`create table if not exists board_ai_log (id bigserial primary key, at timestamptz not null default now(), kind text not null, model text, detail text)`;
  })().catch((e) => { _ready = null; throw e; });
  await _ready;
  return _sql;
}
/** Counts today's calls of one kind and refuses past the limit; logs this one. Fails open if there is no database. */
export async function underDailyLimit(kind, limit, model, detail = "") {
  let sql;
  try { sql = await db(); } catch { return true; }
  const [{ n }] = await sql`select count(*)::int as n from board_ai_log where kind = ${kind} and at > now() - interval '24 hours'`;
  if (n >= limit) return false;
  await sql`insert into board_ai_log (kind, model, detail) values (${kind}, ${model}, ${String(detail).slice(0, 200)})`;
  return true;
}
export const fail = (e) => json({ error: "server", message: String(e?.message || e).slice(0, 300) }, e?.status || 500);
