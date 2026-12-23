import { describe, it, expect } from "vitest";
import { parseFrontmatter } from "./frontmatter";

describe("parseFrontmatter", () => {
  it("splits a file into its fields and its body", () => {
    const text = "---\ntitle: C Pointers\nsection: Memory: the basics\n---\n\n# C Pointers\n";
    expect(parseFrontmatter(text)).toEqual({
      meta: { title: "C Pointers", section: "Memory: the basics" },
      body: "\n# C Pointers\n",
    });
  });

  it("drops the quotes around a value, but not those inside it", () => {
    const text = `---\na: "What's new"\nb: 'Say "hi"'\nc: The "main" function\n---\n`;
    expect(parseFrontmatter(text).meta).toEqual({
      a: "What's new",
      b: 'Say "hi"',
      c: 'The "main" function',
    });
  });

  it("reads a list, which ends at the next field or blank line", () => {
    const text = "---\nconcepts:\n  - Two pointers\n  - Hashing\ntime: O(n)\n  - stray\n---\nText";
    expect(parseFrontmatter(text).meta).toEqual({
      concepts: ["Two pointers", "Hashing"],
      time: "O(n)",
    });
  });

  it("reads files with Windows line endings", () => {
    expect(parseFrontmatter("---\r\ntitle: C\r\n---\r\nText\r\n")).toEqual({
      meta: { title: "C" },
      body: "Text\r\n",
    });
  });

  it("treats a file without frontmatter as body only", () => {
    const text = "Text\n\n---\n\ntitle: not a field\n\n---\n";
    expect(parseFrontmatter(text)).toEqual({ meta: {}, body: text });
  });
});
