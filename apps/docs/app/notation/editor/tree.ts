import { createGigachessAdapter, type PackedMove } from "gigaboard/core";
import {
  createNotationController,
  type NotationAction,
  type NotationGraph,
  type NotationNode,
  type NotationOperation,
} from "gigaboard/notation-controller";
import { blackPositions, blackStart, example, initialFen } from "../fixture";

export interface EditingTree {
  readonly graph: NotationGraph;
  readonly positions: ReadonlyMap<string, Uint8Array>;
}
export type Sample = "example" | "empty" | "black";
function authorize(nodes: readonly NotationNode[]): NotationNode[] {
  const byId = new Map(nodes.map((n) => [n.id, n]));
  return nodes.map((n) => {
    const parent = n.parentId ? byId.get(n.parentId) : undefined;
    const operations: NotationOperation[] = n.parentId ? ["comment", "annotate"] : [];
    if (parent && parent.children[0] !== n.id) operations.unshift("promote", "delete");
    return { ...n, provenance: "authored", operations };
  });
}
function revised(
  tree: EditingTree,
  nodes: readonly NotationNode[],
  revision: string,
  positions = tree.positions,
): EditingTree {
  const graph = { ...tree.graph, revision, nodes: authorize(nodes) };
  createNotationController(graph); // Never expose an invalid tree to the renderer.
  return { graph, positions };
}
export function sampleTree(sample: Sample, revision: string): EditingTree {
  const source =
    sample === "black"
      ? blackStart
      : sample === "empty"
        ? { ...example, nodes: [{ id: "root", parentId: null, children: [] }] }
        : example;
  const fen = sample === "black" ? blackPositions["black-root"]! : initialFen;
  const byId = new Map(source.nodes.map((n) => [n.id, n]));
  const initial = createGigachessAdapter(fen);
  const positions = new Map<string, Uint8Array>([[source.rootId, initial.toBinary!()]]);
  initial.dispose();
  const visit = (id: string) => {
    const parent = byId.get(id)!;
    for (const childId of parent.children) {
      const child = byId.get(childId)!;
      const engine = createGigachessAdapter(positions.get(id)!);
      try {
        const word = engine.legalMoves().find((m) => engine.san(m) === child.san);
        if (word === undefined || engine.playPacked!(word) === null)
          throw new Error(`Illegal sample move: ${child.san}`);
        positions.set(childId, engine.toBinary!());
      } finally {
        engine.dispose();
      }
      visit(childId);
    }
  };
  visit(source.rootId);
  return revised({ graph: source, positions }, source.nodes, revision);
}
export function positionFen(tree: EditingTree, id: string): string {
  const engine = createGigachessAdapter(tree.positions.get(id)!);
  try {
    return engine.fen();
  } finally {
    engine.dispose();
  }
}
export function addMove(
  tree: EditingTree,
  parentId: string,
  word: PackedMove,
  id: string,
  revision: string,
) {
  const parent = tree.graph.nodes.find((n) => n.id === parentId);
  const snapshot = tree.positions.get(parentId);
  if (!parent || !snapshot) return null;
  const engine = createGigachessAdapter(snapshot);
  try {
    if (!engine.legalMoves().includes(word)) return null;
    const san = engine.san(word);
    if (engine.playPacked!(word) === null) return null;
    const existing = parent.children.find(
      (childId) => tree.graph.nodes.find((n) => n.id === childId)?.san === san,
    );
    if (existing) return { tree, selected: existing, created: false };
    const positions = new Map(tree.positions).set(id, engine.toBinary!());
    const nodes = tree.graph.nodes.map((n) =>
      n.id === parentId ? { ...n, children: [...n.children, id] } : n,
    );
    nodes.push({ id, parentId, san, children: [] });
    return { tree: revised(tree, nodes, revision, positions), selected: id, created: true };
  } finally {
    engine.dispose();
  }
}
export function editTree(
  tree: EditingTree,
  action: NotationAction,
  revision: string,
  text?: string,
) {
  const c = createNotationController(tree.graph);
  const verified = c.action(action.nodeId, action.operation);
  if (!verified || verified.revision !== action.revision) return null;
  const n = c.get(action.nodeId)!.node;
  const parent = n.parentId ? c.get(n.parentId)?.node : undefined;
  if (!parent) return null;
  if (action.operation === "promote") {
    const nodes = tree.graph.nodes.map((p) =>
      p.id === parent.id ? { ...p, children: [n.id, ...p.children.filter((x) => x !== n.id)] } : p,
    );
    return { tree: revised(tree, nodes, revision), selected: n.id };
  }
  if (action.operation === "delete") {
    const gone = new Set<string>();
    const queue = [n.id];
    while (queue.length) {
      const id = queue.pop()!;
      gone.add(id);
      queue.push(...c.get(id)!.node.children);
    }
    const nodes = tree.graph.nodes
      .filter((p) => !gone.has(p.id))
      .map((p) =>
        p.id === parent.id ? { ...p, children: p.children.filter((x) => x !== n.id) } : p,
      );
    const positions = new Map([...tree.positions].filter(([id]) => !gone.has(id)));
    return { tree: revised(tree, nodes, revision, positions), selected: parent.id };
  }
  const nodes = tree.graph.nodes.map((p) =>
    p.id !== n.id
      ? p
      : action.operation === "comment"
        ? { ...p, after: text?.trim() ? [text.trim()] : [] }
        : { ...p, nags: text ? [{ text }] : [] },
  );
  return { tree: revised(tree, nodes, revision), selected: n.id };
}
