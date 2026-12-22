import { Fragment } from "react";
import { Link } from "react-router-dom";
import katex from "katex";
import "katex/dist/katex.min.css";
import CodeBlock from "./CodeBlock";
import TooltipTerm from "./TooltipTerm";

/**
 * Lightweight markdown renderer for the small subset of markdown we author
 * inside problem resource files: paragraphs, unordered/ordered lists, inline
 * `code`, **bold**, *emphasis*, markdown headings, GitHub-style tables, and
 * fenced ```code blocks. List items, quotes and alerts can hold these blocks
 * too. Fenced blocks are rendered through the shared CodeBlock component so
 * they look consistent with the dedicated reference-solution snippet.
 *
 * This is intentionally minimal — no link/image support — to keep the
 * bundle small and the parser predictable. If we need richer formatting
 * later we can swap this out for `react-markdown`.
 */
export default function Markdown({ source, className = "" }) {
  if (!source) return null;
  const blocks = parseBlocks(source);
  return (
    <div className={`space-y-4 text-gray-300 leading-relaxed ${className}`}>
      {blocks.map((block, i) => renderBlock(block, i))}
    </div>
  );
}

/**
 * Render a single line of inline markdown (no block parsing). Useful for
 * places that want `$math$`, `**bold**`, and `` `code` `` formatting but
 * cannot host a wrapping `<div>` (e.g. inside captions or table cells).
 */
export function MarkdownInline({ source }) {
  if (!source) return null;
  return <>{renderInline(String(source))}</>;
}

/** Thematic break: ---, *** or ___, with or without spaces between the marks. */
const HORIZONTAL_RULE = /^\s{0,3}([-*_])(\s*\1){2,}\s*$/;

