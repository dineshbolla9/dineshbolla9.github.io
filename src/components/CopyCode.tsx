"use client";
import { useState } from "react";

export default function CopyCode({ code, label }: { code: string; label: string }) {
  const [state, setState] = useState<"idle" | "ok" | "fail">("idle");
  const copy = async () => {
    try { await navigator.clipboard.writeText(code); setState("ok"); }
    catch { setState("fail"); }
    setTimeout(() => setState("idle"), 2000);
  };
  return (
    <div className="copy-code">
      <pre className="code" tabIndex={0} aria-label={label}><code>{code}</code></pre>
      <button type="button" className="btn btn-sm copy-btn" onClick={copy} aria-live="polite">
        {state === "ok" ? "Copied" : state === "fail" ? "Copy failed" : "Copy"}
      </button>
    </div>
  );
}
