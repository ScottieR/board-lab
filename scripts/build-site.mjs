// Assemble the website Vercel serves (board.scottieryan.com):
//   /        the Studio (studio/index.html)
//   /play/   the touch player (player/index.html, built by `npm run player`)
// Both sources are HTML fragments (that is what a Claude artifact wants), so each is wrapped
// in a real document here. The API lives in /api.
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
const root = new URL("..", import.meta.url).pathname;
const page = (fragment) => {
  const at = fragment.indexOf("<style>");
  const head = fragment.slice(0, at), body = fragment.slice(at);
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="robots" content="noindex">
${head.trim()}
<style>:root{padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}body{margin:0;font:14px system-ui,sans-serif}img{max-width:100%}[hidden]{display:none!important}</style>
</head><body>
${body}
</body></html>
`;
};
rmSync(root + "site", { recursive: true, force: true });
mkdirSync(root + "site/play", { recursive: true });
writeFileSync(root + "site/index.html", page(readFileSync(root + "studio/index.html", "utf8")));
writeFileSync(root + "site/play/index.html", page(readFileSync(root + "player/index.html", "utf8")));
writeFileSync(root + "site/robots.txt", "User-agent: *\nDisallow: /\n");
console.log("site/ built: / (Studio), /play/ (player)");
