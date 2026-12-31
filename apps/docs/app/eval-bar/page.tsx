"use client";

import { EvalBar, type Evaluation } from "gigaboard/eval-bar";
import "gigaboard/eval-bar.css";
import { useState } from "react";

/** Live controlled example used by browser qualification through the public import. */
export default function EvalBarExample() {
  const [evaluation, setEvaluation] = useState<Evaluation | null>({ kind: "cp", value: 100 });
  const [orientation, setOrientation] = useState<"white" | "black">("white");
  const [rtl, setRtl] = useState(false);

  return (
    <main
      style={{ fontFamily: "system-ui, sans-serif", maxWidth: 720, padding: 16, margin: "auto" }}
    >
      <h1>Controlled evaluation bar</h1>
      <p>The application owns the position and supplies a current White-perspective score.</p>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBlock: 16 }}>
        <button type="button" onClick={() => setEvaluation({ kind: "cp", value: 100 })}>
          White +1.0
        </button>
        <button type="button" onClick={() => setEvaluation({ kind: "cp", value: -200 })}>
          Black +2.0
        </button>
        <button type="button" onClick={() => setEvaluation({ kind: "cp", value: 0 })}>
          Equal
        </button>
        <button type="button" onClick={() => setEvaluation({ kind: "mate", value: -3 })}>
          Black mate in 3
        </button>
        <button type="button" onClick={() => setEvaluation(null)}>
          Unavailable
        </button>
        <button
          type="button"
          onClick={() => setOrientation((v) => (v === "white" ? "black" : "white"))}
        >
          Flip orientation
        </button>
        <button type="button" onClick={() => setRtl((v) => !v)}>
          Toggle RTL
        </button>
      </div>
      <div dir={rtl ? "rtl" : "ltr"}>
        <div data-testid="vertical" style={{ height: "min(65vw, 20rem)", width: "max-content" }}>
          <EvalBar evaluation={evaluation} orientation={orientation} />
        </div>
        <div
          data-testid="horizontal"
          style={{ maxWidth: 320, width: "100%", marginBlockStart: 16 }}
        >
          <EvalBar evaluation={evaluation} orientation={orientation} direction="horizontal" />
        </div>
        <div
          data-testid="decorative"
          style={{ maxWidth: 320, width: "100%", marginBlockStart: 16 }}
        >
          <EvalBar evaluation={evaluation} direction="horizontal" decorative />
        </div>
      </div>
    </main>
  );
}
