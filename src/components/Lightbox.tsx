"use client";
import { useEffect, useRef } from "react";
import type { Shot } from "@/lib/data";
import { IClose, IArrow } from "./Icons";

export default function Lightbox({ shots, index, onIndex, onClose, title }: { shots: Shot[]; index: number; onIndex: (i: number) => void; onClose: () => void; title: string }) {
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    document.body.style.overflow = "hidden";
    const k = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") onIndex((index + 1) % shots.length);
      if (e.key === "ArrowLeft") onIndex((index - 1 + shots.length) % shots.length);
    };
    window.addEventListener("keydown", k);
    return () => { window.removeEventListener("keydown", k); document.body.style.overflow = ""; prev?.focus(); };
  }, [index, shots.length, onClose, onIndex]);
  const s = shots[index];
  return (
    <div className="overlay lb" role="dialog" aria-modal="true" aria-label={`${title} screenshot: ${s.cap}`} onClick={onClose}>
      <figure className="lb-fig" onClick={(e) => e.stopPropagation()}>
        <img src={`/img/p/${s.src}.webp`} alt={`${title}: ${s.cap}`} />
        <figcaption><span>{s.cap} <span className="t-micro">· {index + 1} / {shots.length} · real screenshot</span></span>
          <span style={{ display: "flex", gap: 6 }}>
            <button className="btn btn-icon btn-sm" aria-label="Previous" onClick={() => onIndex((index - 1 + shots.length) % shots.length)}><IArrow size={16} className="flip" /></button>
            <button className="btn btn-icon btn-sm" aria-label="Next" onClick={() => onIndex((index + 1) % shots.length)}><IArrow size={16} /></button>
            <button ref={closeRef} className="btn btn-icon btn-sm" aria-label="Close" onClick={onClose}><IClose size={16} /></button>
          </span>
        </figcaption>
      </figure>
      <style>{`.lb{align-items:center;padding:24px}.lb-fig{margin:0;max-width:min(1200px,96vw);animation:pop .2s var(--ease)}.lb-fig img{max-height:80vh;width:auto;margin:0 auto;border-radius:12px;border:1px solid var(--line2);box-shadow:0 30px 80px -20px rgba(0,0,0,.7)}.lb-fig figcaption{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-top:12px;color:#e9eef8}.flip{transform:rotate(180deg)}`}</style>
    </div>
  );
}
