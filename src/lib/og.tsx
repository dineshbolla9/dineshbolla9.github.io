// Shared renderer for the 1200×630 social preview images (LinkedIn, X, Slack, iMessage).
// Rendered once at build time by next/og; fonts are read from the self-hosted Geist package.
import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const OG_SIZE = { width: 1200, height: 630 };

const font = (f: string) => readFile(join(process.cwd(), "node_modules/geist/dist/fonts", f));

// Soft colour fields as an SVG background: resvg renders SVG radial gradients smoothly,
// whereas CSS radial-gradient in Satori shows hard edges.
const glow = (accent: string) =>
  "data:image/svg+xml;base64," +
  Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><defs>` +
      `<radialGradient id="a" cx="1010" cy="110" r="520" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${accent}" stop-opacity=".42"/><stop offset=".45" stop-color="${accent}" stop-opacity=".12"/><stop offset="1" stop-color="${accent}" stop-opacity="0"/></radialGradient>` +
      `<radialGradient id="b" cx="120" cy="700" r="560" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#9b7bff" stop-opacity=".22"/><stop offset="1" stop-color="#9b7bff" stop-opacity="0"/></radialGradient>` +
      `</defs><rect width="1200" height="630" fill="url(#a)"/><rect width="1200" height="630" fill="url(#b)"/></svg>`,
  ).toString("base64");

export async function renderOg(o: { eyebrow: string; title: string; subtitle: string; chips: string[]; accent?: string }) {
  const [regular, semibold, mono] = await Promise.all([
    font("geist-sans/Geist-Regular.ttf"), font("geist-sans/Geist-SemiBold.ttf"), font("geist-mono/GeistMono-Regular.ttf"),
  ]);
  const accent = o.accent ?? "#4f8dff";
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "64px 72px", background: "linear-gradient(135deg, #060a14 0%, #0b1430 55%, #170f33 100%)", color: "#e9eef8", fontFamily: "Geist", position: "relative" }}>
        {/* grid texture */}
        <div style={{ position: "absolute", top: 0, left: 0, width: 1200, height: 630, display: "flex", backgroundImage: "linear-gradient(rgba(120,150,220,.07) 1px, transparent 1px), linear-gradient(90deg, rgba(120,150,220,.07) 1px, transparent 1px)", backgroundSize: "56px 56px" }} />
        {/* glow */}
        <img alt="" width={1200} height={630} style={{ position: "absolute", top: 0, left: 0 }} src={glow(accent)} />
        {/* pipeline motif */}
        <div style={{ position: "absolute", right: 72, top: 92, display: "flex", alignItems: "center", gap: 0 }}>
          {["#4f8dff", "#6f7dff", "#9b7bff", "#6fa8ff", "#3fc9e8"].map((c, i) => (
            <div key={c} style={{ display: "flex", alignItems: "center" }}>
              {i > 0 && <div style={{ width: 44, height: 2, background: "linear-gradient(90deg, rgba(127,154,214,.35), rgba(127,154,214,.8))", display: "flex" }} />}
              <div style={{ width: 26, height: 26, borderRadius: 26, border: "2px solid rgba(127,154,214,.55)", display: "flex", alignItems: "center", justifyContent: "center", background: "#0d1528" }}>
                <div style={{ width: 10, height: 10, borderRadius: 10, background: c, display: "flex" }} />
              </div>
            </div>
          ))}
        </div>

        <div style={{ display: "flex", flexDirection: "column", position: "relative" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14, fontFamily: "GeistMono", fontSize: 22, letterSpacing: 3, color: accent, textTransform: "uppercase" }}>
            <div style={{ width: 28, height: 2, background: accent, display: "flex" }} />
            {o.eyebrow}
          </div>
          <div style={{ fontSize: o.title.length > 28 ? 64 : 76, fontWeight: 600, letterSpacing: -2.5, lineHeight: 1.05, marginTop: 26, maxWidth: 980, display: "flex" }}>{o.title}</div>
          <div style={{ fontSize: 30, color: "#b7c3da", marginTop: 22, maxWidth: 960, lineHeight: 1.35, display: "flex" }}>{o.subtitle}</div>
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", position: "relative" }}>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap", maxWidth: 820 }}>
            {o.chips.map((c) => (
              <div key={c} style={{ display: "flex", fontSize: 22, padding: "9px 18px", borderRadius: 999, border: "1px solid #2a3a5e", background: "rgba(13,21,40,.8)", color: "#e9eef8" }}>{c}</div>
            ))}
          </div>
          <div style={{ display: "flex", fontFamily: "GeistMono", fontSize: 22, color: "#8796b3" }}>dineshbolla9.github.io</div>
        </div>
      </div>
    ),
    {
      ...OG_SIZE,
      fonts: [
        { name: "Geist", data: regular, weight: 400, style: "normal" },
        { name: "Geist", data: semibold, weight: 600, style: "normal" },
        { name: "GeistMono", data: mono, weight: 400, style: "normal" },
      ],
    },
  );
}
