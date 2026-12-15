"use client";

/**
 * Optional caller-supplied move-quality or position-evaluation badge.
 *
 * Purely presentational: never computes quality or evaluation, and only mounts
 * when `moveGlyph` is non-null (zero default cost). Distinguishes move quality
 * (`!`, `?`, `!!`, `??`, `!?`, `?!`) from position evaluation (`+−`, `−+`, `±`,
 * `∓`, `=`) via `data-kind`.
 */

import { type CSSProperties, memo } from "react";
import { type BoardModel, isNullMove } from "../core/index.js";
import { useBoardSlice } from "../hooks/use-board-subscription.js";
import { positionOf, squareOf } from "../lib/geometry.js";
import type { MoveGlyph, MoveGlyphProp, Orientation } from "../types.js";

/** `[bg, kind (0=quality, 1=evaluation), defaultLabel]`, all >= 4.5:1 against `#fff`. */
const GLYPHS: Readonly<Record<MoveGlyph, readonly [string, 0 | 1, string]>> = {
  "!!": ["#0e7c77", 0, "Brilliant move"],
  "!": ["#3a6ea5", 0, "Good move"],
  "!?": ["#6b4fa0", 0, "Interesting move"],
  "?!": ["#8a6d00", 0, "Dubious move"],
  "?": ["#b35900", 0, "Mistake"],
  "??": ["#b3261e", 0, "Blunder"],
  "+−": ["#1b5e20", 1, "White is winning"],
  "±": ["#2e7d32", 1, "White is slightly better"],
  "=": ["#5f6368", 1, "Equal position"],
  "∓": ["#4a4a4a", 1, "Black is slightly better"],
  "−+": ["#212121", 1, "Black is winning"],
};

const WRAP_BASE: CSSProperties = {
  position: "absolute",
  width: "12.5%",
  height: "12.5%",
  pointerEvents: "none",
  containerType: "size",
  zIndex: 6,
};

const BADGE_BASE: CSSProperties = {
  position: "absolute",
  top: "3%",
  right: "3%",
  minWidth: "36%",
  height: "36%",
  padding: "0 6%",
  boxSizing: "border-box",
  borderRadius: "999px",
  color: "#fff",
  font: "700 22cqh/1 system-ui, sans-serif",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  boxShadow: "0 0 0 1px rgba(255,255,255,0.85)",
  whiteSpace: "nowrap",
};

/** Props for {@link MoveGlyphLayer}. */
export interface MoveGlyphLayerProps {
  readonly model: BoardModel;
  readonly orientation: Orientation;
  readonly spec: MoveGlyphProp;
}

function resolveSquare(square: string | number | undefined, lastMove: number | null): number {
  if (typeof square === "number") {
    return Number.isInteger(square) && square >= 0 && square < 64 ? square : -1;
  }
  if (typeof square === "string") return squareOf(square.toLowerCase()) ?? -1;
  if (lastMove === null || isNullMove(lastMove)) return -1;
  return (lastMove >> 6) & 63;
}

const squareName = (i: number): string => `${String.fromCharCode(97 + (i & 7))}${(i >> 3) + 1}`;

export const MoveGlyphLayer = memo(function MoveGlyphLayer({
  model,
  orientation,
  spec,
}: MoveGlyphLayerProps) {
  const lastMove = useBoardSlice(model, (s) =>
    s.lastMove === null ? null : (s.lastMove as number),
  );
  const entry = GLYPHS[spec.glyph];
  if (entry === undefined) return null;
  const index = resolveSquare(spec.square, lastMove);
  if (index < 0) return null;
  const { x, y } = positionOf(index as never, orientation);
  const sq = squareName(index);
  return (
    <div
      data-layer="move-glyph"
      data-glyph={spec.glyph}
      data-kind={entry[1] === 0 ? "quality" : "evaluation"}
      data-square={sq}
      style={{ ...WRAP_BASE, left: `${x}%`, top: `${y}%` }}
    >
      <span
        role="img"
        aria-label={`${sq}: ${spec.label ?? entry[2]} (${spec.glyph})`}
        style={{ ...BADGE_BASE, background: entry[0] }}
      >
        <span aria-hidden="true">{spec.glyph}</span>
      </span>
    </div>
  );
});
