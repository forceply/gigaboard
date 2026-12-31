import { describe, expect, it } from "vitest";
import {
  createNotationController,
  type NotationGraph,
  type NotationNode,
} from "../src/notation/controller";
import { projectNotationMoveWindow, projectNotationPairPage } from "../src/notation/projection";

function linear(count: number, side: "white" | "black" = "white", fullmove = 1): NotationGraph {
  const nodes: NotationNode[] = Array.from({ length: count + 1 }, (_, i) => ({
    id: `n${i}`,
    parentId: i ? `n${i - 1}` : null,
    children: i < count ? [`n${i + 1}`] : [],
    ...(i ? { san: "Nf3" } : {}),
  }));
  return { revision: "r1", rootId: "n0", startingSide: side, startingFullmove: fullmove, nodes };
}
describe("bounded notation presentation projection", () => {
  it("standard opening excludes initial position and keeps White/Black pairs together", () => {
    const c = createNotationController(linear(7));
    const page = projectNotationPairPage(c, "n0", 0, 2);
    expect(page.pairs.map((p) => [p.number, p.white?.node.id, p.black?.node.id])).toEqual([
      [1, "n1", "n2"],
      [2, "n3", "n4"],
    ]);
    expect(page.nextAnchor).toBe(5);
    expect(page.previousAnchor).toBeUndefined();
    const next = projectNotationPairPage(c, "n0", 5, 2);
    expect(next.pairs.map((p) => [p.number, p.white?.node.id, p.black?.node.id])).toEqual([
      [3, "n5", "n6"],
      [4, "n7", undefined],
    ]);
    expect(next.previousAnchor).toBe(1);
  });
  it("true black start creates only one standalone first black move number", () => {
    const c = createNotationController(linear(8, "black", 37));
    const p = projectNotationPairPage(c, "n0", 0, 2);
    expect(p.pairs.map((p) => [p.number, p.white?.node.id, p.black?.node.id])).toEqual([
      [37, undefined, "n1"],
      [38, "n2", "n3"],
    ]);
    expect(projectNotationPairPage(c, "n0", 3, 2)).toEqual(p);
    expect(p.nextAnchor).toBe(4);
    expect(
      projectNotationPairPage(c, "n0", 4, 2).pairs.map((p) => [
        p.number,
        p.white?.node.id,
        p.black?.node.id,
      ]),
    ).toEqual([
      [39, "n4", "n5"],
      [40, "n6", "n7"],
    ]);
  });
  it("branch beginning with black is a genuine standalone black-start pair", () => {
    const base = linear(4);
    const nodes = base.nodes.map((n) => (n.id === "n1" ? { ...n, children: ["n2", "v1"] } : n));
    nodes.push(
      { id: "v1", parentId: "n1", children: ["v2"], san: "c5" },
      { id: "v2", parentId: "v1", children: [], san: "Nf3" },
    );
    const c = createNotationController({ ...base, nodes });
    expect(
      projectNotationPairPage(c, "v1", 0, 2).pairs.map((p) => [
        p.number,
        p.white?.node.id,
        p.black?.node.id,
      ]),
    ).toEqual([
      [1, undefined, "v1"],
      [2, "v2", undefined],
    ]);
  });
  it("20k line pagination covers every move exactly once with no overlapping pairs", () => {
    const c = createNotationController(linear(20000, "black", 37));
    let anchor = 0,
      visits = 0;
    const ids = new Set<string>();
    for (;;) {
      const p = projectNotationPairPage(c, "n0", anchor, 27);
      for (const pair of p.pairs)
        for (const move of [pair.white, pair.black])
          if (move) {
            expect(ids.has(move.node.id)).toBe(false);
            ids.add(move.node.id);
            visits++;
          }
      if (p.nextAnchor === undefined) break;
      anchor = p.nextAnchor;
    }
    expect(visits).toBe(20000);
  });
  it("mobile complete tile window centers on selection, clamps at start/end, and never contains root", () => {
    const c = createNotationController(linear(8));
    expect(projectNotationMoveWindow(c, "n0", 0, 3).moves.map((p) => p.node.id)).toEqual([
      "n1",
      "n2",
      "n3",
    ]);
    expect(projectNotationMoveWindow(c, "n0", 4, 3).moves.map((p) => p.node.id)).toEqual([
      "n3",
      "n4",
      "n5",
    ]);
    expect(projectNotationMoveWindow(c, "n0", 8, 3).moves.map((p) => p.node.id)).toEqual([
      "n6",
      "n7",
      "n8",
    ]);
    expect(projectNotationMoveWindow(c, "n0", 4, 1).moves.map((p) => p.node.id)).toEqual(["n4"]);
    expect(projectNotationMoveWindow(c, "unknown", 0, 3).moves).toEqual([]);
  });
});
