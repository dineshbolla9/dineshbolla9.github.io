// Validates every internal link/asset in the static export (out/) and lists external links.
// Run after `npm run build`. Internal failures exit non-zero; external links are only listed
// (pass --external to also request them, which needs network access).
import { readdirSync, readFileSync, statSync, existsSync } from "node:fs";
import { join, resolve } from "node:path";

const OUT = resolve("out");
if (!existsSync(OUT)) { console.error("out/ not found: run `npm run build` first."); process.exit(2); }

const pages = [];
(function walk(d) { for (const f of readdirSync(d)) { const p = join(d, f); if (statSync(p).isDirectory()) walk(p); else if (p.endsWith(".html")) pages.push(p); } })(OUT);

const exists = (url) => {
  const clean = decodeURIComponent(url.split("#")[0].split("?")[0]);
  if (!clean || clean === "/") return true;
  const f = join(OUT, clean);
  return existsSync(f) && (statSync(f).isFile() || existsSync(join(f, "index.html")));
};

const bad = [], external = new Set();
let checked = 0;
for (const page of pages) {
  const html = readFileSync(page, "utf8");
  const ids = new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
  for (const m of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
    const u = m[1];
    if (/^(mailto:|tel:|data:|javascript:)/.test(u)) continue;
    if (/^https?:\/\//.test(u)) { external.add(u); continue; }
    checked++;
    if (u.startsWith("#")) { if (u.length > 1 && !ids.has(u.slice(1))) bad.push(`${page.replace(OUT, "")}: missing anchor ${u}`); continue; }
    if (u.startsWith("/")) {
      if (!exists(u)) bad.push(`${page.replace(OUT, "")}: broken ${u}`);
      const [, hash] = u.split("#");
      if (hash && exists(u)) {
        const t = join(OUT, u.split("#")[0], u.split("#")[0].endsWith("/") ? "index.html" : "");
        if (existsSync(t) && t.endsWith(".html") && !readFileSync(t, "utf8").includes(`id="${hash}"`)) bad.push(`${page.replace(OUT, "")}: missing anchor ${u}`);
      }
    }
  }
}

if (process.argv.includes("--external")) {
  for (const u of external) {
    try { const r = await fetch(u, { method: "HEAD", redirect: "follow" }); if (r.status >= 400 && r.status !== 999) bad.push(`external ${u} -> ${r.status}`); }
    catch (e) { bad.push(`external ${u} -> ${e.message}`); }
  }
}

console.log(`${pages.length} pages, ${checked} internal references checked, ${external.size} unique external links${process.argv.includes("--external") ? " requested" : " (not requested)"}.`);
if (bad.length) { console.error(bad.join("\n")); process.exit(1); }
console.log("No broken internal links.");
