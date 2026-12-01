// Run the website locally the way Vercel does: static files from site/, functions from api/.
//   npm run site && FAMILY_CODE=test node scripts/site-dev.mjs   → http://localhost:3200
import { createServer } from "node:http";
import { existsSync, readFileSync, statSync } from "node:fs";
import { extname, join, normalize } from "node:path";
const root = new URL("..", import.meta.url).pathname, port = +(process.env.PORT || 3200);
const TYPES = { ".html": "text/html; charset=utf-8", ".txt": "text/plain", ".js": "text/javascript", ".png": "image/png" };
createServer(async (req, res) => {
  const url = new URL(req.url, `http://localhost:${port}`);
  try {
    if (url.pathname.startsWith("/api/")) {
      const name = url.pathname.slice(5).replace(/[^a-z0-9-]/gi, "");
      const file = join(root, "api", name + ".js");
      if (name.startsWith("_") || !existsSync(file)) { res.writeHead(404).end("not found"); return; }
      const mod = await import(file), fn = mod[req.method];
      if (!fn) { res.writeHead(405).end("method not allowed"); return; }
      const chunks = []; for await (const c of req) chunks.push(c);
      const out = await fn(new Request(url, { method: req.method, headers: req.headers, body: chunks.length ? Buffer.concat(chunks) : undefined }));
      const headers = Object.fromEntries(out.headers); if (headers["set-cookie"]) headers["set-cookie"] = headers["set-cookie"].replace("; Secure", "");
      res.writeHead(out.status, headers).end(Buffer.from(await out.arrayBuffer())); return;
    }
    let file = normalize(join(root, "site", url.pathname));
    if (!file.startsWith(join(root, "site"))) { res.writeHead(403).end(); return; }
    if (existsSync(file) && statSync(file).isDirectory()) file = join(file, "index.html");
    if (!existsSync(file)) { res.writeHead(404).end("not found"); return; }
    res.writeHead(200, { "content-type": TYPES[extname(file)] || "application/octet-stream" }).end(readFileSync(file));
  } catch (e) { res.writeHead(500).end(String(e)); }
}).listen(port, () => console.log(`http://localhost:${port}`));
