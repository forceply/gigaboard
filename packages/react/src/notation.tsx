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
function revealPlan(controller: NotationController, position: NotationPosition, limit: number) {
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
    view: { lineId: active.lineId, start: Math.floor(active.index / limit) * limit },
    open,
    pages,
  };
}

export function Notation({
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
}: NotationProps) {
  const revision = useSyncExternalStore(
    controller.subscribe,
    controller.getSnapshot,
    controller.getSnapshot,
  );
  const labels = { ...defaults, ...labelOverrides };
  const limit = Math.max(12, Math.min(MAX_WINDOW, Math.trunc(windowSize) || DEFAULT_WINDOW));
  const selected = controller.get(selectedId) ?? controller.get(controller.rootId)!;
  const initial = () => revealPlan(controller, selected, limit);
  const [view, setView] = useState<WindowState>(() => initial().view);
  const [open, setOpen] = useState<ReadonlyMap<string, string>>(() => initial().open);
  const [cursor, setCursor] = useState(selected.node.id);
  const [actions, setActions] = useState<string | null>(null);
  const [branchPages, setBranchPages] = useState<ReadonlyMap<string, number>>(
    () => initial().pages,
  );
  const root = useRef<HTMLElement>(null);
  const [containerWidth, setContainerWidth] = useState<number | null>(null);
  const [compactAnchor, setCompactAnchor] = useState<string>(
    () => Array.from(initial().open.keys()).at(-1) ?? selected.node.id,
  );
  const compact =
    layout === "compact" ||
    (layout === "auto" && containerWidth !== null && containerWidth > 0 && containerWidth <= 416);
  useDOMEffect(() => {
    const region = root.current;
    if (!region || layout !== "auto") return;
    const update = () => setContainerWidth(region.getBoundingClientRect().width);
    update();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(update);
    observer.observe(region);
    return () => observer.disconnect();
  }, [layout]);
  const pendingFocus = useRef<string | null>(null);
  const lastSelection = useRef(selected.node.id);
  const previousController = useRef(controller);
  const ownedFocus = useRef(false);
  const wasCompact = useRef(compact);
  useDOMEffect(() => {
    if (wasCompact.current === compact) return;
    wasCompact.current = compact;
    const plan = revealPlan(controller, selected, limit);
    setView(plan.view);
    setOpen((old) => new Map([...old, ...plan.open]));
    setBranchPages((old) => new Map([...old, ...plan.pages]));
    setCompactAnchor(Array.from(plan.open.keys()).at(-1) ?? selected.node.id);
    const oldFocus = cursor;
    if (ownedFocus.current && controller.get(oldFocus)) pendingFocus.current = oldFocus;
    else setCursor(selected.node.id);
  }, [compact, controller, selected, limit, cursor]);

  const id = useId();
  const effectiveLine = controller.lineLength(view.lineId) > 0 ? view.lineId : selected.lineId;
  const count = controller.lineLength(effectiveLine);
  const start = Math.min(
    Math.max(0, view.start),
    Math.floor(Math.max(0, count - 1) / limit) * limit,
  );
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
        if (selected.lineId === effectiveLine) setCompactAnchor(selected.node.id);
        if (!root.current?.contains(document.activeElement)) setCursor(selected.node.id);
        // If focus remains in the notation, don't destroy its mounted target unless the
        // host explicitly moved selection to a different line/window.
        if (
          !Array.from(root.current?.querySelectorAll<HTMLElement>("[data-gb-node]") ?? []).some(
            (e) => e.dataset["gbNode"] === selected.node.id,
          ) &&
          (selected.lineId !== effectiveLine ||
            selected.index < start ||
            selected.index >= start + limit)
        ) {
          const plan = revealPlan(controller, selected, limit);
          setView(plan.view);
          setCompactAnchor(Array.from(plan.open.keys()).at(-1) ?? selected.node.id);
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
          const plan = revealPlan(controller, p, limit);
          setView(plan.view);
          setOpen((old) => new Map([...old, ...plan.open]));
          setBranchPages((old) => new Map([...old, ...plan.pages]));
        }
        setCursor(p.node.id);
        if (ownedFocus.current) pendingFocus.current = p.node.id;
      }
    }
  }, [controller, revision, selected.node.id, cursor, effectiveLine, start, limit]);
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
    if (p.lineId !== effectiveLine || p.index < start || p.index >= start + limit)
      setView({ lineId: p.lineId, start: Math.floor(p.index / limit) * limit });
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
  function renderDetails(p: NotationPosition, depth: number): ReactNode {
    const total = controller.alternativeCount(p.node.id);
    const page = Math.min(
      branchPages.get(p.node.id) ?? 0,
      Math.floor(Math.max(0, total - 1) / BRANCH_PAGE),
    );
    const alternatives = controller.alternativeSlice(p.node.id, page * BRANCH_PAGE, BRANCH_PAGE);
    const expanded = open.get(p.node.id);
    const hasActions = Boolean(
      onAction && p.node.operations?.some((op) => controller.action(p.node.id, op)),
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
                    <span aria-hidden="true">{isExpanded ? "▾" : "▸"}</span> {branchLabel} ·{" "}
                    {moveNumber(branch)} {display(branch, formatMove, labels, controller)}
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
    const isCompact = compact && depth === 0;
    const entries = controller.slice(lineId, offset, Math.min(max, Math.max(0, budget.remaining)));
    const anchor =
      isCompact && compactAnchor
        ? (entries.find((p) => p.node.id === compactAnchor) ??
          entries.find((p) => p.node.id === selected.node.id))
        : undefined;
    const compactPanelId = `${id}-compact-details`;
    budget.remaining -= entries.length;
    const rows: NotationPosition[][] = [];
    for (const position of entries) {
      const pair = rows.at(-1);
      if (
        position.ply > 0 &&
        position.side === "black" &&
        pair?.length === 1 &&
        (pair[0]?.ply ?? 0) > 0 &&
        pair[0]?.side === "white" &&
        pair[0]?.number === position.number
      )
        pair.push(position);
      else rows.push([position]);
    }
    return (
      <div className="gb-score-line" data-gb-line={lineId} data-gb-depth={depth}>
        <div className="gb-score-rows" data-gb-scroll>
          {rows.map((row) => (
            <div
              className="gb-score-row"
              key={row[0]!.node.id}
              data-gb-root={row[0]!.ply === 0 ? "true" : undefined}
            >
              <span className="gb-score-number" aria-hidden="true">
                {row[0]!.ply ? moveNumber(row[0]!) : ""}
              </span>
              <div
                className="gb-score-pair"
                data-gb-black-first={
                  row.length === 1 && row[0]!.ply > 0 && row[0]!.side === "black"
                    ? "true"
                    : undefined
                }
              >
                {row.map((p) => (
                  <div className="gb-score-cell" key={p.node.id}>
                    {!isCompact && commentNodes(p, p.node.before, "before")}
                    <button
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
                      <span className="gb-score-inline-number" aria-hidden="true">
                        {p.ply ? moveNumber(p) : ""}
                      </span>
                      <bdi>
                        {display(p, formatMove, labels, controller)}
                        {showMetadata &&
                          p.node.nags?.map((n, i) => (
                            <span key={`${p.ordinal}:${i}:${n.text}`} aria-hidden="true">
                              {n.text}
                            </span>
                          ))}
                      </bdi>
                      {!isCompact && showMetadata && p.node.evaluation && (
                        <span className="gb-score-eval" aria-hidden="true">
                          {p.node.evaluation.text}
                        </span>
                      )}
                      {!isCompact && showMetadata && p.node.clock && (
                        <span className="gb-score-clock" aria-hidden="true">
                          {p.node.clock.text}
                        </span>
                      )}
                    </button>
                    {isCompact &&
                      (controller.alternativeCount(p.node.id) > 0 ||
                        p.node.operations?.some(
                          (op) => onAction && controller.action(p.node.id, op),
                        ) ||
                        (showMetadata &&
                          Boolean(p.node.before?.length || p.node.after?.length))) && (
                        <button
                          type="button"
                          className="gb-score-compact-detail"
                          data-gb-entry={`compact:${p.ordinal}`}
                          data-gb-anchor={p.node.id}
                          aria-label={`${labels.alternatives}, ${speech(p, formatMoveLabel, labels, controller, false)}`}
                          aria-expanded={anchor?.node.id === p.node.id}
                          aria-controls={anchor?.node.id === p.node.id ? compactPanelId : undefined}
                          onClick={() =>
                            setCompactAnchor((old) => (old === p.node.id ? "" : p.node.id))
                          }
                        >
                          <span aria-hidden="true">
                            {controller.alternativeCount(p.node.id) > 0
                              ? `⑂ ${controller.alternativeCount(p.node.id)}`
                              : "•••"}
                          </span>
                        </button>
                      )}
                    {!isCompact && commentNodes(p, p.node.after, "after")}
                  </div>
                ))}
              </div>
              {!isCompact && row.map((p) => renderDetails(p, depth))}
            </div>
          ))}
        </div>
        {isCompact && anchor && (
          <div id={compactPanelId} className="gb-score-compact-panel">
            {(controller.alternativeCount(anchor.node.id) > 0 ||
              anchor.node.before?.length ||
              anchor.node.after?.length) && (
              <div className="gb-score-compact-heading">
                {anchor.ply ? moveNumber(anchor) : ""}{" "}
                {display(anchor, formatMove, labels, controller)}
              </div>
            )}
            {showMetadata && (anchor.node.evaluation || anchor.node.clock) && (
              <div className="gb-score-compact-metadata" aria-hidden="true">
                {anchor.node.evaluation && <span>{anchor.node.evaluation.text}</span>}
                {anchor.node.clock && <span>{anchor.node.clock.text}</span>}
              </div>
            )}
            {commentNodes(anchor, anchor.node.before, "before")}
            {commentNodes(anchor, anchor.node.after, "after")}
            {renderDetails(anchor, depth)}
          </div>
        )}
      </div>
    );
  }
  const lineRoot = controller.get(effectiveLine);
  const branchParent = lineRoot?.node.parentId;
  return (
    <section
      className={`gb-notation${className ? ` ${className}` : ""}`}
      style={style}
      data-gb-layout={compact ? "compact" : layout}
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
        <div className="gb-score-headings" aria-hidden="true">
          <span />
          <span>{labels.white}</span>
          <span>{labels.black}</span>
        </div>
        {renderLine(effectiveLine, start, 0, limit)}
        {effectiveLine === controller.rootId && start + limit >= count && controller.result && (
          <div className="gb-score-result">{controller.result}</div>
        )}
      </div>
      {count > limit && (
        <div className="gb-score-pagination">
          <button
            type="button"
            disabled={start === 0}
            data-gb-entry="earlier"
            onClick={() => {
              const offset = Math.max(0, start - limit);
              setView({ lineId: effectiveLine, start: offset });
              const p = controller.at(effectiveLine, offset);
              if (p) setCursor(p.node.id);
            }}
          >
            ← {labels.earlier}
          </button>
          <span>{labels.range(start + 1, Math.min(start + limit, count), count)}</span>
          <button
            type="button"
            disabled={start + limit >= count}
            data-gb-entry="later"
            onClick={() => {
              const offset = start + limit;
              setView({ lineId: effectiveLine, start: offset });
              const p = controller.at(effectiveLine, offset);
              if (p) setCursor(p.node.id);
            }}
          >
            {labels.later} →
          </button>
        </div>
      )}
    </section>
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
