import type { NotationGraph, NotationNode } from "gigaboard/notation-controller";

export const initialFen = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";
export const positions: Readonly<Record<string, string>> = {
  root: initialFen,
  e4: "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1",
  e5: "rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2",
  nf3: "rnbqkbnr/pppp1ppp/8/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R b KQkq - 1 2",
  nc6: "r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3",
  bb5: "r1bqkbnr/pppp1ppp/2n5/1B2p3/4P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 3 3",
  a6: "r1bqkbnr/1ppp1ppp/p1n5/1B2p3/4P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 0 4",
  ba4: "r1bqkbnr/1ppp1ppp/p1n5/4p3/B3P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 1 4",
  nf6main: "r1bqkb1r/1ppp1ppp/p1n2n2/4p3/B3P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 2 5",
  castlewhite: "r1bqkb1r/1ppp1ppp/p1n2n2/4p3/B3P3/5N2/PPPP1PPP/RNBQ1RK1 b kq - 3 5",
  be7: "r1bqk2r/1pppbppp/p1n2n2/4p3/B3P3/5N2/PPPP1PPP/RNBQ1RK1 w kq - 4 6",
  re1: "r1bqk2r/1pppbppp/p1n2n2/4p3/B3P3/5N2/PPPP1PPP/RNBQR1K1 b kq - 5 6",
  b5: "r1bqk2r/2ppbppp/p1n2n2/1p2p3/B3P3/5N2/PPPP1PPP/RNBQR1K1 w kq - 0 7",
  bb3: "r1bqk2r/2ppbppp/p1n2n2/1p2p3/4P3/1B3N2/PPPP1PPP/RNBQR1K1 b kq - 1 7",
  d6: "r1bqk2r/2p1bppp/p1np1n2/1p2p3/4P3/1B3N2/PPPP1PPP/RNBQR1K1 w kq - 0 8",
  c3main: "r1bqk2r/2p1bppp/p1np1n2/1p2p3/4P3/1BP2N2/PP1P1PPP/RNBQR1K1 b kq - 0 8",
  castleblack: "r1bq1rk1/2p1bppp/p1np1n2/1p2p3/4P3/1BP2N2/PP1P1PPP/RNBQR1K1 w - - 1 9",
  h3: "r1bq1rk1/2p1bppp/p1np1n2/1p2p3/4P3/1BP2N1P/PP1P1PP1/RNBQR1K1 b - - 0 9",
  d4: "rnbqkbnr/pppppppp/8/8/3P4/8/PPP1PPPP/RNBQKBNR b KQkq - 0 1",
  d5: "rnbqkbnr/ppp1pppp/8/3p4/3P4/8/PPP1PPPP/RNBQKBNR w KQkq - 0 2",
  c4: "rnbqkbnr/ppp1pppp/8/3p4/2PP4/8/PP2PPPP/RNBQKBNR b KQkq - 0 2",
  c5: "rnbqkbnr/pp1ppppp/8/2p5/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2",
  nfc5: "rnbqkbnr/pp1ppppp/8/2p5/4P3/5N2/PPPP1PPP/RNBQKB1R b KQkq - 1 2",
  c3: "rnbqkbnr/pp1ppppp/8/2p5/4P3/2P5/PP1P1PPP/RNBQKBNR b KQkq - 0 2",
  d6c5: "rnbqkbnr/pp2pppp/3p4/2p5/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 0 3",
  d5c3: "rnbqkbnr/pp2pppp/8/2pp4/4P3/2P5/PP1P1PPP/RNBQKBNR w KQkq - 0 3",
  exd5: "rnbqkbnr/pp2pppp/8/2pP4/8/2P5/PP1P1PPP/RNBQKBNR b KQkq - 0 3",
};
const move = (
  id: string,
  parentId: string,
  san: string,
  children: readonly string[],
  extra: Partial<NotationNode> = {},
): NotationNode => ({ id, parentId, san, children, provenance: "official", ...extra });
export const example: NotationGraph = {
  revision: "example-1",
  rootId: "root",
  startingSide: "white",
  startingFullmove: 1,
  nodes: [
    { id: "root", parentId: null, children: ["e4", "d4"], provenance: "official" },
    move("e4", "root", "e4", ["e5", "c5"], {
      after: ["Control the centre before developing the kingside."],
    }),
    move("e5", "e4", "e5", ["nf3"]),
    move("nf3", "e5", "Nf3", ["nc6"], {
      nags: [{ text: "!", label: "Good move" }],
      evaluation: { text: "+0.3", label: "White advantage 0.3" },
      clock: { text: "4:52", label: "Four minutes fifty-two seconds" },
    }),
    move("nc6", "nf3", "Nc6", ["bb5"]),
    move("bb5", "nc6", "Bb5", ["a6"], {
      after: ["The Ruy Lopez: flexible development and pressure on the knight."],
    }),
    move("a6", "bb5", "a6", ["ba4"], {
      clock: { text: "4:28", label: "Four minutes twenty-eight seconds" },
    }),
    move("ba4", "a6", "Ba4", ["nf6main"]),
    move("nf6main", "ba4", "Nf6", ["castlewhite"]),
    move("castlewhite", "nf6main", "O-O", ["be7"]),
    move("be7", "castlewhite", "Be7", ["re1"]),
    move("re1", "be7", "Re1", ["b5"]),
    move("b5", "re1", "b5", ["bb3"]),
    move("bb3", "b5", "Bb3", ["d6"]),
    move("d6", "bb3", "d6", ["c3main"]),
    move("c3main", "d6", "c3", ["castleblack"]),
    move("castleblack", "c3main", "O-O", []),
    move("d4", "root", "d4", ["d5"], { provenance: "personal", operations: ["delete", "comment"] }),
    move("d5", "d4", "d5", ["c4"], { provenance: "personal" }),
    move("c4", "d5", "c4", [], { provenance: "personal", after: ["Queen’s Gambit."] }),
    move("c5", "e4", "c5", ["nfc5", "c3"], {
      provenance: "personal",
      operations: ["delete", "comment"],
    }),
    move("nfc5", "c5", "Nf3", ["d6c5"], { provenance: "personal" }),
    move("c3", "c5", "c3", ["d5c3"], { provenance: "personal", operations: ["promote", "delete"] }),
    move("d6c5", "nfc5", "d6", [], { provenance: "personal" }),
    move("d5c3", "c3", "d5", ["exd5"], { provenance: "personal" }),
    move("exd5", "d5c3", "exd5", [], { provenance: "personal" }),
  ],
};
export function longFixture(count: number): NotationGraph {
  const nodes: NotationNode[] = Array.from({ length: count + 1 }, (_, i) => ({
    id: `l${i}`,
    parentId: i ? `l${i - 1}` : null,
    children: i < count ? [`l${i + 1}`] : [],
    ...(i ? { san: i % 2 ? "Nf3" : "Nf6" } : {}),
  }));
  return { revision: "long", rootId: "l0", startingSide: "black", startingFullmove: 37, nodes };
}

