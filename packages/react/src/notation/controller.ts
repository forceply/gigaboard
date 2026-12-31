/** Pure, board-independent score projection. No PGN parser, engine or React. */
export type NotationSide = "white" | "black";
export type NotationProvenance = "authored" | "official" | "personal" | "detached";
export type NotationOperation = "promote" | "delete" | "comment" | "annotate";
export interface NotationAnnotation {
  readonly text: string;
  readonly label?: string;
}
export interface NotationNode {
  readonly id: string;
  readonly parentId: string | null;
  readonly children: readonly string[];
  /** SAN is supplied by the host. Root has no SAN. */
  readonly san?: string;
  readonly provenance?: NotationProvenance;
  readonly before?: readonly string[];
  readonly after?: readonly string[];
  readonly nags?: readonly NotationAnnotation[];
  readonly evaluation?: NotationAnnotation;
  readonly clock?: NotationAnnotation;
  /** Host-authorized operations; official and detached source nodes remain read-only. */
  readonly operations?: readonly NotationOperation[];
}
export interface NotationGraph {
  readonly revision: string;
  readonly rootId: string;
  readonly startingSide: NotationSide;
  readonly startingFullmove: number;
  readonly setupLabel?: string;
  readonly result?: string;
  readonly nodes: readonly NotationNode[];
}
export interface NotationPosition {
  readonly node: NotationNode;
  readonly lineId: string;
  readonly index: number;
  readonly ply: number;
  readonly number: number;
  readonly side: NotationSide;
  readonly ordinal: number;
  /** Alternative position at parent, for O(1) branch reveal; undefined on main continuation. */
  readonly branchIndex?: number;
  readonly continuationId?: string;
}
export interface NotationAction {
  readonly nodeId: string;
  readonly revision: string;
  readonly operation: NotationOperation;
}
export interface NotationAppend {
  readonly previousRevision: string;
  readonly revision: string;
  readonly parentId: string;
  /** Ordered continuation appended to an existing leaf. Structural edits use a fresh index. */
  readonly nodes: readonly Omit<NotationNode, "parentId" | "children">[];
  readonly result?: string;
}
function validId(id: unknown): id is string {
  if (typeof id !== "string" || id.length === 0 || id.length > 1024) return false;
  for (let i = 0; i < id.length; i++) {
    const unit = id.charCodeAt(i);
    if (unit < 32 || unit === 127) return false;
    if (unit >= 0xd800 && unit <= 0xdbff) {
      const low = id.charCodeAt(++i);
      if (!(low >= 0xdc00 && low <= 0xdfff)) return false;
    } else if (unit >= 0xdc00 && unit <= 0xdfff) return false;
  }
  return true;
}
function invalid(reason: string): never {
  throw new Error(`Invalid notation graph: ${reason}`);
}
function frozenNode(n: NotationNode): NotationNode {
  if (!n || typeof n !== "object") invalid("node record");
  if (!validId(n.id) || (n.parentId !== null && !validId(n.parentId))) invalid("node identity");
  if (!Array.isArray(n.children) || n.children.some((id) => !validId(id))) invalid("children");
  if (n.parentId !== null && (typeof n.san !== "string" || !n.san.trim())) invalid("move SAN");
  if (n.parentId === null && n.san !== undefined) invalid("root is not a move");
  if (
    n.provenance !== undefined &&
    !["authored", "official", "personal", "detached"].includes(n.provenance)
  )
    invalid("provenance");
  if (
    n.operations !== undefined &&
    (!Array.isArray(n.operations) ||
      n.operations.some((op) => !["promote", "delete", "comment", "annotate"].includes(op)))
  )
    invalid("operations");
  const strings = (values: readonly string[] | undefined) => {
    if (values === undefined) return undefined;
    if (!Array.isArray(values) || values.some((v) => typeof v !== "string")) invalid("comment");
    return Object.freeze([...values]);
  };
  const annotation = (a: NotationAnnotation): NotationAnnotation => {
    if (!a || typeof a.text !== "string" || (a.label !== undefined && typeof a.label !== "string"))
      invalid("annotation");
    return Object.freeze({ text: a.text, ...(a.label !== undefined ? { label: a.label } : {}) });
  };
  if (n.nags !== undefined && !Array.isArray(n.nags)) invalid("NAG");
  const before = strings(n.before);
  const after = strings(n.after);
  return Object.freeze({
    id: n.id,
    parentId: n.parentId,
    children: Object.freeze([...n.children]),
    ...(n.san !== undefined ? { san: n.san } : {}),
    ...(n.provenance !== undefined ? { provenance: n.provenance } : {}),
    ...(before ? { before } : {}),
    ...(after ? { after } : {}),
    ...(n.nags ? { nags: Object.freeze(n.nags.map(annotation)) } : {}),
    ...(n.evaluation !== undefined ? { evaluation: annotation(n.evaluation) } : {}),
    ...(n.clock !== undefined ? { clock: annotation(n.clock) } : {}),
    ...(n.operations ? { operations: Object.freeze([...n.operations]) } : {}),
  });
}

