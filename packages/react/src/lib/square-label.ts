import type { SquareIndex } from "../core/index.js";
import { pieceLabel } from "../pieces/create-image-piece-set.js";
import { algebraicOf } from "./geometry.js";

/** A concise default accessible name: coordinate plus piece, if occupied. */
export function squareLabel(square: SquareIndex, cell: number): string {
  const coordinate = algebraicOf(square);
  const piece = pieceLabel(cell);
  return piece ? `${coordinate} ${piece}` : coordinate;
}
