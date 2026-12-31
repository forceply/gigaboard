import { expect, type Page, test } from "@playwright/test";

const move = async (page: Page, from: string, to: string) => {
  await page.locator(`[data-square="${from}"]`).first().click();
  await page.locator(`[data-square="${to}"]`).first().click();
};
const active = (page: Page) => page.locator("[data-gb-node][aria-current=true]");
const position = (page: Page) => page.locator("[data-position-fen]");

test("actual board branch editing, anchored context menu and reversible host edits", async ({
  page,
  isMobile,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/notation/editor");
  await move(page, "e2", "e4");
  await expect(active(page)).toHaveAttribute("data-gb-node", "e4");
  await move(page, "e7", "e5");
  await expect(active(page)).toHaveAttribute("data-gb-node", "e5");
  await move(page, "d2", "d4");
  await expect(active(page)).toHaveAttribute("data-gb-node", /^move-/);
  const id = (await active(page).getAttribute("data-gb-node"))!;
  const fen = "rnbqkbnr/pppp1ppp/8/4p3/3PP3/8/PPP2PPP/RNBQKBNR b KQkq - 0 2";
  await expect(position(page)).toHaveAttribute("data-position-fen", fen);
  const node = page.locator(`[data-gb-node="${id}"]`);
  const open = async () => {
    if (isMobile) {
      await page.getByRole("button", { name: /Actions for/ }).click();
    } else {
      await node.click({ button: "right" });
      await expect(page.getByRole("menu")).toBeVisible();
    }
  };
  const action = (name: string) =>
    page.getByRole(isMobile ? "button" : "menuitem", { name, exact: true });
  await open();
  await action("Promote variation").click();
  await expect(position(page)).toHaveAttribute("data-position-fen", fen);
  await expect(active(page)).toHaveAttribute("data-gb-node", id);
  await page.getByRole("button", { name: "Undo edit" }).click();
  await open();
  await action("Edit comment").click();
  await page.getByRole("textbox", { name: "Comment" }).fill("A real editable comment.");
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await open();
  await action("Delete variation").click();
  await page.getByRole("dialog").getByRole("button", { name: "Delete variation" }).click();
  await expect(active(page)).toHaveAttribute("data-gb-node", "e5");
  await expect(page.locator(`[data-gb-node="${id}"],[data-gb-context="${id}"]`)).toHaveCount(0);
  await page.getByRole("button", { name: "Undo edit" }).click();
  await expect(active(page)).toHaveAttribute("data-gb-node", id);
  await expect(position(page)).toHaveAttribute("data-position-fen", fen);
  if (!isMobile) {
    await node.focus();
    await page.keyboard.press("Shift+F10");
    await expect(page.getByRole("menu")).toBeVisible();
    await page.keyboard.press("End");
    await expect(page.getByRole("menuitem", { name: "Annotate move" })).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("menu")).toHaveCount(0);
  }
  expect(errors).toEqual([]);
});

test("interactive board remains mobile-first with optional score placement and context", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/notation/editor");
  await page.getByRole("button", { name: "Display settings" }).click();
  await page.getByRole("button", { name: "Below board" }).click();
  await page.getByRole("button", { name: "Move context" }).click();
  await page.getByRole("button", { name: "Display settings" }).click();
  const score = await page.locator(".lab-score").boundingBox();
  const board = await page.locator(".lab-board").boundingBox();
  expect(score!.y).toBeLessThan(board!.y);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
  await move(page, "e2", "e4");
  await expect(active(page)).toHaveAttribute("data-gb-node", "e4");
  await expect(page.locator(".gb-mobile-detail")).toBeHidden();
  await page.getByRole("button", { name: "All moves" }).click();
  await expect(page.locator(".gb-mobile-full")).toBeVisible();
  await page.getByRole("button", { name: "Compact" }).click();
  await move(page, "c7", "c5");
  await expect(active(page)).toHaveAttribute("data-gb-node", "c5");
  await page.getByRole("button", { name: /Actions for/ }).click();
  await expect(page.getByRole("button", { name: "Promote variation" })).toBeVisible();
  await expect(page.getByRole("region", { name: "Move context" })).toBeVisible();
});

