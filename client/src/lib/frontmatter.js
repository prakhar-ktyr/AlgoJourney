/**
 * Split a lesson or note into its frontmatter fields and its body. A field is a `key: value` line,
 * with or without quotes around the value, or a list:
 *
 *   concepts:
 *     - Two pointers
 *     - Sliding window
 */
export function parseFrontmatter(text) {
  const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (!match) return { meta: {}, body: text };
  const meta = {};
  let listKey = null;
  for (const line of match[1].split(/\r?\n/)) {
    const item = line.match(/^\s+-\s+(.*)$/);
    const field = line.match(/^([A-Za-z0-9_]+)\s*:\s*(.*)$/);
    if (item) {
      if (listKey) meta[listKey] = [...(meta[listKey] || []), item[1].trim()];
    } else if (field) {
      const [, key, value] = field;
      meta[key] = value.trim().replace(/^(["'])(.*)\1$/, "$2");
      listKey = meta[key] ? null : key;
    } else if (!line.trim()) {
      listKey = null;
    }
  }
  return { meta, body: text.slice(match[0].length) };
}
