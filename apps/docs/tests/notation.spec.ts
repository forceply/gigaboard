import AxeBuilder from "@axe-core/playwright";
import { expect, type Page, test } from "@playwright/test";

const settings = async (page: Page) =>
  page.getByRole("button", { name: "Settings", exact: true }).click();
const closeSettings = async (page: Page) =>
  page.getByRole("button", { name: "Close settings" }).click();
const selectLayout = async (page: Page, layout: string) => {
  await settings(page);
  await page.getByLabel("Layout").selectOption(layout);
  await closeSettings(page);
};
const scoreRegion = (page: Page) => page.getByRole("region", { name: "Game notation" });
async function selectNested(page: Page) {
  const score = scoreRegion(page);
  await score.getByRole("button", { name: "1. e4", exact: true }).click();
  await score.getByRole("button", { name: /Variation 1 of 1, 1... c5/ }).click();
  await score.getByRole("button", { name: /Variation 1 of 1, 2. c3/ }).click();
  const sub = score.getByRole("button", { name: "2. c3, Personal", exact: true });
  if ((await score.getAttribute("data-gb-layout")) !== "compact") await sub.click();
  await expect(sub).toHaveAttribute("aria-current", "true");
  await expect(score.locator("[aria-current=true]")).toHaveCount(1);
  if ((await score.getAttribute("data-gb-layout")) !== "compact") {
    const order = await score
      .locator("[data-gb-node]")
      .evaluateAll((nodes) => nodes.map((node) => node.getAttribute("data-gb-node")));
    expect(order.indexOf("nfc5")).toBeGreaterThanOrEqual(0);
    expect(order.indexOf("nfc5")).toBeLessThan(order.indexOf("c3"));
  }
  return sub;
}
async function checkGeometry(page: Page) {
  const geometry = await page.evaluate(() => {
    const score = document.querySelector<HTMLElement>(".gb-notation")!;
    const box = score.getBoundingClientRect();
    const tiles = score.querySelector<HTMLElement>(".gb-mobile-tiles");
    const tileBounds = tiles?.getBoundingClientRect();
    return {
      viewport: document.documentElement.clientWidth,
      body: document.documentElement.scrollWidth,
      scoreRight: box.right,
      scoreWidth: box.width,
      targets: Array.from(score.querySelectorAll("button"))
        .filter((b) => b.getBoundingClientRect().height > 0)
        .map((b) => b.getBoundingClientRect().height),
      clipped: tileBounds
        ? Array.from(tiles!.querySelectorAll("button")).some((el) => {
            const r = el.getBoundingClientRect();
            return (
              r.left < tileBounds.left - 1 ||
              r.right > tileBounds.right + 1 ||
              el.scrollWidth > el.clientWidth + 2
            );
          })
        : false,
    };
  });
  expect(geometry.body).toBeLessThanOrEqual(geometry.viewport + 2);
  expect(geometry.scoreRight).toBeLessThanOrEqual(geometry.viewport + 2);
  expect(geometry.scoreWidth).toBeGreaterThan(100);
  expect(Math.min(...geometry.targets)).toBeGreaterThanOrEqual(43.5);
  expect(geometry.clipped).toBe(false);
}

test("controlled notation: branches, keyboard, live update and semantic focus", async ({
  page,
}, info) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error" && /hydrat/i.test(m.text())) errors.push(m.text());
  });
  await page.goto("/notation");
  const score = scoreRegion(page);
  await expect(
    score.getByRole("button", { name: "Initial position", exact: true }),
  ).toHaveAttribute("aria-current", "true");
  await expect(score.locator("[aria-current=true]")).toHaveCount(1);
  await expect(score).toBeVisible();
  const isMobile = (await score.getAttribute("data-gb-layout")) === "compact";
  if (!isMobile) {
    await expect(score.locator(".gb-score-pair").first().locator(".gb-score-number")).toHaveText(
      "1.",
    );
    await expect(score.locator(".gb-score-pair").first().locator(".gb-score-white")).toHaveText(
      "e4",
    );
    await expect(score.locator(".gb-score-pair").first().locator(".gb-score-black")).toHaveText(
      "e5",
    );
  }
  await selectNested(page);
  const sub = score.getByRole("button", { name: "2. c3, Personal", exact: true });
  await settings(page);
  await page.getByText("Qualification tools", { exact: true }).click();
  await page
    .getByRole("button", { name: "Live append" })
    .evaluate((button: HTMLElement) => button.click());
  await closeSettings(page);
  await expect(sub).toHaveAttribute("aria-current", "true");
  if (!isMobile)
    await expect(score.getByRole("button", { name: "9. h3", exact: true })).toBeAttached();
  await sub.focus();
  await page.keyboard.press("Backspace");
  await expect(page.getByRole("button", { name: "Settings", exact: true })).toBeFocused();
  await expect(score.locator("[aria-live]")).toHaveCount(0);
  const report = await new AxeBuilder({ page })
    .include(".gb-notation")
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  expect(report.violations).toEqual([]);
  expect(errors).toEqual([]);
  await page.setViewportSize({ width: 320, height: 800 });
  await expect(score).toHaveAttribute("data-gb-layout", "compact");
  await expect(score.locator("[aria-current=true]")).toHaveCount(1);
  await expect(sub).toHaveAttribute("aria-current", "true");
  await settings(page);
  await page.getByRole("button", { name: "Large text" }).click();
  await closeSettings(page);
  await checkGeometry(page);
  await score.getByRole("button", { name: "Expand variation" }).click();
  await expect(score).toHaveAttribute("data-gb-full", "true");
  await expect(sub).toHaveAttribute("aria-current", "true");
  await expect(score.locator(".gb-score-variation")).toHaveCount(0);
  await checkGeometry(page);
  await page.screenshot({ path: info.outputPath("nested-live-score.png"), fullPage: true });
  await score.getByRole("button", { name: /Return to parent line/ }).click();
  await expect(
    score.getByRole("button", { name: "1... c5, Personal", exact: true }),
  ).toHaveAttribute("aria-current", "true");
});

