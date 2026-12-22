import { test, expect } from "@playwright/test";

test.describe("Collapsible Blocks", () => {
  // The answer to the lesson's first exercise.
  const answer = (page) => page.locator("details", { hasText: "Privileged instructions:" });

  test.beforeEach(async ({ page }) => {
    await page.goto("/tutorials/operating-systems/os-what-is-os");
  });

  test("an answer stays hidden until it's opened", async ({ page }) => {
    const text = answer(page).getByText("Privileged instructions:");
    await expect(answer(page)).toHaveCount(1);
    await expect(text).toBeHidden();

    await answer(page).locator("summary").click();
    await expect(text).toBeVisible();
  });

  test("an answer that ends in a list doesn't hide the exercise after it", async ({ page }) => {
    await expect(page.getByText("Exercise 2:")).toBeVisible();
    await expect(answer(page)).not.toContainText("Exercise 2:");
  });
});
