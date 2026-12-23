import { describe, it, expect } from "vitest";
import {
  SUPPORTED_LANGUAGES,
  loadProblemResource,
  resolveResource,
  __buildResource,
  __parseHeading,
} from "./problemResources";
import { COURSES } from "./courses";
import { parseFrontmatter } from "../lib/frontmatter";
import { deadLinks } from "../test/deadLinks";
import { markdownProblems } from "../test/markdownProblems";

const md = (...lines) => [...lines, ""].join("\n");

describe("code blocks and solutions", () => {
  it("does not start a section at a ## line inside a code block", () => {
    const resource = __buildResource(
      md(
        "## Approach",
        "",
        "```python",
        "## not a heading",
        "```",
        "",
        "````markdown",
        "```cpp",
        "## nested, still code",
        "```",
        "````",
        "",
        "Still the approach.",
        "",
        "## Solution",
        "",
        "```python",
        "## also not a heading",
        "```",
      ),
      "./resources/fenced.md",
    );
    expect(resource.approach).toContain("## not a heading");
    expect(resource.approach).toContain("## nested, still code");
    expect(resource.approach).toContain("Still the approach.");
    expect(resource.solutions).toHaveLength(1);
    expect(resource.solutions[0].code.Python).toBe("## also not a heading");
  });

  it("reports text under a ## Solution heading that the page will not show", () => {
    const resource = __buildResource(
      md(
        "## Solution",
        "",
        "Time: O(n)",
        "",
        "Explained here.",
        "",
        "```cpp",
        "// first",
        "```",
        "",
        "```cpp",
        "// second",
        "```",
        "",
        "```text",
        "plain notes",
        "```",
      ),
      "./resources/unshown.md",
    );
    const [solution] = resource.solutions;
    expect(solution.complexity).toEqual({ time: "O(n)" });
    expect(solution.code).toEqual({ "C++": "// second" });
    expect(solution.unshown).toContain("Explained here.");
    expect(solution.unshown).toContain("// first");
    expect(solution.unshown).toContain("plain notes");
  });
});

describe("per-language sections", () => {
  it("shows a language section below the shared one instead of hiding it", () => {
    const resource = __buildResource(
      md("## Approach", "", "Shared idea.", "", "## Approach (C++)", "", "C++ syntax."),
      "./resources/layered.md",
    );
    expect(resolveResource(resource, "C++").approach).toEqual({
      shared: "Shared idea.",
      specific: "C++ syntax.",
    });
    expect(resolveResource(resource, "Python").approach).toEqual({
      shared: "Shared idea.",
      specific: null,
    });
  });

  it("shows a `(Lang, replace)` section instead of the shared one", () => {
    const resource = __buildResource(
      md("## Overview", "", "Multiply A and B.", "", "## Overview (Java, replace)", "", "Print S."),
      "./resources/replace.md",
    );
    expect(resolveResource(resource, "Java").intro).toEqual({
      shared: null,
      specific: "Print S.",
    });
    expect(resolveResource(resource, "C++").intro).toEqual({
      shared: "Multiply A and B.",
      specific: null,
    });
  });

  it("shows a language section on its own when there is no shared one", () => {
    const resource = __buildResource(
      md("## Approach (Python)", "", "Python only."),
      "./resources/only.md",
    );
    expect(resolveResource(resource, "Python").approach).toEqual({
      shared: null,
      specific: "Python only.",
    });
    expect(resolveResource(resource, "C++").approach).toEqual({ shared: null, specific: null });
  });

  it("lets a language's Time/Space take over and adds its explanation below", () => {
    const resource = __buildResource(
      md(
        "## Complexity",
        "",
        "Time: O(n)",
        "Space: O(1)",
        "",
        "One pass.",
        "",
        "## Complexity (Python)",
        "",
        "Space: O(n)",
        "",
        "Slicing copies the list.",
      ),
      "./resources/complexity-layered.md",
    );
    expect(resolveResource(resource, "Python").complexity).toEqual({
      time: "O(n)",
      space: "O(n)",
      body: { shared: "One pass.", specific: "Slicing copies the list." },
    });
    expect(resolveResource(resource, "Java").complexity).toEqual({
      time: "O(n)",
      space: "O(1)",
      body: { shared: "One pass.", specific: null },
    });
  });

  it("hides the shared Complexity explanation for a replacing section without one", () => {
    const resource = __buildResource(
      md(
        "## Complexity",
        "",
        "Time: O(n)",
        "",
        "One pass.",
        "",
        "## Complexity (Java, replace)",
        "",
        "Time: O(1)",
      ),
      "./resources/complexity-replace.md",
    );
    expect(resolveResource(resource, "Java").complexity).toEqual({
      time: "O(1)",
      space: null,
      body: { shared: null, specific: null },
    });
  });

  it("reads language suffixes with any spacing, case or alias", () => {
    expect(__parseHeading("Approach (cpp,Replace)")).toEqual({
      title: "Approach",
      name: "approach",
      lang: "C++",
      replace: true,
    });
    expect(__parseHeading(" Overview ( Java ) ")).toEqual({
      title: "Overview",
      name: "overview",
      lang: "Java",
      replace: false,
    });
  });

  it("does not treat other text in parentheses as a language section", () => {
    const resource = __buildResource(
      md("## Approach (Optimal)", "", "x", "", "## Approach (Java, later)", "", "y"),
      "./resources/not-a-language.md",
    );
    expect(resource.languages).toEqual({});
  });
});

