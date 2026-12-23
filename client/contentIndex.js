import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { normalizePath } from "vite";
import { parseFrontmatter } from "./src/lib/frontmatter.js";

const MODULE = "virtual:content-index";
const DATA_FOLDER = normalizePath(join(import.meta.dirname, "src/data"));
const CONTENT_FILE = /^(courses|resources)\/[^/]+\/[^/]+\.md$/;

/** What the main script says about each lesson and note, by path. Files without text are left out. */
function readIndex() {
  const index = {};
  const paths = readdirSync(DATA_FOLDER, { recursive: true }).map(normalizePath);
  for (const path of paths.filter((p) => CONTENT_FILE.test(p)).sort()) {
    const { meta, body } = parseFrontmatter(readFileSync(join(DATA_FOLDER, path), "utf8"));
    const { title, section, slug } = meta;
    if (body.trim()) index[`./${path}`] = { title, section, slug };
  }
  return index;
}

/**
 * Vite plugin for `virtual:content-index`: the title, section and slug from the frontmatter of every
 * lesson and note. With it, the site can list them all and load a text only when its page opens.
 * The paths are those that `import.meta.glob` gives in `src/data/`.
 */
export default function contentIndex() {
  const id = `\0${MODULE}`;
  return {
    name: "content-index",
    resolveId(source) {
      if (source === MODULE) return id;
    },
    load(source) {
      if (source === id) return `export default ${JSON.stringify(readIndex())}`;
    },
    // The dev server reads the files again when one is added, changed or deleted.
    hotUpdate({ file, modules }) {
      const index = this.environment.moduleGraph.getModuleById(id);
      if (index && CONTENT_FILE.test(file.replace(`${DATA_FOLDER}/`, "")))
        return [...modules, index];
    },
  };
}
