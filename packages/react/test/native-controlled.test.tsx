import { cleanup, render } from "@testing-library/react";
import { Board } from "gigachess";
import { afterEach, describe, expect, it } from "vitest";
import { Chessboard } from "../src/chessboard.js";
import { createGigachessAdapter, type PackedMove } from "../src/core/index.js";
import type { MoveSoundKey, MoveSoundOptions } from "../src/hooks/use-move-sound.js";
import type { PositionTransition } from "../src/types.js";
import { makeBoardModel } from "./helpers.js";

afterEach(cleanup);

const bin = (fen: string): Uint8Array => Board.fromFen(fen).toBinary();
const word = (fen: string, from: number, to: number, promo?: number): number =>
  createGigachessAdapter(fen).makeMove(from, to, promo as never) as number;

describe("controlled native position (positionBinary)", () => {
  const START = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";
  const AFTER = "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1";

  it("syncs from bytes in one commit and does not resync unchanged bytes", async () => {
    const game = await makeBoardModel();
    let commits = 0;
    game.subscribe(() => commits++);
    const view = render(<Chessboard game={game} positionBinary={bin(START)} />);
    expect(commits).toBe(0); // identical to the model: no load
    view.rerender(<Chessboard game={game} positionBinary={bin(AFTER)} />);
    expect(commits).toBe(1);
    expect(game.engine.fen()).toBe(AFTER);
    view.rerender(<Chessboard game={game} positionBinary={bin(AFTER)} />); // new array, same bytes
    expect(commits).toBe(1);
    game.dispose();
  });

  it("ignores invalid bytes without changing the board", async () => {
    const game = await makeBoardModel();
    const view = render(<Chessboard game={game} positionBinary={bin(START)} />);
    view.rerender(<Chessboard game={game} positionBinary={new Uint8Array(96).fill(255)} />);
    expect(game.engine.fen()).toBe(START);
    game.dispose();
  });

  it("positionFen wins when both are provided", async () => {
    const game = await makeBoardModel();
    render(<Chessboard game={game} positionFen={AFTER} positionBinary={bin(START)} />);
    expect(game.engine.fen()).toBe(AFTER);
    game.dispose();
  });

  it("owns the bytes: later caller mutation does not change the board", async () => {
    const game = await makeBoardModel();
    const bytes = bin(AFTER);
    render(<Chessboard game={game} positionBinary={bytes} />);
    bytes.fill(0);
    expect(game.engine.fen()).toBe(AFTER);
    game.dispose();
  });

  async function cue(
    before: string,
    after: string,
    transition: PositionTransition | undefined,
  ): Promise<MoveSoundKey[]> {
    const game = await makeBoardModel(before);
    const cues: MoveSoundKey[] = [];
    const sound: MoveSoundOptions = {
      trigger: "position",
      cuePolicy: "san-priority",
      onCue: (c) => cues.push(c),
    };
    const view = render(<Chessboard game={game} positionBinary={bin(before)} sound={sound} />);
    expect(cues).toEqual([]);
    view.rerender(
      <Chessboard
        game={game}
        positionBinary={bin(after)}
        positionTransition={transition}
        sound={sound}
      />,
    );
    game.dispose();
    return cues;
  }

  it("emits one confirmed cue from a packed transition: capture, castle, promotion", async () => {
    const cap = ["4k3/8/8/4p3/3P4/8/8/4K3 w - - 0 1", "4k3/8/8/4P3/8/8/8/4K3 b - - 0 1"] as const;
    expect(await cue(cap[0], cap[1], { move: word(cap[0], 27, 36), direction: "forward" })).toEqual(
      ["capture"],
    );

    const cs = [
      "r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1",
      "r3k2r/8/8/8/8/8/8/R4RK1 b kq - 1 1",
    ] as const;
    // canonical castling is king-to-rook
    expect(await cue(cs[0], cs[1], { move: 4 | (7 << 6), direction: "forward" })).toEqual([
      "castle",
    ]);

    const pr = ["8/P6k/8/8/8/8/7K/8 w - - 0 1", "Q7/7k/8/8/8/8/7K/8 b - - 0 1"] as const;
    expect(await cue(pr[0], pr[1], { move: word(pr[0], 48, 56, 4), direction: "forward" })).toEqual(
      ["promote"],
    );
  });

  it("a pass transition has no squares and still syncs", async () => {
    const before = START;
    const after = createGigachessAdapter(before);
    after.playPacked!(0xffff as PackedMove);
    const game = await makeBoardModel(before);
    const view = render(<Chessboard game={game} positionBinary={bin(before)} />);
    view.rerender(
      <Chessboard
        game={game}
        positionBinary={after.toBinary!()}
        positionTransition={{ move: 0xffff, direction: "forward" }}
      />,
    );
    expect(game.engine.fen()).toBe(after.fen());
    game.dispose();
  });
});

