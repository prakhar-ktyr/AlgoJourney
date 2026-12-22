/** Fenced code, indented or quoted too. A longer fence can contain shorter ones. */
const FENCED_CODE = /^[ >]*(`{3,}).*\n[\s\S]*?^[ >]*\1`*\s*$/gm;

/** Inline code: it ends at the next run of as many backticks, if that's in the same paragraph. */
const INLINE_CODE = /(?<!`)(`+)(?!`)(?:(?!\n\s*\n)[\s\S])*?(?<!`)\1(?!`)/g;

/** A lesson or note without its code, where nothing is Markdown. */
export function withoutCode(markdown) {
  return markdown.replace(FENCED_CODE, "").replace(INLINE_CODE, "");
}

/**
 * List what a lesson or note contains that its page can't show properly. `Markdown.jsx` supports only
 * the syntax described in the AUTHORING.md files, and shows anything else as text.
 */
export function markdownProblems(markdown) {
  const text = markdown.replace(FENCED_CODE, "");
  return [
    ...unevenTableRows(text).map((row) => `cells don't match the table's header: ${row}`),
    ...(withoutCode(markdown).match(/<\/?[a-z][\w:/.-]*(\s[^<>\n]*)?>/gi) ?? []).map(
      (tag) => `HTML shows up as text: ${tag}`,
    ),
    ...strayDetailsLines(text).map((line) => `not a complete :::details block: ${line.trim()}`),
  ];
}

/**
 * The table rows that don't have as many cells as their header. The usual cause is a `|` inside code
 * or a formula: it ends the cell there too, unless it's written `\|`.
 */
function unevenTableRows(text) {
  const countCells = (row) =>
    row
      .trim()
      .replace(/^\||(?<!\\)\|$/g, "")
      .split(/(?<!\\)\|/).length;

  const lines = text.split("\n");
  return lines.flatMap((separator, i) => {
    const header = lines[i - 1];
    if (!header?.includes("|") || !/^[ >]*\|?[ :-]*-[ :-]*\|[ |:-]*$/.test(separator)) return [];
    const end = lines.findIndex((line, n) => n > i && !line.includes("|"));
    const rows = lines.slice(i, end === -1 ? undefined : end);
    return rows.filter((row) => countCells(row) !== countCells(header));
  });
}

/**
 * The `:::` lines that don't belong to a block with a title and an end. A block inside another one is
 * a problem too: its `:::` would end the outer block.
 */
function strayDetailsLines(text) {
  const stray = [];
  let openedBy = null;
  for (const line of text.split("\n").filter((l) => /^\s*:::/.test(l))) {
    const isEnd = line.trim() === ":::";
    const isStart = /^\s*:::details\s+\S/.test(line);
    if (openedBy ? !isEnd : !isStart) stray.push(line);
    else openedBy = isStart ? line : null;
  }
  return openedBy ? [...stray, openedBy] : stray;
}
