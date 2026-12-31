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
  await move(page, "c7", "c5");
  await expect(active(page)).toHaveAttribute("data-gb-node", "c5");
  await page.getByRole("button", { name: /Actions for/ }).click();
  await expect(page.getByRole("button", { name: "Promote variation" })).toBeVisible();
  await expect(page.getByRole("region", { name: "Move context" })).toBeVisible();
});
