import { codeMatches, cookieFor, gate, json } from "./_lib.js";
export async function GET(request) { return gate(request) ?? json({ ok: true }); }
export async function POST(request) {
  if (!process.env.FAMILY_CODE) return json({ error: "not_configured", message: "Set FAMILY_CODE in Vercel." }, 503);
  const body = await request.json().catch(() => ({}));
  if (!codeMatches(body.code)) return json({ error: "wrong_code" }, 401);
  return json({ ok: true }, 200, { "set-cookie": cookieFor(process.env.FAMILY_CODE) });
}
