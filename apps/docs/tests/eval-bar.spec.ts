import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

// The docs example renders the built package export and hydrates a controlled consumer.
test("evaluation bar uses accessible static values, stable layout, physical orientation and honest unknown state", async ({
  page,
}, info) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error" && /hydrat/i.test(message.text())) errors.push(message.text());
  });
  await page.goto("/eval-bar");
  const v = page.getByTestId("vertical").getByRole("img");
  const h = page.getByTestId("horizontal").getByRole("img");
  await expect(v).toHaveAccessibleName("White advantage: 1 pawn");
  await expect(h).toHaveAccessibleName("White advantage: 1 pawn");
  await expect(page.getByTestId("decorative").getByRole("img")).toHaveCount(0);
  await expect(
    page.locator(".gigaboard-eval-bar[aria-live],.gigaboard-eval-bar[tabindex]"),
  ).toHaveCount(0);
  const vb = await v.boundingBox();
  const hb = await h.boundingBox();
  expect(vb?.height ?? 0).toBeGreaterThan(100);
  expect(hb?.width ?? 0).toBeGreaterThan(150);
  expect((hb?.x ?? 0) + (hb?.width ?? 0)).toBeLessThanOrEqual(
    (page.viewportSize()?.width ?? 0) + 1,
  );

  await page.getByRole("button", { name: "Black +2.0" }).click();
  await expect(v).toHaveAccessibleName("Black advantage: 2 pawns");
  await expect(v).toHaveAttribute("data-white-share", "0.25");
  expect(await v.boundingBox()).toEqual(vb);
  expect(await h.boundingBox()).toEqual(hb);
  await page.getByRole("button", { name: "Flip orientation" }).click();
  await expect(v).toHaveAttribute("data-eval-orientation", "black");
  await expect(v.locator('[data-eval-color="white"]')).toHaveCSS("transform-origin", / 0px$/);
  await page.getByRole("button", { name: "Toggle RTL" }).click();
  await expect(h).toHaveAttribute("data-eval-orientation", "black");
  const hWhite = h.locator('[data-eval-color="white"]');
  // Right is physical even under RTL; coordinate measured in the element's box.
  const origin = await hWhite.evaluate((node) => getComputedStyle(node).transformOrigin);
  expect(parseFloat(origin)).toBeGreaterThan(150);
  await page.getByRole("button", { name: "Black mate in 3" }).click();
  await expect(v).toHaveAccessibleName("Black mates in 3 moves");
  await expect(v).toHaveAttribute("data-white-share", "0");
  await page.screenshot({ path: info.outputPath("evaluation-mate.png") });
  await page.getByRole("button", { name: "Unavailable" }).click();
  await expect(v).toHaveAccessibleName("Evaluation unavailable");
  await expect(v).toHaveAttribute("data-eval-state", "unknown");
  await expect(v.locator(".gigaboard-eval-bar__label")).toHaveText("—");
  await expect(v).not.toContainText("#3");
  const unavailableBounds = await v.boundingBox();
  expect(unavailableBounds?.width).toBe(vb?.width);
  expect(unavailableBounds?.height).toBe(vb?.height);
  await page.getByRole("button", { name: "Equal" }).click();
  await expect(v).toHaveAccessibleName("Equal position");
  await expect(v.locator(".gigaboard-eval-bar__label")).toHaveText("0.0");
  await page.screenshot({ path: info.outputPath("evaluation-equal.png") });
  const report = await new AxeBuilder({ page })
    .include(".gigaboard-eval-bar")
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  expect(report.violations).toEqual([]);
  expect(errors).toEqual([]);
});

test("evaluation motion honors reduced motion and forced-color contrast", async ({
  page,
  browserName,
}, info) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/eval-bar");
  const v = page.getByTestId("vertical").getByRole("img");
  await expect(v.locator('[data-eval-color="white"]')).toHaveCSS("transition-duration", "0s");
  if (browserName === "chromium") {
    await page.emulateMedia({ forcedColors: "active" });
    const colors = await v.evaluate((node) => {
      const w = node.querySelector('[data-eval-color="white"]');
      const b = node.querySelector('[data-eval-color="black"]');
      return {
        white: w ? getComputedStyle(w).backgroundColor : "",
        black: b ? getComputedStyle(b).backgroundColor : "",
      };
    });
    expect(colors.white).not.toBe(colors.black);
    await page.getByRole("button", { name: "Unavailable" }).click();
    await expect(v).toHaveAccessibleName("Evaluation unavailable");
    await page.screenshot({ path: info.outputPath("evaluation-forced-colors.png") });
  }
});
