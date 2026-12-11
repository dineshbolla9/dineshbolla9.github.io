"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { sections, products, tech, categories, EMAIL, LINKEDIN } from "@/lib/data";
import { setTheme, selectProduct, selectArch } from "@/lib/ui";
import { ISearch } from "./Icons";

type Item = { id: string; group: string; label: string; hint?: string; keys: string; run: () => void };
const go = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
const ext = (u: string) => window.open(u, "_blank", "noopener,noreferrer");

export default function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [i, setI] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const prevFocus = useRef<HTMLElement | null>(null);

  const items = useMemo<Item[]>(() => [
    ...sections.map((s) => ({ id: "s-" + s.id, group: "Go to", label: s.label, keys: `section ${s.label}`, run: () => go(s.id) })),
    ...products.map((p) => ({ id: "p-" + p.id, group: "Products", label: p.name, hint: p.tagline, keys: `${p.name} ${p.short} ${p.tags.join(" ")} ${p.stack.join(" ")} ${p.problem} project case study`, run: () => { selectProduct(p.id); go("products"); } })),
    ...products.map((p) => ({ id: "a-" + p.id, group: "Architecture", label: `${p.name} architecture`, hint: "Interactive system diagram", keys: `${p.name} architecture diagram system design pipeline`, run: () => { selectArch(p.id); go("architecture"); } })),
    ...tech.map((t) => ({ id: "t-" + t.id, group: "Technologies", label: t.name, hint: categories.find((c) => c.id === t.cat)!.label, keys: `${t.name} ${t.note} ${categories.find((c) => c.id === t.cat)!.label} skill`, run: () => { window.dispatchEvent(new CustomEvent("select-tech", { detail: t.id })); go("technology"); } })),
    ...products.flatMap((p) => [{ label: "README", href: `https://github.com/dineshbolla9/${p.repo}#readme` }, ...p.docs].map((d) => ({ id: "d-" + p.id + d.label, group: "Documentation", label: `${p.short} · ${d.label}`, hint: "github.com", keys: `${p.name} ${d.label} documentation docs`, run: () => ext(d.href) }))),
    { id: "x-cv", group: "Actions", label: "Download CV (PDF)", keys: "cv resume download pdf", run: () => { const a = document.createElement("a"); a.href = "/cv.pdf"; a.download = "Dinesh-Kumar-Bolla-CV.pdf"; a.click(); } },
    { id: "x-cvv", group: "Actions", label: "Preview CV", keys: "cv resume preview", run: () => go("cv") },
    { id: "x-gh", group: "Actions", label: "Open GitHub profile", hint: "dineshbolla9", keys: "github profile repositories code", run: () => ext("https://github.com/dineshbolla9") },
    { id: "x-li", group: "Actions", label: "Open LinkedIn", keys: "linkedin profile", run: () => ext(LINKEDIN) },
    { id: "x-mail", group: "Actions", label: "Contact me", hint: "form & email", keys: "contact email message hire", run: () => go("contact") },
    { id: "x-copy", group: "Actions", label: "Copy email address", hint: EMAIL, keys: "copy email address", run: () => { navigator.clipboard?.writeText(EMAIL); } },
    { id: "x-dark", group: "Theme", label: "Dark theme", keys: "theme dark mode night", run: () => setTheme("dark") },
    { id: "x-light", group: "Theme", label: "Light theme", keys: "theme light mode day", run: () => setTheme("light") },
  ], []);

  const results = useMemo(() => {
    const toks = q.toLowerCase().split(/\s+/).filter(Boolean);
    if (!toks.length) return items.filter((x) => ["Go to", "Products", "Actions", "Theme"].includes(x.group));
    const ranked = items
      .map((x) => { const hay = `${x.label} ${x.keys}`.toLowerCase(); const ok = toks.every((t) => hay.includes(t)); const score = x.label.toLowerCase().startsWith(toks[0]) ? 0 : x.label.toLowerCase().includes(toks[0]) ? 1 : 2; return { x, ok, score }; })
      .filter((r) => r.ok).sort((a, b) => a.score - b.score).slice(0, 40).map((r) => r.x);
    const order: string[] = []; const by: Record<string, Item[]> = {};
    for (const x of ranked) { if (!by[x.group]) { by[x.group] = []; order.push(x.group); } by[x.group].push(x); }
    return order.flatMap((g) => by[g]);
  }, [q, items]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setOpen((o) => !o); }
      else if (e.key === "/" && !open && !(e.target as HTMLElement).closest("input,textarea")) { e.preventDefault(); setOpen(true); }
    };
    const onOpen = (e: Event) => { setQ((e as CustomEvent).detail || ""); setOpen(true); };
    window.addEventListener("keydown", onKey); window.addEventListener("open-palette", onOpen);
    return () => { window.removeEventListener("keydown", onKey); window.removeEventListener("open-palette", onOpen); };
  }, [open]);

  useEffect(() => {
    if (open) { prevFocus.current = document.activeElement as HTMLElement; setI(0); setTimeout(() => input.current?.focus(), 0); document.body.style.overflow = "hidden"; }
    else { document.body.style.overflow = ""; prevFocus.current?.focus?.(); setQ(""); }
  }, [open]);
  useEffect(() => setI(0), [q]);
  useEffect(() => { listRef.current?.querySelector(`[data-i="${i}"]`)?.scrollIntoView({ block: "nearest" }); }, [i]);

  if (!open) return null;
  const run = (x: Item) => { setOpen(false); setTimeout(x.run, 10); };
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") { e.preventDefault(); setI((n) => Math.min(n + 1, results.length - 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setI((n) => Math.max(n - 1, 0)); }
    else if (e.key === "Enter" && results[i]) { e.preventDefault(); run(results[i]); }
    else if (e.key === "Escape") { e.preventDefault(); setOpen(false); }
    else if (e.key === "Tab") { e.preventDefault(); }
  };
  let last = "";
  return (
    <div className="overlay" onMouseDown={() => setOpen(false)}>
      <div className="modal" role="dialog" aria-modal="true" aria-label="Search and commands" onMouseDown={(e) => e.stopPropagation()} onKeyDown={onKey}>
        <div className="cp-in">
          <ISearch size={18} />
          <input ref={input} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search projects, technologies, docs, or type a command…" role="combobox" aria-expanded="true" aria-controls="cp-list" aria-activedescendant={results[i] ? `cp-${results[i].id}` : undefined} aria-autocomplete="list" />
          <kbd>esc</kbd>
        </div>
        <ul id="cp-list" ref={listRef} role="listbox" className="cp-list">
          {results.length === 0 && <li className="cp-empty">No results for &ldquo;{q}&rdquo;. Try &ldquo;dbt&rdquo;, &ldquo;architecture&rdquo; or &ldquo;cv&rdquo;.</li>}
          {results.map((x, n) => {
            const head = x.group !== last ? x.group : null; last = x.group;
            return (
              <li key={x.id} role="presentation">
                {head && <div className="cp-group" role="presentation">{head}</div>}
                <div id={`cp-${x.id}`} data-i={n} role="option" aria-selected={n === i} className="cp-item" onMouseMove={() => setI(n)} onClick={() => run(x)}>
                  <span>{x.label}</span>{x.hint && <small>{x.hint}</small>}
                </div>
              </li>
            );
          })}
        </ul>
        <div className="cp-foot t-micro"><span><kbd>↑</kbd> <kbd>↓</kbd> navigate</span><span><kbd>↵</kbd> open</span><span><kbd>⌘</kbd>/<kbd>Ctrl</kbd> <kbd>K</kbd> toggle</span></div>
      </div>
      <style>{`
        .cp-in{display:flex;align-items:center;gap:12px;padding:14px 18px;border-bottom:1px solid var(--line);color:var(--muted)}
        .cp-in input{flex:1;border:0;outline:0;background:transparent;font:inherit;font-size:16px;color:var(--text)}
        .cp-list{list-style:none;margin:0;padding:8px;overflow:auto}
        .cp-group{font-family:var(--font-mono);font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:var(--muted);padding:10px 10px 6px}
        .cp-item{display:flex;justify-content:space-between;gap:16px;padding:10px 12px;border-radius:10px;cursor:pointer;font-size:14.5px}
        .cp-item small{color:var(--muted);font-size:12.5px;text-align:right;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:50%}
        .cp-item[aria-selected="true"]{background:color-mix(in srgb,var(--c-blue) 14%,var(--panel2));box-shadow:inset 2px 0 0 var(--c-blue)}
        .cp-empty{padding:24px;text-align:center;color:var(--muted)}
        .cp-foot{display:flex;gap:18px;padding:10px 16px;border-top:1px solid var(--line)}
      `}</style>
    </div>
  );
}
