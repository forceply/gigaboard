import type { CSSProperties } from "react";

/** White-perspective score. Positive values favor White; negative favor Black. */
export type Evaluation =
  | { readonly kind: "cp"; readonly value: number }
  | { readonly kind: "mate"; readonly value: number };

export interface EvalBarProps {
  /** null/undefined means unavailable, never an equal score. */
  readonly evaluation?: Evaluation | null | undefined;
  /** White at the bottom of a vertical bar or the left of a horizontal bar. */
  readonly orientation?: "white" | "black";
  readonly direction?: "vertical" | "horizontal";
  /** Localized accessible description; by default an English static label. */
  readonly ariaLabel?: string;
  /** Optional localized visible score text. Only used with a valid score. */
  readonly labelText?: string;
  /** Hide the redundant visual bar from AT if the host announces the same score. */
  readonly decorative?: boolean;
  readonly className?: string;
  readonly style?: CSSProperties;
}

type Side = "white" | "black";
const CP_LIMIT = 400;
const DISPLAY_LIMIT = 99;
const WHITE = "var(--gigaboard-eval-white, #f5f5f4)";
const BLACK = "var(--gigaboard-eval-black, #24272d)";
const WHITE_INK = "var(--gigaboard-eval-white-ink, #17191c)";
const BLACK_INK = "var(--gigaboard-eval-black-ink, #fff)";

function validScore(evaluation: Evaluation | null | undefined): Evaluation | null {
  if (!evaluation || !Number.isFinite(evaluation.value)) return null;
  if (evaluation.kind === "cp") return evaluation;
  if (
    evaluation.kind === "mate" &&
    Number.isSafeInteger(evaluation.value) &&
    evaluation.value !== 0
  ) {
    return evaluation;
  }
  return null;
}

function whiteShare(evaluation: Evaluation | null): number {
  if (!evaluation) return 0.5;
  if (evaluation.kind === "mate") return evaluation.value > 0 ? 1 : 0;
  return 0.5 + Math.max(-CP_LIMIT, Math.min(CP_LIMIT, evaluation.value)) / (2 * CP_LIMIT);
}

function scoreText(evaluation: Evaluation): string {
  const magnitude = Math.abs(evaluation.value);
  if (evaluation.kind === "mate") return `#${magnitude > DISPLAY_LIMIT ? "99+" : magnitude}`;
  const pawns = magnitude / 100;
  if (pawns > DISPLAY_LIMIT) return "99+";
  return pawns >= 9.95 ? String(Math.round(pawns)) : pawns.toFixed(1);
}

function describe(evaluation: Evaluation | null): string {
  if (!evaluation) return "Evaluation unavailable";
  if (evaluation.kind === "mate") {
    const side = evaluation.value > 0 ? "White" : "Black";
    const moves = Math.abs(evaluation.value);
    return `${side} mates in ${moves} ${moves === 1 ? "move" : "moves"}`;
  }
  if (evaluation.value === 0) return "Equal position";
  const side = evaluation.value > 0 ? "White" : "Black";
  const pawns = Math.abs(evaluation.value) / 100;
  const magnitude =
    pawns > DISPLAY_LIMIT
      ? "more than 99 pawns"
      : pawns < 0.01
        ? "less than 0.01 pawns"
        : `${Number(pawns.toFixed(2))} ${Number(pawns.toFixed(2)) === 1 ? "pawn" : "pawns"}`;
  return `${side} advantage: ${magnitude}`;
}

/**
 * A controlled, dependency-free visual evaluation of a chess position.
 * Parents own score freshness, orientation, evaluation acquisition and controls.
 * Import gigaboard/eval-bar.css for motion and forced-colors enhancement.
 */
