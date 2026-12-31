"use client";

import { EvalBar } from "gigaboard/eval-bar";
import { MoveContext, Notation, type NotationLayout } from "gigaboard/notation";
import { createNotationController } from "gigaboard/notation-controller";
import { StaticChessboard } from "gigaboard/server";
import "gigaboard/notation.css";
import "gigaboard/eval-bar.css";
import { useState } from "react";
import {
  blackPositions,
  blackStart,
  example,
  initialFen,
  lastMoves,
  longFixture,
  positions,
} from "./fixture";
import "./lab.css";

const layouts: readonly NotationLayout[] = ["auto", "compact", "inline", "paired", "wide"];
export default function NotationLab() {
  const [controller, setController] = useState(() => createNotationController(example));
  const [selected, setSelected] = useState("root");
  const [layout, setLayout] = useState<NotationLayout>("auto");
  const [dark, setDark] = useState(false);
  const [zoom, setZoom] = useState(false);
  const [settings, setSettings] = useState(false);
  const [contextOnly, setContextOnly] = useState(false);
  const [above, setAbove] = useState(false);
  const [metadata, setMetadata] = useState(true);
  const [message, setMessage] = useState("");
  const [long, setLong] = useState(false);
  const [revision, setRevision] = useState(0);
  const select = (id: string) => {
    setSelected(id);
    setMessage("");
  };
  const reset = () => {
    setController(createNotationController(example));
    setSelected("root");
    setLong(false);
    setRevision(0);
    setMessage("");
  };
  const large = () => {
    setController(createNotationController(longFixture(20000)));
    setSelected("l10000");
    setLong(true);
    setMessage("");
  };
  const append = () => {
    if (long || revision > 0) return;
    const tip = controller.get("castleblack")?.continuationId ?? "castleblack";
    if (tip !== "castleblack") return;
    controller.append({
      previousRevision: controller.revision,
      revision: "example-2",
      parentId: "castleblack",
      nodes: [{ id: "h3", san: "h3", provenance: "official" }],
    });
    setRevision((n) => n + 1);
  };
  const fen = positions[selected] ?? blackPositions[selected] ?? initialFen;
  const last = lastMoves[selected];
  return (
    <main
      className="notation-lab"
      data-theme={dark ? "dark" : "light"}
      style={{ colorScheme: dark ? "dark" : "light", fontSize: zoom ? "2rem" : "1rem" }}
    >
      <header className="notation-lab-header">
        <div className="lab-brand">
          <span className="lab-brand-mark" aria-hidden="true">
            G
          </span>
          <h1>Analysis</h1>
        </div>
        <button
          type="button"
          className="lab-settings-toggle"
          aria-label="Settings"
          aria-expanded={settings}
          aria-controls={settings ? "lab-settings" : undefined}
          onClick={() => setSettings(!settings)}
        >
          <svg
            aria-hidden="true"
            width="1em"
            height="1em"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M12 3v3m0 12v3M3 12h3m12 0h3M5.6 5.6l2.1 2.1m8.6 8.6 2.1 2.1m0-12.8-2.1 2.1m-8.6 8.6-2.1 2.1" />
            <circle cx="12" cy="12" r="6" />
            <circle cx="12" cy="12" r="2" />
          </svg>
        </button>
      </header>
      {settings && (
        <section className="lab-settings" id="lab-settings" aria-label="Display settings">
          <div className="lab-settings-header">
            <strong>Display</strong>
            <button type="button" aria-label="Close settings" onClick={() => setSettings(false)}>
              ✕
            </button>
          </div>
          <div className="lab-controls">
            <label>
              Layout{" "}
              <select value={layout} onChange={(e) => setLayout(e.target.value as NotationLayout)}>
                {layouts.map((v) => (
                  <option key={v}>{v}</option>
                ))}
              </select>
            </label>
            <button type="button" aria-pressed={dark} onClick={() => setDark(!dark)}>
              Dark
            </button>
            <button type="button" aria-pressed={zoom} onClick={() => setZoom(!zoom)}>
              Large text
            </button>
            <button type="button" aria-pressed={metadata} onClick={() => setMetadata(!metadata)}>
              Annotations
            </button>
            <button type="button" aria-pressed={above} onClick={() => setAbove(!above)}>
              {above ? "Notation above board" : "Notation below board"}
            </button>
            <button
              type="button"
              aria-pressed={contextOnly}
              onClick={() => setContextOnly(!contextOnly)}
            >
              Move context
            </button>
          </div>
          <details>
            <summary>Qualification tools</summary>
            <div className="lab-controls">
              <button type="button" onClick={long ? reset : large}>
                {long ? "Example" : "20k moves"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setController(createNotationController(blackStart));
                  setSelected("black-root");
                  setLong(false);
                  setMessage("");
                }}
              >
                Black start
              </button>
              <button
                type="button"
                disabled={long || revision > 0 || controller.rootId !== "root"}
                onClick={append}
              >
                Live append
              </button>
            </div>
          </details>
        </section>
      )}
      <div className="lab-workspace" data-above={above}>
        <div className="lab-board">
          <div className="lab-board-inner" data-fixture-fen={fen}>
            <EvalBar evaluation={selected === "nf3" ? { kind: "cp", value: 30 } : null} />
            <StaticChessboard fen={fen} className="lab-static-board" />
            {last && (
              <style>{`.lab-static-board [data-square="${last[0]}"],.lab-static-board [data-square="${last[1]}"]{background-color: #d5ae54!important;box-shadow: inset 0 0 0 2px #624f28;}`}</style>
            )}
          </div>
          {long && <small>Synthetic scalability fixture — board illustrative.</small>}
        </div>
        <div className="lab-score">
          <Notation
            controller={controller}
            selectedId={selected}
            onSelect={select}
            layout={layout}
            showMetadata={metadata}
            onAction={(action) =>
              setMessage(`Requested ${action.operation} · revision ${action.revision}`)
            }
            onReturn={() => document.querySelector<HTMLElement>(".lab-settings-toggle")?.focus()}
          />
          {message && (
            <p className="lab-status" role="status">
              {message}
            </p>
          )}
        </div>
        {contextOnly && (
          <div className="lab-context">
            <MoveContext controller={controller} selectedId={selected} onSelect={select} />
          </div>
        )}
      </div>
    </main>
  );
}
