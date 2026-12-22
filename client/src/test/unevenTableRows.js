/** Fenced code, indented or quoted too. A longer fence can contain shorter ones. */
const FENCED_CODE = /^[ >]*(`{3,}).*\n[\s\S]*?^[ >]*\1`*\s*$/gm;

/**
 * List the table rows that don't have as many cells as their header. The usual cause is a `|` inside
 * code or a formula: it ends the cell there too, unless it's written `\|`.
 */
export function unevenTableRows(markdown) {
  const countCells = (row) =>
    row
      .trim()
      .replace(/^\||(?<!\\)\|$/g, "")
      .split(/(?<!\\)\|/).length;

  const lines = markdown.replace(FENCED_CODE, "").split("\n");
  return lines.flatMap((separator, i) => {
    const header = lines[i - 1];
    if (!header?.includes("|") || !/^[ >]*\|?[ :-]*-[ :-]*\|[ |:-]*$/.test(separator)) return [];
    const end = lines.findIndex((line, n) => n > i && !line.includes("|"));
    const rows = lines.slice(i, end === -1 ? undefined : end);
    return rows.filter((row) => countCells(row) !== countCells(header));
  });
}
