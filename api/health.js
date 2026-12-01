import { json } from "./_lib.js";
// What's connected, without revealing any values.
export async function GET() {
  const has = (k) => !!process.env[k];
  return json({ ok: true, hoot: has("ANTHROPIC_API_KEY"), art: has("GEMINI_API_KEY"), storage: has("DATABASE_URL"),
    images: has("BLOB_READ_WRITE_TOKEN") || has("BLOB_STORE_ID"), familyCode: has("FAMILY_CODE") });
}
