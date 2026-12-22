import { describe, it, expect } from "vitest";
import { markdownProblems } from "./markdownProblems";

const problems = (...lines) => markdownProblems(lines.join("\n"));

describe("markdownProblems", () => {
  it("finds table rows that don't have as many cells as the header", () => {
    const table = ["| Code | Meaning |", "| ---- | ------- |"];
    expect(problems(...table, "| `a \\|\\| b` | or |")).toEqual([]);
    expect(problems(...table, "| `a || b` | or |")).toHaveLength(1);
  });

  it("finds HTML, but not in code", () => {
    expect(problems("Write `<br>` or ``<a href=`#`>``:", "", "```html", "<br>", "```")).toEqual([]);
    expect(problems("<0 if a<b, >0 if a>b")).toEqual([]);
    expect(problems("x<sup>2</sup> <https://example.com>")).toHaveLength(3);
  });

  it("finds collapsible blocks without a title or an end, and blocks inside each other", () => {
    const block = [":::details Answer", "- 42", "  :::"];
    expect(problems(...block, "", ...block)).toEqual([]);
    expect(problems(":::details", "42", ":::")).toHaveLength(2);
    expect(problems(":::details Answer", "42")).toHaveLength(1);
    expect(problems(":::details Outer", ...block, ":::")).toHaveLength(2);
  });
});