// Exact sample move coordinates; purely illustrative board chrome, not a chess parser.
export const lastMoves: Readonly<Record<string, readonly [string, string]>> = {
  e4: ["e2", "e4"],
  e5: ["e7", "e5"],
  nf3: ["g1", "f3"],
  nc6: ["b8", "c6"],
  bb5: ["f1", "b5"],
  a6: ["a7", "a6"],
  ba4: ["b5", "a4"],
  nf6main: ["g8", "f6"],
  castlewhite: ["e1", "g1"],
  be7: ["f8", "e7"],
  re1: ["f1", "e1"],
  b5: ["b7", "b5"],
  bb3: ["a4", "b3"],
  d6: ["d7", "d6"],
  c3main: ["c2", "c3"],
  castleblack: ["e8", "g8"],
  h3: ["h2", "h3"],
  d4: ["d2", "d4"],
  d5: ["d7", "d5"],
  c4: ["c2", "c4"],
  c5: ["c7", "c5"],
  nfc5: ["g1", "f3"],
  d6c5: ["d7", "d6"],
  c3: ["c2", "c3"],
  d5c3: ["d7", "d5"],
  exd5: ["e4", "d5"],
};

export const blackStart: NotationGraph = {
  revision: "black-start",
  rootId: "black-root",
  startingSide: "black",
  startingFullmove: 37,
  nodes: [
    { id: "black-root", parentId: null, children: ["black-kh8"] },
    move("black-kh8", "black-root", "Kh8", ["white-qf5"]),
    move("white-qf5", "black-kh8", "Qf5", []),
  ],
};
export const blackPositions: Readonly<Record<string, string>> = {
  "black-root": "6k1/8/8/8/4Q3/8/8/6K1 b - - 0 37",
  "black-kh8": "7k/8/8/8/4Q3/8/8/6K1 w - - 1 38",
  "white-qf5": "7k/8/8/5Q2/8/8/8/6K1 b - - 2 38",
};
