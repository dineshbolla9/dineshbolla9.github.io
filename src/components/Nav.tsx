"use client";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { sections } from "@/lib/data";
import { openPalette, toggleTheme, getTheme, type Theme } from "@/lib/ui";
import { IMenu, IClose, IMoon, ISun, ISearch, IGithub } from "./Icons";

export default function Nav() {
  const [active, setActive] = useState("home");
  const [open, setOpen] = useState(false);
  const [theme, setT] = useState<Theme>("dark");
  const [mac, setMac] = useState(true);
  const path = usePathname();
  const home = path === "/";
  const href = (id: string) => (home ? `#${id}` : `/#${id}`);

  useEffect(() => {
    setT(getTheme());
    setMac(/Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent));
    const onTheme = (e: Event) => setT((e as CustomEvent).detail);
    window.addEventListener("themechange", onTheme);
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: "-45% 0px -50% 0px" },
    );
    sections.forEach((s) => { const el = document.getElementById(s.id); if (el) io.observe(el); });
    return () => { io.disconnect(); window.removeEventListener("themechange", onTheme); };
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const k = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [open]);

  return (
    <header className="nav glass" role="banner">
      <div className="wrap nav-in">
        <a href={home ? "#home" : "/"} className="brand" aria-label="Dinesh Bolla, home">
          <span className="brand-mark" aria-hidden />
          <span>Dinesh Bolla</span>
        </a>
        <nav aria-label="Primary" className="nav-links">
          {sections.slice(1, 4).map((s) => (
            <a key={s.id} href={href(s.id)} aria-current={home && active === s.id ? "true" : undefined}>{s.label}</a>
          ))}
          <a href="/demos/" aria-current={path.startsWith("/demos") ? "page" : undefined}>Demos</a>
          {sections.slice(4).map((s) => (
            <a key={s.id} href={href(s.id)} aria-current={home && active === s.id ? "true" : undefined}>{s.label}</a>
          ))}
        </nav>
        <div className="nav-actions">
          <button className="btn btn-sm btn-ghost search-btn" onClick={() => openPalette()} aria-label="Search">
            <ISearch size={16} /><span className="hide-sm">Search</span><kbd className="hide-sm" aria-hidden="true" data-k={`${mac ? "⌘" : "Ctrl"} K`} />
          </button>
          <button className="btn btn-icon btn-ghost tip" data-tip={theme === "dark" ? "Light theme" : "Dark theme"} onClick={toggleTheme} aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}>
            {theme === "dark" ? <ISun size={17} /> : <IMoon size={17} />}
          </button>
          <a className="btn btn-icon btn-ghost hide-sm" href="https://github.com/dineshbolla9" target="_blank" rel="noopener noreferrer" aria-label="GitHub profile"><IGithub size={17} /></a>
          <button className="btn btn-icon btn-ghost menu-btn" onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="mobile-menu" aria-label="Menu">
            {open ? <IClose size={18} /> : <IMenu size={18} />}
          </button>
        </div>
      </div>
      {open && (
        <nav id="mobile-menu" className="mobile-menu" aria-label="Mobile">
          {sections.map((s) => (
            <a key={s.id} href={href(s.id)} onClick={() => setOpen(false)} aria-current={home && active === s.id ? "true" : undefined}>{s.label}</a>
          ))}
          <a href="/demos/" onClick={() => setOpen(false)} aria-current={path.startsWith("/demos") ? "page" : undefined}>Live demos</a>
        </nav>
      )}
      <style>{`
        .nav{position:sticky;top:0;z-index:60;border-bottom:1px solid var(--line);background:color-mix(in srgb,var(--bg) 88%,transparent)!important}
        .nav-in{display:flex;align-items:center;gap:20px;height:64px}
        .brand{display:flex;align-items:center;gap:10px;font-weight:620;letter-spacing:-.01em;text-decoration:none;white-space:nowrap}
        .brand-mark{width:22px;height:22px;border-radius:7px;background:conic-gradient(from 200deg,var(--c-blue),var(--c-violet),var(--c-cyan),var(--c-blue));box-shadow:0 0 0 1px var(--line2)}
        .nav-links{display:flex;gap:2px;margin:0 auto}
        .nav-links a{font-size:14px;color:var(--muted);text-decoration:none;padding:7px 10px;border-radius:8px;transition:color .2s,background .2s}
        .nav-links a:hover{color:var(--text)}
        .nav-links a[aria-current]{color:var(--text);background:var(--panel2)}
        .nav-actions{display:flex;align-items:center;gap:6px;margin-left:auto}
        .search-btn{border-color:var(--line);color:var(--muted)}
        .search-btn kbd{margin-left:4px}.search-btn kbd::before{content:attr(data-k)}
        .menu-btn{display:none}
        .mobile-menu{display:grid;padding:8px 16px 16px;border-top:1px solid var(--line);max-height:calc(100vh - 64px);overflow:auto}
        .mobile-menu a{padding:12px 8px;text-decoration:none;border-bottom:1px solid var(--line);color:var(--text2)}
        .mobile-menu a[aria-current]{color:var(--text);font-weight:600}
        @media (max-width:1100px){.nav-links{display:none}.menu-btn{display:inline-flex}}
        @media (max-width:560px){.hide-sm{display:none!important}.search-btn{width:38px;padding:0;border-radius:10px}}
      `}</style>
    </header>
  );
}
