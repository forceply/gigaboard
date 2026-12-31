import type { NotationController, NotationPosition } from "./controller";

export interface NotationPair {
  readonly number: number;
  readonly white?: NotationPosition;
  readonly black?: NotationPosition;
}
export interface NotationPairPage {
  readonly pairs: readonly NotationPair[];
  readonly firstPair: number;
  readonly totalPairs: number;
  readonly previousAnchor?: number;
  readonly nextAnchor?: number;
}

/**
 * Project a bounded numbered score page by complete chess move pairs.
 * Roots are setup controls, not scoresheet cells. A true black start is one
 * incomplete initial pair, then ordinary White/Black pairs. O(page size);
 * there is no preceding-line traversal or duplicate boundary move.
 */
export function projectNotationPairPage(
  controller: NotationController,
  lineId: string,
  anchorIndex: number,
  pairCapacity: number,
): NotationPairPage {
  const length = controller.lineLength(lineId);
  const first = controller.at(lineId, 0);
  const skip = first?.ply === 0 ? 1 : 0;
  const firstMove = controller.at(lineId, skip);
  const moves = Math.max(0, length - skip);
  if (!firstMove || moves === 0) return { pairs: [], firstPair: 0, totalPairs: 0 };
  const blackStart = firstMove.side === "black";
  const totalPairs = blackStart ? 1 + Math.ceil((moves - 1) / 2) : Math.ceil(moves / 2);
  const capacity = Math.max(1, Math.min(48, Math.trunc(pairCapacity) || 1));
  const relative = Math.min(moves - 1, Math.max(0, Math.trunc(anchorIndex) || 0) - skip);
  const safeRelative = Math.max(0, relative);
  const selectedPair = blackStart
    ? safeRelative === 0
      ? 0
      : 1 + Math.floor((safeRelative - 1) / 2)
    : Math.floor(safeRelative / 2);
  const firstPair = Math.floor(selectedPair / capacity) * capacity;
  const indexOfPair = (index: number) =>
    skip + (blackStart ? (index === 0 ? 0 : 1 + 2 * (index - 1)) : 2 * index);
  const pairs: NotationPair[] = [];
  for (let i = firstPair; i < Math.min(firstPair + capacity, totalPairs); i++) {
    const a = controller.at(lineId, indexOfPair(i));
    if (!a) break;
    const b = a.side === "white" ? controller.at(lineId, indexOfPair(i) + 1) : undefined;
    pairs.push({
      number: a.number,
      ...(a.side === "white" ? { white: a } : {}),
      ...(a.side === "black"
        ? { black: a }
        : b?.side === "black" && b.number === a.number
          ? { black: b }
          : {}),
    });
  }
  return {
    pairs,
    firstPair,
    totalPairs,
    ...(firstPair > 0 ? { previousAnchor: indexOfPair(Math.max(0, firstPair - capacity)) } : {}),
    ...(firstPair + capacity < totalPairs ? { nextAnchor: indexOfPair(firstPair + capacity) } : {}),
  };
}

export interface NotationMoveWindow {
  readonly moves: readonly NotationPosition[];
  readonly firstIndex: number;
  readonly totalMoves: number;
}
/** Center a bounded complete-tile window on the cursor; clamp at either end. */
export function projectNotationMoveWindow(
  controller: NotationController,
  lineId: string,
  anchorIndex: number,
  capacity: number,
): NotationMoveWindow {
  const skip = controller.at(lineId, 0)?.ply === 0 ? 1 : 0;
  const totalMoves = Math.max(0, controller.lineLength(lineId) - skip);
  const limit = Math.min(totalMoves, Math.max(1, Math.min(9, Math.trunc(capacity) || 1)));
  const index = Math.min(totalMoves - 1, Math.max(0, (Math.trunc(anchorIndex) || 0) - skip));
  const firstIndex =
    Math.max(0, Math.min(totalMoves - limit, index - Math.floor(limit / 2))) + skip;
  return { moves: controller.slice(lineId, firstIndex, limit), firstIndex, totalMoves };
}
