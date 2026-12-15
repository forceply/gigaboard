/**
 * Native ForcePly interchange: Board96 binary positions and checked moves2.
 * The FEN/makeMove path is the oracle; every native result must match it.
 */
import { Board } from "gigachess";
import { describe, expect, it } from "vitest";
import {
  BOARD96_BYTES,
  type BoardModel,
  createBoardModel,
  createGigachessAdapter,
  NULL_MOVE_WORD,
  type PackedMove,
} from "../../src/core/index.js";

const C960 = "bqnb1rkr/pp3ppp/3ppn2/2p5/5P2/P2P4/NPP1P1PP/BQ1BNRKR w HFhf - 2 9";
const PROMO = "8/P6k/8/8/8/8/7K/8 w - - 0 1";
const EP = "rnbqkbnr/ppp1p1pp/8/3pPp2/8/8/PPPP1PPP/RNBQKBNR w KQkq f6 0 3";
const CASTLE = "r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1";
const START = undefined;

/** Deterministic pseudo-random legal word list from a start FEN. */
function randomLine(fen: string | undefined, plies: number, seed: number): number[] {
  const board = Board.fromFen(fen);
  const out: number[] = [];
  const buf = new Uint16Array(256);
  let s = seed;
  for (let i = 0; i < plies; i++) {
    const n = board.legalMovesInto(buf);
    if (n === 0) break;
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    const w = buf[s % n]!;
    out.push(w);
    board.playTrusted(w);
  }
  return out;
}

const toBytes = (words: number[]): Uint8Array => {
  const b = new Uint8Array(words.length * 2);
  words.forEach((w, i) => {
    b[2 * i] = w & 255;
    b[2 * i + 1] = w >> 8;
  });
  return b;
};

describe("Board96 binary position interchange", () => {
  it("round-trips every state field and matches the FEN path", () => {
    for (const fen of [START, C960, PROMO, EP, CASTLE]) {
      const a = createGigachessAdapter(fen);
      const bytes = a.toBinary!();
      expect(bytes.length).toBe(BOARD96_BYTES);
      const b = createGigachessAdapter();
      b.loadBinary!(bytes);
      expect(b.fen()).toBe(a.fen());
      expect(b.hash()).toEqual(a.hash());
      expect(b.toBinary!()).toEqual(bytes);
      expect(b.legalMoves()).toEqual(a.legalMoves());
    }
  });

  it("owns its snapshot: caller mutation after load does not change the board", () => {
    const bytes = createGigachessAdapter().toBinary!();
    const b = createGigachessAdapter(EP);
    b.loadBinary!(bytes);
    const fenBefore = b.fen();
    bytes.fill(0xff);
    expect(b.fen()).toBe(fenBefore);
  });

  it("exports into a caller buffer without allocating a new array", () => {
    const a = createGigachessAdapter();
    const out = new Uint8Array(BOARD96_BYTES);
    expect(a.toBinary!(out)).toBe(out);
    expect(out).toEqual(a.toBinary!());
  });

  it("rejects invalid input atomically (position and history unchanged)", () => {
    const a = createGigachessAdapter();
    a.makeMove(12, 28);
    const fen = a.fen();
    const good = a.toBinary!();
    for (const input of [
      new Uint8Array(BOARD96_BYTES).fill(0xff),
      new Uint8Array(3),
      new Uint8Array(0),
      good.slice(0, 95),
    ]) {
      expect(() => a.loadBinary!(input)).toThrow();
      expect(a.fen()).toBe(fen);
    }
    expect(a.undo()).not.toBeNull(); // history survived
  });

  it("constructs directly from Board96 bytes without a FEN roundtrip", () => {
    const src = createGigachessAdapter(C960);
    const bytes = src.toBinary!();
    const direct = createGigachessAdapter(bytes);
    bytes.fill(0);
    expect(direct.fen()).toBe(src.fen());
    expect(direct.hash()).toEqual(src.hash());
    expect(direct.legalMoves()).toEqual(src.legalMoves());
    expect(() => createGigachessAdapter(new Uint8Array(4))).toThrow();
  });

  it("clears history on load (Board96 carries no repetition history)", () => {
    const a = createGigachessAdapter();
    a.makeMove(12, 28);
    a.loadBinary!(a.toBinary!());
    expect(a.undo()).toBeNull();
  });
});

