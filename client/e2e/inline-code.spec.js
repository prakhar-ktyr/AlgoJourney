import { test, expect } from "@playwright/test";

test.describe("Inline Code — Spaces", () => {
  // The first column of this table shows source lines, and the lesson is about their indentation.
  const sourceLines = (page) =>
    page
      .getByRole("table")
      .filter({ hasText: "Tokens Emitted" })
      .locator("tbody td:first-child code");

  test.beforeEach(async ({ page }) => {
    await page.goto("/tutorials/compiler-design/cd-whitespace-comments");
    await expect(sourceLines(page).first()).toBeVisible();
  });

  test("keeps indentation", async ({ page }) => {
    // innerText is the text as displayed, so spaces the browser collapsed would be missing from it.
    const shown = await sourceLines(page).evaluateAll((codes) => codes.map((c) => c.innerText));
    expect(shown).toEqual([
      "if x > 0:",
      "    print(...)",
      "    if x > 10:",
      "        print(...)",
      "    print(...)",
      "print(...)",
    ]);
  });

  test("keeps indentation on the same line as its code on a phone", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    const lineCounts = await sourceLines(page).evaluateAll((codes) =>
      codes.map((c) => c.getClientRects().length),
    );
    expect(lineCounts).toEqual([1, 1, 1, 1, 1, 1]);
  });
});
