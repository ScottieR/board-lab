import { put } from "@vercel/blob";
import { fail, gate, json, underDailyLimit } from "./_lib.js";
// A kid's sketch of one character or thing becomes a polished 2.5D figure (Nano Banana).
// The drawing is the brief: keep what they drew (shape, colours, the funny details), finish it beautifully.
const MODEL = process.env.ART_MODEL || "gemini-3-pro-image-preview";
export function artPrompt({ name, role, look, world, palette }) {
  return [
    `One character for a children's tabletop game, as a finished, hand-made clay miniature: "${name}"${role ? `, ${role}` : ""}.`,
    look ? `What the child drew and said about it (keep every one of these details, they matter to the child): ${look}.` : "",
    "If a child's sketch is attached, find this character in it and keep its shape, proportions, colours and funny details; turn the wobbly outline into a fully sculpted, charming 2.5D figure. Do not copy the pencil lines themselves.",
    world ? `The game's world: ${world}.` : "",
    Array.isArray(palette) && palette.length ? `Favour these colours: ${palette.slice(0, 4).join(", ")}.` : "",
    "Style: sculpted modelling clay with soft rounded bevels and fingerprints-smooth surfaces, seen from slightly above (three-quarter view), warm top-left key light, gentle contact shadow under it. Friendly, never scary.",
    "Show the whole figure once, centred, filling most of the frame, on a plain flat deep-blue (#1f2747) background with nothing else in the picture.",
    "Do not include any text, letters, numbers, labels, logos, frames or borders. Do not show more than one figure.",
  ].filter(Boolean).join("\n");
}
export async function POST(request) {
  const locked = gate(request); if (locked) return locked;
  try {
    if (!process.env.GEMINI_API_KEY) return json({ error: "not_configured", message: "Set GEMINI_API_KEY in Vercel." }, 503);
    const b = await request.json();
    const name = String(b.name || "").slice(0, 60), designId = String(b.designId || "").replace(/[^a-z0-9_-]/gi, "").slice(0, 40);
    if (!name || !designId) return json({ error: "bad_request" }, 400);
    if (!(await underDailyLimit("art", +(process.env.ART_DAILY_LIMIT || 40), MODEL, name))) return json({ error: "rate_limited" }, 429);
    const parts = [{ text: artPrompt({ name, role: String(b.role || "").slice(0, 80), look: String(b.look || "").slice(0, 300), world: String(b.world || "").slice(0, 120), palette: b.palette }) }];
    if (typeof b.sketch === "string" && b.sketch.length < 3e6) parts.push({ inline_data: { mime_type: "image/png", data: b.sketch } });
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`, {
      method: "POST", signal: AbortSignal.timeout(110_000),
      headers: { "content-type": "application/json", "x-goog-api-key": process.env.GEMINI_API_KEY },
      body: JSON.stringify({ contents: [{ role: "user", parts }], generationConfig: { responseModalities: ["IMAGE"], imageConfig: { aspectRatio: "1:1", imageSize: "1K" } } }),
    });
    const body = await res.json().catch(() => ({}));
    if (res.status === 429) return json({ error: "rate_limited" }, 429);
    if (!res.ok) return json({ error: "upstream", message: body?.error?.message || `Gemini answered ${res.status}` }, 502);
    let img = null;
    for (const c of body.candidates ?? []) for (const p of c.content?.parts ?? []) {
      const d = p.inlineData ? { mime: p.inlineData.mimeType, data: p.inlineData.data } : p.inline_data ? { mime: p.inline_data.mime_type, data: p.inline_data.data } : null;
      if (d?.data && !img) img = d;
    }
    if (!img) return json({ error: "no_image", message: body.candidates?.[0]?.finishReason || "no image came back" }, 502);
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 30) || "figure";
    const ext = /jpe?g/.test(img.mime || "") ? "jpg" : "png";
    const blob = await put(`board/${designId}/${slug}-${Date.now().toString(36)}.${ext}`, Buffer.from(img.data, "base64"), { access: "public", contentType: img.mime || "image/png" });
    return json({ url: blob.url });
  } catch (e) { return fail(e); }
}