test("large notation tiles, unobtrusive hierarchy, and viewport-fit desktop play controls", async ({
  page,
}) => {
  for (const [width, height] of [
    [1920, 990],
    [1450, 880],
  ] as const) {
    await page.setViewportSize({ width, height });
    await page.goto("/notation/editor");
    await move(page, "e2", "e4");
    await expect(active(page)).toHaveAttribute("data-gb-node", "e4");
    const geometry = await page.evaluate(() => {
      const selected = document.querySelector<HTMLElement>("[data-gb-node][aria-current=true]")!;
      const white = document.querySelector<HTMLElement>(
        ".gb-score-white .gb-score-move:not([aria-current=true])",
      )!;
      const black = document.querySelector<HTMLElement>(
        ".gb-score-black .gb-score-move:not([aria-current=true])",
      )!;
      return {
        height: document.documentElement.scrollHeight,
        width: document.documentElement.scrollWidth,
        toolbarBottom: document.querySelector(".editor-tools")!.getBoundingClientRect().bottom,
        selectedSize: parseFloat(getComputedStyle(selected).fontSize),
        numberSize: parseFloat(
          getComputedStyle(document.querySelector(".gb-score-number")!).fontSize,
        ),
        backgrounds: [selected, white, black].map((el) => getComputedStyle(el).backgroundColor),
        forkLabelHidden: Array.from(document.querySelectorAll(".gb-score-fork-label")).every(
          (el) => getComputedStyle(el).display === "none",
        ),
      };
    });
    expect(geometry.height).toBeLessThanOrEqual(height + 1);
    expect(geometry.width).toBe(width);
    expect(geometry.toolbarBottom).toBeLessThanOrEqual(height);
    expect(geometry.selectedSize).toBeGreaterThanOrEqual(22);
    expect(geometry.numberSize).toBeGreaterThanOrEqual(18);
    expect(new Set(geometry.backgrounds).size).toBe(3);
    expect(geometry.forkLabelHidden).toBe(true);
    await expect(page.getByRole("group", { name: /Alternative to/ }).first()).toBeAttached();
  }
});

test("collapsed branch context can be dismissed immediately and reopened on the selected nested move", async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, "Desktop context-menu pointer/keyboard sequence");
  await page.goto("/notation/editor");
  await page.locator('[data-gb-context="c5"]').click({ button: "right" });
  await expect(page.getByRole("menu")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("menu")).toHaveCount(0);
  await expect(active(page)).toHaveAttribute("data-gb-node", "c5");
  await page.locator('[data-gb-context="c3"]').click({ button: "right" });
  await expect(page.getByRole("menu")).toBeVisible();
  await expect(active(page)).toHaveAttribute("data-gb-node", "c3");
  await expect(position(page)).toHaveAttribute(
    "data-position-fen",
    "rnbqkbnr/pp1ppppp/8/2p5/4P3/2P5/PP1P1PPP/RNBQKBNR b KQkq - 0 2",
  );
  const menu = page.getByRole("menu");
  expect(
    await menu.evaluate((e) => parseFloat(getComputedStyle(e).fontSize)),
  ).toBeGreaterThanOrEqual(18);
  await page.keyboard.press("Escape");
  await expect(menu).toHaveCount(0);
});

test("cold prerender waits for native Board96 tables before exposing the editable game", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const response = await page.goto("/notation/editor");
  expect(response?.ok()).toBe(true);
  const html = await response!.text();
  expect(html).toContain("Loading analysis");
  await expect(position(page)).toHaveAttribute(
    "data-position-fen",
    "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
  );
  await expect(active(page)).toHaveAttribute("data-gb-node", "root");
  await move(page, "e2", "e4");
  await expect(active(page)).toHaveAttribute("data-gb-node", "e4");
  await expect(position(page)).toHaveAttribute(
    "data-position-fen",
    "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1",
  );
  expect(errors).toEqual([]);
});

