import { get } from "@vercel/blob";
import { gate, json } from "./_lib.js";
// Serves a generated picture from the private Blob store to signed-in family browsers only.
export async function GET(request) {
  const locked = gate(request); if (locked) return locked;
  const p = new URL(request.url).searchParams.get("p") || "";
  if (!/^board\/[a-z0-9_-]+\/[a-z0-9.-]+$/i.test(p)) return json({ error: "bad_request" }, 400);
  try {
    const r = await get(p, { access: "private" });
    if (!r || r.statusCode !== 200) return json({ error: "not_found" }, 404);
    return new Response(r.stream, { headers: { "content-type": r.blob.contentType || "image/png", "cache-control": "private, max-age=31536000, immutable" } });
  } catch { return json({ error: "not_found" }, 404); }
}
