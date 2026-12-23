import { useState, useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import Loaded from "./Loaded";
import Markdown from "./Markdown";
import TopicLogo from "./TopicLogo";
import ReaderModeToggle from "./ReaderModeToggle";
import { useReaderMode } from "../context/ReaderModeContext";
import { getCourseLanguages, filterLessonBody } from "../data/courses";

const LANG_STORAGE_KEY = "course-language";

function readStoredLanguage(validLanguages) {
  try {
    const stored = localStorage.getItem(LANG_STORAGE_KEY);
    if (stored && validLanguages.includes(stored)) return stored;
  } catch {
    /* ignore */
  }
  return validLanguages[0];
}

/** A lesson's text, with only the selected language's code and sections if the course has a choice. */
function LessonText({ body, language }) {
  const source = useMemo(() => filterLessonBody(body, language), [body, language]);
  return <Markdown source={source} />;
}

/**
 * Two-column course layout inspired by w3schools: a sticky sidebar listing
 * every lesson in order, a wide reading column for the lesson body, and
 * Previous / Next pagination at the bottom. The sidebar collapses behind a
 * toggle on small screens. Supports reader mode for distraction-free reading.
 */
export default function CourseLayout({
  topic,
  course,
  lesson,
  prev,
  next,
  basePath,
  languageSupport = false,
}) {
  const languages = languageSupport ? getCourseLanguages(course.slug) : null;
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [readerNav, setReaderNav] = useState(false);
  const [language, setLanguage] = useState(() =>
    languages ? readStoredLanguage(languages) : null,
  );
  const { active: readerActive, theme, fontFamily, fontSize } = useReaderMode();

  useEffect(() => {
    try {
      if (language) localStorage.setItem(LANG_STORAGE_KEY, language);
    } catch {
      /* ignore */
    }
  }, [language]);

  const groupedLessons = useMemo(() => {
    const groups = [];
    let currentGroup = { section: null, lessons: [] };
    for (const l of course.lessons) {
      if (l.section !== currentGroup.section) {
        if (currentGroup.lessons.length > 0) groups.push(currentGroup);
        currentGroup = { section: l.section, lessons: [] };
      }
      currentGroup.lessons.push(l);
    }
    if (currentGroup.lessons.length > 0) groups.push(currentGroup);
    return groups;
  }, [course.lessons]);

  const lessonHref = (l) =>
    l.order === course.lessons[0].order ? basePath : `${basePath}/${l.slug}`;

  const lessonText = (
    <Loaded promise={lesson.loadBody()}>
      {(body) => <LessonText body={body} language={languages && language} />}
    </Loaded>
  );

  // --- Reader Mode view ---
  if (readerActive) {
    return (
      <div className={`min-h-screen ${theme.bg} ${theme.text} transition-colors duration-300`}>
        {/* Minimal floating nav for lessons */}
        <div className="fixed bottom-4 left-4 z-50">
          <button
            type="button"
            onClick={() => setReaderNav((v) => !v)}
            className={`p-3 rounded-full shadow-lg border ${theme.toolbar} backdrop-blur transition`}
            aria-label="Toggle lesson navigation"
            title="Lesson navigation"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 20 20"
              fill="currentColor"
              className="w-5 h-5"
            >
              <path
                fillRule="evenodd"
                d="M2 4.75A.75.75 0 012.75 4h14.5a.75.75 0 010 1.5H2.75A.75.75 0 012 4.75zM2 10a.75.75 0 01.75-.75h14.5a.75.75 0 010 1.5H2.75A.75.75 0 012 10zm0 5.25a.75.75 0 01.75-.75h14.5a.75.75 0 010 1.5H2.75a.75.75 0 01-.75-.75z"
                clipRule="evenodd"
              />
            </svg>
          </button>
          {readerNav && (
            <nav
              className={`absolute bottom-14 left-0 w-64 max-h-80 overflow-y-auto rounded-xl border ${theme.toolbar} backdrop-blur shadow-2xl p-3`}
              aria-label="Lesson navigation"
            >
              <div className="space-y-4">
                {groupedLessons.map((group, groupIdx) => (
                  <div
                    key={groupIdx}
                    className={groupIdx > 0 ? "pt-2 border-t border-gray-200/10" : ""}
                  >
                    {group.section && (
                      <h3 className="px-3 text-[11px] font-black uppercase tracking-widest text-indigo-400 mb-2 mt-1">
                        {group.section}
                      </h3>
                    )}
                    <ol className="space-y-1">
                      {group.lessons.map((l) => {
                        const isCurrent = l.slug === lesson.slug;
                        return (
                          <li key={l.slug}>
                            <Link
                              to={lessonHref(l)}
                              onClick={() => setReaderNav(false)}
                              aria-current={isCurrent ? "page" : undefined}
                              className={`block rounded-md px-3 py-2 text-sm transition ${
                                isCurrent
                                  ? "bg-indigo-600/90 text-white font-medium"
                                  : "opacity-70 hover:opacity-100 hover:bg-black/10"
                              }`}
                            >
                              {l.title}
                            </Link>
                          </li>
                        );
                      })}
                    </ol>
                  </div>
                ))}
              </div>
            </nav>
          )}
        </div>

        {/* Content */}
        <div
          className={`max-w-3xl mx-auto px-6 sm:px-8 py-12 ${fontFamily.className} ${fontSize.className}`}
        >
          <article className="leading-relaxed">{lessonText}</article>

          {/* Prev / Next navigation */}
          <div className="mt-12 flex flex-wrap justify-between gap-4 border-t border-current/10 pt-6 pb-16 opacity-70">
            {prev ? (
              <Link
                to={lessonHref(prev)}
                rel="prev"
                className="inline-flex items-center gap-2 text-sm hover:opacity-100 transition"
              >
                ← {prev.title}
              </Link>
            ) : (
              <span />
            )}
            {next ? (
              <Link
                to={lessonHref(next)}
                rel="next"
                className="inline-flex items-center gap-2 text-sm hover:opacity-100 transition ml-auto"
              >
                {next.title} →
              </Link>
            ) : (
              <span />
            )}
          </div>
        </div>
      </div>
    );
  }

  // --- Normal view ---
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <Link
        to="/tutorials"
        className="text-sm text-gray-500 hover:text-gray-300 transition mb-6 inline-block"
      >
        ← All tutorials
      </Link>

      <div className="flex flex-wrap items-center gap-3 mb-6">
        <TopicLogo topic={topic} size="lg" />
        <div>
          <h1 className="text-3xl font-bold text-white">{topic.name} Tutorial</h1>
          <span className="text-sm text-gray-500">{topic.group}</span>
        </div>
      </div>

      {/* Action row: sidebar toggle + language + reader mode — all on one line */}
      <div className="flex flex-wrap items-center gap-2 mb-6">
        <button
          type="button"
          className="md:hidden inline-flex items-center gap-2 rounded-lg border border-gray-700 bg-gray-900 px-3 py-2 text-sm text-gray-200 hover:bg-gray-800 transition"
          onClick={() => setSidebarOpen((v) => !v)}
          aria-expanded={sidebarOpen}
          aria-controls="course-sidebar"
        >
          <span aria-hidden="true">☰</span>
          {sidebarOpen ? "Hide" : "Show"} lessons ({course.lessons.length})
        </button>
        <div className="ml-auto flex items-center gap-2">
          {languages && (
            <select
              id="course-lang-select"
              aria-label="Code language"
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="rounded-lg border border-gray-700 bg-gray-800 px-3 py-1.5 text-sm text-gray-200 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 transition"
            >
              {languages.map((lang) => (
                <option key={lang} value={lang}>
                  {lang}
                </option>
              ))}
            </select>
          )}
          <ReaderModeToggle />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-[260px_1fr] gap-8">
        <aside id="course-sidebar" className={`${sidebarOpen ? "block" : "hidden"} md:block`}>
          <nav
            aria-label={`${topic.name} course lessons`}
            className="md:sticky md:top-20 max-h-[calc(100vh-6rem)] overflow-y-auto rounded-xl border border-gray-800 bg-gray-900/60 p-3"
          >
            <div className="space-y-6">
              {groupedLessons.map((group, groupIdx) => (
                <div key={groupIdx} className={groupIdx > 0 ? "pt-4 border-t border-gray-800" : ""}>
                  {group.section && (
                    <h3 className="px-3 text-[11px] font-black uppercase tracking-widest text-indigo-400 mb-3">
                      {group.section}
                    </h3>
                  )}
                  <ol className="space-y-1">
                    {group.lessons.map((l) => {
                      const active = l.slug === lesson.slug;
                      return (
                        <li key={l.slug}>
                          <Link
                            to={lessonHref(l)}
                            onClick={() => setSidebarOpen(false)}
                            aria-current={active ? "page" : undefined}
                            className={`block rounded-md px-3 py-2 text-sm transition ${
                              active
                                ? "bg-indigo-600/90 text-white font-medium"
                                : "text-gray-300 hover:bg-gray-800 hover:text-white"
                            }`}
                          >
                            {l.title}
                          </Link>
                        </li>
                      );
                    })}
                  </ol>
                </div>
              ))}
            </div>
          </nav>
        </aside>

        <article className="min-w-0 rounded-xl border border-gray-800 bg-gray-900/60 p-6 sm:p-8">
          {lessonText}

          <div className="mt-10 flex flex-col sm:flex-row gap-3 sm:justify-between border-t border-gray-800 pt-6">
            {prev ? (
              <Link
                to={lessonHref(prev)}
                rel="prev"
                className="inline-flex items-center gap-2 rounded-lg border border-gray-700 bg-gray-900 px-4 py-2 text-sm text-gray-200 hover:bg-gray-800 hover:text-white transition"
              >
                ← {prev.title}
              </Link>
            ) : (
              <span />
            )}
            {next ? (
              <Link
                to={lessonHref(next)}
                rel="next"
                className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500 transition sm:ml-auto"
              >
                {next.title} →
              </Link>
            ) : (
              <span />
            )}
          </div>
        </article>
      </div>
    </div>
  );
}
