// Regenerates docs/screenshots/*.png from the live site (or SITE_URL). Run: node scripts/screenshots.mjs
import { chromium, devices } from "@playwright/test";
const base = process.env.SITE_URL || "https://dineshbolla9.github.io";
const shots = [
  ["home-desktop", "/", { viewport: { width: 1440, height: 900 } }],
  ["demos-desktop", "/demos/", { viewport: { width: 1440, height: 900 } }],
  ["project-desktop", "/projects/automated-data-quality-platform/", { viewport: { width: 1440, height: 900 } }],
  ["home-mobile", "/", { ...devices["Pixel 7"] }],
];
const b = await chromium.launch();
for (const [name, path, ctx] of shots) {
  const c = await b.newContext({ ...ctx, colorScheme: "dark", reducedMotion: "reduce" });
  const p = await c.newPage();
  await p.goto(base + path, { waitUntil: "networkidle" });
  await p.waitForTimeout(800);
  await p.screenshot({ path: `docs/screenshots/${name}.png` });
  await c.close();
  console.log("saved", name);
}
await b.close();
