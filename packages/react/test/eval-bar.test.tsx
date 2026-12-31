import { render, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { EvalBar, type Evaluation } from "../src/eval-bar";

const bar = () => screen.getByRole("img");
const side = (color: string) => bar().querySelector<HTMLElement>(`[data-eval-color="${color}"]`)!;
const label = () => bar().querySelector<HTMLElement>(".gigaboard-eval-bar__label")!;

describe("controlled evaluation bar", () => {
  it("maps one pawn to one eighth and saturates without changing track geometry", () => {
    const { rerender } = render(<EvalBar evaluation={{ kind: "cp", value: 100 }} />);
    expect(bar().getAttribute("data-white-share")).toBe("0.625");
    expect(bar().getAttribute("aria-label")).toBe("White advantage: 1 pawn");
    expect(side("white").style.transform).toBe("scaleY(0.625)");
    expect(side("black").style.transform).toBe("scaleY(0.375)");
    expect(label().textContent).toBe("1.0");
    const track = bar();
    const width = track.style.width;
    const height = track.style.height;
    rerender(<EvalBar evaluation={{ kind: "cp", value: -100 }} />);
    expect(bar()).toBe(track);
    expect(bar().getAttribute("data-white-share")).toBe("0.375");
    expect(bar().getAttribute("aria-label")).toBe("Black advantage: 1 pawn");
    expect(label().getAttribute("data-eval-leader")).toBe("black");
    rerender(<EvalBar evaluation={{ kind: "cp", value: 1e100 }} />);
    expect(bar().getAttribute("data-white-share")).toBe("1");
    expect(label().textContent).toBe("99+");
    expect(bar().getAttribute("aria-label")).toBe("White advantage: more than 99 pawns");
    rerender(<EvalBar evaluation={{ kind: "cp", value: -400 }} />);
    expect(bar().getAttribute("data-white-share")).toBe("0");
    expect(side("white").style.transform).toBe("scaleY(0)");
    expect(track.style.width).toBe(width);
    expect(track.style.height).toBe(height);
  });

  it("keeps physical orientation independent of RTL and only repositions blocks", () => {
    const { rerender } = render(
      <div dir="rtl">
        <EvalBar evaluation={{ kind: "cp", value: 150 }} />
      </div>,
    );
    expect(side("white").style.transformOrigin).toBe("bottom");
    expect(side("black").style.transformOrigin).toBe("top");
    rerender(
      <div dir="rtl">
        <EvalBar evaluation={{ kind: "cp", value: 150 }} orientation="black" />
      </div>,
    );
    expect(side("white").style.transformOrigin).toBe("top");
    expect(side("black").style.transformOrigin).toBe("bottom");
    expect(label().style.top).toBe("0.25rem");
    rerender(
      <div dir="rtl">
        <EvalBar
          evaluation={{ kind: "cp", value: 150 }}
          direction="horizontal"
          orientation="white"
        />
      </div>,
    );
    expect(side("white").style.transformOrigin).toBe("left");
    expect(side("black").style.transformOrigin).toBe("right");
    expect(side("white").style.transform).toBe("scaleX(0.6875)");
    expect(label().style.left).toBe("0.25rem");
    rerender(
      <EvalBar
        direction="horizontal"
        orientation="black"
        evaluation={{ kind: "mate", value: -2 }}
      />,
    );
    expect(side("black").style.transformOrigin).toBe("left");
    expect(side("black").style.transform).toBe("scaleX(1)");
    expect(label().style.left).toBe("0.25rem");
  });

  it("distinguishes unknown, equal, mate and invalid data without a stale label", () => {
    const { rerender } = render(<EvalBar evaluation={{ kind: "mate", value: 1 }} />);
    expect(bar().getAttribute("aria-label")).toBe("White mates in 1 move");
    expect(label().textContent).toBe("#1");
    rerender(<EvalBar evaluation={{ kind: "mate", value: -3 }} />);
    expect(bar().getAttribute("aria-label")).toBe("Black mates in 3 moves");
    expect(bar().getAttribute("data-white-share")).toBe("0");
    rerender(<EvalBar evaluation={{ kind: "cp", value: 0 }} />);
    expect(bar().getAttribute("aria-label")).toBe("Equal position");
    expect(label().textContent).toBe("0.0");
    for (const invalid of [
      null,
      undefined,
      { kind: "cp", value: Number.NaN },
      { kind: "cp", value: Number.POSITIVE_INFINITY },
      { kind: "mate", value: 0 },
      { kind: "mate", value: 1.5 },
    ] as const) {
      rerender(
        <EvalBar evaluation={invalid as Evaluation | null | undefined} labelText="old score" />,
      );
      expect(bar().getAttribute("data-eval-state")).toBe("unknown");
      expect(bar().getAttribute("data-white-share")).toBe("0.5");
      expect(bar().getAttribute("aria-label")).toBe("Evaluation unavailable");
      expect(label().textContent).toBe("—");
    }
  });

  it("offers caller localization, optional decoration and static SSR without live or focus semantics", () => {
    const { rerender, container } = render(
      <EvalBar
        evaluation={{ kind: "cp", value: -50 }}
        ariaLabel="Advantage aux Noirs : 0,5"
        labelText="0,5"
        className="my-evaluation"
        style={{ width: 32 }}
      />,
    );
    expect(bar().getAttribute("aria-label")).toBe("Advantage aux Noirs : 0,5");
    expect(label().textContent).toBe("0,5");
    expect(bar().classList.contains("my-evaluation")).toBe(true);
    expect(bar().style.width).toBe("32px");
    expect(container.querySelector("[aria-live],[tabindex],button,[role=status]")).toBeNull();
    rerender(<EvalBar decorative evaluation={{ kind: "cp", value: 10 }} />);
    expect(screen.queryByRole("img")).toBeNull();
    expect(container.querySelector(".gigaboard-eval-bar")?.getAttribute("aria-hidden")).toBe(
      "true",
    );
    const ssr = renderToString(
      <EvalBar
        direction="horizontal"
        orientation="black"
        evaluation={{ kind: "cp", value: -25 }}
      />,
    );
    expect(ssr).toContain('aria-label="Black advantage: 0.25 pawns"');
    expect(ssr).toContain('data-eval-orientation="black"');
    expect(ssr).not.toContain("aria-live");
  });
});
