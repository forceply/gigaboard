"use client";

import { EvalBar } from "gigaboard/eval-bar";
import { MoveContext, Notation, type NotationLayout } from "gigaboard/notation";
import { createNotationController } from "gigaboard/notation-controller";
import { StaticChessboard } from "gigaboard/server";
import "gigaboard/notation.css";
import "gigaboard/eval-bar.css";
import { useState } from "react";
import { example, initialFen, longFixture, positions } from "./fixture";
import "./lab.css";

const layouts: readonly NotationLayout[] = ["auto", "compact", "inline", "paired", "wide"];
export default function NotationLab() {
  const [controller, setController] = useState(() => createNotationController(example));
  const [selected, setSelected] = useState("nf3");
  const [layout, setLayout] = useState<NotationLayout>("auto");
  const [dark, setDark] = useState(false);
  const [zoom, setZoom] = useState(false);
  const [message, setMessage] = useState("");
  const [long, setLong] = useState(false);
  const [revision, setRevision] = useState(0);
  const select = (id: string) => {
    setSelected(id);
    setMessage("");
  };
  const reset = () => {
    setController(createNotationController(example));
    setSelected("nf3");
    setLong(false);
    setMessage("");
  };
  const large = () => {
    setController(createNotationController(longFixture(20000)));
    setSelected("l10000");
    setLong(true);
    setMessage("");
  };
  const append = () => {
    if (long) return;
    const tip = controller.get("a6")?.continuationId ?? "a6";
    if (tip !== "a6") return;
    controller.append({
      previousRevision: controller.revision,
      revision: "example-2",
      parentId: "a6",
      nodes: [{ id: "ba4", san: "Ba4", provenance: "official" }],
    });
    setRevision((n) => n + 1);
  };
  const fen =
    selected === "ba4"
      ? "r1bqkbnr/1ppp1ppp/p1n5/4p3/B3P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 1 4"
      : (positions[selected] ?? initialFen);
  return (
    <main
      className="notation-lab"
      data-theme={dark ? "dark" : "light"}
      style={{ colorScheme: dark ? "dark" : "light", fontSize: zoom ? "2rem" : "1rem" }}
    >
      <header className="notation-lab-header">
        <div>
          <span className="lab-eyebrow">GIGABOARD · UI LAB</span>
          <h1>Move notation</h1>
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
          <button type="button" onClick={long ? reset : large}>
            {long ? "Example" : "20k moves"}
          </button>
          <button type="button" disabled={long || revision > 0} onClick={append}>
            Live append
          </button>
        </div>
      </header>
      <div className="lab-workspace">
        <div className="lab-board">
          <div className="lab-board-inner">
            <EvalBar evaluation={selected === "nf3" ? { kind: "cp", value: 30 } : null} />
            <StaticChessboard fen={fen} />
          </div>
          <div className="lab-move-strip">
            <MoveContext controller={controller} selectedId={selected} onSelect={select} />
          </div>
          <small>
            {long
              ? "Synthetic scalability fixture — board is illustrative only."
              : "Controlled example · selection updates the board"}
          </small>
        </div>
        <div className="lab-score">
          <div className="lab-score-title">
            <strong>Game score</strong>
            <span>{controller.size - 1} moves</span>
          </div>
          <Notation
            controller={controller}
            selectedId={selected}
            onSelect={select}
            layout={layout}
            onAction={(action) =>
              setMessage(
                `Requested ${action.operation} of ${action.nodeId} · revision ${action.revision}`,
              )
            }
            onReturn={() => document.querySelector<HTMLElement>(".lab-controls select")?.focus()}
          />
          <p className="lab-status" role="status">
            {message}
          </p>
        </div>
      </div>
    </main>
  );
}
