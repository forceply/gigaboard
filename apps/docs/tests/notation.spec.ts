import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("controlled notation: branches, keyboard, live update and semantic focus", async ({
  page,
}, info) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error" && /hydrat/i.test(m.text())) errors.push(m.text());
  });
  await page.goto("/notation");
  const score = page.getByRole("region", { name: "Game notation" });
  await expect(score.getByRole("button", { name: /2. Nf3, Good move/ })).toHaveAttribute(
    "aria-current",
    "true",
  );
  await expect(score.locator("[aria-current=true]")).toHaveCount(1);
  const rootAlt = score.getByRole("button", { name: /Variation 1 of 1, 1. d4/ });
  if (!(await rootAlt.count()))
    await score.getByRole("button", { name: "Variations, Initial position", exact: true }).click();
  await rootAlt.click();
  await expect(rootAlt).toHaveAttribute("aria-expanded", "true");
  await expect(score.getByRole("button", { name: "1. d4, Personal", exact: true })).toBeVisible();
  const sicilian = score.getByRole("button", { name: /Variation 1 of 1, 1... c5/ });
  if (!(await sicilian.count()))
    await score.getByRole("button", { name: "Variations, 1. e4", exact: true }).click();
  await sicilian.click();
  const nested = score.getByRole("button", { name: /Variation 1 of 1, 2. c3/ });
  await nested.click();
  const sub = score.getByRole("button", { name: "2. c3, Personal", exact: true });
  if (info.project.name === "mobile") await sub.tap();
  else await sub.click();
  await expect(sub).toHaveAttribute("aria-current", "true");
  await expect(score.locator("[aria-current=true]")).toHaveCount(1);
  const y = await page.evaluate(() => scrollY);
  await page
    .getByRole("button", { name: "Live append" })
    .evaluate((button: HTMLElement) => button.click());
  await expect(score.getByRole("button", { name: "4. Ba4", exact: true })).toBeAttached();
  await expect(sub).toHaveAttribute("aria-current", "true");
  expect(await page.evaluate(() => scrollY)).toBeCloseTo(y, 0);
  await sub.focus();
  await page.keyboard.press("ArrowLeft");
  await expect(sub).not.toBeFocused();
  await page.keyboard.press("Backspace");
  await expect(page.getByLabel("Layout")).toBeFocused();
  await expect(score.locator("[aria-live]")).toHaveCount(0);
  const report = await new AxeBuilder({ page })
    .include(".gb-notation")
    .include(".gb-move-context")
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  expect(report.violations).toEqual([]);
  expect(errors).toEqual([]);
  // A selected nested line survives switching the same component to the compact
  // viewport, then 200% text. Use clientWidth, not innerWidth (which can itself
  // grow if a mobile page unexpectedly overflows).
  await page.setViewportSize({ width: 320, height: 800 });
  await expect(score).toHaveAttribute("data-gb-layout", "compact");
  await expect(score.locator("[aria-current=true]")).toHaveCount(1);
  await expect(score.getByRole("button", { name: "2. c3, Personal", exact: true })).toHaveAttribute(
    "aria-current",
    "true",
  );
  await page.getByRole("button", { name: "Large text" }).click();
  const mobileGeometry = await page.evaluate(() => ({
    client: document.documentElement.clientWidth,
    scroll: document.documentElement.scrollWidth,
  }));
  expect(mobileGeometry.client).toBe(320);
  expect(mobileGeometry.scroll).toBeLessThanOrEqual(322);
  const nestedGeometry = await score.locator("[aria-current=true]").evaluate((el) => {
    const viewport = el.closest(".gb-score-viewport")!;
    const a = el.getBoundingClientRect(),
      b = viewport.getBoundingClientRect();
    return {
      left: a.left,
      right: a.right,
      viewportLeft: b.left,
      viewportRight: b.right,
      nestedWidths: Array.from(viewport.querySelectorAll<HTMLElement>(".gb-score-variation")).map(
        (v) => ({ scroll: v.scrollWidth, client: v.clientWidth }),
      ),
    };
  });
  expect(nestedGeometry.left).toBeGreaterThanOrEqual(nestedGeometry.viewportLeft - 1);
  expect(nestedGeometry.right).toBeLessThanOrEqual(nestedGeometry.viewportRight + 1);
  for (const bounds of nestedGeometry.nestedWidths)
    expect(bounds.scroll).toBeLessThanOrEqual(bounds.client + 2);

  await page.screenshot({ path: info.outputPath("nested-live-score.png"), fullPage: true });
});

