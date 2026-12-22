import { describe, it, expect } from "vitest";
import { deadLinks } from "./deadLinks";

describe("deadLinks", () => {
  it("accepts links to the site's pages and to other sites", () => {
    const links = [
      "[Course](/tutorials/c)",
      "[Lesson](/tutorials/c/c-intro)",
      "[Problem](/dsa-sheet/problem/pattern-1)",
      "[Sheet](/dsa-sheet)",
      "[Other site](https://example.com)",
      "[Placeholder](#)",
    ];
    expect(deadLinks(links.join(" "))).toEqual([]);
  });

  it("finds links to files, relative links and pages that don't exist", () => {
    const hrefs = [
      "02-c-intro.md",
      "c-intro",
      "./c-intro",
      "/courses/c/c-intro",
      "/tutorials/c/no-such-lesson",
      "/dsa-sheet/problem/no-such-problem",
    ];
    expect(deadLinks(hrefs.map((href) => `[Next →](${href})`).join("\n"))).toEqual(hrefs);
  });

  it("ignores code and formulas", () => {
    expect(deadLinks("`a[0](x)` and $[g \\circ f](x)$\n\n```js\nhandlers[op](a);\n```")).toEqual(
      [],
    );
  });
});
