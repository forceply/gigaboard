import { fireEvent, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Chessboard } from "../src/chessboard.js";
import type { BoardModel } from "../src/core/index.js";
import {
  installBoardGeometry,
  makeBoardModel,
  pointerEvent,
  renderBoard,
  squareCentre,
} from "./helpers.js";

const CHECK_FEN = "4r1k1/8/8/8/8/8/P7/4K3 w - - 0 1";
const click = (square: string) => {
  const cell = document.querySelector<HTMLElement>(`[data-square="${square}"]`);
  if (!cell) throw new Error(`Missing square ${square}`);
  fireEvent.click(cell);
};
const key = (value: string) => fireEvent.keyDown(screen.getByRole("grid"), { key: value });
const drag = (from: string, to: string, event = "pointerup") => {
  const root = screen.getByRole("grid").parentElement as HTMLElement;
  const a = squareCentre(from);
  const b = to === "outside" ? { x: -25, y: 100 } : squareCentre(to);
  fireEvent(root, pointerEvent("pointerdown", a));
  fireEvent(root, pointerEvent("pointermove", b));
  fireEvent(root, pointerEvent(event, b));
};

describe("illegal move feedback", () => {
  installBoardGeometry(400);
  let model: BoardModel;
  beforeEach(async () => {
    model = await makeBoardModel(CHECK_FEN);
  });
  afterEach(() => model.dispose());

  it.each(["click", "drag", "keyboard"])("reports an in-check rejection once via %s", (method) => {
    const rejected = vi.fn();
    const moved = vi.fn();
    const cue = vi.fn();
    const original = Array.from(model.getSnapshot().board);
    renderBoard(model, {
      onIllegalMove: rejected,
      onMove: moved,
      sound: { onCue: cue },
      showIllegalFlash: false,
    });
    if (method === "click") {
      click("a2");
      click("a3");
    } else if (method === "drag") drag("a2", "a3");
    else {
      key("Home");
      key("Enter");
      key("ArrowUp");
      key("Enter");
    }
    expect(rejected).toHaveBeenCalledExactlyOnceWith({ from: 8, to: 16 });
    expect(moved).not.toHaveBeenCalled();
    expect(cue).not.toHaveBeenCalled();
    expect(model.getSnapshot().historyPly).toBe(0);
    expect(Array.from(model.getSnapshot().board)).toEqual(original);
  });

  it.each(["click", "drag", "keyboard"])("preserves accepted feedback via %s", (method) => {
    const rejected = vi.fn();
    const moved = vi.fn();
    const cue = vi.fn();
    renderBoard(model, { onIllegalMove: rejected, onMove: moved, sound: { onCue: cue } });
    if (method === "click") {
      click("e1");
      click("f1");
    } else if (method === "drag") drag("e1", "f1");
    else {
      key("ArrowDown");
      key("Enter");
      key("ArrowRight");
      key("Enter");
    }
    expect(rejected).not.toHaveBeenCalled();
    expect(moved).toHaveBeenCalledTimes(1);
    expect(cue).toHaveBeenCalledTimes(1);
    expect(model.getSnapshot().historyPly).toBe(1);
  });

  it("does not report deselection, piece switching or Escape", () => {
    const rejected = vi.fn();
    renderBoard(model, { onIllegalMove: rejected, sound: false });
    click("a2");
    click("a2");
    click("a2");
    click("e1");
    key("Escape");
    expect(rejected).not.toHaveBeenCalled();
  });

  it("does not report drag cancellation, off-board release or origin release", () => {
    const rejected = vi.fn();
    renderBoard(model, { onIllegalMove: rejected, sound: false });
    drag("a2", "a3", "pointercancel");
    drag("a2", "outside");
    drag("a2", "a2");
    expect(rejected).not.toHaveBeenCalled();
  });

  it("does not report view-only interactions or programmatic moves", () => {
    const rejected = vi.fn();
    renderBoard(model, { onIllegalMove: rejected, viewOnly: true, sound: false });
    click("a2");
    click("a3");
    drag("a2", "a3");
    key("Enter");
    model.tryMove(8, 16);
    expect(rejected).not.toHaveBeenCalled();
  });

  it.each([true, false])("does not report an opponent-piece drag (premove=%s)", (allowPremove) => {
    const rejected = vi.fn();
    renderBoard(model, { onIllegalMove: rejected, allowPremove, sound: false });
    drag("e8", "e7");
    expect(rejected).not.toHaveBeenCalled();
  });

  it("does not report a cancelled promotion", () => {
    model.load("4k3/P7/8/8/8/8/8/4K3 w - - 0 1");
    const rejected = vi.fn();
    renderBoard(model, { onIllegalMove: rejected, sound: false });
    click("a7");
    click("a8");
    expect(screen.getByRole("dialog")).toBeDefined();
    fireEvent.keyDown(window, { key: "Escape" });
    expect(rejected).not.toHaveBeenCalled();
    expect(model.getSnapshot().historyPly).toBe(0);
  });

  it("uses the latest callback after a rerender", () => {
    const before = vi.fn();
    const after = vi.fn();
    const board = renderBoard(model, { onIllegalMove: before, sound: false });
    board.rerender(<Chessboard game={model} onIllegalMove={after} sound={false} />);
    drag("a2", "a3");
    expect(before).not.toHaveBeenCalled();
    expect(after).toHaveBeenCalledExactlyOnceWith({ from: 8, to: 16 });
  });
});
