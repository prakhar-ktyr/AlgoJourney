import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import STRIVERS_SHEET from "../data/striversSheet";
import {
  SUPPORTED_LANGUAGES,
  getProblemResource,
  resolveProblemResource,
} from "../data/problemResources";
import { COURSES } from "../data/courses";
import { problemSlug } from "../lib/slugify";
import CodeBlock from "../components/CodeBlock";
import Markdown, { MarkdownInline } from "../components/Markdown";
import ReaderModeToggle from "../components/ReaderModeToggle";
import { useReaderMode } from "../context/ReaderModeContext";

const LANG_STORAGE_KEY = "preferred-language";
const DIFF_COLORS = {
  Easy: "text-emerald-400",
  Medium: "text-amber-400",
  Hard: "text-red-400",
};

/** Find a problem (and its step/sub context) by slug. */
function findProblemBySlug(slug) {
  for (const step of STRIVERS_SHEET) {
    for (const sub of step.subSteps) {
      for (const problem of sub.problems) {
        if (problemSlug(problem) === slug) {
          return { problem, step, sub };
        }
      }
    }
  }
  return null;
}

/** True when a `{ shared, specific }` section has anything to show. */
function hasText(content) {
  return !!(content?.shared || content?.specific);
}

/**
 * Render a section's shared text, then the selected language's own part.
 * The language part gets a sub-heading only when shared text sits above it.
 */
function LayeredMarkdown({ content, language, className = "" }) {
  const { shared, specific } = content;
  return (
    <div className={className}>
      {shared && <Markdown source={shared} />}
      {specific &&
        (shared ? (
          <div className="mt-6">
            <h3 className="text-lg font-semibold text-gray-100 mb-2">{language} specifics</h3>
            <Markdown source={specific} />
          </div>
        ) : (
          <Markdown source={specific} />
        ))}
    </div>
  );
}

function readStoredLanguage() {
  try {
    const stored = localStorage.getItem(LANG_STORAGE_KEY);
    if (stored && SUPPORTED_LANGUAGES.includes(stored)) return stored;
  } catch {
    /* ignore */
  }
  return SUPPORTED_LANGUAGES[0];
}

