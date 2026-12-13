import { products, type Product, type ProductId } from "@/lib/data";

// Video showcase. A product's player appears only when a real recording exists in
// VIDEOS below (drop the file into public/video/ and set src; an optional captions
// .vtt file and poster image may be added). Until then the card states that the
// recording is pending and lists the walkthrough it will cover. No stock or
// placeholder footage is ever shown as evidence of work.

type VideoSource = { src: string; poster?: string; captions?: string; length: string };
const VIDEOS: Partial<Record<ProductId, VideoSource>> = {};

const outline = (p: Product) => [
  { step: "The problem", text: p.problem },
  { step: "The solution", text: p.purpose },
  { step: "How it works", text: p.capabilities.slice(0, 2).join(" · ") },
  { step: "Implementation", text: p.stack.join(", ") },
  { step: "Actual output", text: p.metrics.map((m) => `${m.v} ${m.l}`).slice(0, 2).join(" · ") },
];

export default function Videos() {
  return (
    <section id="videos" className="section bg-glow-violet-r" aria-labelledby="videos-title">
      <div className="wrap">
        <div className="sec-head reveal">
          <span className="eyebrow">Videos</span>
          <h2 id="videos-title" className="t-h2">Walkthroughs of the real applications.</h2>
          <p className="t-lead">Each video is a screen recording of the working product, with captions where available. A project without a recording says so, rather than showing stand-in footage.</p>
        </div>
        <div className="vid-grid">
          {products.map((p) => {
            const v = VIDEOS[p.id];
            return (
              <article key={p.id} className="card card-pad vid reveal">
                <div className="vid-frame">
                  {v ? (
                    <video
                      controls
                      preload="none"
                      playsInline
                      poster={v.poster}
                      aria-label={`${p.name} walkthrough video`}
                      src={v.src}
                    >
                      {v.captions && <track kind="captions" src={v.captions} srcLang="en" label="English" default />}
                      Your browser cannot play this video. <a href={p.docs[0]?.href}>Read the project documentation instead.</a>
                    </video>
                  ) : (
                    <div className="vid-pending" role="status">
                      <span className="badge"><span className="dot red" />Recording pending</span>
                      <p className="t-small">No screen recording of this application has been published yet.</p>
                    </div>
                  )}
                </div>
                <div className="vid-body">
                  <h3 className="t-h4">{p.name}</h3>
                  <p className="t-small">{p.tagline}</p>
                  {!v && (
                    <details className="vid-outline">
                      <summary>Planned walkthrough ({outline(p).length} parts)</summary>
                      <ol>
                        {outline(p).map((o) => (
                          <li key={o.step}><b>{o.step}.</b> <span className="t-small">{o.text}</span></li>
                        ))}
                      </ol>
                    </details>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </div>
      <style>{`
        .vid-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:20px;margin-top:40px}
        .vid{display:flex;flex-direction:column;padding:0;overflow:hidden}
        .vid-frame{aspect-ratio:16/9;background:var(--panel2);border-bottom:1px solid var(--line)}
        .vid-frame video{width:100%;height:100%;display:block;background:#000}
        .vid-pending{height:100%;display:flex;flex-direction:column;justify-content:center;gap:10px;padding:20px;text-align:center;align-items:center;background:repeating-linear-gradient(135deg,transparent 0 14px,color-mix(in srgb,var(--line) 60%,transparent) 14px 15px)}
        .vid-pending p{margin:0;max-width:30ch}
        .vid-body{padding:18px 20px 20px}
        .vid-body h3{margin:0 0 4px}
        .vid-body p{margin:0}
        .vid-outline{margin-top:14px;font-size:14px}
        .vid-outline summary{cursor:pointer;color:var(--c-blue2);font-weight:550}
        .vid-outline ol{margin:12px 0 0;padding-left:18px;display:grid;gap:8px}
        @media (max-width:980px){.vid-grid{grid-template-columns:1fr 1fr}}
        @media (max-width:640px){.vid-grid{grid-template-columns:1fr}}
      `}</style>
    </section>
  );
}
