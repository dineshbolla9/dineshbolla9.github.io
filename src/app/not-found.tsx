import type { Metadata } from "next";
import Link from "next/link";
import PageShell from "@/components/PageShell";

export const metadata: Metadata = { title: "Page not found", robots: { index: false } };

export default function NotFound() {
  return (
    <PageShell>
      <section className="section">
        <div className="wrap">
          <span className="eyebrow">404</span>
          <h1 className="t-h1" style={{ margin: "14px 0 16px" }}>That page doesn&apos;t exist.</h1>
          <p className="t-lead">The link may be old or mistyped. These are the pages that do exist:</p>
          <p style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
            <Link className="btn btn-primary" href="/">Home</Link>
            <Link className="btn btn-ghost" href="/demos/">Live demos</Link>
            <Link className="btn btn-ghost" href="/#products">Projects</Link>
          </p>
        </div>
      </section>
    </PageShell>
  );
}