describe("checked canonical moves2", () => {
  it("playPacked matches makeMove for ordinary, promotion, EP and castling", () => {
    const cases: [string | undefined, number, number, number?][] = [
      [START, 12, 28],
      [PROMO, 48, 56, 4],
      [PROMO, 48, 56, 1],
      [EP, 36, 45],
      [CASTLE, 4, 6],
      [CASTLE, 4, 2],
    ];
    for (const [fen, from, to, promo] of cases) {
      const viaMake = createGigachessAdapter(fen);
      const word = viaMake.makeMove(from, to, promo as never);
      expect(word).not.toBeNull();
      const native = createGigachessAdapter(fen);
      expect(native.playPacked!(word as PackedMove)).toBe(word);
      expect(native.fen()).toBe(viaMake.fen());
      expect(native.hash()).toEqual(viaMake.hash());
      expect(native.undo()).toBe(word);
    }
  });

  it("does not reinterpret coordinates: king e1g1 is not canonical in standard chess", () => {
    const a = createGigachessAdapter(CASTLE);
    const fen = a.fen();
    expect(a.playPacked!((4 | (6 << 6)) as PackedMove)).toBeNull();
    expect(a.fen()).toBe(fen);
    expect(a.playPacked!((4 | (7 << 6)) as PackedMove)).not.toBeNull();
  });

  it("rejects illegal, out-of-range and non-integer words without mutation", () => {
    const a = createGigachessAdapter();
    const fen = a.fen();
    for (const w of [0, 1 | (63 << 6), -1, 65536, 1.5, Number.NaN]) {
      expect(a.playPacked!(w as PackedMove)).toBeNull();
    }
    expect(a.fen()).toBe(fen);
  });

  it("plays a pass, and refuses it in check", () => {
    const a = createGigachessAdapter();
    expect(a.playPacked!(NULL_MOVE_WORD as PackedMove)).toBe(NULL_MOVE_WORD);
    expect(a.undo()).toBe(NULL_MOVE_WORD);
    const checked = createGigachessAdapter("4k3/8/8/8/8/8/4r3/4K3 w - - 0 1");
    expect(checked.playPacked!(NULL_MOVE_WORD as PackedMove)).toBeNull();
  });

  it("replays random games identically from Uint16Array and unaligned Uint8Array", () => {
    for (const [fen, seed] of [
      [START, 1],
      [START, 2],
      [C960, 3],
      [EP, 4],
      [CASTLE, 5],
    ] as const) {
      const line = randomLine(fen, 120, seed);
      const oracle = createGigachessAdapter(fen);
      for (const w of line) expect(oracle.playPacked!(w as PackedMove)).toBe(w);

      const u16 = createGigachessAdapter(fen);
      expect(u16.replayPacked!(Uint16Array.from(line))?.length).toBe(line.length);
      expect(u16.fen()).toBe(oracle.fen());

      const raw = toBytes(line);
      const shifted = new Uint8Array(raw.length + 1);
      shifted.set(raw, 1);
      const u8 = createGigachessAdapter(fen);
      expect(u8.replayPacked!(shifted.subarray(1))?.length).toBe(line.length);
      expect(u8.fen()).toBe(oracle.fen());
      expect(u8.hash()).toEqual(oracle.hash());

      // every replayed ply is an ordinary undoable history entry
      for (let i = line.length - 1; i >= 0; i--) expect(u8.undo()).toBe(line[i]);
      expect(u8.undo()).toBeNull();
    }
  });

  it("replay is atomic: one bad word anywhere leaves position and history untouched", () => {
    const line = randomLine(START, 30, 9);
    const a = createGigachessAdapter();
    a.makeMove(12, 28);
    const fen = a.fen();
    const broken = [...line];
    broken[20] = 1 | (63 << 6);
    expect(a.replayPacked!(Uint16Array.from(broken))).toBeNull();
    expect(a.fen()).toBe(fen);
    expect(a.undo()).not.toBeNull();
    expect(a.undo()).toBeNull();
    expect(a.replayPacked!(new Uint8Array(3))).toBeNull(); // framing
  });

  it("owns the stream: mutation after replay cannot change history", () => {
    const line = Uint16Array.from(randomLine(START, 10, 11));
    const a = createGigachessAdapter();
    a.replayPacked!(line);
    const last = line[9];
    line.fill(0);
    expect(a.undo()).toBe(last);
  });

  it("detects threefold repetition across a replayed stream", () => {
    const a = createGigachessAdapter();
    const seq: [number, number][] = [
      [6, 21],
      [62, 45],
      [21, 6],
      [45, 62],
    ];
    const words: number[] = [];
    const scratch = createGigachessAdapter();
    for (let r = 0; r < 2; r++)
      for (const [f, t] of seq) words.push(scratch.makeMove(f, t) as number);
    a.replayPacked!(Uint16Array.from(words));
    expect(a.isGameOver()).toBe(true);
  });
});

