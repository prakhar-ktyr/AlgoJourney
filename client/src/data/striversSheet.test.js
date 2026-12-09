import { describe, it, expect } from "vitest";
import STRIVERS_SHEET from "./striversSheet";
import { __buildResource } from "./problemResources";
import { problemSlug, slugify } from "../lib/slugify";

const SHORTENER_HOSTS = new Set(["bit.ly", "tinyurl.com", "goo.gl", "t.co", "rb.gy", "is.gd"]);

// Query params some links genuinely need: YouTube video id, LeetCode login redirect target.
const REQUIRED_PARAMS = new Set(["v", "next"]);

const links = STRIVERS_SHEET.flatMap((step) =>
  step.subSteps.flatMap((sub) =>
    sub.problems.flatMap((problem) =>
      Object.entries(problem)
        .filter(([key, value]) => key.endsWith("Link") && value)
        .flatMap(([key, value]) =>
          (typeof value === "string" ? [value] : Object.values(value)).map((url) => ({
            title: problem.title,
            key,
            url,
          })),
        ),
    ),
  ),
);

const problems = STRIVERS_SHEET.flatMap((step) =>
  step.subSteps.flatMap((sub) =>
    sub.problems.map((problem) => ({
      title: problem.title,
      slug: problemSlug(problem),
      folder: `${String(step.stepNo).padStart(2, "0")}-${slugify(step.stepTitle)}`,
    })),
  ),
);

// Every notes file, empty placeholders included, with the slug the page looks it up by.
const noteFiles = Object.entries(
  import.meta.glob("./resources/**/*.md", { query: "?raw", import: "default", eager: true }),
)
  .filter(([path]) => !path.endsWith("/AUTHORING.md"))
  .map(([path, raw]) => ({
    path,
    folder: path.split("/").at(-2),
    slug: __buildResource(raw, path)?.slug ?? path.match(/\/([^/]+)\.md$/)[1],
  }));

describe("Striver's sheet problems", () => {
  it("have distinct titles, so no two share a notes page or a progress checkbox", () => {
    const titleBySlug = new Map();
    const clashes = [];
    for (const { title, slug } of problems) {
      if (titleBySlug.has(slug)) clashes.push(`${titleBySlug.get(slug)} / ${title}`);
      titleBySlug.set(slug, title);
    }
    expect(clashes).toEqual([]);
  });

  it("each have a notes file in their step's folder", () => {
    const folderBySlug = new Map(noteFiles.map((file) => [file.slug, file.folder]));
    const missing = problems
      .filter(({ slug, folder }) => folderBySlug.get(slug) !== folder)
      .map(({ slug, folder }) => `resources/${folder}/${slug}.md`);
    expect(missing).toEqual([]);
  });

  it("account for every notes file, so a misnamed note cannot go unseen", () => {
    const slugs = new Set(problems.map((problem) => problem.slug));
    const strays = noteFiles.filter((file) => !slugs.has(file.slug)).map((file) => file.path);
    expect(strays).toEqual([]);
  });
});

describe("Striver's sheet links", () => {
  it("are full https URLs, not link-shortener redirects", () => {
    expect(links.length).toBeGreaterThan(0);
    const bad = links.filter(({ url }) => {
      const { protocol, hostname } = new URL(url);
      return protocol !== "https:" || SHORTENER_HOSTS.has(hostname);
    });
    expect(bad).toEqual([]);
  });

  it("carry no tracking params, listing filters or text-highlight fragments", () => {
    const bad = links.filter(({ url }) => {
      const { searchParams, hash } = new URL(url);
      return hash !== "" || [...searchParams.keys()].some((param) => !REQUIRED_PARAMS.has(param));
    });
    expect(bad).toEqual([]);
  });
});