test("responsive notation visual matrix and bounded long-score behavior", async ({
  page,
  browserName,
}, info) => {
  await page.goto("/notation");
  const score = page.getByRole("region", { name: "Game notation" });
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
    await page.getByLabel("Layout").selectOption(c.layout);
    await expect(score).toBeVisible();
    if (c.width <= 430 && (c.layout === "auto" || c.layout === "compact")) {
      await expect(score).toHaveAttribute("data-gb-layout", "compact");
      await expect
        .poll(() =>
          score.locator("[aria-current=true]").evaluate((el) => {
            const scroller = el.closest("[data-gb-scroll]")!;
            const a = el.getBoundingClientRect(),
              b = scroller.getBoundingClientRect();
            return a.left >= b.left - 2 && a.right <= b.right + 2;
          }),
        )
        .toBe(true);
    }
    const layout = await page.evaluate(() => {
      const score = document.querySelector<HTMLElement>(".gb-notation")!;
      const box = score.getBoundingClientRect();
      return {
        viewport: document.documentElement.clientWidth,
        body: document.documentElement.scrollWidth,
        scoreRight: box.right,
        scoreWidth: box.width,
        targets: Array.from(score.querySelectorAll("button"))
          .filter((b) => b.getBoundingClientRect().height > 0)
          .map((b) => b.getBoundingClientRect().height),
      };
    });
    expect(layout.body).toBeLessThanOrEqual(layout.viewport + 2);
    expect(layout.scoreRight).toBeLessThanOrEqual(layout.viewport + 2);
    expect(layout.scoreWidth).toBeGreaterThan(100);
    expect(Math.min(...layout.targets)).toBeGreaterThanOrEqual(43.5);
    await page.screenshot({
      path: info.outputPath(`notation-${c.width}-${c.layout}-light.png`),
      fullPage: true,
    });
  }
  await page.getByRole("button", { name: "Dark" }).click();
  await page.getByRole("button", { name: "Large text" }).click();
  await page.setViewportSize({ width: 320, height: 800 });
  await expect(score).toHaveAttribute("data-gb-layout", "compact");
  await expect
    .poll(() =>
      score.locator("[aria-current=true]").evaluate((el) => {
        const scroller = el.closest("[data-gb-scroll]")!;
        const a = el.getBoundingClientRect(),
          b = scroller.getBoundingClientRect();
        return a.left >= b.left - 2 && a.right <= b.right + 2;
      }),
    )
    .toBe(true);
  const zoomGeometry = await page.evaluate(() => ({
    width: document.documentElement.clientWidth,
    documentWidth: document.documentElement.scrollWidth,
    font: getComputedStyle(document.querySelector(".gb-notation")!).fontSize,
  }));
  expect(zoomGeometry.documentWidth).toBeLessThanOrEqual(zoomGeometry.width + 2);
  expect(parseFloat(zoomGeometry.font)).toBeGreaterThanOrEqual(31);

  await page.screenshot({
    path: info.outputPath("notation-mobile-dark-large-text.png"),
    fullPage: true,
  });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.getByLabel("Layout").selectOption("wide");
  await page.screenshot({
    path: info.outputPath("notation-wide-dark-large-text.png"),
    fullPage: true,
  });
  await page.getByRole("button", { name: "20k moves" }).click();
  await expect(score.locator("[aria-current=true]")).toHaveCount(1);
  expect(await score.locator(".gb-score-move").count()).toBeLessThanOrEqual(96);
  await expect(score.getByRole("button", { name: "Later moves →" })).toBeEnabled();
  await score.getByRole("button", { name: "Later moves →" }).click();
  expect(await score.locator(".gb-score-move").count()).toBeLessThanOrEqual(96);
  await page.screenshot({ path: info.outputPath("notation-20k-window.png"), fullPage: true });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(score).toBeVisible();
  if (browserName === "chromium") {
    await page.emulateMedia({ forcedColors: "active" });
    await page.getByRole("button", { name: "Example", exact: true }).click();
    await expect(score.locator("[aria-current=true]")).toHaveCount(1);
    await page.screenshot({ path: info.outputPath("notation-forced-colors.png"), fullPage: true });
  }
});
