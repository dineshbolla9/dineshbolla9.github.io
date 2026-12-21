// Social preview images as real .png files (GitHub Pages sets Content-Type from the extension,
// and LinkedIn rejects images served as application/octet-stream). Rendered at build time.
import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { renderOg } from "@/lib/og";
import { products } from "@/lib/data";

export const dynamic = "force-static";
export const dynamicParams = false;

const ACCENT: Record<string, string> = { itsi: "#4f8dff", dq: "#2fd0aa", tc: "#9b7bff" };
// One headline result per project, each from the repository README.
const HEADLINE: Record<string, string> = {
  itsi: "24,918 real incidents reconciled",
  dq: "100% precision & recall on 18 defect types",
  tc: "0.425 macro F1 vs 0.163 baseline",
};

export function generateStaticParams() {
  return [{ file: "home.png" }, { file: "linkedin-banner.png" }, ...products.map((p) => ({ file: `${p.repo}.png` }))];
}

export async function GET(_req: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  if (file === "linkedin-banner.png") return banner();
  if (file === "home.png") {
    return renderOg({
      eyebrow: "MSc Data Science · University of Surrey",
      title: "Dinesh Kumar Bolla",
      subtitle: "Data & AI engineering: tested pipelines, data quality, and ML that knows when to ask a person.",
      chips: ["IT Service Intelligence", "Automated Data Quality", "AI Ticket Classification"],
    });
  }
  const p = products.find((x) => `${x.repo}.png` === file);
  if (!p) return new Response("Not found", { status: 404 });
  return renderOg({
    eyebrow: "Case study · Dinesh Kumar Bolla",
    title: p.name,
    subtitle: p.tagline,
    chips: [HEADLINE[p.id], ...p.stack.slice(0, 3)],
    accent: ACCENT[p.id],
  });
}

// 1584×396 LinkedIn profile banner. Only claims already shown on the site.
async function banner() {
  const f = (n: string) => readFile(join(process.cwd(), "node_modules/geist/dist/fonts", n));
  const [reg, semi, mono] = await Promise.all([f("geist-sans/Geist-Regular.ttf"), f("geist-sans/Geist-SemiBold.ttf"), f("geist-mono/GeistMono-Regular.ttf")]);
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 96px 0 420px", background: "linear-gradient(120deg, #060a14 0%, #0b1430 60%, #170f33 100%)", color: "#e9eef8", fontFamily: "Geist" }}>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontFamily: "GeistMono", fontSize: 20, letterSpacing: 3, color: "#4f8dff", textTransform: "uppercase" }}>Data &amp; AI engineering</div>
          <div style={{ display: "flex", fontSize: 54, fontWeight: 600, letterSpacing: -1.5, marginTop: 12 }}>Tested pipelines. Honest ML.</div>
          <div style={{ display: "flex", fontSize: 24, color: "#b7c3da", marginTop: 10 }}>MSc Data Science · University of Surrey</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 10, fontFamily: "GeistMono", fontSize: 22, color: "#8796b3" }}>
          <div style={{ display: "flex", color: "#2fd0aa" }}>data quality</div>
          <div style={{ display: "flex", color: "#9b7bff" }}>ticket classification</div>
          <div style={{ display: "flex", color: "#4f8dff" }}>incident analytics</div>
          <div style={{ display: "flex", marginTop: 6 }}>dineshbolla9.github.io</div>
        </div>
      </div>
    ),
    { width: 1584, height: 396, fonts: [
      { name: "Geist", data: reg, weight: 400, style: "normal" },
      { name: "Geist", data: semi, weight: 600, style: "normal" },
      { name: "GeistMono", data: mono, weight: 400, style: "normal" },
    ] },
  );
}
