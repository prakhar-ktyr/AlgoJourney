import { test, expect } from "@playwright/test";
import { serveSite } from "./githubPages.js";

let site;
test.beforeEach(async () => {
  site = await serveSite();
});
test.afterEach(() => site.close());

const lesson = (page, name) => page.locator("article").getByRole("heading", { name, level: 1 });
const lessonLink = (page, name) => page.locator("#course-sidebar").getByRole("link", { name });

/** How often the site was loaded, apart from 404.html's redirects. */
const pageLoads = () =>
  site.requests.filter(({ url }) => /^\/AlgoJourney\/(\?|$)/.test(url)).length;

test.describe("The Deployed Site — Pages", () => {
  test("a lesson opens by link, by navigation and with the Back button", async ({ page }) => {
    await page.goto(`${site.url}tutorials/c/c-pointers`);
    await expect(lesson(page, "C Pointers")).toBeVisible();
    await expect(page).toHaveURL(`${site.url}tutorials/c/c-pointers`);

    await page.getByRole("link", { name: "C Functions →" }).click();
    await expect(lesson(page, "C Functions")).toBeVisible();
    await page.goBack();
    await expect(lesson(page, "C Pointers")).toBeVisible();
  });

  test("a reload and Back return to the old position, although 404.html comes first", async ({
    page,
  }) => {
    const position = () => page.evaluate(() => window.scrollY);
    await page.goto(`${site.url}tutorials/c/c-pointers`);
    await expect(lesson(page, "C Pointers")).toBeVisible();
    await page.evaluate(() => window.scrollTo(0, 1500));
    await lessonLink(page, "C Functions").click();
    await expect(lesson(page, "C Functions")).toBeVisible();
    await page.evaluate(() => window.scrollTo(0, 700));

    await page.reload();
    await expect(lesson(page, "C Functions")).toBeVisible();
    await expect(page).toHaveURL(`${site.url}tutorials/c/c-functions`);
    await expect.poll(position).toBe(700);
    await page.goBack();
    await expect(lesson(page, "C Pointers")).toBeVisible();
    await expect.poll(position).toBe(1500);
  });

  test("a note opens by link and from the sheet", async ({ page }) => {
    await page.goto(`${site.url}dsa-sheet/problem/user-input-output`);
    await expect(page.getByTestId("solution-code")).toBeVisible();

    await page.getByRole("link", { name: "← Back to DSA Sheet" }).click();
    await page.getByRole("button", { name: "Step 1: Learn the basics" }).click();
    await page.getByRole("button", { name: /^Things to Know/ }).click();
    await page.getByRole("link", { name: "Open course material for If Else statements" }).click();
    await expect(page.getByRole("heading", { name: "If Else statements" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Overview" })).toBeVisible();
  });

  test("only the text of the open lesson is loaded", async ({ page }) => {
    await page.goto(`${site.url}tutorials/c/c-pointers`);
    await expect(lesson(page, "C Pointers")).toBeVisible();
    const texts = site.requests.filter(({ url }) => /\/\d\d-[^/]+\.js$/.test(url));
    expect(texts).toEqual([{ url: expect.stringContaining("-c-pointers-"), status: 200 }]);
  });
});

test.describe("The Deployed Site — After a Deploy", () => {
  test("a tab that stayed open still opens lessons", async ({ page }) => {
    await page.goto(`${site.url}tutorials/c`);
    await expect(lesson(page, "Welcome to the C Tutorial")).toBeVisible();
    site.deploy();

    await lessonLink(page, "C Variables").click();
    await expect(lesson(page, "C Variables")).toBeVisible();
    await expect(page).toHaveURL(`${site.url}tutorials/c/c-variables`);
    expect(pageLoads()).toBe(2);
  });

  for (const path of ["tutorials", "tutorials/c/c-variables"]) {
    test(`a saved page whose script is gone loads the new version: ${path}`, async ({
      page,
      context,
    }) => {
      const heading = { name: /^(All Tutorials|C Variables)$/ };
      await page.goto(site.url + path);
      await expect(page.getByRole("heading", heading)).toBeVisible();
      site.deploy();

      const newTab = await context.newPage();
      await newTab.goto(site.url + path);
      await expect(newTab.getByRole("heading", heading)).toBeVisible();
      await expect(newTab).toHaveURL(site.url + path);
      // The browser did use its saved page: that one asked for the old script.
      expect(site.requests).toContainEqual({
        url: expect.stringMatching(/\/assets\/1\/index-.+\.js$/),
        status: 404,
      });
    });
  }
});

test.describe("The Deployed Site — Files That Can't Be Loaded", () => {
  test("a lesson that's still missing after one reload shows a message", async ({ page }) => {
    site.lose(/c-variables/);
    await page.goto(`${site.url}tutorials/c`);
    await lessonLink(page, "C Variables").click();
    await expect(page.getByRole("alert")).toContainText("couldn't be loaded");
    expect(pageLoads()).toBe(2);

    // The other lessons still open, without a reload.
    await lessonLink(page, "C Constants").click();
    await expect(lesson(page, "C Constants")).toBeVisible();
    expect(pageLoads()).toBe(2);
  });

  test("a main script that's still missing after one reload shows a message", async ({ page }) => {
    site.lose(/^index-.+\.js$/);
    await page.goto(`${site.url}tutorials/c`);
    await expect(page.getByText("This page could not be loaded.")).toBeVisible();
    expect(pageLoads()).toBe(2);

    site.lose(null);
    await page.getByRole("link", { name: "Try again" }).click();
    await expect(lesson(page, "Welcome to the C Tutorial")).toBeVisible();
    await expect(page).toHaveURL(`${site.url}tutorials/c`);
  });

  test("without a connection, the page stays open and can try again", async ({ page, context }) => {
    await page.goto(`${site.url}tutorials/c`);
    await expect(lesson(page, "Welcome to the C Tutorial")).toBeVisible();
    await context.setOffline(true);
    await lessonLink(page, "C Variables").click();
    await expect(page.getByRole("alert")).toBeVisible();
    await expect(lessonLink(page, "C Variables")).toHaveAttribute("aria-current", "page");

    await context.setOffline(false);
    await page.getByRole("button", { name: "Try again" }).click();
    await expect(lesson(page, "C Variables")).toBeVisible();
  });
});