test("deep legal alternatives keep numbered SAN and separate focus from board selection", async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, "Desktop inline-depth boundary and keyboard focus");
  await page.goto("/notation/editor");
  await move(page, "e2", "e4");
  await move(page, "c7", "c5");
  await move(page, "c2", "c3");
  await move(page, "g8", "f6");
  const knight = (await active(page).getAttribute("data-gb-node"))!;
  await expect(active(page)).toHaveAttribute("data-gb-node", /^move-/);
  await move(page, "d2", "d4");
  await page.getByRole("button", { name: "Previous move", exact: true }).click();
  await expect(active(page)).toHaveAttribute("data-gb-node", knight);
  await move(page, "f1", "c4");
  const bishop = (await active(page).getAttribute("data-gb-node"))!;
  const fen = "rnbqkb1r/pp1ppppp/5n2/2p5/2B1P3/2P5/PP1P1PPP/RNBQK1NR b KQkq - 2 3";
  await expect(position(page)).toHaveAttribute("data-position-fen", fen);
  await active(page).click({ button: "right" });
  await page.getByRole("menuitem", { name: "Annotate move" }).click();
  await page.getByLabel("Annotation", { exact: true }).selectOption("!?");
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(active(page)).toContainText("Bc4!?");
  await active(page).click({ button: "right" });
  await page.getByRole("menuitem", { name: "Delete variation" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Delete variation" }).click();
  await expect(active(page)).toHaveAttribute("data-gb-node", knight);
  await page.getByRole("button", { name: "Undo edit" }).click();
  await expect(active(page)).toHaveAttribute("data-gb-node", bishop);
  await expect(position(page)).toHaveAttribute("data-position-fen", fen);
  await page.getByRole("button", { name: "Main line", exact: true }).click();
  const boundary = page.getByRole("button", { name: /Expand variation, Variation .*2\.\.\. Nf6/ });
  await expect(boundary).toBeVisible();
  await expect(boundary).toContainText("2… Nf6");
  await expect(boundary).not.toContainText("Variation");
  const before = await position(page).getAttribute("data-position-fen");
  await boundary.click();
  const moved = page.locator(`[data-gb-node="${knight}"]`);
  await expect(moved).toBeFocused();
  await expect(position(page)).toHaveAttribute("data-position-fen", before!);
  await page.keyboard.press("Enter");
  await expect(active(page)).toHaveAttribute("data-gb-node", knight);
  await expect(position(page)).toHaveAttribute(
    "data-position-fen",
    "rnbqkb1r/pp1ppppp/5n2/2p5/4P3/2P5/PP1P1PPP/RNBQKBNR w KQkq - 1 3",
  );
  await page.getByRole("button", { name: "Main line", exact: true }).click();
  await page.getByRole("button", { name: "8. c3", exact: true }).click();
  await expect(active(page)).toHaveAttribute("data-gb-node", "c3main");
  await expect(position(page)).toHaveAttribute(
    "data-position-fen",
    "r1bqk2r/2p1bppp/p1np1n2/1p2p3/4P3/1BP2N2/PP1P1PPP/RNBQR1K1 b kq - 0 8",
  );
});

test("authored RTL comments isolate mixed SAN and remain reachable in compact notation", async ({
  page,
  isMobile,
}) => {
  await page.goto("/notation/editor");
  await move(page, "e2", "e4");
  const comment = "שלום, מהלך חשוב 1.e4! — מרכז חזק. ".repeat(12);
  if (isMobile) await page.getByRole("button", { name: /Actions for/ }).click();
  else await active(page).click({ button: "right" });
  await page
    .getByRole(isMobile ? "button" : "menuitem", { name: "Edit comment", exact: true })
    .click();
  await page.getByRole("textbox", { name: "Comment" }).fill(comment);
  await page.getByRole("button", { name: "Save", exact: true }).click();
  const text = page.locator(".gb-mobile-comment,.gb-score-comment").filter({ hasText: "שלום" });
  await expect(text).toBeVisible();
  await expect(text).toHaveAttribute("dir", "auto");
  expect(await text.evaluate((e) => getComputedStyle(e).direction)).toBe("rtl");
  await page.getByRole("button", { name: "Display settings" }).click();
  await page.getByRole("button", { name: "Move context" }).click();
  await page.getByRole("button", { name: "Display settings" }).click();
  const context = page.getByRole("region", { name: "Move context" }).locator("p");
  await expect(context).toHaveAttribute("dir", "auto");
  expect(await context.evaluate((e) => getComputedStyle(e).direction)).toBe("rtl");
  await page.evaluate(() => {
    document.documentElement.dir = "rtl";
  });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    await page.evaluate(() => document.documentElement.clientWidth),
  );
  await expect(active(page)).toHaveAttribute("data-gb-node", "e4");
});