export default function ProblemResourcePage() {
  const { slug } = useParams();
  const match = useMemo(() => findProblemBySlug(slug), [slug]);
  const [language, setLanguage] = useState(readStoredLanguage);
  const { active: readerActive, theme, fontFamily, fontSize } = useReaderMode();

  // Always start the resource page from the top when navigating in.
  useEffect(() => {
    if (typeof window.scrollTo === "function") {
      window.scrollTo(0, 0);
    }
  }, [slug]);

  useEffect(() => {
    try {
      localStorage.setItem(LANG_STORAGE_KEY, language);
    } catch {
      /* ignore */
    }
  }, [language]);

  if (!match) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <h1 className="text-3xl font-bold text-white mb-4">Problem Not Found</h1>
        <p className="text-gray-400 mb-8">
          We couldn&apos;t find a problem matching &ldquo;{slug}&rdquo;.
        </p>
        <Link
          to="/dsa-sheet"
          className="text-indigo-400 hover:text-indigo-300 underline transition"
        >
          Back to the DSA Sheet
        </Link>
      </div>
    );
  }

  const { problem, step, sub } = match;
  const resource = getProblemResource(slug);
  const resolved = resolveProblemResource(slug, language);
  const solutions = resolved?.solutions ?? [];
  const hasAnySolution = solutions.length > 0 && (resolved?.availableLanguages?.length ?? 0) > 0;
  const showSolutionTitles = solutions.length > 1;
  // If every solution declares its own complexity, the top-level Complexity
  // section becomes redundant — hide it to avoid duplication.
  const everySolutionHasComplexity = solutions.length > 0 && solutions.every((s) => s.complexity);
  const hasGlobalComplexitySummary = !!(resolved?.complexity?.time || resolved?.complexity?.space);
  const hasGlobalComplexityBody = hasText(resolved?.complexity?.body);
  const showGlobalComplexity =
    (hasGlobalComplexitySummary || hasGlobalComplexityBody) &&
    (!everySolutionHasComplexity || hasGlobalComplexityBody);

  return (
    <div
      className={`${readerActive ? `min-h-screen ${theme.bg} ${theme.text} transition-colors duration-300` : ""}`}
    >
      <div
        className={`${readerActive ? "max-w-3xl" : "max-w-4xl"} mx-auto px-4 sm:px-6 py-12 ${readerActive ? `${fontFamily.className} ${fontSize.className}` : ""}`}
      >
        {!readerActive && (
          <Link
            to="/dsa-sheet"
            className="text-sm text-gray-500 hover:text-gray-300 transition mb-6 inline-block"
          >
            ← Back to DSA Sheet
          </Link>
        )}

        <header className="mb-6">
          {!readerActive && (
            <p className="text-xs text-indigo-400 font-medium mb-1">
              Step {step.stepNo} · {step.stepTitle} ›{" "}
              <span className="text-gray-400">{sub.subStepTitle}</span>
            </p>
          )}
          <div className="flex flex-wrap items-baseline gap-3">
            <h1
              className={`${readerActive ? "text-2xl" : "text-3xl"} font-bold ${readerActive ? "" : "text-white"}`}
            >
              {problem.title}
            </h1>
            <span className={`text-sm font-medium ${DIFF_COLORS[problem.difficulty]}`}>
              {problem.difficulty}
            </span>
          </div>
        </header>

        {/* Language selector — controls every code snippet on this page */}
        <div
          className={`flex flex-wrap items-center gap-2 mb-8 sticky top-0 z-10 ${readerActive ? `${theme.bg}/85` : "bg-gray-950/85"} backdrop-blur py-3 border-b ${readerActive ? "border-current/10" : "border-gray-800"}`}
          data-testid="language-selector"
        >
          <label
            htmlFor="language-select"
            className={`text-sm ${readerActive ? "opacity-70" : "text-gray-400"} mr-1`}
          >
            Language:
          </label>
          <select
            id="language-select"
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className={`${readerActive ? `${theme.bg} border-current/20` : "bg-gray-900 border-gray-700 text-white"} border text-sm rounded px-3 py-1.5 cursor-pointer focus:outline-none focus:border-indigo-500`}
            aria-label="Select code snippet language"
          >
            {SUPPORTED_LANGUAGES.map((lang) => (
              <option key={lang} value={lang}>
                {lang}
              </option>
            ))}
          </select>
          {!readerActive && <ReaderModeToggle />}
        </div>

        {resource ? (
          <article className="space-y-10">
            {hasText(resolved.intro) && (
              <section>
                <h2 className="text-xl font-semibold text-white mb-3">Overview</h2>
                <LayeredMarkdown content={resolved.intro} language={language} />
              </section>
            )}

            {resolved.tutorials?.length > 0 && (
              <section>
                <h2 className="text-xl font-semibold text-white mb-3">Related Tutorials</h2>
                <p className="text-gray-400 text-sm mb-3">
                  Study these lessons for a deeper understanding of the concepts covered here:
                </p>
                <ul className="space-y-2">
                  {resolved.tutorials.map((tut) => {
                    const course = COURSES[tut.courseSlug];
                    const lesson = course?.lessons?.find((l) => l.slug === tut.lessonSlug);
                    const title = tut.label || lesson?.title || tut.lessonSlug;
                    return (
                      <li key={`${tut.courseSlug}/${tut.lessonSlug}`}>
                        <Link
                          to={`/tutorials/${tut.courseSlug}/${tut.lessonSlug}`}
                          className="inline-flex items-center gap-2 text-indigo-400 hover:text-indigo-300 transition"
                        >
                          <span className="text-lg">📖</span>
                          <span className="underline">{title}</span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </section>
            )}

            {hasText(resolved.concepts) && (
              <section>
                <h2 className="text-xl font-semibold text-white mb-3">Concepts to Review</h2>
                <LayeredMarkdown content={resolved.concepts} language={language} />
              </section>
            )}

            {hasText(resolved.approach) && (
              <section>
                <h2 className="text-xl font-semibold text-white mb-3">Approach</h2>
                <LayeredMarkdown content={resolved.approach} language={language} />
              </section>
            )}

            {showGlobalComplexity && (
              <section>
                <h2 className="text-xl font-semibold text-white mb-3">Complexity</h2>
                {hasGlobalComplexitySummary && (
                  <ul className="text-gray-300 space-y-1">
                    {resolved.complexity.time && (
                      <li>
                        <span className="text-gray-500">Time:</span>{" "}
                        <MarkdownInline source={resolved.complexity.time} />
                      </li>
                    )}
                    {resolved.complexity.space && (
                      <li>
                        <span className="text-gray-500">Space:</span>{" "}
                        <MarkdownInline source={resolved.complexity.space} />
                      </li>
                    )}
                  </ul>
                )}
                {hasGlobalComplexityBody && (
                  <LayeredMarkdown
                    content={resolved.complexity.body}
                    language={language}
                    className={hasGlobalComplexitySummary ? "mt-4" : ""}
                  />
                )}
              </section>
            )}

            {hasAnySolution && (
              <section>
                <h2 className="text-xl font-semibold text-white mb-3">Solution</h2>
                <div className="space-y-6">
                  {solutions.map((entry, index) => {
                    const heading =
                      entry.title || (showSolutionTitles ? `Approach ${index + 1}` : null);
                    const testId = index === 0 ? "solution-code" : `solution-code-${index}`;
                    const complexity = entry.complexity;
                    return (
                      <div key={index}>
                        {heading && (
                          <h3 className="text-lg font-semibold text-gray-100 mb-2">{heading}</h3>
                        )}
                        {complexity && (complexity.time || complexity.space) && (
                          <p
                            className="text-sm text-gray-300 mb-3 flex flex-wrap gap-x-5 gap-y-1"
                            data-testid={
                              index === 0 ? "solution-complexity" : `solution-complexity-${index}`
                            }
                          >
                            {complexity.time && (
                              <span>
                                <span className="text-gray-500">Time:</span>{" "}
                                <MarkdownInline source={complexity.time} />
                              </span>
                            )}
                            {complexity.space && (
                              <span>
                                <span className="text-gray-500">Space:</span>{" "}
                                <MarkdownInline source={complexity.space} />
                              </span>
                            )}
                          </p>
                        )}
                        {entry.code ? (
                          <CodeBlock code={entry.code} language={language} testId={testId} />
                        ) : (
                          <p className="text-gray-400 italic">
                            A {language} version of this approach hasn&apos;t been written yet. Try
                            another language above.
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>
            )}
          </article>
        ) : (
          <div className="rounded-xl border border-gray-800 bg-gray-900/60 p-8">
            <p className="text-gray-300 leading-relaxed">
              Course material for <strong>{problem.title}</strong> is coming soon. This page will
              contain the conceptual breakdown, intuition, and reference solutions in your selected
              language ({language}).
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
