import { act, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Chessboard } from "../src/chessboard.js";
import type { SquareIndex } from "../src/core/index.js";
import { makeBoardModel } from "./helpers.js";

describe("concise square accessible names", () => {
  it("names occupied squares and coordinates only on empty squares; updates on move/undo/reset", async () => {
    const model = await makeBoardModel();
    const { unmount, rerender } = render(<Chessboard game={model} />);
    expect(screen.getByRole("gridcell", { name: "d2 white pawn" })).toBeTruthy();
    expect(screen.getByRole("gridcell", { name: "d7 black pawn" })).toBeTruthy();
    expect(screen.getByRole("gridcell", { name: "d4" })).toBeTruthy();
    act(() => model.tryMove(11 as SquareIndex, 27 as SquareIndex));
    expect(screen.getByRole("gridcell", { name: "d2" })).toBeTruthy();
    expect(screen.getByRole("gridcell", { name: "d4 white pawn" })).toBeTruthy();
    act(() => model.undo());
    expect(screen.getByRole("gridcell", { name: "d2 white pawn" })).toBeTruthy();
    rerender(<Chessboard game={model} orientation="black" viewOnly />);
    expect(screen.getByRole("gridcell", { name: "a1 white rook" })).toBeTruthy();
    act(() => model.tryMove(11 as SquareIndex, 27 as SquareIndex));
    expect(screen.getByRole("gridcell", { name: "d4 white pawn" })).toBeTruthy();
    act(() => model.reset());
    expect(screen.getByRole("gridcell", { name: "d2 white pawn" })).toBeTruthy();
    expect(screen.getByRole("gridcell", { name: "d4" })).toBeTruthy();
    unmount();
    model.dispose();
  });
  it("reflects promotion and preserves host overrides", async () => {
    const model = await makeBoardModel();
    const { rerender, unmount } = render(<Chessboard game={model} />);
    act(() => {
      model.load("4k3/P7/8/8/8/8/8/4K3 w - - 0 1");
    });
    expect(screen.getByRole("gridcell", { name: "a7 white pawn" })).toBeTruthy();
    act(() => model.tryMove(48 as SquareIndex, 56 as SquareIndex, 4));
    expect(screen.getByRole("gridcell", { name: "a8 white queen" })).toBeTruthy();
    expect(screen.getByRole("gridcell", { name: "a7" })).toBeTruthy();
    rerender(
      <Chessboard game={model} getSquareAriaLabel={(square, cell) => `${square}:${cell}`} />,
    );
    expect(screen.getByRole("gridcell", { name: "56:5" })).toBeTruthy();
    unmount();
    model.dispose();
  });
});
