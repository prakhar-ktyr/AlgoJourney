import { test, expect } from "@playwright/test";

test.describe("Blocks Inside Lists and Quotes", () => {
  // A numbered list in which every item explains a mistake and shows it in a code block.
  const mistakes = (page) => page.locator("ol", { hasText: "Dangling pointer" }).locator("> li");

  // Code blocks with their highlighting, which takes the place of the plain code that's there first.
  const CODE = ".shiki-wrapper pre";

  test("numbered items keep their code, line by line", async ({ page }) => {
    await page.goto("/tutorials/c/c-pointers");
    await expect(mistakes(page)).toHaveCount(4);
    await expect(mistakes(page).locator(CODE)).toHaveCount(4, { timeout: 15000 });

    // innerText is the text as displayed, so a lost line break or indentation would be missing from it.
    const code = await mistakes(page).nth(1).locator(CODE).innerText();
    expect(code.split("\n").slice(0, 5)).toEqual([
      "int *p;",
      "{",
      "    int x = 5;",
      "    p = &x;",
      "}",
    ]);
  });

  test("code in a list item scrolls inside its block on a phone", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto("/tutorials/c/c-pointers");
    const pre = mistakes(page).first().locator(CODE);
    await expect(pre).toBeVisible({ timeout: 15000 });

    const { blockEnd, hiddenWidth } = await pre.evaluate((el) => {
      const block = el.closest(".overflow-x-auto");
      return {
        blockEnd: block.getBoundingClientRect().right,
        hiddenWidth: block.scrollWidth - block.clientWidth,
      };
    });
    expect(blockEnd).toBeLessThanOrEqual(375);
    expect(hiddenWidth).toBeGreaterThan(0);
  });

  test("a nested list is indented under its item and has its own bullets", async ({ page }) => {
    await page.goto("/tutorials/dsa/dsa-dijkstra");
    const steps = page.locator("ol", { hasText: "into the priority queue" }).first();
    await expect(steps.locator("> li")).toHaveCount(4);

    const nested = steps.locator("ul").first();
    await expect(nested).toHaveCSS("list-style-type", "disc");
    const [outerBox, nestedBox] = [
      await steps.locator("> li").first().boundingBox(),
      await nested.locator("> li").first().boundingBox(),
    ];
    expect(nestedBox.x).toBeGreaterThan(outerBox.x);
  });

  test("code in a quote isn't italic like the quote's text", async ({ page }) => {
    await page.goto("/tutorials/java/java-operators");
    const quote = page.locator("blockquote", { hasText: "compares references" });
    await expect(quote.locator("p").first()).toHaveCSS("font-style", "italic");
    await expect(quote.locator("pre")).toHaveCSS("font-style", "normal");
  });

  test("code in a note box doesn't touch the box's right edge", async ({ page }) => {
    await page.goto("/tutorials/operating-systems/os-monitors");
    const pre = page
      .locator(".border-l-4", { hasText: "In Mesa semantics" })
      .locator(CODE, { hasText: "while (buffer_is_empty)" });
    await expect(pre).toBeVisible({ timeout: 15000 });

    const gap = await pre.evaluate((el) => {
      const right = (selector) => el.closest(selector).getBoundingClientRect().right;
      return right(".border-l-4") - right(".overflow-x-auto");
    });
    expect(gap).toBeGreaterThanOrEqual(16);
  });
});