export function EvalBar({
  evaluation,
  orientation = "white",
  direction = "vertical",
  ariaLabel,
  labelText,
  decorative = false,
  className,
  style,
}: EvalBarProps) {
  const score = validScore(evaluation);
  const share = whiteShare(score);
  const vertical = direction === "vertical";
  // Physical placement deliberately independent of HTML writing direction.
  const whiteAtNearEnd = orientation === "white";
  const nearEnd = vertical ? "bottom" : "left";
  const farEnd = vertical ? "top" : "right";
  const leader: Side = score && score.value < 0 ? "black" : "white";
  const leaderNear = leader === orientation;
  const leaderEnd = leaderNear ? nearEnd : farEnd;
  const block = (side: Side): CSSProperties => {
    const sideShare = side === "white" ? share : 1 - share;
    const atNearEnd = (side === "white") === whiteAtNearEnd;
    return {
      position: "absolute",
      inset: 0,
      pointerEvents: "none",
      background: side === "white" ? WHITE : BLACK,
      transformOrigin: atNearEnd ? nearEnd : farEnd,
      transform: vertical ? `scaleY(${sideShare})` : `scaleX(${sideShare})`,
    };
  };
  const rootStyle: CSSProperties = {
    position: "relative",
    display: "block",
    boxSizing: "border-box",
    flexShrink: 0,
    width: vertical ? "var(--gigaboard-eval-thickness, 1.625rem)" : "100%",
    height: vertical ? "100%" : "var(--gigaboard-eval-thickness, 1.625rem)",
    minHeight: vertical ? "4rem" : undefined,
    borderRadius: "0.3125rem",
    border: "1px solid var(--gigaboard-eval-border, #757984)",
    overflow: "hidden",
    background: BLACK,
    userSelect: "none",
    ...style,
  };
  const labelStyle: CSSProperties = {
    position: "absolute",
    pointerEvents: "none",
    whiteSpace: "nowrap",
    fontFamily: "ui-monospace, SFMono-Regular, Consolas, monospace",
    fontVariantNumeric: "tabular-nums",
    fontWeight: 700,
    fontSize: "0.625rem",
    lineHeight: 1,
    textAlign: "center",
    color: score ? (leader === "white" ? WHITE_INK : BLACK_INK) : WHITE_INK,
    ...(score
      ? vertical
        ? { left: 0, right: 0, [leaderEnd]: "0.25rem" }
        : { top: "50%", transform: "translateY(-50%)", [leaderEnd]: "0.25rem" }
      : { top: "50%", left: "50%", transform: "translate(-50%, -50%)" }),
  };

  return (
    <div
      className={className ? `gigaboard-eval-bar ${className}` : "gigaboard-eval-bar"}
      data-eval-state={score ? "evaluated" : "unknown"}
      data-eval-kind={score?.kind ?? "unknown"}
      data-eval-orientation={orientation}
      data-eval-direction={direction}
      data-white-share={share}
      role="img"
      aria-label={decorative ? undefined : (ariaLabel ?? describe(score))}
      aria-hidden={decorative || undefined}
      style={rootStyle}
    >
      <span
        className="gigaboard-eval-bar__side"
        data-eval-color="black"
        aria-hidden="true"
        style={block("black")}
      />
      <span
        className="gigaboard-eval-bar__side"
        data-eval-color="white"
        aria-hidden="true"
        style={block("white")}
      />
      {!score && (
        <span
          className="gigaboard-eval-bar__unknown"
          aria-hidden="true"
          style={{
            position: "absolute",
            inset: 0,
            background: "var(--gigaboard-eval-unknown, #b9bdc6)",
            opacity: 0.74,
            pointerEvents: "none",
          }}
        />
      )}
      {score && (
        <span
          aria-hidden="true"
          className="gigaboard-eval-bar__midpoint"
          style={{
            position: "absolute",
            pointerEvents: "none",
            background: "var(--gigaboard-eval-border, #757984)",
            ...(vertical
              ? { top: "50%", left: 0, width: "0.3rem", height: "1px" }
              : { left: "50%", top: 0, height: "0.3rem", width: "1px" }),
          }}
        />
      )}
      <span
        className="gigaboard-eval-bar__label"
        data-eval-leader={score ? leader : undefined}
        aria-hidden="true"
        style={labelStyle}
      >
        {score ? (labelText ?? scoreText(score)) : "—"}
      </span>
    </div>
  );
}
