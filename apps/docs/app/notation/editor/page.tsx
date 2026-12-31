"use client";
import { Chessboard, useChessGame } from "gigaboard";
import { type PackedMove, preloadGigachessAdapter } from "gigaboard/core";
import {
  MoveContext,
  Notation,
  type NotationAction,
  type NotationLayout,
} from "gigaboard/notation";
import { createNotationController } from "gigaboard/notation-controller";
import { NotationEditor } from "gigaboard/notation-editor";
import "gigaboard/notation.css";
import { useEffect, useMemo, useRef, useState } from "react";
import { addMove, type EditingTree, editTree, positionFen, type Sample, sampleTree } from "./tree";
import "../lab.css";
import "./editor.css";

const layouts: readonly NotationLayout[] = ["auto", "compact", "inline", "paired", "wide"];
export default function InteractiveNotationLab() {
  const [status, setStatus] = useState<"loading" | "ready" | "failed">("loading");
  useEffect(() => {
    let active = true;
    // Both native tables are required before constructing any Board96 snapshot.
    // Next prerender must not create the authored fixture; a cold browser waits
    // for real adapter readiness, exactly like the standalone preview.
    preloadGigachessAdapter().then(
      () => {
        if (active) setStatus("ready");
      },
      () => {
        if (active) setStatus("failed");
      },
    );
    return () => {
      active = false;
    };
  }, []);
  if (status !== "ready") {
    return (
      <main className="notation-lab editor-lab">
        <p role={status === "failed" ? "alert" : "status"}>
          {status === "failed"
            ? "Analysis could not load. Reload to try again."
            : "Loading analysis…"}
        </p>
      </main>
    );
  }
  return <ReadyNotationLab />;
}