/**
 * Index owns a validated projection, never the host's mutable game tree.
 * Initial admission is O(nodes + edges). Selection and line lookups are O(1).
 * append validates and indexes a leaf continuation in O(new moves), atomically.
 * All returned nodes/positions are immutable copies; arrays are bounded slices.
 */
export class NotationController {
  readonly rootId: string;
  readonly startingSide: NotationSide;
  readonly startingFullmove: number;
  readonly setupLabel: string | undefined;
  private readonly positions = new Map<string, NotationPosition>();
  private readonly lines = new Map<string, string[]>();
  private readonly listeners = new Set<() => void>();
  private currentRevision: string;
  private currentResult: string | undefined;
  constructor(graph: NotationGraph) {
    if (!validId(graph.revision) || !validId(graph.rootId)) invalid("root or revision");
    if (
      !["white", "black"].includes(graph.startingSide) ||
      !Number.isSafeInteger(graph.startingFullmove) ||
      graph.startingFullmove < 1 ||
      graph.startingFullmove > Number.MAX_SAFE_INTEGER / 2
    )
      invalid("starting move");
    if (!Array.isArray(graph.nodes)) invalid("nodes");
    if (graph.setupLabel !== undefined && typeof graph.setupLabel !== "string")
      invalid("setup label");
    if (graph.result !== undefined && typeof graph.result !== "string") invalid("result");
    this.rootId = graph.rootId;
    this.startingSide = graph.startingSide;
    this.startingFullmove = graph.startingFullmove;
    this.setupLabel = graph.setupLabel;
    this.currentRevision = graph.revision;
    this.currentResult = graph.result;
    const map = new Map<string, NotationNode>();
    for (const raw of graph.nodes) {
      const node = frozenNode(raw);
      if (map.has(node.id)) invalid("duplicate node ID");
      map.set(node.id, node);
    }
    const root = map.get(this.rootId);
    if (!root || root.parentId !== null) invalid("root missing or parented");
    // Each stack entry starts a distinct line. Main child continues its parent's line.
    const pending: Array<{ id: string; lineId: string; ply: number; branchIndex?: number }> = [
      { id: this.rootId, lineId: this.rootId, ply: 0 },
    ];
    while (pending.length) {
      const start = pending.pop();
      if (!start) break;
      const line: string[] = [];
      this.lines.set(start.lineId, line);
      let id: string | undefined = start.id;
      let ply = start.ply;
      while (id !== undefined) {
        const node = map.get(id);
        if (!node || this.positions.has(id)) invalid("missing, duplicate edge or cycle");
        const distinct = new Set(node.children);
        if (distinct.size !== node.children.length) invalid("duplicate child edge");
        const continuation =
          node.provenance === "official"
            ? node.children.find((childId) => map.get(childId)?.provenance === "official")
            : node.children[0];
        if (
          node.provenance === "official" &&
          continuation !== undefined &&
          continuation !== node.children[0]
        )
          invalid("official continuation must be first");
        if (
          node.provenance === "official" &&
          node.children.filter((childId) => map.get(childId)?.provenance === "official").length > 1
        )
          invalid("multiple official continuations");
        this.positions.set(
          id,
          this.position(
            node,
            start.lineId,
            line.length,
            ply,
            this.positions.size,
            continuation,
            line.length === 0 ? start.branchIndex : undefined,
          ),
        );
        line.push(id);
        for (let i = node.children.length - 1; i >= 0; i--) {
          const childId = node.children[i];
          if (childId === undefined) invalid("child");
          if (map.get(childId)?.parentId !== id) invalid("wrong parent or missing child");
          if (childId !== continuation)
            pending.push({
              id: childId,
              lineId: childId,
              ply: ply + 1,
              branchIndex: i - (continuation === undefined ? 0 : 1),
            });
        }
        id = continuation;
        ply++;
      }
    }
    if (this.positions.size !== map.size) invalid("unreachable node or cycle");
  }
  private position(
    node: NotationNode,
    lineId: string,
    index: number,
    ply: number,
    ordinal: number,
    continuationId?: string,
    branchIndex?: number,
  ): NotationPosition {
    const offset = (this.startingSide === "black" ? 1 : 0) + Math.max(0, ply - 1);
    const number = this.startingFullmove + Math.floor(offset / 2);
    if (!Number.isSafeInteger(number)) invalid("move number overflow");
    return Object.freeze({
      node,
      ordinal,
      ...(branchIndex !== undefined ? { branchIndex } : {}),
      ...(continuationId !== undefined ? { continuationId } : {}),
      lineId,
      index,
      ply,
      number,
      side: offset % 2 === 0 ? "white" : "black",
    });
  }
  get revision(): string {
    return this.currentRevision;
  }
  get result(): string | undefined {
    return this.currentResult;
  }
  get size(): number {
    return this.positions.size;
  }
  get = (id: string): NotationPosition | undefined => this.positions.get(id);
  getSnapshot = (): string => this.currentRevision;
  subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };
  lineLength(lineId: string): number {
    return this.lines.get(lineId)?.length ?? 0;
  }
  at(lineId: string, index: number): NotationPosition | undefined {
    const id = this.lines.get(lineId)?.[index];
    return id !== undefined ? this.positions.get(id) : undefined;
  }
  slice(lineId: string, start: number, count: number): readonly NotationPosition[] {
    if (!Number.isSafeInteger(start) || !Number.isSafeInteger(count) || start < 0 || count < 0)
      return [];
    const line = this.lines.get(lineId);
    return (line?.slice(start, start + count) ?? []).map((id) => this.positions.get(id)!);
  }
  previous(id: string): string | undefined {
    return this.get(id)?.node.parentId ?? undefined;
  }
  next(id: string): string | undefined {
    return this.get(id)?.continuationId;
  }
  alternatives(id: string): readonly string[] {
    const p = this.get(id);
    return p?.node.children.slice(p.continuationId === undefined ? 0 : 1) ?? [];
  }
  alternativeCount(id: string): number {
    const p = this.get(id);
    return p ? p.node.children.length - (p.continuationId === undefined ? 0 : 1) : 0;
  }
  alternativeSlice(id: string, start: number, count: number): readonly string[] {
    const p = this.get(id);
    if (
      !p ||
      !Number.isSafeInteger(start) ||
      !Number.isSafeInteger(count) ||
      start < 0 ||
      count < 0
    )
      return [];
    const offset = p.continuationId === undefined ? 0 : 1;
    return p.node.children.slice(offset + start, offset + start + count);
  }
  action(id: string, operation: NotationOperation): NotationAction | undefined {
    const node = this.get(id)?.node;
    if (
      !node ||
      node.provenance === "official" ||
      node.provenance === "detached" ||
      !node.operations?.includes(operation)
    )
      return undefined;
    if (
      operation === "promote" &&
      node.parentId &&
      this.get(node.parentId)?.node.provenance === "official"
    )
      return undefined;
    if (id === this.rootId && (operation === "promote" || operation === "delete")) return undefined;
    return { nodeId: id, operation, revision: this.revision };
  }
  append(delta: NotationAppend): void {
    if (
      delta.previousRevision !== this.revision ||
      !validId(delta.revision) ||
      delta.revision === this.revision
    )
      invalid("stale revision");
    if (delta.result !== undefined && typeof delta.result !== "string") invalid("result");
    const anchor = this.get(delta.parentId);
    if (
      !anchor ||
      anchor.continuationId !== undefined ||
      !Array.isArray(delta.nodes) ||
      !delta.nodes.length
    )
      invalid("append must extend an existing line tail");
    const line = this.lines.get(anchor.lineId);
    if (!line || anchor.index !== line.length - 1) invalid("append line tail");
    const staged: NotationPosition[] = [];
    const ids = new Set<string>();
    let parentId = anchor.node.id;
    for (let i = 0; i < delta.nodes.length; i++) {
      const raw = delta.nodes[i];
      if (!raw || ids.has(raw.id) || this.positions.has(raw.id)) invalid("duplicate append ID");
      if (anchor.node.provenance === "official" && raw.provenance !== "official")
        invalid("official append requires official moves");
      ids.add(raw.id);
      const next = delta.nodes[i + 1];
      const node = frozenNode({ ...raw, parentId, children: next ? [next.id] : [] });
      staged.push(
        this.position(
          node,
          anchor.lineId,
          line.length + i,
          anchor.ply + i + 1,
          this.positions.size + i,
          next?.id,
        ),
      );
      parentId = node.id;
    }
    // All admission completed before state mutation.
    this.positions.set(
      anchor.node.id,
      Object.freeze({
        ...anchor,
        node: frozenNode({
          ...anchor.node,
          children: [staged[0]!.node.id, ...anchor.node.children],
        }),
        continuationId: staged[0]!.node.id,
      }),
    );
    for (const p of staged) {
      line.push(p.node.id);
      this.positions.set(p.node.id, p);
    }
    this.currentRevision = delta.revision;
    if (delta.result !== undefined) this.currentResult = delta.result;
    for (const listener of this.listeners) listener();
  }
}
export const createNotationController = (graph: NotationGraph): NotationController =>
  new NotationController(graph);
