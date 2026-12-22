import { COURSES } from "../data/courses";
import STRIVERS_SHEET from "../data/striversSheet";
import { ALL_TOPICS } from "../data/topics";
import { problemSlug } from "../lib/slugify";
import { withoutCode } from "./markdownProblems";

/** The addresses of the site's pages, from the routes in `App.jsx`. */
const PAGES = new Set([
  "/",
  "/about",
  "/dsa-sheet",
  "/tutorials",
  ...ALL_TOPICS.map((topic) => `/tutorials/${topic.slug}`),
  ...Object.values(COURSES).flatMap((course) =>
    course.lessons.map((lesson) => `/tutorials/${course.slug}/${lesson.slug}`),
  ),
  ...STRIVERS_SHEET.flatMap((step) =>
    step.subSteps.flatMap((sub) =>
      sub.problems.map((problem) => `/dsa-sheet/problem/${problemSlug(problem)}`),
    ),
  ),
]);

/** `[f](x)` in a formula isn't a link. */
const FORMULA = /\$\$[\s\S]*?\$\$|\$[^$\n]+\$/g;

/**
 * List the links in a lesson or note that lead to a page this site doesn't have. That includes links
 * to a file (`02-c-intro.md`) and links without the `/tutorials/<course>/` part.
 */
export function deadLinks(markdown) {
  const links = withoutCode(markdown)
    .replace(FORMULA, "")
    .matchAll(/\]\(([^)\s]+)\)/g);
  return [...links]
    .map(([, href]) => href)
    .filter((href) => href !== "#" && !/^(https?:\/\/|mailto:)/.test(href) && !PAGES.has(href));
}
