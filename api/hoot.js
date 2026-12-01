import { fail, gate, json, underDailyLimit } from "./_lib.js";
// Hoot's brain on the web: the Studio sends the same prompt it sends inside Claude, and gets one JSON object back.
const MODELS = { quick: process.env.HOOT_MODEL_QUICK || "claude-haiku-4-5", default: process.env.HOOT_MODEL || "claude-sonnet-5-5" };
export function parseJson(text) {
  const t = String(text).replace(/^\s*```(?:json)?/i, "").replace(/```\s*$/, "");
  const a = t.indexOf("{"), b = t.lastIndexOf("}");
  if (a < 0 || b <= a) throw new Error("Hoot did not answer with JSON");
  return JSON.parse(t.slice(a, b + 1));
}
export async function POST(request) {
  const locked = gate(request); if (locked) return locked;
  try {
    if (!process.env.ANTHROPIC_API_KEY) return json({ error: "not_configured", message: "Set ANTHROPIC_API_KEY in Vercel." }, 503);
    const { prompt, tier, images } = await request.json();
    if (typeof prompt !== "string" || !prompt || prompt.length > 60000) return json({ error: "bad_request" }, 400);
    const model = MODELS[tier === "quick" ? "quick" : "default"];
    if (!(await underDailyLimit("hoot", +(process.env.HOOT_DAILY_LIMIT || 400), model))) return json({ error: "rate_limited" }, 429);
    const content = [...(Array.isArray(images) ? images.slice(0, 2) : []).filter((d) => typeof d === "string" && d.length < 3e6)
      .map((data) => ({ type: "image", source: { type: "base64", media_type: "image/png", data } })), { type: "text", text: prompt }];
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST", signal: AbortSignal.timeout(90_000),
      headers: { "content-type": "application/json", "x-api-key": process.env.ANTHROPIC_API_KEY, "anthropic-version": "2023-06-01" },
      body: JSON.stringify({ model, max_tokens: 4000, system: "Answer with exactly one JSON object and nothing else: no prose, no code fences.", messages: [{ role: "user", content }] }),
    });
    const body = await res.json().catch(() => ({}));
    if (res.status === 429 || res.status === 529) return json({ error: "rate_limited" }, 429);
    if (!res.ok) return json({ error: "upstream", message: body?.error?.message || `Claude answered ${res.status}` }, 502);
    return json(parseJson((body.content || []).filter((p) => p.type === "text").map((p) => p.text).join("")));
  } catch (e) { return fail(e); }
}
