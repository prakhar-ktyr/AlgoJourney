import { test, expect } from "@playwright/test";

const lesson = (page, name) => page.locator("article").getByRole("heading", { name, level: 1 });
const openFromSidebar = (page, name) =>
  page.locator("#course-sidebar").getByRole("link", { name, exact: true }).click();

const position = (page) => page.evaluate(() => window.scrollY);
const scrollTo = (page, y) => page.evaluate((y) => window.scrollTo(0, y), y);

test.describe("Scroll Position — Links Open a Page at Its Top", () => {
  test("Next at the end of a lesson", async ({ page }) => {
    await page.goto("/tutorials/c/c-pointers");
    await expect(lesson(page, "C Pointers")).toBeVisible();
    const next = page.getByRole("link", { name: "C Functions →" });
    await next.scrollIntoViewIfNeeded();
    expect(await position(page)).toBeGreaterThan(1000);

    await next.click();
    await expect(lesson(page, "C Functions")).toBeVisible();
    expect(await position(page)).toBe(0);
  });

  test("Next and the lesson menu in reader mode", async ({ page }) => {
    await page.goto("/tutorials/c/c-pointers");
    await expect(lesson(page, "C Pointers")).toBeVisible();
    await page.getByRole("button", { name: "Enter reader mode" }).click();
    const next = page.getByRole("link", { name: "C Functions →" });
    await next.scrollIntoViewIfNeeded();
    expect(await position(page)).toBeGreaterThan(1000);

    await next.click();
    await expect(lesson(page, "C Functions")).toBeVisible();
    expect(await position(page)).toBe(0);

    await scrollTo(page, 1000);
    await page.getByRole("button", { name: "Toggle lesson navigation" }).click();
    await page.getByRole("link", { name: "C Variables", exact: true }).click();
    await expect(lesson(page, "C Variables")).toBeVisible();
    expect(await position(page)).toBe(0);
  });

  test("a course at the end of the tutorials page", async ({ page }) => {
    await page.goto("/tutorials");
    const course = page.getByRole("link", { name: "Quantum Computing" });
    await course.scrollIntoViewIfNeeded();
    expect(await position(page)).toBeGreaterThan(500);

    await course.click();
    await expect(lesson(page, "Quantum Computing Tutorial")).toBeVisible();
    expect(await position(page)).toBe(0);
  });
});

test.describe("Scroll Position — Back Returns to the Old Position", () => {
  test("between lessons", async ({ page }) => {
    await page.goto("/tutorials/c/c-pointers");
    await expect(lesson(page, "C Pointers")).toBeVisible();
    await scrollTo(page, 1500);
    await openFromSidebar(page, "C Functions");
    await expect(lesson(page, "C Functions")).toBeVisible();
    expect(await position(page)).toBe(0);
    await scrollTo(page, 700);

    await page.goBack();
    await expect(lesson(page, "C Pointers")).toBeVisible();
    await expect.poll(() => position(page)).toBe(1500);
    await page.goForward();
    await expect(lesson(page, "C Functions")).toBeVisible();
    await expect.poll(() => position(page)).toBe(700);
  });

  test("between lessons after a visit to the DSA sheet, which has its own way to do this", async ({
    page,
  }) => {
    await page.goto("/dsa-sheet");
    await page.getByRole("link", { name: "Tutorials", exact: true }).click();
    await page.locator('a[href="/tutorials/c"]').click();
    await openFromSidebar(page, "C Pointers");
    await expect(lesson(page, "C Pointers")).toBeVisible();
    await scrollTo(page, 1500);
    await openFromSidebar(page, "C Functions");
    await expect(lesson(page, "C Functions")).toBeVisible();
    await scrollTo(page, 700);

    await page.goBack();
    await expect(lesson(page, "C Pointers")).toBeVisible();
    await expect.poll(() => position(page)).toBe(1500);
  });

  test("between the DSA sheet and a note", async ({ page }) => {
    await page.goto("/dsa-sheet");
    await page.getByRole("button", { name: "Step 1: Learn the basics" }).click();
    for (const name of ["Build-up Logical Thinking", "Know Basic Maths", "Learn Basic Recursion"]) {
      await page.getByRole("button", { name, exact: true }).click();
    }
    const note = page.getByRole("link", { name: "Open course material for Fibonacci Number" });
    await note.scrollIntoViewIfNeeded();
    const inSheet = await position(page);
    expect(inSheet).toBeGreaterThan(1000);

    await note.click();
    await expect(page.getByRole("heading", { name: "Overview" })).toBeVisible();
    expect(await position(page)).toBe(0);
    await scrollTo(page, 500);

    await page.goBack();
    await expect.poll(() => position(page)).toBe(inSheet);
    await page.goForward();
    await expect.poll(() => position(page)).toBe(500);
    await page.getByRole("link", { name: "← Back to DSA Sheet" }).click();
    await expect.poll(() => position(page)).toBe(inSheet);
  });
});

test.describe("Scroll Position — When the Site Is Loaded Again", () => {
  test("a reload returns to the old position, and so does Back after it", async ({ page }) => {
    await page.goto("/tutorials/c/c-pointers");
    await expect(lesson(page, "C Pointers")).toBeVisible();
    await scrollTo(page, 1500);
    await page.getByRole("link", { name: "AlgoJourney" }).first().click();
    await expect(page.getByLabel("Search tutorials")).toBeVisible();
    await scrollTo(page, 400);

    await page.reload();
    await expect(page.getByLabel("Search tutorials")).toBeVisible();
    await expect.poll(() => position(page)).toBe(400);
    await page.goBack();
    await expect(lesson(page, "C Pointers")).toBeVisible();
    await expect.poll(() => position(page)).toBe(1500);
  });

  test("a page that's opened by its address starts at its top", async ({ page }) => {
    await page.goto("/tutorials/c/c-pointers");
    await expect(lesson(page, "C Pointers")).toBeVisible();
    await scrollTo(page, 1500);
    await page.goto("/tutorials/c/c-functions");
    await expect(lesson(page, "C Functions")).toBeVisible();
    expect(await position(page)).toBe(0);

    await page.goBack();
    await expect(lesson(page, "C Pointers")).toBeVisible();
    await expect.poll(() => position(page)).toBe(1500);
  });
});