function parseBlocks(text) {
  const blocks = [];
  const lines = text.replace(/\r\n/g, "\n").split("\n");
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];

    // Fenced code block. It closes with at least as many backticks as it opened with, so a longer
    // fence can show a shorter one. The fence's own indentation isn't part of the code.
    const fence = line.match(/^( {0,3})(`{3,})([A-Za-z+]*)\s*$/);
    if (fence) {
      const [, indent, ticks, lang] = fence;
      const closing = new RegExp(`^ {0,3}\`{${ticks.length},}\\s*$`);
      const indentation = new RegExp(`^ {0,${indent.length}}`);
      const buf = [];
      i++;
      while (i < lines.length && !closing.test(lines[i])) {
        buf.push(lines[i].replace(indentation, ""));
        i++;
      }
      i++; // skip closing ```
      blocks.push({ type: "code", lang, code: buf.join("\n") });
      continue;
    }

    // Collapsible details block: :::details Title\n...\n:::
    // Prettier indents the closing line when it comes right after a list item.
    const detailsMatch = line.match(/^:::details\s+(.+)$/);
    if (detailsMatch) {
      const summary = detailsMatch[1].trim();
      const buf = [];
      i++;
      while (i < lines.length && !/^\s*:::\s*$/.test(lines[i])) {
        buf.push(lines[i]);
        i++;
      }
      i++; // skip closing :::
      blocks.push({ type: "details", summary, content: buf.join("\n") });
      continue;
    }

    // Blank line — separator.
    if (!line.trim()) {
      i++;
      continue;
    }

    // Thematic break / horizontal rule (---, ***, ___).
    if (HORIZONTAL_RULE.test(line)) {
      blocks.push({ type: "hr" });
      i++;
      continue;
    }

    // Markdown heading (### Title).
    const heading = line.match(/^(#{1,6})\s+(.*)$/);
    if (heading) {
      blocks.push({
        type: "heading",
        level: Math.min(heading[1].length, 6),
        text: heading[2].trim(),
      });
      i++;
      continue;
    }

    // GitHub-style table:
    //   | Col A | Col B |
    //   |-------|------:|
    //   | a1    | b1    |
    // Outer pipes are optional. The separator row controls column alignment
    // (`:---`, `---:`, `:---:`).
    if (line.includes("|") && i + 1 < lines.length && isTableSeparator(lines[i + 1])) {
      const header = splitTableRow(line);
      const align = parseTableAlignment(lines[i + 1]);
      i += 2;
      const rows = [];
      while (i < lines.length && lines[i].trim() && lines[i].includes("|")) {
        rows.push(splitTableRow(lines[i]));
        i++;
      }
      blocks.push({ type: "table", header, align, rows });
      continue;
    }

    // List (- or * or 1.).
    if (matchListItem(line)) {
      const { list, end } = parseList(lines, i);
      blocks.push(list);
      i = end;
      continue;
    }

    // Blockquote and GFM Alerts (> [!NOTE], etc.)
    const blockquoteMatch = line.match(/^>\s?(.*)$/);
    if (blockquoteMatch) {
      const buf = [blockquoteMatch[1]];
      i++;
      while (i < lines.length) {
        const next = lines[i];
        if (!next.trim()) break;

        const nextMatch = next.match(/^>\s?(.*)$/);
        if (nextMatch) {
          buf.push(nextMatch[1]);
          i++;
        } else if (
          /^ {0,3}```/.test(next) ||
          /^(#{1,6})\s+/.test(next) ||
          HORIZONTAL_RULE.test(next) ||
          /^(\s*)([-*]|\d+\.)\s+/.test(next) ||
          (next.includes("|") && i + 1 < lines.length && isTableSeparator(lines[i + 1]))
        ) {
          break;
        } else {
          // Lazy continuation
          buf.push(next);
          i++;
        }
      }
      const bqText = buf.join("\n");
      const alertMatch = bqText.match(
        /^\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\](?:\s*\n|\s+)([\s\S]*)$/i,
      );
      if (alertMatch) {
        blocks.push({
          type: "alert",
          alertType: alertMatch[1].toUpperCase(),
          blocks: parseBlocks(alertMatch[2]),
        });
      } else {
        blocks.push({ type: "blockquote", blocks: parseBlocks(bqText) });
      }
      continue;
    }

    // Paragraph — collect until blank line / fence / list / table / blockquote.
    const buf = [line];
    i++;
    while (i < lines.length) {
      const next = lines[i];
      if (
        !next.trim() ||
        /^ {0,3}```/.test(next) ||
        /^(#{1,6})\s+/.test(next) ||
        HORIZONTAL_RULE.test(next) ||
        /^(\s*)([-*]|\d+\.)\s+/.test(next) ||
        /^>/.test(next) ||
        (next.includes("|") && i + 1 < lines.length && isTableSeparator(lines[i + 1]))
      ) {
        break;
      }
      buf.push(next);
      i++;
    }
    blocks.push({ type: "paragraph", text: buf.join("\n") });
  }
  return blocks;
}

/** Match a list item's first line as [line, indent, marker, gap, text]. Null if it isn't one. */
function matchListItem(line) {
  return HORIZONTAL_RULE.test(line) ? null : line.match(/^(\s*)([-*]|\d+\.)(\s+)(.*)$/);
}

/**
 * Parse the list that starts at line `start`. An item owns the indented lines right below it and,
 * after a blank line, the lines indented at least as far as its text. They're parsed as blocks, so
 * an item can hold code, tables and lists of its own. Returns the list and `end`, the index of the
 * line after it.
 */
function parseList(lines, start) {
  const isOrdered = (item) => /\d/.test(item[2]);
  const first = matchListItem(lines[start]);
  const list = {
    type: "list",
    ordered: isOrdered(first),
    start: isOrdered(first) ? parseInt(first[2], 10) : undefined,
    loose: false, // true when blank lines separate the items
    items: [],
  };

  let end = start;
  let next = start;
  while (next < lines.length) {
    const item = matchListItem(lines[next]);
    if (!item || isOrdered(item) !== list.ordered) break;
    if (next > end) list.loose = true;

    const [, indent, marker, gap, text] = item;
    const textColumn = indent.length + marker.length + gap.length;
    const own = [text];
    end = next + 1;
    for (next = end; next < lines.length; next++) {
      const column = lines[next].search(/\S/);
      if (column === -1) continue; // Blank: belongs to the item only if a line after it does.
      const wrapped = next === end && column > 0 && !matchListItem(lines[next]);
      if (column < textColumn && !wrapped) break;
      own.push(...Array(next - end).fill(""), lines[next].slice(Math.min(column, textColumn)));
      end = next + 1;
    }
    list.items.push(parseBlocks(own.join("\n")));
  }
  return { list, end };
}

function renderBlock(block, key) {
  if (block.type === "code") {
    return <CodeBlock key={key} code={block.code} language={normalizeFenceLang(block.lang)} />;
  }
  if (block.type === "hr") {
    return <hr key={key} className="border-t border-gray-700 my-2" />;
  }
  if (block.type === "list") {
    const matchTask = ([first]) =>
      first?.type === "paragraph" ? first.text.match(/^\[([ x])\]\s([\s\S]*)$/i) : null;
    // Below a code block or a table, the next item needs more space than the block has to its own text.
    const isRoomy = block.loose || block.items.flat().some((b) => /^(code|table)$/.test(b.type));
    const Tag = block.ordered ? "ol" : "ul";
    const listClass = block.items.some(matchTask)
      ? "list-none ml-1"
      : block.ordered
        ? "list-decimal list-outside ml-6"
        : "list-disc list-outside ml-6";
    return (
      <Tag
        key={key}
        start={block.start}
        className={`${listClass} ${isRoomy ? "space-y-4" : "space-y-2"}`}
      >
        {block.items.map((item, idx) => {
          const taskMatch = matchTask(item);
          if (taskMatch) {
            const checked = taskMatch[1].toLowerCase() === "x";
            return (
              <li key={idx} className="leading-relaxed flex items-start gap-2">
                <span
                  className={`inline-flex items-center justify-center w-5 h-5 mt-0.5 rounded border flex-shrink-0 ${checked ? "bg-indigo-500 border-indigo-500 text-white" : "border-gray-600 text-transparent"}`}
                  aria-hidden="true"
                >
                  {checked && (
                    <svg
                      className="w-3 h-3"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={3}
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  )}
                </span>
                <div className="flex-1 min-w-0">
                  {renderListItem([{ ...item[0], text: taskMatch[2] }, ...item.slice(1)])}
                </div>
              </li>
            );
          }
          return (
            <li key={idx} className="leading-relaxed">
              {renderListItem(item)}
            </li>
          );
        })}
      </Tag>
    );
  }
  if (block.type === "heading") {
    const HeadingTag = `h${block.level}`;
    const HEADING_CLASS = {
      1: "text-3xl font-bold text-white",
      2: "text-2xl font-semibold text-white",
      3: "text-xl font-semibold text-white",
      4: "text-lg font-semibold text-white",
      5: "text-base font-semibold text-white",
      6: "text-sm font-semibold text-white uppercase tracking-wide",
    };
    return (
      <HeadingTag key={key} className={HEADING_CLASS[block.level]}>
        {renderInline(block.text)}
      </HeadingTag>
    );
  }
  if (block.type === "table") {
    const alignClass = (a) =>
      a === "right" ? "text-right" : a === "center" ? "text-center" : "text-left";
    return (
      <div key={key} className="overflow-x-auto">
        <table className="min-w-full border-collapse text-sm">
          <thead>
            <tr className="border-b border-gray-700">
              {block.header.map((cell, idx) => (
                <th
                  key={idx}
                  className={`px-3 py-2 font-semibold text-white ${alignClass(block.align[idx])}`}
                >
                  {renderInline(cell)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {block.rows.map((row, rIdx) => (
              <tr key={rIdx} className="border-b border-gray-800/60">
                {row.map((cell, cIdx) => (
                  <td
                    key={cIdx}
                    className={`px-3 py-2 align-top text-gray-300 ${alignClass(block.align[cIdx])}`}
                  >
                    {renderInline(cell)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }
  if (block.type === "blockquote") {
    return (
      <blockquote
        key={key}
        className="border-l-4 border-gray-600 px-4 py-2 italic text-gray-400 bg-gray-800/20 rounded-r-md space-y-4"
      >
        {block.blocks.map((b, i) => renderBlock(b, i))}
      </blockquote>
    );
  }

  if (block.type === "alert") {
    const ALERT_STYLES = {
      NOTE: "border-blue-500 bg-blue-500/10",
      TIP: "border-green-500 bg-green-500/10",
      IMPORTANT: "border-purple-500 bg-purple-500/10",
      WARNING: "border-yellow-500 bg-yellow-500/10",
      CAUTION: "border-red-500 bg-red-500/10",
    };
    const TITLE_COLORS = {
      NOTE: "text-blue-400",
      TIP: "text-green-400",
      IMPORTANT: "text-purple-400",
      WARNING: "text-yellow-400",
      CAUTION: "text-red-400",
    };
    const TITLE_ICONS = {
      NOTE: "ℹ️",
      TIP: "💡",
      IMPORTANT: "✨",
      WARNING: "⚠️",
      CAUTION: "🛑",
    };

    return (
      <div
        key={key}
        className={`border-l-4 px-4 py-3 rounded-r-md ${ALERT_STYLES[block.alertType]}`}
      >
        <div
          className={`font-semibold mb-2 flex items-center gap-2 ${TITLE_COLORS[block.alertType]}`}
        >
          <span>{TITLE_ICONS[block.alertType]}</span>
          <span className="capitalize">{block.alertType.toLowerCase()}</span>
        </div>
        <div className="text-gray-300 space-y-4">
          {block.blocks.map((b, i) => renderBlock(b, i))}
        </div>
      </div>
    );
  }

  if (block.type === "details") {
    const innerBlocks = parseBlocks(block.content);
    return (
      <details
        key={key}
        className="group border border-gray-700 rounded-lg bg-gray-800/30 overflow-hidden"
      >
        <summary className="cursor-pointer px-4 py-3 font-medium text-blue-300 hover:text-blue-200 hover:bg-gray-800/50 transition-colors select-none list-none flex items-center gap-2">
          <svg
            className="w-4 h-4 transition-transform group-open:rotate-90 flex-shrink-0"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
          </svg>
          <span>{renderInline(block.summary)}</span>
        </summary>
        <div className="px-4 pb-4 pt-2 space-y-4 text-gray-300 leading-relaxed border-t border-gray-700">
          {innerBlocks.map((b, i) => renderBlock(b, i))}
        </div>
      </details>
    );
  }

  return (
    <p key={key} className="whitespace-pre-line">
      {renderInline(block.text)}
    </p>
  );
}

/** Render the blocks of a list item. Most items are only text, which needs no element of its own. */
function renderListItem(blocks) {
  if (blocks.length === 1 && blocks[0].type === "paragraph") return renderInline(blocks[0].text);
  return (
    <div className="space-y-2">
      {blocks.map((b, i) =>
        b.type === "paragraph" ? <p key={i}>{renderInline(b.text)}</p> : renderBlock(b, i),
      )}
    </div>
  );
}

const FENCE_LANG_LABEL = {
  c: "C",
  cpp: "C++",
  "c++": "C++",
  cxx: "C++",
  java: "Java",
  python: "Python",
  py: "Python",
  javascript: "JavaScript",
  js: "JavaScript",
  ts: "TypeScript",
  typescript: "TypeScript",
  bash: "Bash",
  sh: "Shell",
  json: "JSON",
};

function normalizeFenceLang(raw) {
  if (!raw) return "";
  return FENCE_LANG_LABEL[raw.toLowerCase()] || raw;
}

/** True for a markdown table separator row like `|---|:--:|---:|`. */
function isTableSeparator(line) {
  if (!line || !line.includes("|")) return false;
  const cells = splitTableRow(line);
  if (!cells.length) return false;
  return cells.every((c) => /^:?-+:?$/.test(c.trim()));
}

/** Split a markdown table row into cell strings, ignoring optional outer pipes. */
function splitTableRow(line) {
  let s = line.trim();
  if (s.startsWith("|")) s = s.slice(1);
  if (s.endsWith("|")) s = s.slice(0, -1);
  // Handle escaped pipes: split on unescaped | only, then restore \| → |
  return s.split(/(?<!\\)\|/).map((c) => c.trim().replace(/\\\|/g, "|"));
}

/** Parse a separator row into per-column alignments: 'left' | 'center' | 'right'. */
function parseTableAlignment(line) {
  return splitTableRow(line).map((cell) => {
    const t = cell.trim();
    const left = t.startsWith(":");
    const right = t.endsWith(":");
    if (left && right) return "center";
    if (right) return "right";
    return "left";
  });
}

/**
 * Render inline markdown: `code`, **bold**, *em* / _em_. Single combined pass
 * so that emphasis can wrap inline code (e.g. `**\`cin\` (input)**`).
 */
function renderInline(text) {
  const nodes = [];
  let i = 0;
  while (i < text.length) {
    const ch = text[i];

    // Backslash escape: \$, \*, \_ and so on show the character itself.
    if (ch === "\\" && PUNCTUATION.test(text[i + 1] ?? "")) {
      nodes.push({ type: "text", value: text[i + 1] });
      i += 2;
      continue;
    }

    // Inline code: `...`, or ``...`` around code that contains a backtick.
    if (ch === "`") {
      const { code, end } = readCodeSpan(text, i);
      nodes.push(
        code === null ? { type: "text", value: text.slice(i, end) } : { type: "code", value: code },
      );
      i = end;
      continue;
    }

    // Math: $...$ inside a line, or $$...$$ in display style (LaTeX).
    if (ch === "$") {
      const formula = readFormula(text, i);
      if (formula) {
        nodes.push({ type: "math", display: formula.display, value: formula.source });
        i = formula.end;
        // A display formula has its own line, so a line break after it would add an empty one.
        if (formula.display) while (/\s/.test(text[i] ?? "")) i++;
        continue;
      }
    }

    // Bold: **...**
    if (ch === "*" && text[i + 1] === "*") {
      const end = text.indexOf("**", i + 2);
      if (end !== -1) {
        nodes.push({ type: "strong", children: renderInline(text.slice(i + 2, end)) });
        i = end + 2;
        continue;
      }
    }

    // Emphasis: *...* (single asterisk, not part of **) — require non-space after `*`.
    if (ch === "*" && text[i + 1] !== "*" && text[i + 1] && text[i + 1] !== " ") {
      const end = findClosing(text, i + 1, "*");
      if (end !== -1) {
        nodes.push({ type: "em", children: renderInline(text.slice(i + 1, end)) });
        i = end + 1;
        continue;
      }
    }

    // Emphasis: _..._ — but underscores inside a word (snake_case) or next to each other (__init__,
    // or a blank to fill in) are just text.
    if (ch === "_") {
      const [run] = text.slice(i).match(/^_+/);
      const opens = run === "_" && !isWordCharacter(text[i - 1]) && /\S/.test(text[i + 1] ?? "");
      const end = opens ? findClosing(text, i + 1, "_") : -1;
      if (end === -1) {
        nodes.push({ type: "text", value: run });
        i += run.length;
      } else {
        nodes.push({ type: "em", children: renderInline(text.slice(i + 1, end)) });
        i = end + 1;
      }
      continue;
    }

    // Tooltip term: {{term||definition}}
    if (ch === "{" && text[i + 1] === "{") {
      const closeIdx = text.indexOf("}}", i + 2);
      if (closeIdx !== -1) {
        const inner = text.slice(i + 2, closeIdx);
        const sepIdx = inner.indexOf("||");
        if (sepIdx !== -1) {
          const term = inner.slice(0, sepIdx);
          const definition = inner.slice(sepIdx + 2);
          nodes.push({ type: "tooltip", term, definition });
          i = closeIdx + 2;
          continue;
        }
      }
    }

    // Link: [text](url) — `text` may contain inline code/emphasis but not
    // nested `]`. Skip placeholder hrefs of `#` so they render as plain text.
    if (ch === "[") {
      const closeBracket = text.indexOf("]", i + 1);
      if (closeBracket !== -1 && text[closeBracket + 1] === "(") {
        const closeParen = text.indexOf(")", closeBracket + 2);
        if (closeParen !== -1) {
          const label = text.slice(i + 1, closeBracket);
          const href = text.slice(closeBracket + 2, closeParen).trim();
          if (href && href !== "#") {
            nodes.push({ type: "link", href, children: renderInline(label) });
            i = closeParen + 1;
            continue;
          }
          if (href === "#") {
            // Strip placeholder links entirely — render only the label text.
            nodes.push(...renderInline(label).map((c) => ({ type: "node", value: c })));
            i = closeParen + 1;
            continue;
          }
        }
      }
    }

    // Plain text — accumulate until next special char.
    let j = i + 1;
    while (j < text.length && !isInlineSpecial(text[j])) j++;
    nodes.push({ type: "text", value: text.slice(i, j) });
    i = j;
  }

  return nodes.map((n, idx) => {
    if (n.type === "code") {
      // Keep repeated spaces, which the browser would otherwise collapse. Indentation also has to stay
      // on the same line as the code it indents: a narrow table cell would break right after it.
      const [, indented, rest] = n.value.match(/^( +\S+)?([\s\S]*)$/);
      return (
        <code
          key={idx}
          className="px-1.5 py-0.5 rounded bg-gray-800/80 text-indigo-200 text-[0.875em] font-mono whitespace-pre-wrap break-words"
        >
          {indented && <span className="whitespace-pre">{indented}</span>}
          {rest}
        </code>
      );
    }
    if (n.type === "strong") {
      return (
        <strong key={idx} className="font-semibold text-white">
          {n.children}
        </strong>
      );
    }
    if (n.type === "em") {
      return (
        <em key={idx} className="italic">
          {n.children}
        </em>
      );
    }
    if (n.type === "math") {
      // A display formula can't wrap, so a long one scrolls instead of making the page wider. The
      // padding keeps tall symbols from being cut off, and the negative margin makes up for it.
      return (
        <span
          key={idx}
          className={
            n.display
              ? "block my-[1em] [&>.katex-display]:-my-2! [&>.katex-display]:py-2 [&>.katex-display]:overflow-x-auto [&>.katex-display]:overflow-y-hidden"
              : undefined
          }
          // KaTeX produces sanitised HTML; safe to inject.
          dangerouslySetInnerHTML={{ __html: renderMath(n.value, n.display) }}
        />
      );
    }
    if (n.type === "link") {
      const linkClass = "text-indigo-300 hover:text-indigo-200 underline underline-offset-2";
      if (isExternalHref(n.href)) {
        return (
          <a
            key={idx}
            href={n.href}
            target="_blank"
            rel="noopener noreferrer"
            className={linkClass}
          >
            {n.children}
          </a>
        );
      }
      return (
        <Link key={idx} to={n.href} className={linkClass}>
          {n.children}
        </Link>
      );
    }
    if (n.type === "tooltip") {
      return <TooltipTerm key={idx} term={n.term} definition={n.definition} />;
    }
    if (n.type === "node") {
      return <Fragment key={idx}>{n.value}</Fragment>;
    }
    return <Fragment key={idx}>{n.value}</Fragment>;
  });
}

function isInlineSpecial(ch) {
  return "`*_$[{\\".includes(ch);
}

/** True for a letter, digit or underscore; false for anything else, including the end of the text. */
function isWordCharacter(ch) {
  return /[\p{L}\p{N}_]/u.test(ch ?? "");
}

/** The ASCII punctuation characters, which a backslash can escape. */
const PUNCTUATION = /[!-/:-@[-`{-~]/;

/** Code between two runs of backticks of the same length, matched from `lastIndex`. */
const CODE_SPAN = /(`+)(?!`)([\s\S]*?[^`])\1(?!`)/y;

/**
 * Read the inline code that starts at `start`. Returns the code and `end`, the index after the
 * closing backticks. `code` is null if nothing closes it, and the opening backticks are just text.
 */
function readCodeSpan(text, start) {
  CODE_SPAN.lastIndex = start;
  const match = CODE_SPAN.exec(text);
  if (!match) return { code: null, end: start + text.slice(start).match(/^`+/)[0].length };
  const [span, ticks, code] = match;
  // In `` `a` ``, the spaces only separate the code's backticks from the ones around it.
  const isPadded = ticks.length > 1 && /^ .*[^ ].* $/s.test(code);
  return { code: isPadded ? code.slice(1, -1) : code, end: start + span.length };
}

/** External link if it has a scheme (`http:`, `https:`, `mailto:`, …) or starts with `//`. */
function isExternalHref(href) {
  return /^([a-z][a-z0-9+.-]*:|\/\/)/i.test(href);
}

/**
 * Read the formula that starts at `start`. Returns its LaTeX source and `end`, the index after the
 * closing `$` or `$$`, or null if this is just a dollar sign.
 */
function readFormula(text, start) {
  if (text[start + 1] === "$") {
    const close = text.indexOf("$$", start + 2);
    if (close === -1) return null;
    return { source: text.slice(start + 2, close).trim(), display: true, end: close + 2 };
  }
  // To avoid eating currency-style dollar signs, don't allow a space right after the opening `$`.
  // findClosingDollar has the rules for the closing one.
  if (text[start + 1] === " ") return null;
  const close = findClosingDollar(text, start + 1);
  if (close === -1) return null;
  return { source: text.slice(start + 1, close).trim(), display: false, end: close + 1 };
}

/** Find the next standalone closing marker (skipping escaped characters, inline code and formulas). */
function findClosing(text, start, marker) {
  let i = start;
  while (i < text.length) {
    const ch = text[i];
    if (ch === "\\") {
      i += 2;
      continue;
    }
    if (ch === "`") {
      i = readCodeSpan(text, i).end;
      continue;
    }
    if (ch === "$") {
      i = readFormula(text, i)?.end ?? i + 1;
      continue;
    }
    if (ch === marker) {
      // For `*`, ensure it's not part of a `**` bold marker.
      if (marker === "*" && text[i + 1] === "*") {
        i += 2;
        continue;
      }
      // For `_`, ensure it's not inside a word.
      if (marker === "_" && isWordCharacter(text[i + 1])) {
        i++;
        continue;
      }
      return i;
    }
    i++;
  }
  return -1;
}

/**
 * Find the matching closing `$` for inline math. Skips over inline code spans
 * (`` ` ``) so dollar signs inside code don't terminate the math span, and over
 * `\$`, which is a dollar sign in the formula. Returns -1 if no closing `$` is
 * found on the rest of the text or if the candidate looks like the start of a
 * `$$` block delimiter or of a price.
 */
function findClosingDollar(text, start) {
  let i = start;
  while (i < text.length) {
    const ch = text[i];
    if (ch === "\\") {
      i += 2;
      continue;
    }
    if (ch === "`") {
      i = readCodeSpan(text, i).end;
      continue;
    }
    if (ch === "$") {
      // `$$` is a display-math delimiter, not a closer for inline `$`.
      if (text[i + 1] === "$") return -1;
      // Two prices: in `$5 or $10`, the second `$` opens a number.
      if (/\d/.test(text[i + 1] ?? "")) return -1;
      // Don't allow whitespace just before the closing `$` (typical LaTeX rule).
      if (i > start && text[i - 1] === " ") return -1;
      return i;
    }
    i++;
  }
  return -1;
}

function renderMath(source, display) {
  try {
    return katex.renderToString(source, {
      displayMode: display,
      throwOnError: false,
      output: "html",
    });
  } catch {
    // Fall back to the literal source so authors can spot the broken formula.
    const escaped = source.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    return display ? `$$${escaped}$$` : `$${escaped}$`;
  }
}
