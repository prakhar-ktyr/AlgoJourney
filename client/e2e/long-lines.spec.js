import { test, expect } from "@playwright/test";

test.describe("Long Lines on a Phone", () => {
  test.use({ viewport: { width: 375, height: 812 } });

  const pageWidth = (page) => page.evaluate(() => document.documentElement.scrollWidth);

  test("a long formula scrolls and the page stays as wide as the screen", async ({ page }) => {
    await page.goto("/tutorials/theory-of-computation/toc-utm");
    const formulas = page.locator(".katex-display");
    await expect(formulas.first()).toBeVisible();

    const hiddenWidths = await formulas.evaluateAll((all) =>
      all.map((formula) => formula.scrollWidth - formula.clientWidth),
    );
    expect(Math.max(...hiddenWidths)).toBeGreaterThan(0);
    expect(await pageWidth(page)).toBe(375);
  });

  test("inline code that's too long for one line wraps", async ({ page }) => {
    await page.goto("/tutorials/nodejs/nodejs-mongodb");
    const url = page.locator("code", { hasText: "mongodb+srv://user:password@" }).first();
    await expect(url).toBeVisible();

    expect(await url.evaluate((code) => code.getClientRects().length)).toBeGreaterThan(1);
    expect(await pageWidth(page)).toBe(375);
  });
});
