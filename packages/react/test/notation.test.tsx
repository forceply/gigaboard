import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { MoveContext, Notation } from "../src/notation";
import {
  createNotationController,
  type NotationGraph,
  type NotationNode,
} from "../src/notation/controller";

const graph: NotationGraph = {
  revision: "r1",
  rootId: "root",
  startingSide: "black",
  startingFullmove: 37,
  setupLabel: "Setup position",
  nodes: [
    { id: "root", parentId: null, children: ["main", "side"], provenance: "official" },
    {
      id: "main",
      parentId: "root",
      children: ["white"],
      san: "Kh7",
      provenance: "official",
      operations: ["delete", "promote"],
    },
    {
      id: "white",
      parentId: "main",
      children: [],
      san: "Qf5+",
      provenance: "official",
      after: ["A comment <script>not HTML</script>"],
      nags: [{ text: "!", label: "Good move" }],
      evaluation: { text: "+2.1", label: "White advantage 2.1" },
      clock: { text: "1:30", label: "Ninety seconds" },
    },
    {
      id: "side",
      parentId: "root",
      children: ["side2", "nested"],
      san: "Kg8",
      provenance: "personal",
      operations: ["delete", "promote", "comment"],
    },
    {
      id: "side2",
      parentId: "side",
      children: [],
      san: "Qe5",
      provenance: "personal",
      operations: ["delete", "promote"],
    },
    {
      id: "nested",
      parentId: "side",
      children: [],
      san: "Qh5",
      provenance: "personal",
      operations: ["promote", "delete"],
    },
  ],
};
afterEach(cleanup);
describe("pure notation controller", () => {
  it("stable opaque IDs, black-start numbering, root alternatives, capability isolation", () => {
    const c = createNotationController(graph);
    expect(c.size).toBe(6);
    expect(c.get("main")).toMatchObject({ number: 37, side: "black", index: 1, lineId: "root" });
    expect(c.get("white")).toMatchObject({ number: 38, side: "white", index: 2, lineId: "root" });
    expect(c.get("side")).toMatchObject({ number: 37, side: "black", index: 0, lineId: "side" });
    expect(c.alternatives("root")).toEqual(["side"]);
    expect(c.alternatives("side")).toEqual(["nested"]);
    expect(c.action("main", "delete")).toBeUndefined();
    expect(c.action("side", "promote")).toBeUndefined();
    expect(c.action("nested", "promote")).toEqual({
      nodeId: "nested",
      operation: "promote",
      revision: "r1",
    });
    expect(c.action("side", "delete")).toEqual({
      nodeId: "side",
      operation: "delete",
      revision: "r1",
    });
    expect(Object.isFrozen(c.get("root")!.node.children)).toBe(true);
  });
  it("official live append preserves separate personal analysis at an unfinished tip", () => {
    const g: NotationGraph = {
      ...graph,
      nodes: [
        { id: "root", parentId: null, children: ["side"], provenance: "official" },
        ...graph.nodes.slice(3),
      ],
    };
    const c = createNotationController(g);
    expect(c.lineLength("root")).toBe(1);
    const personal = c.get("side");
    expect(c.next("root")).toBeUndefined();
    const listener = vi.fn();
    c.subscribe(listener);
    c.append({
      previousRevision: "r1",
      revision: "r2",
      parentId: "root",
      nodes: [{ id: "new", san: "Kh7", provenance: "official" }],
    });
    expect(c.next("root")).toBe("new");
    expect(c.alternatives("root")).toEqual(["side"]);
    expect(c.get("side")).toBe(personal);
    expect(listener).toHaveBeenCalledTimes(1);
    expect(c.action("side", "delete")?.revision).toBe("r2");
    expect(() =>
      c.append({
        previousRevision: "r1",
        revision: "r3",
        parentId: "new",
        nodes: [{ id: "n2", san: "Qd2", provenance: "official" }],
      }),
    ).toThrow(/stale/);
    expect(() =>
      c.append({
        previousRevision: "r2",
        revision: "r3",
        parentId: "new",
        nodes: [
          { id: "n2", san: "Qd2", provenance: "official" },
          { id: "side", san: "Qd3", provenance: "official" },
        ],
      }),
    ).toThrow(/duplicate/);
    expect(c.revision).toBe("r2");
    expect(c.get("n2")).toBeUndefined();
  });
  it("fails closed on malformed root, duplicate IDs, edges, unreachable and cycles", () => {
    const c = (nodes: readonly NotationNode[]) => () =>
      createNotationController({ ...graph, nodes });
    expect(c([...graph.nodes, graph.nodes[0]!])).toThrow(/duplicate/);
    expect(
      c(graph.nodes.map((n) => (n.id === "root" ? { ...n, children: ["main", "main"] } : n))),
    ).toThrow(/duplicate child/);
    expect(
      c(graph.nodes.map((n) => (n.id === "white" ? { ...n, children: ["root"] } : n))),
    ).toThrow(/parent/);
    expect(
      c(graph.nodes.map((n) => (n.id === "root" ? { ...n, children: ["missing"] } : n))),
    ).toThrow(/missing/);
    expect(
      c([...graph.nodes, { id: "orphan", parentId: "white", children: [], san: "Qe5" }]),
    ).toThrow(/unreachable/);
    expect(
      c(graph.nodes.map((n) => (n.id === "root" ? { ...n, children: ["side", "main"] } : n))),
    ).toThrow(/official continuation/);
    expect(() => createNotationController({ ...graph, startingFullmove: 0 })).toThrow(
      /starting move/,
    );
  });
  it("iterative indexing of 20,000 depth and 100,001 branching nodes; independent reference parity", () => {
    const depth = 20_000;
    const nodes: NotationNode[] = [];
    for (let i = 0; i <= depth; i++) {
      const children =
        i < depth ? [`m${i + 1}`, ...Array.from({ length: 4 }, (_, j) => `v${i}-${j}`)] : [];
      nodes.push({
        id: `m${i}`,
        parentId: i ? `m${i - 1}` : null,
        children,
        ...(i ? { san: "e4" } : {}),
      });
      for (let j = 0; j < 4 && i < depth; j++)
        nodes.push({ id: `v${i}-${j}`, parentId: `m${i}`, children: [], san: "d4" });
    }
    const c = createNotationController({
      revision: "large",
      rootId: "m0",
      startingSide: "white",
      startingFullmove: 1,
      nodes,
    });
    expect(c.size).toBe(100001);
    expect(c.lineLength("m0")).toBe(20001);
    for (let i = 1; i <= depth; i++) {
      const p = c.get(`m${i}`);
      if (p?.number !== Math.ceil(i / 2) || p.side !== (i % 2 ? "white" : "black") || p.index !== i)
        throw Error(`wrong projection ${i}`);
      if (i < depth && c.get(`v${i}-3`)?.ply !== i + 1) throw Error("branch parity");
    }
    const p = c.get("m100");
    c.append({
      previousRevision: "large",
      revision: "next",
      parentId: "m20000",
      nodes: [{ id: "end", san: "Qd3" }],
    });
    expect(c.get("m100")).toBe(p);
    expect(c.size).toBe(100002);
    expect(c.get("end")?.ply).toBe(20001);
  }, 20_000); // Large fixture correctness, separate measured performance gates in bench-notation.mjs.
});
describe("controlled notation and MoveContext", () => {
  it("root alternatives, nested branch disclosure, concise labels and immutable official actions", () => {
    const c = createNotationController(graph);
    const choose = vi.fn(),
      action = vi.fn();
    const view = render(
      <Notation controller={c} selectedId="white" onSelect={choose} onAction={action} />,
    );
    expect(
      screen
        .getByRole("button", {
          name: "38. Qf5+, Good move, White advantage 2.1, Ninety seconds",
        })
        .getAttribute("aria-current"),
    ).toBe("true");
    expect(screen.getByText("A comment <script>not HTML</script>")).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Actions for 37... Kh7" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: /Variation 1 of 1, 37... Kg8/ }));
    expect(screen.getByRole("button", { name: "37... Kg8, Personal" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: /Variation 1 of 1, 38. Qh5/ }));
    fireEvent.click(screen.getByRole("button", { name: "38. Qh5, Personal" }));
    expect(choose).toHaveBeenCalledWith("nested");
    view.rerender(
      <Notation controller={c} selectedId="nested" onSelect={choose} onAction={action} />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Actions for 38. Qh5, Personal" }));
    fireEvent.click(screen.getByRole("button", { name: "Promote variation" }));
    expect(action).toHaveBeenCalledWith({ nodeId: "nested", revision: "r1", operation: "promote" });
    expect(c.get("nested")?.node.parentId).toBe("side");
  });
  it("scoped keyboard reading does not select until activation; return callback and independent strip", () => {
    const c = createNotationController(graph);
    const choose = vi.fn();
    const back = vi.fn();
    render(
      <>
        <Notation controller={c} selectedId="root" onSelect={choose} onReturn={back} />
        <MoveContext controller={c} selectedId="root" onSelect={choose} />
      </>,
    );
    const region = screen.getByRole("region", { name: "Game notation" });
    const root = within(region).getByRole("button", { name: "Setup position" });
    root.focus();
    fireEvent.keyDown(root, { key: "ArrowRight" });
    expect(choose).not.toHaveBeenCalled();
    expect(document.activeElement).not.toBe(root);
    fireEvent.keyDown(document.activeElement!, { key: "Backspace" });
    expect(back).toHaveBeenCalledTimes(1);
    const strip = screen.getByRole("region", { name: "Move context" });
    fireEvent.click(within(strip).getByRole("button", { name: "Next move, 37... Kh7" }));
    expect(choose).toHaveBeenCalledWith("main");
  });
  it("stable live append does not select or steal focus, SSR has one selected node", () => {
    const c = createNotationController(graph);
    const choose = vi.fn();
    const view = render(<Notation controller={c} selectedId="white" onSelect={choose} />);
    const selected = screen.getByRole("button", { name: /38. Qf5/ });
    selected.focus();
    act(() =>
      c.append({
        previousRevision: "r1",
        revision: "r2",
        parentId: "white",
        nodes: [{ id: "new", san: "Kh8", provenance: "official" }],
      }),
    );
    expect(document.activeElement).toBe(selected);
    expect(choose).not.toHaveBeenCalled();
    expect(selected.getAttribute("aria-current")).toBe("true");
    expect(screen.getByRole("button", { name: "38... Kh8" })).toBeTruthy();
    view.unmount();
    const html = renderToStaticMarkup(
      <Notation controller={c} selectedId="new" onSelect={choose} />,
    );
    expect(html.match(/aria-current="true"/g)).toHaveLength(1);
    expect(html).not.toContain("aria-live");
  });
  it("reveals initial nested selection and restores focus through host-authorized deletion", () => {
    const c = createNotationController(graph);
    const choose = vi.fn();
    const view = render(<Notation controller={c} selectedId="nested" onSelect={choose} />);
    const nested = screen.getByRole("button", { name: "38. Qh5, Personal" });
    expect(nested.getAttribute("aria-current")).toBe("true");
    expect(screen.getByRole("button", { name: "37... Kg8, Personal" })).toBeTruthy();
    nested.focus();
    const replaced = createNotationController({
      ...graph,
      revision: "r2",
      nodes: graph.nodes
        .filter((n) => n.id !== "nested")
        .map((n) => (n.id === "side" ? { ...n, children: ["side2"] } : n)),
    });
    view.rerender(<Notation controller={replaced} selectedId="side" onSelect={choose} />);
    expect(
      screen.getByRole("button", { name: "37... Kg8, Personal" }).getAttribute("aria-current"),
    ).toBe("true");
    expect(document.activeElement).toBe(
      screen.getByRole("button", { name: "37... Kg8, Personal" }),
    );
    expect(choose).not.toHaveBeenCalled();
  });
  it("independent instances have distinct disclosure IDs and opaque move IDs cannot collide with controls", () => {
    const c = createNotationController(graph);
    const view = render(
      <>
        <Notation controller={c} selectedId="side" onSelect={() => {}} />
        <Notation controller={c} selectedId="side" onSelect={() => {}} />
      </>,
    );
    const targets = Array.from(view.container.querySelectorAll("[aria-controls]"), (node) =>
      node.getAttribute("aria-controls"),
    );
    expect(targets).toHaveLength(2);
    expect(new Set(targets).size).toBe(2);
    expect(() => createNotationController({ ...graph, rootId: "bad\u0000" })).toThrow(
      /root or revision/,
    );
  });
  it("compact score offers complete tiles, flat variation navigation and editable full score", () => {
    const c = createNotationController(graph);
    const choose = vi.fn(),
      action = vi.fn();
    const view = render(
      <Notation
        controller={c}
        selectedId="white"
        onSelect={choose}
        onAction={action}
        layout="compact"
      />,
    );
    expect(
      screen.getByText("A comment <script>not HTML</script>").closest(".gb-mobile-detail"),
    ).toBeTruthy();
    expect(view.container.querySelector(".gb-score-rows")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Setup position" }));
    expect(choose).toHaveBeenLastCalledWith("root");
    const rerender = (selectedId: string) =>
      view.rerender(
        <Notation
          controller={c}
          selectedId={selectedId}
          onSelect={choose}
          onAction={action}
          layout="compact"
        />,
      );
    rerender("root");
    const branch = screen.getByRole("button", { name: /Variation 1 of 1, 37... Kg8/ });
    fireEvent.click(branch);
    expect(choose).toHaveBeenLastCalledWith("side");
    rerender("side");
    expect(
      screen
        .getByRole("button", { name: "37... Kg8, Personal", exact: true })
        .getAttribute("aria-current"),
    ).toBe("true");
    fireEvent.click(screen.getByRole("button", { name: /Variation 1 of 1, 38. Qh5/ }));
    expect(choose).toHaveBeenLastCalledWith("nested");
    rerender("nested");
    expect(view.container.querySelectorAll("[aria-current=true]")).toHaveLength(1);
    expect(view.container.querySelector(".gb-score-variation")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Expand variation" }));
    expect(
      screen
        .getByRole("button", { name: "38. Qh5, Personal", exact: true })
        .closest(".gb-mobile-full"),
    ).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Actions for 38. Qh5, Personal" }));
    fireEvent.click(screen.getByRole("button", { name: "Promote variation" }));
    expect(action).toHaveBeenCalledWith({ nodeId: "nested", revision: "r1", operation: "promote" });
    expect(view.container.querySelectorAll("[aria-current=true]")).toHaveLength(1);
  });
  it("bounds 100k-wide root alternatives and large linear display", () => {
    const nodes: NotationNode[] = [
      { id: "root", parentId: null, children: Array.from({ length: 100000 }, (_, i) => `x${i}`) },
    ];
    for (let i = 0; i < 100000; i++)
      nodes.push({ id: `x${i}`, parentId: "root", children: [], san: "d4" });
    const c = createNotationController({
      revision: "wide",
      rootId: "root",
      startingSide: "white",
      startingFullmove: 1,
      nodes,
    });
    render(<Notation controller={c} selectedId="root" onSelect={() => {}} />);
    expect(screen.getAllByRole("button").length).toBeLessThan(20);
    expect(screen.getByText("1–4 of 99999")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Variations →" }));
    expect(screen.getByText("5–8 of 99999")).toBeTruthy();
  }, 20_000); // Large fixture correctness, not a shared-runner wall-clock benchmark.
});
