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
  d4: "rnbqkbnr/pppppppp/8/8/3P4/8/PPP1PPPP/RNBQKBNR b KQkq - 0 1",
  d5: "rnbqkbnr/ppp1pppp/8/3p4/3P4/8/PPP1PPPP/RNBQKBNR w KQkq - 0 2",
  c4: "rnbqkbnr/ppp1pppp/8/3p4/2PP4/8/PP2PPPP/RNBQKBNR b KQkq - 0 2",
  nf6: "rnbqkb1r/ppp1pppp/5n2/3p4/2PP4/8/PP2PPPP/RNBQKBNR w KQkq - 1 3",
  c5: "rnbqkbnr/pp1ppppp/8/2p5/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2",
  nfc5: "rnbqkbnr/pp1ppppp/8/2p5/4P3/5N2/PPPP1PPP/RNBQKB1R b KQkq - 1 2",
  c3: "rnbqkbnr/pp1ppppp/8/2p5/4P3/2P5/PP1P1PPP/RNBQKBNR b KQkq - 0 2",
  bc4: "rnbqkbnr/pppp1ppp/8/4p3/2B1P3/8/PPPP1PPP/RNBQK1NR b KQkq - 1 2",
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
    move("e5", "e4", "e5", ["nf3", "bc4"]),
    move("nf3", "e5", "Nf3", ["nc6"], {
      nags: [{ text: "!", label: "Good move" }],
      evaluation: { text: "+0.3", label: "White advantage 0.3" },
      clock: { text: "4:52", label: "Four minutes fifty-two seconds" },
    }),
    move("nc6", "nf3", "Nc6", ["bb5"]),
    move("bb5", "nc6", "Bb5", ["a6"], {
      after: ["The Ruy Lopez: flexible development and pressure on the knight."],
    }),
    move("a6", "bb5", "a6", [], {
      clock: { text: "4:28", label: "Four minutes twenty-eight seconds" },
    }),
    move("d4", "root", "d4", ["d5"], { provenance: "personal", operations: ["delete", "comment"] }),
    move("d5", "d4", "d5", ["c4"], { provenance: "personal" }),
    move("c4", "d5", "c4", ["nf6"], { provenance: "personal", after: ["Queen’s Gambit."] }),
    move("nf6", "c4", "Nf6", [], { provenance: "personal" }),
    move("c5", "e4", "c5", ["nfc5", "c3"], {
      provenance: "personal",
      operations: ["delete", "comment"],
    }),
    move("nfc5", "c5", "Nf3", [], { provenance: "personal" }),
    move("c3", "c5", "c3", [], { provenance: "personal", operations: ["promote", "delete"] }),
    move("bc4", "e5", "Bc4", [], { provenance: "personal", operations: ["delete"] }),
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
