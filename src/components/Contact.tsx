"use client";
import { useEffect, useRef, useState } from "react";
import { EMAIL, LINKEDIN } from "@/lib/data";
import { IMail, ILinkedin, IGithub, ICheck } from "./Icons";

// If NEXT_PUBLIC_CONTACT_ENDPOINT is set at build time (e.g. a Formspree form URL),
// the form posts there and only reports success when the service confirms it.
// Otherwise it hands the message to the visitor's email app and says exactly that.
const ENDPOINT = process.env.NEXT_PUBLIC_CONTACT_ENDPOINT || "";

type F = { name: string; email: string; org: string; message: string; website: string };
type Errs = Partial<Record<keyof F, string>>;

function validate(f: F): Errs {
  const e: Errs = {};
  if (f.name.trim().length < 2) e.name = "Please enter your name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.email.trim())) e.email = "Please enter a valid email address.";
  if (f.message.trim().length < 20) e.message = "Please write at least 20 characters.";
  if (f.message.length > 4000) e.message = "Please keep it under 4,000 characters.";
  return e;
}

export default function Contact() {
  const [f, setF] = useState<F>({ name: "", email: "", org: "", message: "", website: "" });
  const [errs, setErrs] = useState<Errs>({});
  const [state, setState] = useState<"idle" | "sending" | "sent" | "handed" | "error" | "blocked">("idle");
  const [copied, setCopied] = useState(false);
  const t0 = useRef(0);
  useEffect(() => { t0.current = Date.now(); }, []);
  const set = (k: keyof F) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setF({ ...f, [k]: e.target.value });

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const v = validate(f); setErrs(v);
    if (Object.keys(v).length) { (document.getElementById(`c-${Object.keys(v)[0]}`) as HTMLElement | null)?.focus(); return; }
    if (f.website || Date.now() - t0.current < 2500) { setState("blocked"); return; } // honeypot / too fast
    const subject = `Portfolio enquiry from ${f.name.trim()}${f.org.trim() ? ` (${f.org.trim()})` : ""}`;
    if (ENDPOINT) {
      setState("sending");
      try {
        const r = await fetch(ENDPOINT, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify({ name: f.name, email: f.email, organisation: f.org, message: f.message, _subject: subject }) });
        if (!r.ok) throw new Error(String(r.status));
        setState("sent");
      } catch { setState("error"); }
      return;
    }
    const body = `${f.message.trim()}\n\n— ${f.name.trim()}${f.org.trim() ? `, ${f.org.trim()}` : ""}\n${f.email.trim()}`;
    window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setState("handed");
  }

  const copy = async () => { try { await navigator.clipboard.writeText(EMAIL); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch {} };

  return (
    <section id="contact" className="section bg-glow-blue-r" aria-labelledby="contact-title">
      <div className="wrap contact-grid">
        <div className="reveal">
          <span className="eyebrow">09 · Contact</span>
          <h2 id="contact-title" className="t-h2" style={{ margin: "14px 0 16px" }}>Let&apos;s talk about data, AI or a placement.</h2>
          <p className="t-lead">I&apos;m looking for a 12-month data, BI, ML or data-engineering placement in the UK from June 2027, and I&apos;m happy to walk you through any of these systems.</p>
          <div className="c-links">
            <a href={`mailto:${EMAIL}`}><IMail size={17} /><span>{EMAIL}</span></a>
            <a href={LINKEDIN} target="_blank" rel="noopener noreferrer"><ILinkedin size={17} /><span>LinkedIn</span></a>
            <a href="https://github.com/dineshbolla9" target="_blank" rel="noopener noreferrer"><IGithub size={17} /><span>github.com/dineshbolla9</span></a>
          </div>
        </div>

        <form className="card card-pad c-form reveal" onSubmit={submit} noValidate aria-describedby="c-privacy">
          <div className="c-row">
            <div className="field"><label className="label" htmlFor="c-name">Name</label>
              <input id="c-name" className="input" autoComplete="name" value={f.name} onChange={set("name")} aria-invalid={!!errs.name} aria-describedby={errs.name ? "e-name" : undefined} />
              {errs.name && <span id="e-name" className="err">{errs.name}</span>}</div>
            <div className="field"><label className="label" htmlFor="c-email">Email</label>
              <input id="c-email" className="input" type="email" autoComplete="email" value={f.email} onChange={set("email")} aria-invalid={!!errs.email} aria-describedby={errs.email ? "e-email" : undefined} />
              {errs.email && <span id="e-email" className="err">{errs.email}</span>}</div>
          </div>
          <div className="field"><label className="label" htmlFor="c-org">Organisation <span className="t-micro">(optional)</span></label>
            <input id="c-org" className="input" autoComplete="organization" value={f.org} onChange={set("org")} /></div>
          <div className="field"><label className="label" htmlFor="c-message">Message</label>
            <textarea id="c-message" className="input" value={f.message} onChange={set("message")} aria-invalid={!!errs.message} aria-describedby={errs.message ? "e-message" : "c-count"} maxLength={4000} />
            {errs.message ? <span id="e-message" className="err">{errs.message}</span> : <span id="c-count" className="t-micro">{f.message.length} / 4000</span>}</div>
          <div className="hp" aria-hidden="true"><label htmlFor="c-website">Website</label><input id="c-website" tabIndex={-1} autoComplete="off" value={f.website} onChange={set("website")} /></div>

          <button className="btn btn-primary" type="submit" disabled={state === "sending"}>
            {state === "sending" ? "Sending…" : ENDPOINT ? "Send message" : <><IMail size={16} /> Open in your email app</>}
          </button>

          <div aria-live="polite" role="status">
            {state === "sent" && <p className="c-msg ok"><ICheck size={16} /> Sent. The form service confirmed it received your message; I&apos;ll reply to {f.email}.</p>}
            {state === "handed" && <p className="c-msg">Your email app should now be open with this message filled in. <b>It isn&apos;t sent until you press Send there.</b> Nothing opened? Email <button type="button" className="linkbtn" onClick={copy}>{copied ? "copied ✓" : EMAIL}</button> directly.</p>}
            {state === "error" && <p className="c-msg bad">The message could not be sent, so nothing was delivered. Please email <a href={`mailto:${EMAIL}`}>{EMAIL}</a> instead.</p>}
            {state === "blocked" && <p className="c-msg bad">That looked automated, so it wasn&apos;t sent. If you&apos;re a person, please wait a moment and try again, or email me directly.</p>}
          </div>
          <p id="c-privacy" className="t-micro" style={{ margin: 0 }}>
            Privacy: {ENDPOINT ? "your name, email and message go to a form service only so they can reach my inbox" : "this form doesn't send or store anything; it prepares an email in your own mail app"}. This site sets no cookies and runs no analytics. I&apos;ll use your details only to reply.
          </p>
        </form>
      </div>
      <style>{`
        .contact-grid{display:grid;grid-template-columns:1fr 1.1fr;gap:56px;align-items:start}
        .c-links{display:grid;gap:10px;margin-top:26px}
        .c-links a{display:flex;align-items:center;gap:12px;padding:13px 16px;border:1px solid var(--line);border-radius:14px;background:var(--panel);text-decoration:none;transition:border-color .2s}
        .c-links a:hover{border-color:var(--c-blue)}
        .c-links svg{color:var(--c-blue)}
        .c-form{display:grid;gap:16px}
        .c-row{display:grid;grid-template-columns:1fr 1fr;gap:14px}
        .hp{position:absolute;left:-9999px;width:1px;height:1px;overflow:hidden}
        .c-msg{margin:0;padding:12px 14px;border-radius:12px;border:1px solid var(--line2);background:var(--panel2);font-size:14px;color:var(--text2);display:block}
        .c-msg.ok{border-color:color-mix(in srgb,var(--c-green) 50%,transparent);display:flex;gap:8px;align-items:center}
        .c-msg.bad{border-color:color-mix(in srgb,var(--c-red) 50%,transparent)}
        .linkbtn{all:unset;cursor:pointer;color:var(--c-blue);text-decoration:underline}
        @media (max-width:900px){.contact-grid{grid-template-columns:1fr;gap:32px}}
        @media (max-width:520px){.c-row{grid-template-columns:1fr}}
      `}</style>
    </section>
  );
}