function ReadyNotationLab() {
  const sequence = useRef(0);
  const revision = () => `lab-${++sequence.current}`;
  const [tree, setTree] = useState(() => sampleTree("example", "lab-0"));
  const [selected, setSelected] = useState("root");
  const [layout, setLayout] = useState<NotationLayout>("auto");
  const [above, setAbove] = useState(false),
    [context, setContext] = useState(false);
  const [dark, setDark] = useState(false),
    [large, setLarge] = useState(false),
    [settings, setSettings] = useState(false);
  const [orientation, setOrientation] = useState<"white" | "black">("white");
  const [message, setMessage] = useState("");
  const [history, setHistory] = useState<ReadonlyArray<{ tree: EditingTree; selected: string }>>(
    [],
  );
  const [request, setRequest] = useState<NotationAction | null>(null);
  const [text, setText] = useState("");
  const modal = useRef<HTMLDialogElement>(null);
  const game = useChessGame();
  const controller = useMemo(() => createNotationController(tree.graph), [tree]);
  const fen = useMemo(() => positionFen(tree, selected), [tree, selected]);
  const position = tree.positions.get(selected)!;
  const select = (id: string) => {
    if (controller.get(id)) {
      setSelected(id);
      setMessage("");
    }
  };
  const commit = (next: EditingTree, id: string, status: string) => {
    setHistory((old) => [...old, { tree, selected }]);
    setTree(next);
    setSelected(id);
    setMessage(status);
  };
  const move = (word: PackedMove) => {
    const r = addMove(tree, selected, word, `move-${sequence.current + 1}`, revision());
    if (!r) {
      game.load(fen);
      setMessage("Move rejected: position changed.");
      return;
    }
    if (r.created) commit(r.tree, r.selected, "Move added.");
    else select(r.selected);
  };
  const choose = (action: NotationAction) => {
    const verified = controller.action(action.nodeId, action.operation);
    if (!verified || verified.revision !== action.revision) {
      setMessage("Position changed. Choose the action again.");
      return;
    }
    if (action.operation === "promote") {
      const result = editTree(tree, action, revision());
      if (result)
        commit(result.tree, result.selected, "Variation promoted at its fork. Undo is available.");
      return;
    }
    setText(
      action.operation === "comment"
        ? (controller.get(action.nodeId)?.node.after?.join("\n") ?? "")
        : (controller.get(action.nodeId)?.node.nags?.[0]?.text ?? ""),
    );
    setRequest(action);
  };
  useEffect(() => {
    if (request && !modal.current?.open) modal.current?.showModal();
  }, [request]);
  const cancel = () => {
    modal.current?.close();
    setRequest(null);
  };
  const confirm = () => {
    if (!request) return;
    const result = editTree(tree, request, revision(), text);
    if (result)
      commit(
        result.tree,
        result.selected,
        request.operation === "delete"
          ? "Variation deleted. Undo is available."
          : "Annotation saved.",
      );
    else setMessage("Position changed. No edit made.");
    cancel();
  };
  const undo = () => {
    const prior = history.at(-1);
    if (!prior) return;
    setTree({ ...prior.tree, graph: { ...prior.tree.graph, revision: revision() } });
    setSelected(prior.selected);
    setHistory(history.slice(0, -1));
    setMessage("Last edit undone.");
  };
  const load = (sample: Sample) => {
    const next = sampleTree(sample, revision());
    commit(next, next.graph.rootId, sample === "empty" ? "New game." : "Example loaded.");
  };
  return (
    <main
      className="notation-lab editor-lab"
      data-theme={dark ? "dark" : "light"}
      style={{ colorScheme: dark ? "dark" : "light", fontSize: large ? "2rem" : "1rem" }}
    >
      <header className="notation-lab-header">
        <div className="lab-brand">
          <span className="lab-brand-mark" aria-hidden="true">
            G
          </span>
          <h1>Analysis</h1>
        </div>
        <button
          className="lab-settings-toggle"
          type="button"
          aria-label="Display settings"
          aria-expanded={settings}
          onClick={() => setSettings(!settings)}
        >
          <svg
            aria-hidden="true"
            width="1em"
            height="1em"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          >
            <path d="M4 6h16M4 12h16M4 18h16" />
            <path d="M8 3v6M16 9v6M10 15v6" />
          </svg>
        </button>
      </header>
      {settings && (
        <section className="lab-settings" aria-label="Display settings">
          <div className="lab-controls">
            <label>
              Notation{" "}
              <select
                aria-label="Notation layout"
                value={layout}
                onChange={(e) => setLayout(e.target.value as NotationLayout)}
              >
                {layouts.map((l) => (
                  <option key={l}>{l}</option>
                ))}
              </select>
            </label>
            <button type="button" aria-pressed={above} onClick={() => setAbove(!above)}>
              {above ? "Above board" : "Below board"}
            </button>
            <button type="button" aria-pressed={context} onClick={() => setContext(!context)}>
              Move context
            </button>
            <button type="button" aria-pressed={dark} onClick={() => setDark(!dark)}>
              Dark
            </button>
            <button type="button" aria-pressed={large} onClick={() => setLarge(!large)}>
              Large text
            </button>
            <button type="button" onClick={() => load("black")}>
              Black-start example
            </button>
          </div>
        </section>
      )}
      <div className="lab-workspace" data-above={above}>
        <div className="lab-board">
          <div className="lab-board-inner editor-board" data-position-fen={fen}>
            <Chessboard
              game={game}
              sound={false}
              positionBinary={position}
              fallbackFen={fen}
              orientation={orientation}
              onMove={move}
              onIllegalMove={() => setMessage("Illegal move.")}
            />
          </div>
          <div className="editor-tools">
            <button
              type="button"
              onClick={() => setOrientation((old) => (old === "white" ? "black" : "white"))}
            >
              Flip
            </button>
            <button type="button" onClick={undo} disabled={!history.length}>
              Undo edit
            </button>
            <button type="button" onClick={() => load("empty")}>
              New game
            </button>
            <button type="button" onClick={() => load("example")}>
              Example
            </button>
          </div>
          <details className="editor-help">
            <summary>How to edit</summary>
            <p>
              Play any legal move. Select an earlier move and play a different move to create a
              variation. Right-click a move, use Shift+F10, or select it and open Actions. Promote a
              branch at its fork, edit comments or annotations, or delete a branch after
              confirmation. Undo restores the last edit. Nothing is saved to a server.
            </p>
            <p>
              FEN: <code>{fen}</code>
            </p>
          </details>
          <p role="status" className="lab-status">
            {message}
          </p>
        </div>
        <div className="lab-score">
          <NotationEditor controller={controller} onSelect={select} onAction={choose}>
            <Notation
              controller={controller}
              selectedId={selected}
              onSelect={select}
              layout={layout}
              onAction={choose}
              onReturn={() => document.querySelector<HTMLElement>(".lab-settings-toggle")?.focus()}
            />
          </NotationEditor>
        </div>
        {context && (
          <div className="lab-context">
            <MoveContext controller={controller} selectedId={selected} onSelect={select} />
          </div>
        )}
      </div>
      <dialog
        ref={modal}
        onCancel={cancel}
        className="editor-dialog"
        aria-labelledby="editor-title"
      >
        <h2 id="editor-title">
          {request?.operation === "delete"
            ? "Delete variation?"
            : request?.operation === "comment"
              ? "Edit comment"
              : "Annotate move"}
        </h2>
        {request?.operation === "delete" ? (
          <p>
            Remove {controller.get(request.nodeId)?.node.san} and all its continuations. Undo is
            available.
          </p>
        ) : request?.operation === "comment" ? (
          <label>
            Comment
            <textarea value={text} onChange={(e) => setText(e.target.value)} rows={4} />
          </label>
        ) : (
          <label>
            Annotation
            <select aria-label="Annotation" value={text} onChange={(e) => setText(e.target.value)}>
              {["", "!", "?", "!!", "??", "!?", "?!"].map((v) => (
                <option key={v} value={v}>
                  {v || "None"}
                </option>
              ))}
            </select>
          </label>
        )}
        <div className="editor-tools">
          {/* biome-ignore lint/a11y/noAutofocus: the explicit modal focuses its safe Cancel action, never destructive confirmation. */}
          <button type="button" autoFocus onClick={cancel}>
            Cancel
          </button>
          <button type="button" onClick={confirm}>
            {request?.operation === "delete" ? "Delete variation" : "Save"}
          </button>
        </div>
      </dialog>
    </main>
  );
}
