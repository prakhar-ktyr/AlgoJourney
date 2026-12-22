import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import Markdown from "./Markdown";

const renderMd = (source) =>
  render(
    <MemoryRouter>
      <Markdown source={source} />
    </MemoryRouter>,
  );

describe("Markdown", () => {
  it("renders markdown headings as heading elements", () => {
    render(
      <Markdown
        source={[
          "Intro paragraph.",
          "",
          "### What is an Array?",
          "Arrays store values in index-based order.",
        ].join("\n")}
      />,
    );

    expect(
      screen.getByRole("heading", {
        level: 3,
        name: "What is an Array?",
      }),
    ).toBeInTheDocument();
    expect(screen.queryByText("### What is an Array?")).not.toBeInTheDocument();
  });

  it("renders inline LaTeX math via KaTeX", () => {
    const { container } = render(<Markdown source={"Time: $O(\\log_{10}(n))$ is the answer."} />);
    // KaTeX wraps the formula in a `.katex` span; the literal `$` markers
    // should be stripped from the rendered output.
    expect(container.querySelector(".katex")).not.toBeNull();
    expect(container.textContent).not.toContain("$O(");
  });

  it("renders block math via $$...$$", () => {
    const { container } = render(<Markdown source={"$$E = mc^2$$"} />);
    expect(container.querySelector(".katex")).not.toBeNull();
    expect(container.textContent).not.toContain("$$");
  });

  it("keeps indentation and repeated spaces in inline code", () => {
    const { container } = render(<Markdown source={"Compare `    if x:` with `a   b`."} />);
    const spans = [...container.querySelectorAll("code")];
    expect(spans.map((code) => code.textContent)).toEqual(["    if x:", "a   b"]);
    // The spaces are always in the DOM. This class stops the browser from collapsing them on screen.
    for (const code of spans) expect(code).toHaveClass("whitespace-pre-wrap");
    // Indentation can't be separated from the word it indents by a line break.
    expect(spans[0].querySelector(".whitespace-pre").textContent).toBe("    if");
  });

  it("shows code that contains backticks when it's written between longer runs of them", () => {
    const { container } = renderMd("Write ``a`b`` or `` `name` ``, and close every ``` too.");
    const spans = [...container.querySelectorAll("code")];
    expect(spans.map((code) => code.textContent)).toEqual(["a`b", "`name`"]);
    expect(container.textContent).toContain("close every ``` too");
  });

  it("shows an escaped character as itself, without its backslash", () => {
    const { container } = renderMd(
      "\\*Not italic\\*, \\_nor this\\_, \\$5 and \\$6, but `\\n` is code.",
    );
    expect(container.textContent).toBe("*Not italic*, _nor this_, $5 and $6, but \\n is code.");
    expect(container.querySelector("em, .katex")).toBeNull();
  });

  it("leaves underscores inside words and blanks to fill in alone", () => {
    const text = "Set max_heap_size in __init__, then fill in _____ and _____.";
    const { container } = renderMd(`${text} This is _really_ italic.`);
    expect(container.textContent).toBe(`${text} This is really italic.`);
    expect([...container.querySelectorAll("em")].map((em) => em.textContent)).toEqual(["really"]);
  });

  it("doesn't end italics at an underscore or asterisk in a formula", () => {
    const { container } = renderMd("_Reduce from $A_{TM}$._ and *compare $L^*$ with $L$.*");
    const italics = [...container.querySelectorAll("em")];
    expect(italics.map((em) => em.querySelectorAll(".katex").length)).toEqual([1, 2]);
    expect(container.textContent).not.toMatch(/[$_*]/);
  });

  it("doesn't read prices as a formula", () => {
    const { container } = renderMd("It costs $5–$10 a month, or $1/$2 a day, for $n$ users.");
    expect(container.textContent).toBe("It costs $5–$10 a month, or $1/$2 a day, for n users.");
    expect(container.querySelectorAll(".katex")).toHaveLength(1);
  });

  it("accepts an escaped dollar sign in a formula", () => {
    const { container } = renderMd("The set $\\{+, \\$\\}$ has two symbols.");
    expect(container.querySelector(".katex").textContent).toBe("{+,$}");
    expect(container.textContent).toBe("The set {+,$} has two symbols.");
  });

  it("adds no empty line after a formula on its own line", () => {
    const { container } = renderMd("We get\n$$a = b$$\n$$b = c$$\nso $a = c$.");
    expect(container.querySelector("p").textContent).toBe("We get\na=bb=cso a=c.");
  });

  it("renders --- as a horizontal rule, not literal text", () => {
    const { container } = render(
      <Markdown source={["Before the break.", "", "---", "", "After the break."].join("\n")} />,
    );
    expect(container.querySelector("hr")).not.toBeNull();
    expect(container.textContent).not.toContain("---");
  });

  it("renders GitHub-style tables", () => {
    const { container } = render(
      <Markdown
        source={[
          "| Flag | Purpose |",
          "| ---- | ------- |",
          "| `-O2` | Optimize for release. |",
          "| `-g`  | Include debug info. |",
        ].join("\n")}
      />,
    );

    const table = container.querySelector("table");
    expect(table).not.toBeNull();
    expect(container.querySelectorAll("thead th")).toHaveLength(2);
    expect(container.querySelectorAll("tbody tr")).toHaveLength(2);
    expect(screen.getByRole("columnheader", { name: "Flag" })).toBeInTheDocument();
    expect(screen.getByText("Optimize for release.")).toBeInTheDocument();
    // Inline `code` inside cells is rendered as <code>.
    expect(container.querySelectorAll("tbody code").length).toBeGreaterThan(0);
    // The pipe characters should not appear as literal text.
    expect(container.textContent).not.toContain("| Flag |");
  });

  it("renders a table whose separator has fewer than three dashes per cell", () => {
    const { container } = renderMd(
      ["|  | PCA | LDA |", "|--|:-:|----|", "| Goal | a | b |"].join("\n"),
    );
    expect(container.querySelectorAll("thead th")).toHaveLength(3);
    expect(container.querySelectorAll("tbody td")).toHaveLength(3);
    expect(container.textContent).not.toContain("|");
  });

  it("shows an escaped pipe in a table cell, in code and in maths too", () => {
    const { container } = renderMd(
      ["| Op | Length |", "| --- | --- |", "| `a \\|\\| b` | $\\|w\\|$ |"].join("\n"),
    );
    const cells = container.querySelectorAll("tbody td");
    expect(cells).toHaveLength(2);
    expect(cells[0].querySelector("code").textContent).toBe("a || b");
    expect(cells[1].querySelector(".katex").textContent).toBe("∣w∣");
  });

  it("renders relative links with react-router and external links with target=_blank", () => {
    const { container } = renderMd(
      [
        "See [C++ Functions](/tutorials/cpp/cpp-functions) for details.",
        "",
        "Also visit [our docs](https://example.com).",
      ].join("\n"),
    );

    const internal = screen.getByRole("link", { name: "C++ Functions" });
    expect(internal).toHaveAttribute("href", "/tutorials/cpp/cpp-functions");
    expect(internal).not.toHaveAttribute("target");

    const external = screen.getByRole("link", { name: "our docs" });
    expect(external).toHaveAttribute("href", "https://example.com");
    expect(external).toHaveAttribute("target", "_blank");
    expect(external).toHaveAttribute("rel", expect.stringContaining("noopener"));

    expect(container.textContent).not.toContain("](");
  });

  it("renders [text](#) placeholders as plain text (no link)", () => {
    const { container } = renderMd("Coming soon: [Lambdas](#).");
    expect(container.querySelector("a")).toBeNull();
    expect(container.textContent).toContain("Coming soon: Lambdas.");
    expect(container.textContent).not.toContain("](");
  });

  it("renders blockquotes", () => {
    const { container } = renderMd("> This is a blockquote\n> spanning multiple lines.");
    const bq = container.querySelector("blockquote");
    expect(bq).not.toBeNull();
    expect(bq.textContent).toContain("This is a blockquote\nspanning multiple lines.");
    expect(bq.textContent).not.toContain(">");
  });

  it("renders GFM alerts", () => {
    const { container } = renderMd("> [!NOTE]\n> This is an important note.");
    const alertDiv = container.querySelector(".border-blue-500");
    expect(alertDiv).not.toBeNull();
    expect(screen.getByText("note")).toBeInTheDocument();
    expect(screen.getByText("This is an important note.")).toBeInTheDocument();
  });

  it("renders task list items with checkboxes", () => {
    const { container } = renderMd(["- [x] Completed task", "- [ ] Pending task"].join("\n"));
    const items = container.querySelectorAll("li");
    expect(items).toHaveLength(2);
    // No bullet markers for task lists
    expect(container.querySelector("ul").className).toContain("list-none");
    // Checked item has filled checkbox
    expect(items[0].querySelector(".bg-indigo-500")).not.toBeNull();
    expect(items[0].textContent).toContain("Completed task");
    // Unchecked item has empty checkbox
    expect(items[1].querySelector(".bg-indigo-500")).toBeNull();
    expect(items[1].textContent).toContain("Pending task");
    // Raw brackets should not appear
    expect(container.textContent).not.toContain("[x]");
    expect(container.textContent).not.toContain("[ ]");
  });

  describe("blocks inside list items", () => {
    // What a list item shows of its own, without the lists nested in it.
    const ownText = (li) => {
      const copy = li.cloneNode(true);
      copy.querySelectorAll("ol, ul").forEach((list) => list.remove());
      return copy.textContent.trim();
    };

    it.each([
      ["right after the text", ["1. First:", "   ```c", "   int *p;", "   ```", "2. Second"]],
      ["after a blank line", ["1. First:", "", "   ```c", "   int *p;", "   ```", "", "2. Second"]],
    ])("renders a code block %s", (_, lines) => {
      const { container } = renderMd(lines.join("\n"));
      const items = container.querySelectorAll("ol > li");
      expect(items).toHaveLength(2);
      expect(items[0].querySelector("p").textContent).toBe("First:");
      expect(items[0].querySelector("pre").textContent).toBe("int *p;");
      expect(items[1].textContent).toBe("Second");
      expect(container.textContent).not.toContain("```");
    });

    it("keeps the code's own indentation, blank lines and list-like lines", () => {
      const code = ["steps:", "  - run: build", "", "  - run: test", "- done"];
      const { container } = renderMd(
        [
          "- Configure:",
          "  ```yaml",
          ...code.map((l) => l && `  ${l}`),
          "  ```",
          "  Then push.",
          "- Next",
        ].join("\n"),
      );
      expect(container.querySelector("pre").textContent).toBe(code.join("\n"));
      const items = container.querySelectorAll("li");
      expect(items).toHaveLength(2);
      expect([...items[0].querySelectorAll("p")].map((p) => p.textContent)).toEqual([
        "Configure:",
        "Then push.",
      ]);
    });

    it("nests indented lists", () => {
      const { container } = renderMd(
        [
          "1. Pick a node:",
          "   - the source",
          "     1. only once",
          "   - the closest",
          "2. Relax its edges",
        ].join("\n"),
      );
      const [outer, ...rest] = container.querySelectorAll("ol");
      expect([...outer.children].map(ownText)).toEqual(["Pick a node:", "Relax its edges"]);
      expect([...container.querySelector("ul").children].map(ownText)).toEqual([
        "the source",
        "the closest",
      ]);
      expect(rest).toHaveLength(1);
      expect(rest[0].closest("ul > li").textContent).toContain("the source");
    });

    it("renders a table and a second paragraph", () => {
      const { container } = renderMd(
        [
          "1. Given:",
          "",
          "   | a | b |",
          "   | - | - |",
          "   | 0 | 1 |",
          "",
          "   Minimize it.",
          "",
          "2. Next",
        ].join("\n"),
      );
      const [first, second] = container.querySelectorAll("ol > li");
      expect(first.querySelectorAll("tbody td")).toHaveLength(2);
      expect([...first.querySelectorAll("p")].map((p) => p.textContent)).toEqual([
        "Given:",
        "Minimize it.",
      ]);
      expect(second.textContent).toBe("Next");
    });

    it("renders a code block in a task", () => {
      const { container } = renderMd(
        ["- [x] Install:", "  ```bash", "  npm i", "  ```", "- [ ] Run"].join("\n"),
      );
      const items = container.querySelectorAll("li");
      expect(items).toHaveLength(2);
      expect(items[0].querySelector(".bg-indigo-500")).not.toBeNull();
      expect(items[0].querySelector("pre").textContent).toBe("npm i");
      expect(container.textContent).not.toContain("[x]");
    });

    it("leaves an item that is only text without a wrapper", () => {
      const { container } = renderMd(["- one `code`", "  wrapped", "- two"].join("\n"));
      const [first] = container.querySelectorAll("li");
      expect(first.textContent.replace(/\s+/g, " ")).toBe("one code wrapped");
      expect(first.querySelector("p, div")).toBeNull();
    });
  });

  describe("list numbering", () => {
    it("keeps counting across blank lines", () => {
      const { container } = renderMd(["1. One", "", "2. Two", "", "", "3. Three"].join("\n"));
      expect(container.querySelectorAll("ol")).toHaveLength(1);
      expect(container.querySelectorAll("ol > li")).toHaveLength(3);
    });

    it("continues with the written number after something interrupts the list", () => {
      const { container } = renderMd(
        ["1. One", "2. Two", "", "In between.", "", "3. Three"].join("\n"),
      );
      expect([...container.querySelectorAll("ol")].map((ol) => ol.start)).toEqual([1, 3]);
    });

    it("starts a new list where numbers change to bullets", () => {
      const { container } = renderMd(["1. One", "- a", "- b", "2. Two"].join("\n"));
      const lists = [...container.querySelectorAll("ol, ul")];
      expect(lists.map((l) => [l.tagName, l.children.length, l.start])).toEqual([
        ["OL", 1, 1],
        ["UL", 2, undefined],
        ["OL", 1, 2],
      ]);
    });

    it("ends a list at an unindented paragraph and at a horizontal rule", () => {
      const { container } = renderMd(["- One", "", "Text", "", "- Two", "", "* * *"].join("\n"));
      expect(container.querySelectorAll("ul")).toHaveLength(2);
      expect(container.querySelector("p").textContent).toBe("Text");
      expect(container.querySelector("hr")).not.toBeNull();
    });
  });

  it("renders blocks inside quotes and alerts", () => {
    const code = ["```c", "while (empty)", "    wait();", "```"];
    const quoted = (lines) => lines.map((l) => `> ${l}`.trimEnd()).join("\n");
    const { container } = renderMd(
      [
        quoted(["Loop:", "", ...code, "", "Another thread may have run."]),
        "",
        quoted(["[!WARNING]", "Loop:", ...code, "1. Check", "2. Wait"]),
      ].join("\n"),
    );
    const quote = container.querySelector("blockquote");
    const alert = container.querySelector(".border-yellow-500");
    for (const box of [quote, alert]) {
      expect(box.querySelector("pre").textContent).toBe("while (empty)\n    wait();");
      expect(box.querySelector("p").textContent).toBe("Loop:");
      // Quotes are in italics. Code isn't.
      expect(box.querySelector("pre").parentElement).toHaveClass("not-italic");
    }
    expect(quote.querySelectorAll("p")[1].textContent).toBe("Another thread may have run.");
    expect(alert.querySelectorAll("ol > li")).toHaveLength(2);
    expect(container.textContent).not.toContain("```");
  });

  it("shows a fence inside a longer fence as code", () => {
    const example = ["Run it:", "", "```bash", "npm test", "```"].join("\n");
    const { container } = renderMd(["````markdown", example, "````", "", "After."].join("\n"));
    expect(container.querySelectorAll("pre")).toHaveLength(1);
    expect(container.querySelector("pre").textContent).toBe(example);
    expect(screen.getByText("After.")).toBeInTheDocument();
  });

  it("renders tooltip terms with {{term||definition}} syntax", () => {
    renderMd("Python is a {{high-level||Abstracts away hardware details.}} language.");
    const termButton = screen.getByRole("button", { name: "high-level" });
    expect(termButton).toBeInTheDocument();
    expect(termButton.className).toContain("border-dotted");
    // The definition should not be visible until interaction
    expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
    // The surrounding text renders normally
    expect(screen.getByText(/Python is a/)).toBeInTheDocument();
    expect(screen.getByText(/language\./)).toBeInTheDocument();
  });

  it("shows tooltip definition on click", async () => {
    const userEvent = (await import("@testing-library/user-event")).default;
    const user = userEvent.setup();
    renderMd("A {{compiled||Translated to machine code before execution.}} language.");
    const termButton = screen.getByRole("button", { name: "compiled" });
    await user.click(termButton);
    expect(screen.getByRole("tooltip")).toBeInTheDocument();
    expect(screen.getByText("Translated to machine code before execution.")).toBeInTheDocument();
  });

  it("renders collapsible details blocks with :::details syntax", () => {
    const { container } = renderMd(
      [":::details Why is the sky blue?", "Because of Rayleigh scattering.", ":::"].join("\n"),
    );
    const details = container.querySelector("details");
    expect(details).not.toBeNull();
    const summary = details.querySelector("summary");
    expect(summary.textContent).toContain("Why is the sky blue?");
    expect(details.textContent).toContain("Because of Rayleigh scattering.");
  });

  it("ends a details block at an indented ::: and formats its title", () => {
    const { container } = renderMd(
      [
        ":::details Why is `sort` $O(n)$ here?",
        "- The array is nearly sorted.",
        "  :::",
        "",
        "After.",
      ].join("\n"),
    );
    const summary = container.querySelector("summary");
    expect(summary.querySelector("code").textContent).toBe("sort");
    expect(summary.querySelector(".katex")).not.toBeNull();
    expect(screen.getByText("After.").closest("details")).toBeNull();
    expect(container.textContent).not.toContain(":::");
  });
});
