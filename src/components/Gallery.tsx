"use client";
import { useCallback, useState } from "react";
import type { Shot } from "@/lib/data";
import Lightbox from "./Lightbox";

export default function Gallery({ shots, title }: { shots: Shot[]; title: string }) {
  const [i, setI] = useState<number | null>(null);
  const close = useCallback(() => setI(null), []);
  return (
    <>
      <div className="shots">
        {shots.map((s, k) => (
          <button key={s.src} type="button" className="shot" onClick={() => setI(k)} aria-label={`Open screenshot: ${s.cap}`}>
            <img src={`/img/p/${s.src}-sm.webp`} alt={`${title}: ${s.cap}`} loading="lazy" width={640} height={400} />
            <span>{s.cap}</span>
          </button>
        ))}
      </div>
      {i !== null && <Lightbox shots={shots} index={i} onIndex={setI} onClose={close} title={title} />}
    </>
  );
}
