import { describe, it, expect } from "vitest";
import STRIVERS_SHEET from "./striversSheet";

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
