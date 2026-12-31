"use client";

import {
  type CSSProperties,
  type KeyboardEvent,
  type ReactNode,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import type {
  NotationAction,
  NotationController,
  NotationOperation,
  NotationPosition,
} from "./notation/controller";
import { projectNotationMoveWindow, projectNotationPairPage } from "./notation/projection";

export type {
  NotationAction,
  NotationAnnotation,
  NotationAppend,
  NotationGraph,
  NotationNode,
  NotationOperation,
  NotationPosition,
  NotationProvenance,
  NotationSide,
} from "./notation/controller";
export type NotationLayout = "auto" | "compact" | "inline" | "paired" | "wide";
export interface NotationLabels {
  readonly region: string;
  readonly initial: string;
  readonly previous: string;
  readonly next: string;
  readonly alternatives: string;
  readonly context: string;
  readonly mainLine: string;
  readonly lineBack: string;
  readonly details: string;
  readonly fullScore: string;
  readonly compactScore: string;
  readonly last: string;
  readonly actionsFor: (move: string) => string;
  readonly earlier: string;
  readonly later: string;
  readonly returnLine: string;
  readonly white: string;
  readonly black: string;
  readonly detached: string;
  readonly personal: string;
  readonly official: string;
  readonly promote: string;
  readonly delete: string;
  readonly comment: string;
  readonly annotate: string;
  readonly branch: (index: number, count: number) => string;
  readonly range: (first: number, last: number, total: number) => string;
}
const defaults: NotationLabels = {
  region: "Game notation",
  initial: "Initial position",
  previous: "Previous move",
  next: "Next move",
  alternatives: "Variations",
  context: "Move context",
  mainLine: "Main line",
  lineBack: "Parent line",
  details: "Move details",
  fullScore: "Full line",
  compactScore: "Compact",
  last: "Last move",
  actionsFor: (move) => `Actions for ${move}`,
  earlier: "Earlier moves",
  later: "Later moves",
  returnLine: "Return to parent line",
  white: "White",
  black: "Black",
  detached: "Detached",
  personal: "Personal",
  official: "Official",
  promote: "Promote variation",
  delete: "Delete variation",
  comment: "Edit comment",
  annotate: "Annotate move",
  branch: (index, count) => `Variation ${index} of ${count}`,
  range: (first, last, total) => `${first}–${last} of ${total}`,
};
export interface NotationProps {
  readonly controller: NotationController;
  readonly selectedId: string;
  readonly onSelect: (nodeId: string) => void;
  readonly onAction?: (action: NotationAction) => void;
  readonly onReturn?: () => void;
  readonly layout?: NotationLayout;
  readonly labels?: Partial<NotationLabels>;
  readonly formatMove?: (position: NotationPosition) => string;
  readonly formatMoveLabel?: (position: NotationPosition) => string;
  readonly className?: string;
  readonly style?: CSSProperties;
  readonly windowSize?: number;
  readonly showMetadata?: boolean;
  readonly showNavigation?: boolean;
}
const DEFAULT_WINDOW = 48;
const MAX_WINDOW = 96;
const INLINE_DEPTH = 2;
const INLINE_BUDGET = 120;
const BRANCH_PAGE = 4;
const useDOMEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;
const moveNumber = (p: NotationPosition) => `${p.number}${p.side === "white" ? "." : "…"}`;
const moveText = (p: NotationPosition) => p.node.san ?? "";
const moveSpeak = (p: NotationPosition) =>
  `${p.number}${p.side === "white" ? "." : "..."} ${p.node.san ?? ""}`;
function provenance(p: NotationPosition, labels: NotationLabels): string | undefined {
  const kind = p.node.provenance;
  if (kind === "official" || kind === "personal" || kind === "detached") return labels[kind];
  return undefined;
}
function display(
  p: NotationPosition,
  format: NotationProps["formatMove"],
  labels: NotationLabels,
  controller: NotationController,
): string {
  return p.ply === 0 ? (controller.setupLabel ?? labels.initial) : (format?.(p) ?? moveText(p));
}
function speech(
  p: NotationPosition,
  format: NotationProps["formatMoveLabel"],
  labels: NotationLabels,
  controller: NotationController,
  metadata: boolean,
): string {
  if (!p.ply) return controller.setupLabel ?? labels.initial;
  const items = [format?.(p) ?? moveSpeak(p)];
  const source = provenance(p, labels);
  if (source && source !== labels.official) items.push(source);
  if (metadata) {
    for (const nag of p.node.nags ?? []) items.push(nag.label ?? nag.text);
    for (const item of [p.node.evaluation, p.node.clock])
      if (item) items.push(item.label ?? item.text);
  }
  return items.join(", ");
}
// Scroll only this notation's own nearest scroll containers, never the page/board.
function revealInScore(element: HTMLElement, region: HTMLElement): void {
  for (
    let current = element.parentElement;
    current && region.contains(current);
    current = current.parentElement
  ) {
    if (current.hasAttribute("data-gb-scroll")) {
      const outer = current.getBoundingClientRect(),
        inner = element.getBoundingClientRect();
      if (inner.left < outer.left) current.scrollLeft += inner.left - outer.left;
      else if (inner.right > outer.right) current.scrollLeft += inner.right - outer.right;
      if (inner.top < outer.top) current.scrollTop += inner.top - outer.top;
      else if (inner.bottom > outer.bottom) current.scrollTop += inner.bottom - outer.bottom;
    }
  }
}
type WindowState = { lineId: string; start: number };
function revealPlan(controller: NotationController, position: NotationPosition) {
  const open = new Map<string, string>(),
    pages = new Map<string, number>();
  let active = position;
  // At most two inline variation levels and twelve entries per line. More
  // distant selections receive an explicit focused-line view, not a huge DOM.
  for (let depth = 0; depth < INLINE_DEPTH && active.lineId !== controller.rootId; depth++) {
    if (active.index >= 12) break;
    const lineRoot = controller.get(active.lineId);
    const parent = lineRoot?.node.parentId ? controller.get(lineRoot.node.parentId) : undefined;
    if (!lineRoot || !parent || lineRoot.branchIndex === undefined) break;
    open.set(parent.node.id, lineRoot.node.id);
    pages.set(parent.node.id, Math.floor(lineRoot.branchIndex / BRANCH_PAGE));
    active = parent;
  }
  return {
    view: { lineId: active.lineId, start: active.index },
    open,
    pages,
  };
}

function DesktopNotation({
  controller,
  selectedId,
  onSelect,
  onAction,
  onReturn,
  layout = "auto",
  labels: labelOverrides,
  formatMove,
  formatMoveLabel,
  className,
  style,
  windowSize = DEFAULT_WINDOW,
  showMetadata = true,
  showNavigation = true,
}: NotationProps) {
  const revision = useSyncExternalStore(
    controller.subscribe,
    controller.getSnapshot,
    controller.getSnapshot,
  );
  const labels = { ...defaults, ...labelOverrides };
  const limit = Math.max(12, Math.min(MAX_WINDOW, Math.trunc(windowSize) || DEFAULT_WINDOW));
  const selected = controller.get(selectedId) ?? controller.get(controller.rootId)!;
  const initial = () => revealPlan(controller, selected);
  const [view, setView] = useState<WindowState>(() => initial().view);
  const [open, setOpen] = useState<ReadonlyMap<string, string>>(() => initial().open);
  const [cursor, setCursor] = useState(selected.node.id);
  const [actions, setActions] = useState<string | null>(null);
  const [branchPages, setBranchPages] = useState<ReadonlyMap<string, number>>(
    () => initial().pages,
  );
  const root = useRef<HTMLElement>(null);
  const pendingFocus = useRef<string | null>(null);
  const lastSelection = useRef(selected.node.id);
  const previousController = useRef(controller);
  const ownedFocus = useRef(false);
  const id = useId();
  const effectiveLine = controller.lineLength(view.lineId) > 0 ? view.lineId : selected.lineId;
  const pairCapacity = Math.max(6, Math.floor(limit / 2));
  const pairPage = projectNotationPairPage(controller, effectiveLine, view.start, pairCapacity);
  const firstVisible = pairPage.pairs[0]?.white ?? pairPage.pairs[0]?.black;
  const lastPair = pairPage.pairs.at(-1);
  const lastVisible = lastPair?.black ?? lastPair?.white;
  const start = firstVisible?.index ?? 0;
  const end = lastVisible?.index ?? 0;
  // External selection changes and edits preserve controlled identity and focus when possible.
  useDOMEffect(() => {
    const changed = lastSelection.current !== selected.node.id;
    const old = previousController.current;
    lastSelection.current = selected.node.id;
    previousController.current = controller;
    if (changed || old !== controller) {
      const previous = old.get(cursor);
      let survivor = cursor;
      if (!controller.get(survivor)) {
        let ancestor = previous?.node.parentId ?? null;
        while (ancestor && !controller.get(ancestor)) ancestor = old.previous(ancestor) ?? null;
        survivor = ancestor ?? selected.node.id;
      }
      if (changed || old !== controller) {
        if (!root.current?.contains(document.activeElement)) setCursor(selected.node.id);
        // If focus remains in the notation, don't destroy its mounted target unless the
        // host explicitly moved selection to a different line/window.
        if (
          !Array.from(root.current?.querySelectorAll<HTMLElement>("[data-gb-node]") ?? []).some(
            (e) => e.dataset["gbNode"] === selected.node.id,
          ) &&
          (selected.lineId !== effectiveLine || selected.index < start || selected.index > end)
        ) {
          const plan = revealPlan(controller, selected);
          setView(plan.view);
          setOpen((old) => new Map([...old, ...plan.open]));
          setBranchPages((old) => new Map([...old, ...plan.pages]));
          if (ownedFocus.current) {
            pendingFocus.current = selected.node.id;
            setCursor(selected.node.id);
          }
        }
      }
      if (!controller.get(cursor)) {
        const p = controller.get(survivor) ?? selected;
        const alreadyMounted = Array.from(
          root.current?.querySelectorAll<HTMLElement>("[data-gb-node]") ?? [],
        ).some((e) => e.dataset["gbNode"] === p.node.id);
        if (!alreadyMounted) {
          const plan = revealPlan(controller, p);
          setView(plan.view);
          setOpen((old) => new Map([...old, ...plan.open]));
          setBranchPages((old) => new Map([...old, ...plan.pages]));
        }
        setCursor(p.node.id);
        if (ownedFocus.current) pendingFocus.current = p.node.id;
      }
    }
  }, [controller, revision, selected.node.id, cursor, effectiveLine, start, end, limit]);
  useDOMEffect(() => {
    const region = root.current;
    if (!region) return;
    const entries = Array.from(region.querySelectorAll<HTMLElement>("[data-gb-entry]"));
    const requested = pendingFocus.current;
    if (requested) {
      const target = entries.find((e) => e.dataset["gbNode"] === requested);
      if (target) {
        pendingFocus.current = null;
        target.focus({ preventScroll: true });
        revealInScore(target, region);
      }
    } else if (!region.contains(document.activeElement)) {
      const target = entries.find((e) => e.dataset["gbNode"] === selected.node.id);
      if (target) revealInScore(target, region);
    }
  });
  const focusPosition = (p: NotationPosition) => {
    setCursor(p.node.id);
    pendingFocus.current = p.node.id;
    if (p.lineId !== effectiveLine || p.index < start || p.index > end)
      setView({ lineId: p.lineId, start: p.index });
  };
  const navigate = (e: KeyboardEvent<HTMLElement>) => {
    if (
      e.defaultPrevented ||
      e.altKey ||
      e.ctrlKey ||
      e.metaKey ||
      !(e.target instanceof HTMLElement)
    )
      return;
    const target = e.target.closest<HTMLElement>("[data-gb-entry]");
    if (!target || !e.currentTarget.contains(target)) return;
    if ((e.key === "Backspace" || e.key === "Escape") && onReturn) {
      e.preventDefault();
      e.stopPropagation();
      onReturn();
      return;
    }
    if (!["ArrowRight", "ArrowLeft", "ArrowUp", "ArrowDown", "Home", "End"].includes(e.key)) return;
    const current = controller.get(target.dataset["gbNode"] ?? "");
    const entries = Array.from(
      e.currentTarget.querySelectorAll<HTMLElement>("[data-gb-entry]:not(:disabled)"),
    );
    const i = entries.indexOf(target);
    const step = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : -1;
    const next =
      e.key === "Home" ? entries[0] : e.key === "End" ? entries.at(-1) : entries[i + step];
    if (next && next !== target) {
      e.preventDefault();
      e.stopPropagation();
      next.focus({ preventScroll: true });
      revealInScore(next, e.currentTarget);
      return;
    }
    if (current && (e.key === "ArrowRight" || e.key === "ArrowLeft")) {
      const position = controller.at(current.lineId, current.index + step);
      if (position) {
        e.preventDefault();
        e.stopPropagation();
        focusPosition(position);
      }
    }
  };
  const toggle = (fork: NotationPosition, branchId: string) => {
    setOpen((old) => {
      const next = new Map(old);
      if (next.get(fork.node.id) === branchId) next.delete(fork.node.id);
      else next.set(fork.node.id, branchId);
      return next;
    });
  };
  const budget = { remaining: INLINE_BUDGET };
  function renderDetails(
    p: NotationPosition,
    depth: number,
    kind: "branches" | "actions",
  ): ReactNode {
    const total = kind === "branches" ? controller.alternativeCount(p.node.id) : 0;
    const page = Math.min(
      branchPages.get(p.node.id) ?? 0,
      Math.floor(Math.max(0, total - 1) / BRANCH_PAGE),
    );
    const alternatives = controller.alternativeSlice(p.node.id, page * BRANCH_PAGE, BRANCH_PAGE);
    const expanded = open.get(p.node.id);
    const hasActions = Boolean(
      kind === "actions" &&
        onAction &&
        selected.node.id === p.node.id &&
        p.node.operations?.some((op) => controller.action(p.node.id, op)),
    );
    if (!total && !hasActions) return null;
    return (
      <div className="gb-score-details" key={p.node.id}>
        {total > 0 && (
          <div className="gb-score-branches">
            {alternatives.map((branchId, i) => {
              const branch = controller.get(branchId)!;
              const isExpanded = expanded === branchId;
              const panelId = `${id}-branch-${branch.ordinal}`;
              const branchLabel = labels.branch(page * BRANCH_PAGE + i + 1, total);
              return (
                <div className="gb-score-branch" key={branchId}>
                  <button
                    type="button"
                    data-gb-entry={`branch:${branch.ordinal}`}
                    data-gb-anchor={p.node.id}
                    className="gb-score-branch-button"
                    aria-expanded={isExpanded}
                    aria-controls={isExpanded ? panelId : undefined}
                    aria-label={`${branchLabel}, ${speech(branch, formatMoveLabel, labels, controller, showMetadata)}`}
                    onClick={() => toggle(p, branchId)}
                  >
                    <span aria-hidden="true">{isExpanded ? "▾" : "▸"}</span>
                    {!isExpanded && (
                      <bdi>
                        {moveNumber(branch)} {display(branch, formatMove, labels, controller)}
                      </bdi>
                    )}
                    {!isExpanded && total > 1 && (
                      <small aria-hidden="true">
                        {page * BRANCH_PAGE + i + 1}/{total}
                      </small>
                    )}
                  </button>
                  {isExpanded && (
                    <div id={panelId} className="gb-score-variation">
                      {depth < INLINE_DEPTH && budget.remaining > 0
                        ? renderLine(branch.lineId, 0, depth + 1, Math.min(12, limit))
                        : null}
                      {(depth >= INLINE_DEPTH ||
                        controller.lineLength(branch.lineId) > 12 ||
                        budget.remaining <= 0) && (
                        <button
                          type="button"
                          data-gb-entry={`line:${branch.ordinal}`}
                          onClick={() => focusPosition(branch)}
                        >
                          {branchLabel} →
                        </button>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
            {total > BRANCH_PAGE && (
              <div className="gb-score-pagination">
                <button
                  type="button"
                  data-gb-entry={`branch-previous:${p.ordinal}`}
                  disabled={page === 0}
                  onClick={() => setBranchPages((old) => new Map(old).set(p.node.id, page - 1))}
                >
                  ← {labels.alternatives}
                </button>
                <span>
                  {labels.range(
                    page * BRANCH_PAGE + 1,
                    Math.min((page + 1) * BRANCH_PAGE, total),
                    total,
                  )}
                </span>
                <button
                  type="button"
                  data-gb-entry={`branch-next:${p.ordinal}`}
                  disabled={(page + 1) * BRANCH_PAGE >= total}
                  onClick={() => setBranchPages((old) => new Map(old).set(p.node.id, page + 1))}
                >
                  {labels.alternatives} →
                </button>
              </div>
            )}
          </div>
        )}
        {hasActions && (
          <div className="gb-score-actions">
            <button
              type="button"
              data-gb-entry={`actions:${p.ordinal}`}
              data-gb-anchor={p.node.id}
              aria-label={labels.actionsFor(speech(p, formatMoveLabel, labels, controller, false))}
              aria-expanded={actions === p.node.id}
              onClick={() => setActions((old) => (old === p.node.id ? null : p.node.id))}
            >
              •••
            </button>
            {actions === p.node.id &&
              (["promote", "delete", "comment", "annotate"] as const).map(
                (op: NotationOperation) => {
                  const action = controller.action(p.node.id, op);
                  return (
                    action && (
                      <button
                        type="button"
                        key={op}
                        data-gb-entry={`action:${op}:${p.ordinal}`}
                        data-gb-anchor={p.node.id}
                        onClick={() => {
                          pendingFocus.current = p.node.id;
                          setCursor(p.node.id);
                          onAction?.(action);
                          setActions(null);
                        }}
                      >
                        {labels[op]}
                      </button>
                    )
                  );
                },
              )}
          </div>
        )}
      </div>
    );
  }
  function commentNodes(p: NotationPosition, texts: readonly string[] | undefined, slot: string) {
    if (!showMetadata) return null;
    // Repeated identical comments are valid ordered annotations, so slot and index are their identity.
    return texts?.map((text, index) => (
      <div
        className="gb-score-comment"
        tabIndex={-1}
        data-gb-entry={`${slot}:${p.ordinal}:${index}`}
        key={`${slot}:${p.ordinal}:${index}:${text}`}
      >
        {text}
      </div>
    ));
  }
  function renderLine(lineId: string, offset: number, depth: number, max: number): ReactNode {
    const page = projectNotationPairPage(
      controller,
      lineId,
      offset,
      Math.max(1, Math.min(Math.floor(max / 2), Math.floor(budget.remaining / 2) || 1)),
    );
    const rows = page.pairs.map((pair) =>
      [pair.white, pair.black].filter((move): move is NotationPosition => move !== undefined),
    );
    budget.remaining -= rows.reduce((sum, row) => sum + row.length, 0);
    function move(p: NotationPosition) {
      return (
        <button
          key={p.node.id}
          type="button"
          className="gb-score-move"
          data-gb-entry={`move:${p.ordinal}`}
          data-gb-node={p.node.id}
          data-gb-side={p.side}
          data-gb-provenance={p.node.provenance}
          aria-current={p.node.id === selected.node.id ? "true" : undefined}
          aria-label={speech(p, formatMoveLabel, labels, controller, showMetadata)}
          tabIndex={p.node.id === cursor ? 0 : -1}
          onClick={() => onSelect(p.node.id)}
        >
          <bdi>
            {display(p, formatMove, labels, controller)}
            {showMetadata &&
              p.node.nags?.map((n, i) => (
                <span key={`${p.ordinal}:${i}:${n.text}`} aria-hidden="true">
                  {n.text}
                </span>
              ))}
          </bdi>
          {showMetadata && p.node.evaluation && (
            <small className="gb-score-eval" aria-hidden="true">
              {p.node.evaluation.text}
            </small>
          )}
          {showMetadata && p.node.clock && (
            <small className="gb-score-clock" aria-hidden="true">
              {p.node.clock.text}
            </small>
          )}
        </button>
      );
    }
    return (
      <div className="gb-score-line" data-gb-line={lineId} data-gb-depth={depth}>
        <div className="gb-score-rows" data-gb-scroll>
          {rows.map((row) => {
            const first = row[0]!;
            const white = first.side === "white" ? first : undefined;
            const black = first.side === "black" ? first : row[1];
            // A PGN variation follows the move it replaces, never precedes
            // its primary continuation. This also handles a black-first row.
            const forkFor = (p: NotationPosition) => {
              const parent = p.node.parentId ? controller.get(p.node.parentId) : undefined;
              return parent && controller.next(parent.node.id) === p.node.id ? parent : undefined;
            };
            const hasExpanded = row.some((p) => {
              const fork = forkFor(p);
              return fork && open.has(fork.node.id);
            });
            return (
              <div
                className="gb-score-row"
                key={first.node.id}
                data-gb-expanded={hasExpanded ? "true" : undefined}
              >
                <div className="gb-score-pair" data-gb-black-first={white ? undefined : "true"}>
                  <span className="gb-score-number" aria-hidden="true">
                    {white ? `${first.number}.` : `${first.number}…`}
                  </span>
                  <div className="gb-score-cell gb-score-white">{white && move(white)}</div>
                  <div className="gb-score-cell gb-score-black">{black && move(black)}</div>
                </div>
                {row.map((p) => {
                  const fork = forkFor(p);
                  return (
                    <div key={p.node.id} className="gb-score-annotations">
                      {commentNodes(p, p.node.before, "before")}
                      {commentNodes(p, p.node.after, "after")}
                      {renderDetails(p, depth, "actions")}
                      {fork && renderDetails(fork, depth, "branches")}
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>
    );
  }
  const lineRoot = controller.get(effectiveLine);
  const selectedLine = controller.get(selected.lineId);
  const branchParent = lineRoot?.node.parentId;
  return (
    <section
      className={`gb-notation${className ? ` ${className}` : ""}`}
      style={style}
      data-gb-layout={layout}
      ref={root}
      aria-label={labels.region}
      onKeyDown={navigate}
      onFocus={(e) => {
        ownedFocus.current = true;
        const t = e.target as HTMLElement;
        const entry = t.dataset["gbNode"] ?? t.dataset["gbAnchor"];
        if (entry && controller.get(entry)) setCursor(entry);
      }}
      onBlur={(e) => {
        const region = e.currentTarget;
        if (e.relatedTarget && !region.contains(e.relatedTarget as Node))
          ownedFocus.current = false;
        else if (!e.relatedTarget)
          queueMicrotask(() => {
            if (!region.contains(document.activeElement)) ownedFocus.current = false;
          });
      }}
    >
      <div className="gb-score-topbar">
        {showNavigation && (
          <div className="gb-score-navigation">
            <button
              type="button"
              className="gb-score-start"
              data-gb-entry="start"
              data-gb-node={controller.rootId}
              aria-label={controller.setupLabel ?? labels.initial}
              aria-current={selected.node.id === controller.rootId ? "true" : undefined}
              tabIndex={cursor === controller.rootId ? 0 : -1}
              onClick={() => onSelect(controller.rootId)}
            >
              <NavigationIcon direction="first" />
            </button>
            <button
              type="button"
              data-gb-entry="previous"
              aria-label={labels.previous}
              disabled={!controller.previous(selected.node.id)}
              onClick={() => {
                const p = controller.previous(selected.node.id);
                if (p) onSelect(p);
              }}
            >
              ‹
            </button>
            <button
              type="button"
              data-gb-entry="next"
              aria-label={labels.next}
              disabled={!controller.next(selected.node.id)}
              onClick={() => {
                const p = controller.next(selected.node.id);
                if (p) onSelect(p);
              }}
            >
              ›
            </button>
            <button
              type="button"
              data-gb-entry="last"
              aria-label={labels.last}
              disabled={selected.index === controller.lineLength(selected.lineId) - 1}
              onClick={() => {
                const p = controller.at(
                  selected.lineId,
                  controller.lineLength(selected.lineId) - 1,
                );
                if (p) onSelect(p.node.id);
              }}
            >
              <NavigationIcon direction="last" />
            </button>
          </div>
        )}
        {!showNavigation && (
          <button
            type="button"
            className="gb-score-start"
            data-gb-entry="start"
            data-gb-node={controller.rootId}
            aria-label={controller.setupLabel ?? labels.initial}
            aria-current={selected.node.id === controller.rootId ? "true" : undefined}
            onClick={() => onSelect(controller.rootId)}
          >
            <NavigationIcon direction="first" />
          </button>
        )}
        <span className="gb-score-line-title">
          {selected.lineId === controller.rootId || !selectedLine
            ? labels.mainLine
            : `${moveNumber(selectedLine)} ${display(selectedLine, formatMove, labels, controller)}`}
        </span>
      </div>
      <div className="gb-score-viewport" data-gb-scroll>
        {branchParent && (
          <button
            type="button"
            className="gb-score-return"
            data-gb-entry="return"
            onClick={() => {
              const p = controller.get(branchParent);
              if (p) focusPosition(p);
            }}
          >
            ← {labels.returnLine}
          </button>
        )}

        {renderLine(effectiveLine, view.start, 0, limit)}
        {effectiveLine === controller.rootId &&
          pairPage.nextAnchor === undefined &&
          controller.result && <div className="gb-score-result">{controller.result}</div>}
      </div>
      {pairPage.totalPairs > pairCapacity && (
        <div className="gb-score-pagination">
          <button
            type="button"
            data-gb-entry="earlier"
            disabled={pairPage.previousAnchor === undefined}
            onClick={() => {
              if (pairPage.previousAnchor !== undefined) {
                setView({ lineId: effectiveLine, start: pairPage.previousAnchor });
                const p = controller.at(effectiveLine, pairPage.previousAnchor);
                if (p) setCursor(p.node.id);
              }
            }}
          >
            ← {labels.earlier}
          </button>
          <span>
            {labels.range(
              pairPage.firstPair + 1,
              pairPage.firstPair + pairPage.pairs.length,
              pairPage.totalPairs,
            )}
          </span>
          <button
            type="button"
            data-gb-entry="later"
            disabled={pairPage.nextAnchor === undefined}
            onClick={() => {
              if (pairPage.nextAnchor !== undefined) {
                setView({ lineId: effectiveLine, start: pairPage.nextAnchor });
                const p = controller.at(effectiveLine, pairPage.nextAnchor);
                if (p) setCursor(p.node.id);
              }
            }}
          >
            {labels.later} →
          </button>
        </div>
      )}
    </section>
  );
}

/** Mobile notation: centered complete tiles plus full-width line navigation.
 * Uses the same validated controller and controlled selection, never a scaled desktop tree.
 */
function CompactNotation({
  controller,
  selectedId,
  onSelect,
  onAction,
  onReturn,
  labels: labelOverrides,
  formatMove,
  formatMoveLabel,
  className,
  style,
  showMetadata = true,
}: NotationProps) {
  useSyncExternalStore(controller.subscribe, controller.getSnapshot, controller.getSnapshot);
  const labels = { ...defaults, ...labelOverrides };
  const selected = controller.get(selectedId) ?? controller.get(controller.rootId)!;
  const lineRoot = controller.get(selected.lineId)!;
  const parent = lineRoot.node.parentId ? controller.get(lineRoot.node.parentId) : undefined;
  const root = useRef<HTMLElement>(null);
  const [cursor, setCursor] = useState(selected.node.id);
  const [capacity, setCapacity] = useState(3);
  const [page, setPage] = useState(0);
  const [actions, setActions] = useState(false);
  const [full, setFull] = useState(false);
  const pending = useRef<string | null>(null);
  const previousSelection = useRef(selected.node.id);
  const previousGraph = useRef(controller);
  const ownsFocus = useRef(false);
  useDOMEffect(() => {
    const region = root.current;
    if (!region) return;
    const update = () => {
      const size = region.getBoundingClientRect().width;
      const font = parseFloat(getComputedStyle(region).fontSize) || 16;
      if (size > 0) {
        const available = Math.floor((size - 98) / Math.max(62, font * 4.2));
        const odd = Math.max(1, Math.min(5, available - (available % 2 === 0 ? 1 : 0)));
        setCapacity(odd);
      }
    };
    update();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(update);
    observer.observe(region);
    return () => observer.disconnect();
  }, []);
  useDOMEffect(() => {
    const changed = previousSelection.current !== selected.node.id;
    const old = previousGraph.current;
    previousSelection.current = selected.node.id;
    previousGraph.current = controller;
    if (changed || old !== controller) {
      setPage(0);
      setActions(false);
      if (
        changed ||
        !controller.get(cursor) ||
        controller.get(cursor)?.lineId !== selected.lineId
      ) {
        setCursor(selected.node.id);
        if (ownsFocus.current) pending.current = selected.node.id;
      }
    }
  }, [controller, selected.node.id, selected.lineId, cursor]);
  const anchor =
    controller.get(cursor)?.lineId === selected.lineId ? controller.get(cursor)! : selected;
  const window = projectNotationMoveWindow(controller, selected.lineId, anchor.index, capacity);
  const fullPage = projectNotationPairPage(controller, selected.lineId, anchor.index, 24);
  useDOMEffect(() => {
    const region = root.current;
    if (!region) return;
    const entries = Array.from(region.querySelectorAll<HTMLElement>("[data-gb-node]"));
    const target = entries.find(
      (e) => e.dataset["gbNode"] === (pending.current ?? selected.node.id),
    );
    if (target) {
      if (pending.current) {
        pending.current = null;
        target.focus({ preventScroll: true });
      }
      if (full) revealInScore(target, region);
    }
  });
  const readMove = (p: NotationPosition) => {
    setCursor(p.node.id);
    pending.current = p.node.id;
  };
  const navigate = (event: KeyboardEvent<HTMLElement>) => {
    if (
      event.defaultPrevented ||
      event.altKey ||
      event.ctrlKey ||
      event.metaKey ||
      !(event.target instanceof HTMLElement)
    )
      return;
    const target = event.target.closest<HTMLElement>("[data-gb-entry]");
    if (!target) return;
    if ((event.key === "Backspace" || event.key === "Escape") && (onReturn || parent)) {
      event.preventDefault();
      event.stopPropagation();
      if (onReturn) onReturn();
      else if (parent) onSelect(parent.node.id);
      return;
    }
    const p = controller.get(target.dataset["gbNode"] ?? "");
    if (p && ["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) {
      const start = 0;
      const index =
        event.key === "Home"
          ? start
          : event.key === "End"
            ? controller.lineLength(selected.lineId) - 1
            : p.index + (event.key === "ArrowRight" ? 1 : -1);
      const move = controller.at(selected.lineId, index);
      if (move) {
        event.preventDefault();
        event.stopPropagation();
        readMove(move);
      }
    } else if (["ArrowUp", "ArrowDown"].includes(event.key)) {
      const entries = Array.from(
        event.currentTarget.querySelectorAll<HTMLElement>("[data-gb-entry]:not(:disabled)"),
      );
      const index = entries.indexOf(target);
      const next = entries[index + (event.key === "ArrowDown" ? 1 : -1)];
      if (next) {
        event.preventDefault();
        event.stopPropagation();
        next.focus({ preventScroll: true });
      }
    }
  };
  const previous = controller.previous(selected.node.id);
  const next = controller.next(selected.node.id);
  const total = controller.alternativeCount(selected.node.id);
  const currentPage = Math.min(page, Math.floor(Math.max(0, total - 1) / BRANCH_PAGE));
  const alternatives = controller.alternativeSlice(
    selected.node.id,
    currentPage * BRANCH_PAGE,
    BRANCH_PAGE,
  );
  const operations =
    selected.node.operations?.filter((op) => onAction && controller.action(selected.node.id, op)) ??
    [];
  const hasMetadata =
    showMetadata &&
    Boolean(
      selected.node.before?.length ||
        selected.node.after?.length ||
        selected.node.evaluation ||
        selected.node.clock,
    );
  const moveButton = (p: NotationPosition, showNumber: boolean, fullMode = false) => (
    <button
      key={p.node.id}
      type="button"
      className={fullMode ? "gb-mobile-full-move" : "gb-mobile-tile"}
      data-gb-entry={`move:${p.ordinal}`}
      data-gb-node={p.node.id}
      aria-label={speech(p, formatMoveLabel, labels, controller, showMetadata)}
      aria-current={p.node.id === selected.node.id ? "true" : undefined}
      tabIndex={p.node.id === cursor ? 0 : -1}
      onClick={() => onSelect(p.node.id)}
    >
      {showNumber && (
        <span aria-hidden="true" className="gb-mobile-number">
          {moveNumber(p)}
        </span>
      )}
      <bdi>
        {display(p, formatMove, labels, controller)}
        {showMetadata &&
          p.node.nags?.map((n, i) => (
            <span key={`${p.ordinal}:${i}:${n.text}`} aria-hidden="true">
              {n.text}
            </span>
          ))}
      </bdi>
    </button>
  );
  const previewBranch = (id: string, index: number, count: number) => {
    const branch = controller.get(id)!;
    return (
      <button
        key={id}
        type="button"
        className="gb-mobile-branch"
        data-gb-entry={`branch:${branch.ordinal}`}
        aria-label={`${labels.branch(index + 1, count)}, ${speech(branch, formatMoveLabel, labels, controller, showMetadata)}`}
        onClick={() => onSelect(id)}
      >
        <bdi>
          {moveNumber(branch)} {display(branch, formatMove, labels, controller)}
        </bdi>
        {count > 1 && (
          <small aria-hidden="true">
            {index + 1}/{count}
          </small>
        )}
        <span aria-hidden="true">›</span>
      </button>
    );
  };
  const fullPreview = (p: NotationPosition) => {
    const parent = p.node.parentId ? controller.get(p.node.parentId) : undefined;
    const fork = parent && controller.next(parent.node.id) === p.node.id ? parent : undefined;
    const count = fork ? controller.alternativeCount(fork.node.id) : 0;
    const branchIds = fork ? controller.alternativeSlice(fork.node.id, 0, BRANCH_PAGE) : [];
    return (
      <div className="gb-mobile-full-annotation" key={p.node.id}>
        {showMetadata &&
          [...(p.node.before ?? []), ...(p.node.after ?? [])].map((text, i) => (
            <p
              className="gb-mobile-comment"
              key={`${p.ordinal}:${i}:${text}`}
              tabIndex={-1}
              data-gb-entry={`comment:${p.ordinal}:${i}`}
            >
              {text}
            </p>
          ))}
        {showMetadata && (p.node.evaluation || p.node.clock) && (
          <div className="gb-mobile-meta" aria-hidden="true">
            {p.node.evaluation && <span>{p.node.evaluation.text}</span>}
            {p.node.clock && <span>{p.node.clock.text}</span>}
          </div>
        )}
        {count > 0 && (
          <div className="gb-mobile-full-branches">
            {branchIds.map((id, i) => previewBranch(id, i, count))}
            {count > BRANCH_PAGE && (
              <button
                type="button"
                data-gb-entry={`inspect:${p.ordinal}`}
                onClick={() => {
                  if (fork) onSelect(fork.node.id);
                  setFull(false);
                }}
              >
                {labels.alternatives} ({count})
              </button>
            )}
          </div>
        )}
      </div>
    );
  };
  const actionControls = operations.length > 0 && (
    <div className="gb-mobile-actions">
      <button
        type="button"
        data-gb-entry="actions"
        aria-label={labels.actionsFor(speech(selected, formatMoveLabel, labels, controller, false))}
        aria-expanded={actions}
        onClick={() => setActions(!actions)}
      >
        •••
      </button>
      {actions &&
        operations.map((op) => (
          <button
            type="button"
            key={op}
            data-gb-entry={`action:${op}`}
            onClick={() => {
              const action = controller.action(selected.node.id, op);
              if (action) onAction?.(action);
              setActions(false);
            }}
          >
            {labels[op]}
          </button>
        ))}
    </div>
  );
  return (
    <section
      className={`gb-notation gb-mobile-notation${className ? ` ${className}` : ""}`}
      data-gb-layout="compact"
      data-gb-full={full ? "true" : undefined}
      style={style}
      ref={root}
      aria-label={labels.region}
      onKeyDown={navigate}
      onFocus={(e) => {
        ownsFocus.current = true;
        const id = (e.target as HTMLElement).dataset["gbNode"];
        if (id && controller.get(id)) setCursor(id);
      }}
      onBlur={(e) => {
        const region = e.currentTarget;
        if (e.relatedTarget && !region.contains(e.relatedTarget as Node)) ownsFocus.current = false;
        else if (!e.relatedTarget)
          queueMicrotask(() => {
            if (!region.contains(document.activeElement)) ownsFocus.current = false;
          });
      }}
    >
      <div className="gb-mobile-line-header">
        {parent ? (
          <button
            type="button"
            className="gb-mobile-back"
            aria-label={`${labels.returnLine}, ${speech(parent, formatMoveLabel, labels, controller, false)}`}
            data-gb-entry="line-back"
            onClick={() => onSelect(parent.node.id)}
          >
            ←{" "}
            <bdi>
              {parent.ply ? moveNumber(parent) : ""}{" "}
              {display(parent, formatMove, labels, controller)}
            </bdi>
          </button>
        ) : (
          <span className="gb-mobile-line-title">{labels.mainLine}</span>
        )}
        {parent && (
          <span className="gb-mobile-line-title">
            <bdi>
              {moveNumber(lineRoot)} {display(lineRoot, formatMove, labels, controller)}
            </bdi>
          </span>
        )}
        <button
          type="button"
          className="gb-mobile-expand"
          data-gb-entry="full-toggle"
          aria-pressed={full}
          onClick={() => setFull((old) => !old)}
        >
          {full ? labels.compactScore : labels.fullScore}
        </button>
        <button
          type="button"
          className="gb-mobile-start"
          aria-label={controller.setupLabel ?? labels.initial}
          data-gb-entry="start"
          data-gb-node={controller.rootId}
          aria-current={selected.node.id === controller.rootId ? "true" : undefined}
          tabIndex={cursor === controller.rootId ? 0 : -1}
          onClick={() => onSelect(controller.rootId)}
        >
          <NavigationIcon direction="first" />
        </button>
      </div>
      <div className="gb-mobile-navigator">
        <button
          type="button"
          className="gb-mobile-arrow"
          aria-label={labels.previous}
          data-gb-entry="previous"
          disabled={!previous}
          onClick={() => {
            if (previous) onSelect(previous);
          }}
        >
          ‹
        </button>
        {full ? (
          <span className="gb-mobile-current-label" aria-hidden="true">
            {selected.ply
              ? `${selected.index + (selected.lineId === controller.rootId ? 0 : 1)} / ${Math.max(0, controller.lineLength(selected.lineId) - (selected.lineId === controller.rootId ? 1 : 0))}`
              : ""}
          </span>
        ) : (
          <div
            className="gb-mobile-tiles"
            style={{
              gridTemplateColumns: `repeat(${Math.max(1, window.moves.length)},minmax(0,1fr))`,
            }}
          >
            {window.moves.map((p, i) => {
              const paired = window.moves[i - 1];
              return moveButton(
                p,
                p.side === "white" || paired?.side !== "white" || paired.number !== p.number,
              );
            })}
          </div>
        )}
        <button
          type="button"
          className="gb-mobile-arrow"
          aria-label={labels.next}
          data-gb-entry="next"
          disabled={!next}
          onClick={() => {
            if (next) onSelect(next);
          }}
        >
          ›
        </button>
      </div>
      {full ? (
        <div className="gb-mobile-full" data-gb-scroll>
          {fullPage.pairs.map((pair) => {
            const p = pair.white ?? pair.black!;
            return (
              <div key={p.node.id} className="gb-mobile-full-pair">
                <div className="gb-mobile-full-plys">
                  {pair.white && moveButton(pair.white, true, true)}
                  {pair.black && moveButton(pair.black, !pair.white, true)}
                </div>
                {pair.white && fullPreview(pair.white)}
                {pair.black && fullPreview(pair.black)}
              </div>
            );
          })}
          {fullPage.totalPairs > 24 && (
            <div className="gb-score-pagination">
              <button
                type="button"
                data-gb-entry="earlier"
                disabled={fullPage.previousAnchor === undefined}
                onClick={() => {
                  if (fullPage.previousAnchor !== undefined) {
                    const p = controller.at(selected.lineId, fullPage.previousAnchor);
                    if (p) readMove(p);
                  }
                }}
              >
                ← {labels.earlier}
              </button>
              <span>
                {labels.range(
                  fullPage.firstPair + 1,
                  fullPage.firstPair + fullPage.pairs.length,
                  fullPage.totalPairs,
                )}
              </span>
              <button
                type="button"
                data-gb-entry="later"
                disabled={fullPage.nextAnchor === undefined}
                onClick={() => {
                  if (fullPage.nextAnchor !== undefined) {
                    const p = controller.at(selected.lineId, fullPage.nextAnchor);
                    if (p) readMove(p);
                  }
                }}
              >
                {labels.later} →
              </button>
            </div>
          )}
          {actionControls}
        </div>
      ) : (
        (hasMetadata || total > 0 || operations.length > 0) && (
          <div className="gb-mobile-detail">
            {showMetadata && (selected.node.evaluation || selected.node.clock) && (
              <div className="gb-mobile-meta" aria-hidden="true">
                {selected.node.evaluation && <span>{selected.node.evaluation.text}</span>}
                {selected.node.clock && <span>{selected.node.clock.text}</span>}
              </div>
            )}
            {showMetadata &&
              [...(selected.node.before ?? []), ...(selected.node.after ?? [])].map(
                (text, index) => (
                  <p
                    className="gb-mobile-comment"
                    key={`${selected.ordinal}:${index}:${text}`}
                    data-gb-entry={`comment:${index}`}
                    tabIndex={-1}
                  >
                    {text}
                  </p>
                ),
              )}
            {total > 0 && (
              <div className="gb-mobile-branches">
                <span className="gb-mobile-detail-label">
                  {labels.alternatives}
                  {total > 1 ? ` (${total})` : ""}
                </span>
                {alternatives.map((id, i) => {
                  const p = controller.get(id)!;
                  return (
                    <button
                      key={id}
                      type="button"
                      className="gb-mobile-branch"
                      data-gb-entry={`branch:${p.ordinal}`}
                      aria-label={`${labels.branch(currentPage * BRANCH_PAGE + i + 1, total)}, ${speech(p, formatMoveLabel, labels, controller, showMetadata)}`}
                      onClick={() => onSelect(id)}
                    >
                      <span>
                        <bdi>
                          {moveNumber(p)} {display(p, formatMove, labels, controller)}
                        </bdi>
                      </span>
                      <span aria-hidden="true">›</span>
                    </button>
                  );
                })}
                {total > BRANCH_PAGE && (
                  <div className="gb-score-pagination">
                    <button
                      type="button"
                      disabled={currentPage === 0}
                      data-gb-entry="branch-previous"
                      onClick={() => setPage(currentPage - 1)}
                    >
                      ← {labels.alternatives}
                    </button>
                    <span>
                      {labels.range(
                        currentPage * BRANCH_PAGE + 1,
                        Math.min((currentPage + 1) * BRANCH_PAGE, total),
                        total,
                      )}
                    </span>
                    <button
                      type="button"
                      disabled={(currentPage + 1) * BRANCH_PAGE >= total}
                      data-gb-entry="branch-next"
                      onClick={() => setPage(currentPage + 1)}
                    >
                      {labels.alternatives} →
                    </button>
                  </div>
                )}
              </div>
            )}
            {actionControls}
          </div>
        )
      )}
    </section>
  );
}

function NavigationIcon({ direction }: { readonly direction: "first" | "last" }) {
  return (
    <svg
      aria-hidden="true"
      width="1em"
      height="1em"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {direction === "first" ? (
        <path d="M5 5v14M19 5l-9 7 9 7" />
      ) : (
        <path d="M19 5v14M5 5l9 7-9 7" />
      )}
    </svg>
  );
}

/** Two genuine layouts, not a desktop grid squeezed into mobile: score vs move navigator. */
export function Notation(props: NotationProps) {
  const { layout = "auto" } = props;
  const shell = useRef<HTMLDivElement>(null);
  const [adaptive, setAdaptive] = useState<"paired" | "compact">("paired");
  const currentMode = layout === "auto" ? adaptive : layout;
  const pending = useRef<string | null>(null);
  useDOMEffect(() => {
    const host = shell.current;
    if (!host || layout !== "auto") return;
    const update = () => {
      const target = host.querySelector<HTMLElement>(".gb-notation") ?? host;
      const width = target.getBoundingClientRect().width;
      if (!width) return;
      const next = width <= 460 ? "compact" : "paired";
      if (next !== adaptive) {
        const active = document.activeElement;
        if (active instanceof HTMLElement && host.contains(active))
          pending.current = active.dataset["gbNode"] ?? props.selectedId;
        setAdaptive(next);
      }
    };
    update();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(update);
    observer.observe(host);
    return () => observer.disconnect();
  }, [layout, adaptive, props.selectedId]);
  useDOMEffect(() => {
    if (!pending.current) return;
    const node = Array.from(
      shell.current?.querySelectorAll<HTMLElement>("[data-gb-node]") ?? [],
    ).find((e) => e.dataset["gbNode"] === pending.current);
    const selected = Array.from(
      shell.current?.querySelectorAll<HTMLElement>("[data-gb-node]") ?? [],
    ).find((e) => e.dataset["gbNode"] === props.selectedId);
    pending.current = null;
    (node ?? selected)?.focus({ preventScroll: true });
  }, [currentMode, props.selectedId]);
  return (
    <div className="gb-notation-host" ref={shell}>
      {currentMode === "compact" ? (
        <CompactNotation {...props} />
      ) : (
        <DesktopNotation {...props} layout={currentMode} />
      )}
    </div>
  );
}

export interface MoveContextProps
  extends Pick<
    NotationProps,
    | "controller"
    | "selectedId"
    | "onSelect"
    | "labels"
    | "formatMove"
    | "formatMoveLabel"
    | "className"
    | "style"
  > {}
/** Independent previous/current/next strip with explicit next-move choices. */
export function MoveContext({
  controller,
  selectedId,
  onSelect,
  labels: labelOverrides,
  formatMove,
  formatMoveLabel,
  className,
  style,
}: MoveContextProps) {
  useSyncExternalStore(controller.subscribe, controller.getSnapshot, controller.getSnapshot);
  const labels = { ...defaults, ...labelOverrides };
  const current = controller.get(selectedId) ?? controller.get(controller.rootId)!;
  const strip = useRef<HTMLElement>(null);
  useDOMEffect(() => {
    const region = strip.current;
    if (!region) return;
    const reveal = () => {
      const target = region.querySelector<HTMLElement>(".gb-context-current");
      if (target && !region.contains(document.activeElement)) revealInScore(target, region);
    };
    reveal();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(reveal);
    observer.observe(region);
    return () => observer.disconnect();
  }, [current.node.id]);
  const previous = controller.previous(current.node.id);
  const next = current.node.children;
  const [choicePage, setChoicePage] = useState(0);
  const actualPage = Math.min(choicePage, Math.floor(Math.max(0, next.length - 1) / 12));
  const button = (p: NotationPosition, role: string) => (
    <button
      type="button"
      key={p.node.id}
      onClick={() => onSelect(p.node.id)}
      aria-label={`${role}, ${speech(p, formatMoveLabel, labels, controller, false)}`}
    >
      <span aria-hidden="true">
        {p.ply ? moveNumber(p) : ""} {display(p, formatMove, labels, controller)}
      </span>
    </button>
  );
  return (
    <section
      className={`gb-move-context${className ? ` ${className}` : ""}`}
      style={style}
      aria-label={labels.context}
      ref={strip}
      data-gb-scroll
    >
      {previous && button(controller.get(previous)!, labels.previous)}
      <span className="gb-context-current" aria-current="true">
        <span aria-hidden="true">
          {current.ply ? moveNumber(current) : ""}{" "}
          {display(current, formatMove, labels, controller)}
        </span>
        <span className="gb-score-sr-only">
          {speech(current, formatMoveLabel, labels, controller, false)}
        </span>
      </span>
      {next.slice(actualPage * 12, (actualPage + 1) * 12).map((id, i) => {
        const ordinal = actualPage * 12 + i;
        return button(
          controller.get(id)!,
          id === current.continuationId
            ? labels.next
            : labels.branch(
                ordinal + (current.continuationId ? 0 : 1),
                controller.alternativeCount(current.node.id),
              ),
        );
      })}
      {next.length > 12 && (
        <>
          <button
            type="button"
            disabled={actualPage === 0}
            onClick={() => setChoicePage(actualPage - 1)}
          >
            ← {labels.alternatives}
          </button>
          <button
            type="button"
            disabled={(actualPage + 1) * 12 >= next.length}
            onClick={() => setChoicePage(actualPage + 1)}
          >
            {labels.alternatives} →
          </button>
        </>
      )}
    </section>
  );
}