describe("concepts", () => {
  it("prefers the ## Concepts section over the frontmatter list", () => {
    const resource = __buildResource(
      md(
        "---",
        "concepts:",
        "  - Short label",
        "---",
        "",
        "## Concepts",
        "",
        "- **Detailed:** why",
      ),
      "./resources/concepts.md",
    );
    expect(resource.concepts).toBe("- **Detailed:** why");
  });

  it("falls back to the frontmatter list when there is no ## Concepts section", () => {
    const resource = __buildResource(
      md(
        "---",
        "concepts:",
        "  - Two pointers",
        "  - Sliding window",
        "---",
        "",
        "## Overview",
        "",
        "Hi.",
      ),
      "./resources/concepts-fallback.md",
    );
    expect(resource.concepts).toBe("- Two pointers\n- Sliding window");
  });
});

describe("authored notes", () => {
  const notes = import.meta.glob("./resources/**/*.md", {
    query: "?raw",
    import: "default",
    eager: true,
  });
  // The sections the problem page shows. Solution has no per-language form.
  const isShown = (headingText) => {
    const { name, lang } = __parseHeading(headingText);
    return (
      ["overview", "approach", "concepts", "complexity"].includes(name) ||
      (/^solution\b/.test(name) && !lang)
    );
  };

  // Markdown outside fenced code blocks, so `## ` inside code is not mistaken for a heading.
  const prose = (raw) =>
    raw
      .replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n?/, "")
      .split(/\r?\n/)
      .reduce(
        (acc, line) => {
          if (/^```/.test(line)) acc.inFence = !acc.inFence;
          else if (!acc.inFence) acc.lines.push(line);
          return acc;
        },
        { inFence: false, lines: [] },
      ).lines;

  it("uses only ## headings that the problem page shows", () => {
    const hidden = [];
    for (const [path, raw] of Object.entries(notes)) {
      if (path.endsWith("AUTHORING.md")) continue;
      for (const line of prose(raw)) {
        const heading = line.match(/^##\s+(.+)$/);
        if (heading && !isShown(heading[1])) hidden.push(`${path}: ${line}`);
      }
    }
    expect(hidden).toEqual([]);
  });

  it("puts no text before the first ## heading, where it would never be shown", () => {
    const hidden = [];
    for (const [path, raw] of Object.entries(notes)) {
      if (path.endsWith("AUTHORING.md")) continue;
      const lines = prose(raw);
      const first = lines.findIndex((line) => /^##\s+/.test(line));
      const before = (first === -1 ? lines : lines.slice(0, first)).join("").trim();
      if (raw.trim() && before) hidden.push(path);
    }
    expect(hidden).toEqual([]);
  });

  // Notes that have been written; empty placeholders are skipped.
  const authored = Object.entries(notes)
    .filter(([path]) => !path.endsWith("AUTHORING.md"))
    .map(([path, raw]) => ({ path, raw, resource: __buildResource(raw, path) }))
    .filter(({ resource }) => resource);
  const solutionName = (solution, index) => solution.title ?? `solution ${index + 1}`;

  it("are what the problem pages load, while a blank note stays unloaded", async () => {
    for (const [path, raw] of Object.entries(notes)) {
      if (path.endsWith("AUTHORING.md")) continue;
      const resource = __buildResource(raw, path);
      const slug = resource?.slug ?? path.match(/([^/]+)\.md$/)[1];
      expect(await loadProblemResource(slug), path).toEqual(resource);
    }
    expect(loadProblemResource("no-such-problem")).toBeNull();
  });

  it("puts nothing under ## Solution except Time/Space lines and code", () => {
    const unshown = authored.flatMap(({ path, resource }) =>
      resource.solutions.flatMap((solution, index) =>
        solution.unshown
          ? [`${path} (${solutionName(solution, index)}): ${solution.unshown.slice(0, 80)}`]
          : [],
      ),
    );
    expect(unshown).toEqual([]);
  });

  it("has code in all four languages for every solution", () => {
    const missing = authored.flatMap(({ path, resource }) =>
      resource.solutions.flatMap((solution, index) => {
        const langs = SUPPORTED_LANGUAGES.filter((lang) => !solution.code[lang]);
        return langs.length ? [`${path} (${solutionName(solution, index)}): ${langs}`] : [];
      }),
    );
    expect(missing).toEqual([]);
  });

  it("contains only Markdown that the page can show", () => {
    const problems = authored.flatMap(({ path, raw }) =>
      markdownProblems(raw).map((problem) => `${path}: ${problem}`),
    );
    expect(problems).toEqual([]);
  });

  it("links only to pages that exist", () => {
    const dead = authored.flatMap(({ path, raw }) =>
      deadLinks(raw).map((href) => `${path}: ${href}`),
    );
    expect(dead).toEqual([]);
  });

  it("uses only the frontmatter fields the page reads", () => {
    // `id` is a leftover in notes written before slugs replaced numeric ids. Nothing reads it;
    // drop it from this list once those notes are brought up to the authoring standard.
    const known = new Set(["time", "space", "slug", "concepts", "tutorials", "id"]);
    const unknown = authored.flatMap(({ path, raw }) =>
      Object.keys(parseFrontmatter(raw).meta)
        .filter((key) => !known.has(key))
        .map((key) => `${path}: ${key}`),
    );
    expect(unknown).toEqual([]);
  });

  it("links only to tutorial lessons that exist", () => {
    const broken = authored.flatMap(({ path, raw, resource }) => {
      const listed = parseFrontmatter(raw).meta.tutorials;
      const unread = Array.isArray(listed) && listed.length !== resource.tutorials.length;
      const missing = resource.tutorials.filter(
        ({ courseSlug, lessonSlug }) =>
          !COURSES[courseSlug]?.lessons?.some((lesson) => lesson.slug === lessonSlug),
      );
      return [
        ...(unread ? [`${path}: an entry is not in course-slug/lesson-slug form`] : []),
        ...missing.map(({ courseSlug, lessonSlug }) => `${path}: ${courseSlug}/${lessonSlug}`),
      ];
    });
    expect(broken).toEqual([]);
  });
});

describe("buildResource", () => {
  it("treats a file without sections as a note that isn't written yet", () => {
    const frontmatter = md("---", "tutorials:", "  - dsa/dsa-home", "---");
    for (const raw of ["", frontmatter, "Text without a heading."]) {
      expect(__buildResource(raw, "./resources/blank.md")).toBeNull();
    }
    expect(__buildResource(md("## Overview", "", "Text."), "./resources/note.md")).not.toBeNull();
  });

  it("takes the slug from the filename, unless the frontmatter has one", () => {
    const path = "./resources/01-learn-the-basics/while-loops.md";
    expect(__buildResource(md("## Overview", "", "Text."), path).slug).toBe("while-loops");
    const named = md("---", "slug: loops", "---", "## Overview", "", "Text.");
    expect(__buildResource(named, path).slug).toBe("loops");
  });

  it("collects multiple ## Solution sections into an ordered array", () => {
    const md = [
      "## Solution: Brute Force",
      "",
      "```cpp",
      "// O(n^2)",
      "```",
      "",
      "## Solution: Optimized",
      "",
      "```cpp",
      "// O(n log n)",
      "```",
      "",
      "```python",
      "# optimized py",
      "```",
      "",
    ].join("\n");

    const resource = __buildResource(md, "./resources/multi.md");
    expect(resource).not.toBeNull();
    expect(resource.solutions).toHaveLength(2);
    expect(resource.solutions[0].title).toBe("Brute Force");
    expect(resource.solutions[0].code["C++"]).toContain("O(n^2)");
    expect(resource.solutions[1].title).toBe("Optimized");
    expect(resource.solutions[1].code["C++"]).toContain("O(n log n)");
    expect(resource.solutions[1].code.Python).toContain("optimized py");
  });

  it("preserves the legacy single ## Solution shape (title null)", () => {
    const md = ["## Solution", "", "```cpp", "// only one", "```", ""].join("\n");

    const resource = __buildResource(md, "./resources/legacy.md");
    expect(resource.solutions).toHaveLength(1);
    expect(resource.solutions[0].title).toBeNull();
    expect(resource.solutions[0].code["C++"]).toContain("only one");
  });

  it("accepts `:` and `-` separators for solution labels", () => {
    const md = [
      "## Solution - Two Pointers",
      "",
      "```cpp",
      "// a",
      "```",
      "",
      "## Solution: Hash Map",
      "",
      "```cpp",
      "// b",
      "```",
      "",
    ].join("\n");

    const resource = __buildResource(md, "./resources/sep.md");
    expect(resource.solutions.map((s) => s.title)).toEqual(["Two Pointers", "Hash Map"]);
  });

  it("parses per-solution Time/Space declared above the code fence", () => {
    const md = [
      "## Solution: Brute Force",
      "Time: O(n^2)",
      "Space: O(1)",
      "",
      "```cpp",
      "// brute",
      "```",
      "",
      "## Solution: Optimized",
      "Time: O(n log n)",
      "",
      "```cpp",
      "// opt",
      "```",
      "",
      "## Solution: Plain",
      "",
      "```cpp",
      "// no complexity",
      "```",
      "",
    ].join("\n");

    const resource = __buildResource(md, "./resources/complexity.md");
    expect(resource.solutions[0].complexity).toEqual({ time: "O(n^2)", space: "O(1)" });
    expect(resource.solutions[0].code["C++"]).toBe("// brute");
    expect(resource.solutions[1].complexity).toEqual({ time: "O(n log n)" });
    expect(resource.solutions[1].code["C++"]).toBe("// opt");
    // The third solution has no Time/Space lines — complexity is null and the
    // code block is unaffected.
    expect(resource.solutions[2].complexity).toBeNull();
    expect(resource.solutions[2].code["C++"]).toBe("// no complexity");
    // Time/Space lines are read, not reported as text the page drops.
    expect(resource.solutions.map((solution) => solution.unshown)).toEqual([null, null, null]);
  });

  it("preserves explanatory prose in a global Complexity section", () => {
    const md = [
      "## Complexity",
      "",
      "Time: O(log n)",
      "Space: O(1)",
      "",
      "Track the smaller number.",
      "",
      "$$m_{t+2} \\le \\frac{m_t}{2}$$",
      "",
    ].join("\n");

    const resource = __buildResource(md, "./resources/complexity-body.md");
    expect(resource.complexity).toEqual({
      time: "O(log n)",
      space: "O(1)",
      body: ["Track the smaller number.", "", "$$m_{t+2} \\le \\frac{m_t}{2}$$"].join("\n"),
    });
  });
});