test("responsive notation visual matrix and bounded long-score behavior", async ({
  page,
  browserName,
}, info) => {
  await page.goto("/notation");
  const score = scoreRegion(page);
  test.setTimeout(60_000);
  const cases = [
    { width: 1440, height: 900, layout: "wide" },
    { width: 1024, height: 820, layout: "paired" },
    { width: 768, height: 900, layout: "inline" },
    { width: 320, height: 800, layout: "auto" },
    { width: 390, height: 844, layout: "compact" },
    { width: 430, height: 932, layout: "auto" },
  ] as const;
  for (const c of cases) {
    await page.setViewportSize({ width: c.width, height: c.height });
    await selectLayout(page, c.layout);
    await expect(score).toBeVisible();
    if (c.width <= 430) {
      await expect(score).toHaveAttribute("data-gb-layout", "compact");
      await expect(score.locator(".gb-mobile-tiles button").first()).toHaveText(/1\.\s*e4/);
    }
    await checkGeometry(page);
    await page.screenshot({
      path: info.outputPath(`notation-${c.width}-${c.layout}-light.png`),
      fullPage: true,
    });
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await selectLayout(page, "auto");
  await score.getByRole("button", { name: "All moves" }).click();
  await checkGeometry(page);
  await page.screenshot({ path: info.outputPath("notation-mobile-full.png"), fullPage: true });
  await score.getByRole("button", { name: "Compact" }).click();
  await selectNested(page);
  await page.screenshot({ path: info.outputPath("notation-mobile-nested.png"), fullPage: true });
  await settings(page);
  await page.getByRole("button", { name: "Dark" }).click();
  await page.getByRole("button", { name: "Large text" }).click();
  await closeSettings(page);
  await page.setViewportSize({ width: 320, height: 800 });
  await expect(score).toHaveAttribute("data-gb-layout", "compact");
  await checkGeometry(page);
  expect(
    parseFloat(await score.evaluate((el) => getComputedStyle(el).fontSize)),
  ).toBeGreaterThanOrEqual(31);
  await page.screenshot({
    path: info.outputPath("notation-mobile-dark-large-text.png"),
    fullPage: true,
  });
  await page.setViewportSize({ width: 1440, height: 900 });
  await selectLayout(page, "wide");
  await checkGeometry(page);
  await page.screenshot({
    path: info.outputPath("notation-wide-dark-large-text.png"),
    fullPage: true,
  });
  await settings(page);
  await page.getByText("Qualification tools", { exact: true }).click();
  await page.getByRole("button", { name: "20k moves" }).click();
  await closeSettings(page);
  await expect(score.locator("[aria-current=true]")).toHaveCount(1);
  expect(await score.locator(".gb-score-move").count()).toBeLessThanOrEqual(96);
  await expect(score.getByRole("button", { name: "Later moves →" })).toBeEnabled();
  await score.getByRole("button", { name: "Later moves →" }).click();
  expect(await score.locator(".gb-score-move").count()).toBeLessThanOrEqual(96);
  await page.screenshot({ path: info.outputPath("notation-20k-window.png"), fullPage: true });
  await page.emulateMedia({ reducedMotion: "reduce" });
  if (browserName === "chromium") {
    await page.emulateMedia({ forcedColors: "active" });
    await settings(page);
    await page.getByText("Qualification tools", { exact: true }).click();
    await page.getByRole("button", { name: "Example", exact: true }).click();
    await closeSettings(page);
    await expect(score.locator("[aria-current=true]")).toHaveCount(1);
    await page.screenshot({ path: info.outputPath("notation-forced-colors.png"), fullPage: true });
  }
  await settings(page);
  await page.getByRole("button", { name: "Move context", exact: true }).click();
  await closeSettings(page);
  await expect(page.getByRole("region", { name: "Move context" })).toBeVisible();
  await expect(score).toBeVisible();
  await expect(page.locator(".gb-move-context [aria-current=true]")).toHaveCount(0);
});

test("explicit main-line return, optional arrival context and real mobile placement", async ({
  page,
}, info) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/notation");
  const score = scoreRegion(page);
  await selectNested(page);
  await expect(
    score.locator(".gb-score-sr-only").filter({ hasText: /^Subvariation$/ }),
  ).toBeAttached();
  await expect(score.locator(".gb-mobile-line-header")).not.toContainText("c3");
  await expect(score.locator("[data-gb-node=c3]")).toHaveAttribute("aria-current", "true");
  await settings(page);
  await page.getByRole("button", { name: "Notation below board", exact: true }).click();
  await page.getByRole("button", { name: "Move context", exact: true }).click();
  await closeSettings(page);
  const context = page.getByRole("region", { name: "Move context" });
  await expect(context.getByText("Last move", { exact: true })).toBeVisible();
  await expect(context.locator(".gb-context-last")).toContainText("2. c3");
  await expect(context.getByRole("button", { name: "Next move, 2... d5, Personal" })).toBeVisible();
  const geometry = await page.evaluate(() => [
    ...[".lab-score", ".lab-board", ".lab-context"].map(
      (s) => document.querySelector(s)!.getBoundingClientRect().top,
    ),
  ]);
  expect(geometry[0]).toBeLessThan(geometry[1]!);
  expect(geometry[1]).toBeLessThan(geometry[2]!);
  await checkGeometry(page);
  await page.screenshot({
    path: info.outputPath("mobile-above-nested-context.png"),
    fullPage: true,
  });
  await score.getByRole("button", { name: "Expand variation", exact: true }).click();
  await expect(score.locator("[data-gb-node=c3]")).toHaveAttribute("aria-current", "true");
  await score.getByRole("button", { name: "Main line", exact: true }).click();
  await expect(score.locator("[data-gb-node=e4]")).toHaveAttribute("aria-current", "true");
  const offscreen = score.getByRole("button", { name: "8. c3", exact: true });
  // Not a forced/programmatic click: actual pointer focus must not scroll the
  // old selection back between pointerdown and click.
  await offscreen.click();
  await expect(score.locator("[data-gb-node=c3main]")).toHaveAttribute("aria-current", "true");
  await expect(offscreen).toBeFocused();
  const geometryAfter = await offscreen.evaluate((el) => {
    const a = el.getBoundingClientRect(),
      b = el.closest(".gb-mobile-full")!.getBoundingClientRect();
    return { top: a.top, bottom: a.bottom, outerTop: b.top, outerBottom: b.bottom };
  });
  expect(geometryAfter.top).toBeGreaterThanOrEqual(geometryAfter.outerTop - 1);
  expect(geometryAfter.bottom).toBeLessThanOrEqual(geometryAfter.outerBottom + 1);
  // Same SAN, different board: actual sample board pawn on c3 and bishop b3
  // distinguish main-line 8.c3 from Alapin variation 2.c3.
  await expect(page.locator(".lab-board-inner")).toHaveAttribute(
    "data-fixture-fen",
    "r1bqk2r/2p1bppp/p1np1n2/1p2p3/4P3/1BP2N2/PP1P1PPP/RNBQR1K1 b kq - 0 8",
  );

  await expect(score.locator("[data-gb-node=c3]")).toHaveCount(0);
  await expect(context.locator(".gb-context-last")).toContainText("8. c3");
  await page.screenshot({ path: info.outputPath("mobile-main-eight-c3.png"), fullPage: true });
  await page.setViewportSize({ width: 320, height: 800 });
  await settings(page);
  await page.getByRole("button", { name: "Large text", exact: true }).click();
  await closeSettings(page);
  await expect(score.locator("[data-gb-node=c3main]")).toHaveAttribute("aria-current", "true");
  await expect
    .poll(async () =>
      offscreen.evaluate((el) => {
        const a = el.getBoundingClientRect(),
          b = el.closest(".gb-mobile-full")!.getBoundingClientRect();
        return a.top >= b.top - 1 && a.bottom <= b.bottom + 1;
      }),
    )
    .toBe(true);
  await checkGeometry(page);
  await page.screenshot({ path: info.outputPath("mobile-main-eight-c3-200.png"), fullPage: true });
  await settings(page);
  await page.getByRole("button", { name: "Large text", exact: true }).click();
  await closeSettings(page);
  await page.setViewportSize({ width: 390, height: 844 });

  await settings(page);
  await page.getByRole("button", { name: "Move context", exact: true }).click();
  await page.getByRole("button", { name: "Notation above board", exact: true }).click();
  await page.getByText("Qualification tools", { exact: true }).click();
  await page.getByRole("button", { name: "Black start", exact: true }).click();
  await closeSettings(page);
  await expect(context).toHaveCount(0);
  await expect(score.getByRole("button", { name: "37... Kh8", exact: true })).toBeVisible();
  await score.getByRole("button", { name: "37... Kh8", exact: true }).click();
  await expect(score.locator("[data-gb-node=black-kh8]")).toHaveAttribute("aria-current", "true");
  await checkGeometry(page);
  await page.screenshot({ path: info.outputPath("mobile-black-start.png"), fullPage: true });
});