describe("BoardModel native API", () => {
  const model = (fen?: string): BoardModel => createBoardModel(createGigachessAdapter(fen));

  it("loadBinary resets like load(fen) and commits once", () => {
    const m = model();
    m.tryMove(12, 28);
    const bytes = createGigachessAdapter(EP).toBinary!();
    let commits = 0;
    m.subscribe(() => commits++);
    m.loadBinary(bytes);
    expect(commits).toBe(1);
    expect(m.engine.fen()).toBe(createGigachessAdapter(EP).fen());
    expect(m.getSnapshot().historyPly).toBe(0);
    expect(m.getSnapshot().lastMove).toBeNull();
  });

  it("loadBinary failure leaves the model unchanged and silent", () => {
    const m = model();
    m.tryMove(12, 28);
    const before = m.getSnapshot();
    let commits = 0;
    m.subscribe(() => commits++);
    expect(() => m.loadBinary(new Uint8Array(96).fill(255))).toThrow();
    expect(commits).toBe(0);
    expect(m.getSnapshot()).toBe(before);
  });

  it("playPacked is a normal move: history, undo/redo, one commit, animation", () => {
    const m = model();
    let commits = 0;
    m.subscribe(() => commits++);
    const w = createGigachessAdapter().makeMove(12, 28) as PackedMove;
    expect(m.playPacked(w)).toBe(w);
    expect(commits).toBe(1);
    expect(m.getSnapshot().historyPly).toBe(1);
    expect(m.lastAnimations.length).toBeGreaterThan(0);
    expect(m.undo()).toBe(w);
    expect(m.redo()).toBe(w);
    expect(m.playPacked(0 as PackedMove)).toBeNull();
    expect(commits).toBe(3);
  });

  it("replayPacked commits once, supports seek, and exposes the tail through goto", () => {
    const line = randomLine(START, 40, 21);
    const m = model();
    let commits = 0;
    m.subscribe(() => commits++);
    expect(m.replayPacked(Uint16Array.from(line), { seek: 15 })).toBe(40);
    expect(commits).toBe(1);
    const s = m.getSnapshot();
    expect(s.historyPly).toBe(15);
    expect(s.historyLength).toBe(40);

    const oracle = createGigachessAdapter();
    for (const w of line.slice(0, 15)) oracle.playPacked!(w as PackedMove);
    expect(m.engine.fen()).toBe(oracle.fen());

    m.goto(40);
    for (const w of line.slice(15)) oracle.playPacked!(w as PackedMove);
    expect(m.engine.fen()).toBe(oracle.fen());
  });

  it("replayPacked rejects atomically, including a bad seek", () => {
    const line = randomLine(START, 10, 5);
    const m = model();
    const before = m.getSnapshot();
    expect(m.replayPacked(Uint16Array.from(line), { seek: 11 })).toBeNull();
    expect(m.replayPacked(Uint16Array.from([...line.slice(0, 5), 65534]))).toBeNull();
    expect(m.getSnapshot()).toBe(before);
  });

  it("syncPosition accepts binary xor fen and skips a no-op binary load", () => {
    const m = model();
    const bytes = m.exportBinary()!;
    m.tryMove(12, 28);
    m.syncPosition({ binary: m.exportBinary()! });
    expect(m.getSnapshot().historyPly).toBe(1); // unchanged position: history kept
    m.syncPosition({ binary: bytes });
    expect(m.getSnapshot().historyPly).toBe(0);
    expect(() => m.syncPosition({} as never)).toThrow();
    expect(() => m.syncPosition({ fen: "x", binary: bytes })).toThrow();
  });

  it("falls back cleanly for adapters without native support", () => {
    const base = createGigachessAdapter();
    const plain = {
      ...base,
      loadBinary: undefined,
      toBinary: undefined,
      playPacked: undefined,
      replayPacked: undefined,
    };
    const m = createBoardModel(plain);
    expect(() => m.loadBinary(new Uint8Array(96))).toThrow();
    expect(m.playPacked(0 as PackedMove)).toBeNull();
    expect(m.replayPacked(new Uint16Array(0))).toBeNull();
    expect(m.exportBinary()).toBeUndefined();
  });
});