describe("moveGlyph", () => {
  it("renders nothing and costs no layer when absent", async () => {
    const game = await makeBoardModel();
    const { container } = render(<Chessboard game={game} />);
    expect(container.querySelector('[data-layer="move-glyph"]')).toBeNull();
    game.dispose();
  });

  it("renders a labelled badge at the last move destination by default", async () => {
    const game = await makeBoardModel();
    game.tryMove(12, 28);
    const { container } = render(<Chessboard game={game} moveGlyph={{ glyph: "!!" }} />);
    const layer = container.querySelector<HTMLElement>('[data-layer="move-glyph"]')!;
    expect(layer.dataset.square).toBe("e4");
    const img = layer.querySelector('[role="img"]')!;
    expect(img.getAttribute("aria-label")).toBe("e4: Brilliant move (!!)");
    expect(layer.style.pointerEvents).toBe("none");
    game.dispose();
  });

  it("follows an explicit square, orientation, label, and clears when removed", async () => {
    const game = await makeBoardModel();
    const view = render(
      <Chessboard game={game} moveGlyph={{ glyph: "?", square: "a1", label: "Oops" }} />,
    );
    let layer = view.container.querySelector<HTMLElement>('[data-layer="move-glyph"]')!;
    expect(layer.style.left).toBe("0%");
    expect(layer.style.top).toBe("87.5%");
    expect(layer.querySelector('[role="img"]')!.getAttribute("aria-label")).toBe("a1: Oops (?)");

    view.rerender(
      <Chessboard game={game} orientation="black" moveGlyph={{ glyph: "?", square: 0 }} />,
    );
    layer = view.container.querySelector<HTMLElement>('[data-layer="move-glyph"]')!;
    expect(layer.style.left).toBe("87.5%");
    expect(layer.style.top).toBe("0%");

    view.rerender(<Chessboard game={game} moveGlyph={null} />);
    expect(view.container.querySelector('[data-layer="move-glyph"]')).toBeNull();
    game.dispose();
  });

  it("renders nothing without a destination (no last move, no square) or for a bad square", async () => {
    const game = await makeBoardModel();
    const view = render(<Chessboard game={game} moveGlyph={{ glyph: "=" }} />);
    expect(view.container.querySelector('[data-layer="move-glyph"]')).toBeNull();
    view.rerender(<Chessboard game={game} moveGlyph={{ glyph: "=", square: "z9" }} />);
    expect(view.container.querySelector('[data-layer="move-glyph"]')).toBeNull();
    game.dispose();
  });

  it("every glyph has a distinct accessible description and quality/evaluation kind", async () => {
    const game = await makeBoardModel();
    const quality = ["!", "?", "!!", "??", "!?", "?!"] as const;
    const evaluation = ["+−", "−+", "±", "∓", "="] as const;
    const labels = new Set<string>();
    for (const glyph of quality) {
      const { container, unmount } = render(
        <Chessboard game={game} moveGlyph={{ glyph, square: "e4" }} />,
      );
      const layer = container.querySelector<HTMLElement>('[data-layer="move-glyph"]')!;
      expect(layer.dataset.kind).toBe("quality");
      labels.add(layer.querySelector('[role="img"]')!.getAttribute("aria-label")!);
      unmount();
    }
    for (const glyph of evaluation) {
      const { container, unmount } = render(
        <Chessboard game={game} moveGlyph={{ glyph, square: "e4" }} />,
      );
      const layer = container.querySelector<HTMLElement>('[data-layer="move-glyph"]')!;
      expect(layer.dataset.kind).toBe("evaluation");
      labels.add(layer.querySelector('[role="img"]')!.getAttribute("aria-label")!);
      unmount();
    }
    expect(labels.size).toBe(quality.length + evaluation.length);
    game.dispose();
  });
});

describe("positionBinary robustness", () => {
  it("wrong-sized bytes never throw during render and leave the board unchanged", async () => {
    const game = await makeBoardModel();
    const fen = game.engine.fen();
    for (const bytes of [new Uint8Array(0), new Uint8Array(5), new Uint8Array(200)]) {
      const { unmount } = render(<Chessboard game={game} positionBinary={bytes} />);
      expect(game.engine.fen()).toBe(fen);
      unmount();
    }
    game.dispose();
  });
});

describe("positionBinary edge cases", () => {
  it("a bad-sized array first does not poison later comparisons", async () => {
    const game = await makeBoardModel();
    expect(game.positionEqualsBinary(new Uint8Array(5))).toBe(false);
    expect(game.positionEqualsBinary(game.exportBinary()!)).toBe(true);
    game.dispose();
  });

  it("a retained transition does not replay when unchanged bytes re-render", async () => {
    const before = "4k3/8/8/4p3/3P4/8/8/4K3 w - - 0 1";
    const after = "4k3/8/8/4P3/8/8/8/4K3 b - - 0 1";
    const game = await makeBoardModel(before);
    const cues: string[] = [];
    const sound = { trigger: "position", onCue: (c: string) => cues.push(c) } as never;
    const t = {
      move: createGigachessAdapter(before).makeMove(27, 36) as number,
      direction: "forward",
    } as const;
    const view = render(<Chessboard game={game} positionBinary={bin(before)} sound={sound} />);
    view.rerender(
      <Chessboard game={game} positionBinary={bin(after)} positionTransition={t} sound={sound} />,
    );
    view.rerender(
      <Chessboard
        game={game}
        positionBinary={bin(after)}
        positionTransition={t}
        managedArrows={[]}
        sound={sound}
      />,
    );
    expect(cues).toHaveLength(1);
    game.dispose();
  });
});
