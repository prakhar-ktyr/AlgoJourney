import { describe, it, expect } from "vitest";
import {
  COURSES,
  getCourse,
  hasCourse,
  getLesson,
  getAdjacentLessons,
  hasLanguageSupport,
  LANGUAGE_COURSES,
  COURSE_LANGUAGE_MAP,
  getCourseLanguages,
  filterLessonBody,
} from "./courses";
import { deadLinks } from "../test/deadLinks";
import { markdownProblems } from "../test/markdownProblems";

describe("courses loader", () => {
  it("registers the C course", () => {
    expect(hasCourse("c")).toBe(true);
    expect(getCourse("c")).not.toBeNull();
  });

  it("loads multiple lessons for C in the right order", () => {
    const c = getCourse("c");
    expect(c.lessons.length).toBeGreaterThanOrEqual(10);
    const orders = c.lessons.map((l) => l.order);
    const sorted = [...orders].sort((a, b) => a - b);
    expect(orders).toEqual(sorted);
  });

  it("uses the first lesson as the landing page when lessonSlug is omitted", () => {
    const first = getCourse("c").lessons[0];
    expect(getLesson("c").slug).toBe(first.slug);
    expect(getLesson("c", undefined).slug).toBe(first.slug);
  });

  it("looks up a lesson by slug", () => {
    const lesson = getLesson("c", "c-pointers");
    expect(lesson).not.toBeNull();
    expect(lesson.title.toLowerCase()).toContain("pointer");
    expect(lesson.body.length).toBeGreaterThan(50);
  });

  it("returns null for an unknown course or lesson", () => {
    expect(getCourse("not-a-real-course")).toBeNull();
    expect(getLesson("c", "no-such-lesson")).toBeNull();
    expect(hasCourse("not-a-real-course-xyz")).toBe(false);
  });

  it("contains only Markdown that the page can show", () => {
    const problems = Object.values(COURSES).flatMap((course) =>
      course.lessons.flatMap((lesson) =>
        markdownProblems(lesson.body).map((problem) => `${lesson.slug}: ${problem}`),
      ),
    );
    expect(problems).toEqual([]);
  });

  it("links only to pages that exist", () => {
    const dead = Object.values(COURSES).flatMap((course) =>
      course.lessons.flatMap((lesson) =>
        deadLinks(lesson.body).map((href) => `${lesson.slug}: ${href}`),
      ),
    );
    expect(dead).toEqual([]);
  });

  it("computes prev/next correctly", () => {
    const c = getCourse("c");
    const second = c.lessons[1];
    const [prev, next] = getAdjacentLessons("c", second.slug);
    expect(prev.slug).toBe(c.lessons[0].slug);
    expect(next.slug).toBe(c.lessons[2].slug);
  });

  it("returns null prev for the first lesson and null next for the last", () => {
    const c = getCourse("c");
    const [firstPrev] = getAdjacentLessons("c", c.lessons[0].slug);
    const [, lastNext] = getAdjacentLessons("c", c.lessons[c.lessons.length - 1].slug);
    expect(firstPrev).toBeNull();
    expect(lastNext).toBeNull();
  });

  it("exposes COURSES as a slug-keyed object", () => {
    expect(COURSES.c).toBeDefined();
    expect(COURSES.c.slug).toBe("c");
  });

  it("parses the section frontmatter from markdown files", () => {
    const os = getCourse("operating-systems");
    expect(os).not.toBeNull();

    // The first lesson should be in the Introduction & Foundations section
    const home = getLesson("operating-systems", "os-home");
    expect(home.section).toBe("Introduction & Foundations");

    // Check a memory management lesson
    const mem = getLesson("operating-systems", "os-paging");
    expect(mem.section).toBe("Memory Management");
  });

  it("registers the Python course with substantive content", () => {
    expect(hasCourse("python")).toBe(true);
    const py = getCourse("python");
    expect(py.lessons.length).toBeGreaterThanOrEqual(30);

    const orders = py.lessons.map((l) => l.order);
    const sorted = [...orders].sort((a, b) => a - b);
    expect(orders).toEqual(sorted);

    const home = getLesson("python");
    expect(home.title.toLowerCase()).toContain("python");
    expect(home.body.length).toBeGreaterThan(50);

    const oop = getLesson("python", "python-classes-objects");
    expect(oop).not.toBeNull();
    expect(oop.body.toLowerCase()).toContain("class");
  });

  it("Python course has consecutive lesson numbering with no gaps", () => {
    const py = getCourse("python");
    const orders = py.lessons.map((l) => l.order).sort((a, b) => a - b);
    const expected = Array.from({ length: orders.length }, (_, i) => orders[0] + i);
    expect(orders).toEqual(expected);
  });

  it("registers the Java course with substantive content", () => {
    expect(hasCourse("java")).toBe(true);
    const java = getCourse("java");
    expect(java.lessons.length).toBeGreaterThanOrEqual(40);

    const orders = java.lessons.map((l) => l.order);
    const sorted = [...orders].sort((a, b) => a - b);
    expect(orders).toEqual(sorted);

    const home = getLesson("java");
    expect(home.title.toLowerCase()).toContain("java");
    expect(home.body.length).toBeGreaterThan(50);

    const oop = getLesson("java", "java-classes-objects");
    expect(oop).not.toBeNull();
    expect(oop.body.toLowerCase()).toContain("class");
  });

  it("registers the TypeScript course with substantive content", () => {
    expect(hasCourse("typescript")).toBe(true);
    const ts = getCourse("typescript");
    expect(ts.lessons.length).toBeGreaterThanOrEqual(40);

    const orders = ts.lessons.map((l) => l.order);
    const sorted = [...orders].sort((a, b) => a - b);
    expect(orders).toEqual(sorted);

    const home = getLesson("typescript");
    expect(home.title.toLowerCase()).toContain("typescript");
    expect(home.body.length).toBeGreaterThan(50);

    // Check a file we know exists:
    const syntax = getLesson("typescript", "typescript-syntax");
    expect(syntax).not.toBeNull();
    expect(syntax.body.toLowerCase()).toContain("syntax");
  });

  it("registers the Rust course with substantive content", () => {
    expect(hasCourse("rust")).toBe(true);
    const rust = getCourse("rust");
    expect(rust.lessons.length).toBeGreaterThanOrEqual(55);

    const orders = rust.lessons.map((l) => l.order);
    const sorted = [...orders].sort((a, b) => a - b);
    expect(orders).toEqual(sorted);

    const home = getLesson("rust");
    expect(home.title.toLowerCase()).toContain("rust");
    expect(home.body.length).toBeGreaterThan(50);

    const ownership = getLesson("rust", "rust-ownership");
    expect(ownership).not.toBeNull();
    expect(ownership.body.toLowerCase()).toContain("ownership");
  });

  it("registers the HTML course with substantive content", () => {
    expect(hasCourse("html")).toBe(true);
    const html = getCourse("html");
    expect(html.lessons.length).toBeGreaterThanOrEqual(65);

    const orders = html.lessons.map((l) => l.order);
    const sorted = [...orders].sort((a, b) => a - b);
    expect(orders).toEqual(sorted);

    const home = getLesson("html");
    expect(home.title.toLowerCase()).toContain("html");
    expect(home.body.length).toBeGreaterThan(50);

    const forms = getLesson("html", "html-forms");
    expect(forms).not.toBeNull();
    expect(forms.body.toLowerCase()).toContain("form");
  });

  it("registers the React course with substantive content", () => {
    expect(hasCourse("react")).toBe(true);
    const react = getCourse("react");
    expect(react.lessons.length).toBeGreaterThanOrEqual(50);

    const orders = react.lessons.map((l) => l.order);
    const sorted = [...orders].sort((a, b) => a - b);
    expect(orders).toEqual(sorted);

    const home = getLesson("react");
    expect(home.title.toLowerCase()).toContain("react");
    expect(home.body.length).toBeGreaterThan(50);

    const hooks = getLesson("react", "react-hooks");
    expect(hooks).not.toBeNull();
    expect(hooks.body.toLowerCase()).toContain("hook");
  });

  it("registers the Node.js course with substantive content", () => {
    expect(hasCourse("nodejs")).toBe(true);
    const nodejs = getCourse("nodejs");
    expect(nodejs.lessons.length).toBeGreaterThanOrEqual(50);

    const orders = nodejs.lessons.map((l) => l.order);
    const sorted = [...orders].sort((a, b) => a - b);
    expect(orders).toEqual(sorted);

    const home = getLesson("nodejs");
    expect(home.title.toLowerCase()).toContain("node");
    expect(home.body.length).toBeGreaterThan(50);

    const modules = getLesson("nodejs", "nodejs-modules");
    expect(modules).not.toBeNull();
    expect(modules.body.toLowerCase()).toContain("module");
  });

  it("registers the Next.js course with substantive content", () => {
    expect(hasCourse("nextjs")).toBe(true);
    const nextjs = getCourse("nextjs");
    expect(nextjs.lessons.length).toBeGreaterThanOrEqual(55);

    const orders = nextjs.lessons.map((l) => l.order);
    const sorted = [...orders].sort((a, b) => a - b);
    expect(orders).toEqual(sorted);

    const home = getLesson("nextjs");
    expect(home.title.toLowerCase()).toContain("next");
    expect(home.body.length).toBeGreaterThan(50);

    const routing = getLesson("nextjs", "nextjs-pages-routing");
    expect(routing).not.toBeNull();
    expect(routing.body.toLowerCase()).toContain("route");
  });

  it("registers the Web APIs & REST course with substantive content", () => {
    expect(hasCourse("web-apis-rest")).toBe(true);
    const course = getCourse("web-apis-rest");
    expect(course.lessons.length).toBeGreaterThanOrEqual(55);

    const orders = course.lessons.map((l) => l.order);
    const sorted = [...orders].sort((a, b) => a - b);
    expect(orders).toEqual(sorted);

    const home = getLesson("web-apis-rest");
    expect(home.title.toLowerCase()).toContain("api");
    expect(home.body.length).toBeGreaterThan(50);

    const rest = getLesson("web-apis-rest", "web-apis-rest-what-is-rest");
    expect(rest).not.toBeNull();
    expect(rest.body.toLowerCase()).toContain("rest");
  });

  it("registers the GraphQL course with substantive content", () => {
    expect(hasCourse("graphql")).toBe(true);
    const course = getCourse("graphql");
    expect(course.lessons.length).toBeGreaterThanOrEqual(55);

    const orders = course.lessons.map((l) => l.order);
    const sorted = [...orders].sort((a, b) => a - b);
    expect(orders).toEqual(sorted);

    const home = getLesson("graphql");
    expect(home.title.toLowerCase()).toContain("graphql");
    expect(home.body.length).toBeGreaterThan(50);

    const resolvers = getLesson("graphql", "graphql-resolvers");
    expect(resolvers).not.toBeNull();
    expect(resolvers.body.toLowerCase()).toContain("resolver");
  });

  it("registers the Cybersecurity course with substantive content", () => {
    expect(hasCourse("cybersecurity")).toBe(true);
    const course = getCourse("cybersecurity");
    expect(course.lessons.length).toBeGreaterThanOrEqual(55);

    const orders = course.lessons.map((l) => l.order);
    const sorted = [...orders].sort((a, b) => a - b);
    expect(orders).toEqual(sorted);

    const home = getLesson("cybersecurity");
    expect(home.title.toLowerCase()).toContain("cybersecurity");
    expect(home.body.length).toBeGreaterThan(50);

    const xss = getLesson("cybersecurity", "cybersecurity-xss");
    expect(xss).not.toBeNull();
    expect(xss.body.toLowerCase()).toContain("xss");
  });

  it("registers the Blockchain course with substantive content", () => {
    expect(hasCourse("blockchain")).toBe(true);
    const course = getCourse("blockchain");
    expect(course.lessons.length).toBeGreaterThanOrEqual(55);

    const orders = course.lessons.map((l) => l.order);
    const sorted = [...orders].sort((a, b) => a - b);
    expect(orders).toEqual(sorted);

    const home = getLesson("blockchain");
    expect(home.title.toLowerCase()).toContain("blockchain");
    expect(home.body.length).toBeGreaterThan(50);

    const solidity = getLesson("blockchain", "blockchain-solidity-basics");
    expect(solidity).not.toBeNull();
    expect(solidity.body.toLowerCase()).toContain("solidity");
  });

  it("registers the Quantum Computing course with substantive content", () => {
    expect(hasCourse("quantum-computing")).toBe(true);
    const course = getCourse("quantum-computing");
    expect(course.lessons.length).toBeGreaterThanOrEqual(55);

    const orders = course.lessons.map((l) => l.order);
    const sorted = [...orders].sort((a, b) => a - b);
    expect(orders).toEqual(sorted);

    const home = getLesson("quantum-computing");
    expect(home.title.toLowerCase()).toContain("quantum");
    expect(home.body.length).toBeGreaterThan(50);

    const grovers = getLesson("quantum-computing", "qc-grovers-algorithm");
    expect(grovers).not.toBeNull();
    expect(grovers.body.toLowerCase()).toContain("grover");
  });

  it("registers the OOP course with substantive content", () => {
    expect(hasCourse("oop")).toBe(true);
    const course = getCourse("oop");
    expect(course.lessons.length).toBeGreaterThanOrEqual(55);

    const orders = course.lessons.map((l) => l.order);
    const sorted = [...orders].sort((a, b) => a - b);
    expect(orders).toEqual(sorted);

    const home = getLesson("oop");
    expect(home.title.toLowerCase()).toContain("oop");
    expect(home.body.length).toBeGreaterThan(50);

    const encapsulation = getLesson("oop", "oop-encapsulation");
    expect(encapsulation).not.toBeNull();
    expect(encapsulation.body.toLowerCase()).toContain("encapsulation");
  });

  it("registers the Discrete Mathematics course with substantive content", () => {
    expect(hasCourse("discrete-mathematics")).toBe(true);
    const course = getCourse("discrete-mathematics");
    expect(course.lessons.length).toBeGreaterThanOrEqual(65);

    const orders = course.lessons.map((l) => l.order);
    const sorted = [...orders].sort((a, b) => a - b);
    expect(orders).toEqual(sorted);

    const home = getLesson("discrete-mathematics");
    expect(home.title.toLowerCase()).toContain("discrete");
    expect(home.body.length).toBeGreaterThan(50);

    const induction = getLesson("discrete-mathematics", "dm-mathematical-induction");
    expect(induction).not.toBeNull();
    expect(induction.body.toLowerCase()).toContain("induction");

    const graphs = getLesson("discrete-mathematics", "dm-intro-to-graphs");
    expect(graphs).not.toBeNull();
    expect(graphs.body.toLowerCase()).toContain("graph");
  });

  it("registers the DSA course with substantive content", () => {
    expect(hasCourse("dsa")).toBe(true);
    const course = getCourse("dsa");
    expect(course.lessons.length).toBeGreaterThanOrEqual(65);

    const orders = course.lessons.map((l) => l.order);
    const sorted = [...orders].sort((a, b) => a - b);
    expect(orders).toEqual(sorted);

    const home = getLesson("dsa");
    expect(home.title.toLowerCase()).toContain("dsa");
    expect(home.body.length).toBeGreaterThan(50);

    const bigO = getLesson("dsa", "dsa-big-o-notation");
    expect(bigO).not.toBeNull();
    expect(bigO.body.toLowerCase()).toContain("big o");

    const mergeSort = getLesson("dsa", "dsa-merge-sort");
    expect(mergeSort).not.toBeNull();
    expect(mergeSort.body.toLowerCase()).toContain("merge");
  });

  it("registers the Testing & QA course with substantive content", () => {
    expect(hasCourse("testing-qa")).toBe(true);
    const course = getCourse("testing-qa");
    expect(course.lessons.length).toBeGreaterThanOrEqual(65);

    const orders = course.lessons.map((l) => l.order);
    const sorted = [...orders].sort((a, b) => a - b);
    expect(orders).toEqual(sorted);

    const home = getLesson("testing-qa");
    expect(home.title.toLowerCase()).toContain("testing");
    expect(home.body.length).toBeGreaterThan(50);

    const unitTest = getLesson("testing-qa", "tqa-unit-testing");
    expect(unitTest).not.toBeNull();
    expect(unitTest.body.toLowerCase()).toContain("unit");

    const integration = getLesson("testing-qa", "tqa-integration-testing");
    expect(integration).not.toBeNull();
    expect(integration.body.toLowerCase()).toContain("integration");
  });

  it("registers the Linux & Shell Scripting course with substantive content", () => {
    expect(hasCourse("linux-shell")).toBe(true);
    const course = getCourse("linux-shell");
    expect(course.lessons.length).toBeGreaterThanOrEqual(65);

    const orders = course.lessons.map((l) => l.order);
    const sorted = [...orders].sort((a, b) => a - b);
    expect(orders).toEqual(sorted);

    const home = getLesson("linux-shell");
    expect(home.title.toLowerCase()).toContain("linux");
    expect(home.body.length).toBeGreaterThan(50);

    const grep = getLesson("linux-shell", "ls-grep");
    expect(grep).not.toBeNull();
    expect(grep.body.toLowerCase()).toContain("grep");

    const scripting = getLesson("linux-shell", "ls-intro-scripting");
    expect(scripting).not.toBeNull();
    expect(scripting.body.toLowerCase()).toContain("script");
  });

  it("registers the NLP course with substantive content", () => {
    expect(hasCourse("nlp")).toBe(true);
    const course = getCourse("nlp");
    expect(course.lessons.length).toBeGreaterThanOrEqual(65);

    const orders = course.lessons.map((l) => l.order);
    const sorted = [...orders].sort((a, b) => a - b);
    expect(orders).toEqual(sorted);

    const home = getLesson("nlp");
    expect(home.title.toLowerCase()).toContain("natural language");
    expect(home.body.length).toBeGreaterThan(50);

    const tokenization = getLesson("nlp", "nlp-tokenization");
    expect(tokenization).not.toBeNull();
    expect(tokenization.body.toLowerCase()).toContain("token");

    const transformers = getLesson("nlp", "nlp-transformers");
    expect(transformers).not.toBeNull();
    expect(transformers.body.toLowerCase()).toContain("attention");
  });

  it("registers the Deep Learning course with substantive content", () => {
    expect(hasCourse("deep-learning")).toBe(true);
    const course = getCourse("deep-learning");
    expect(course.lessons.length).toBeGreaterThanOrEqual(65);

    const orders = course.lessons.map((l) => l.order);
    const sorted = [...orders].sort((a, b) => a - b);
    expect(orders).toEqual(sorted);

    const home = getLesson("deep-learning");
    expect(home.title.toLowerCase()).toContain("deep learning");
    expect(home.body.length).toBeGreaterThan(50);

    const gradientDescent = getLesson("deep-learning", "dl-gradient-descent");
    expect(gradientDescent).not.toBeNull();
    expect(gradientDescent.body.toLowerCase()).toContain("gradient");

    const transformers = getLesson("deep-learning", "dl-transformers");
    expect(transformers).not.toBeNull();
    expect(transformers.body.toLowerCase()).toContain("attention");
  });

  it("registers the Computer Vision course with substantive content", () => {
    expect(hasCourse("computer-vision")).toBe(true);
    const course = getCourse("computer-vision");
    expect(course.lessons.length).toBeGreaterThanOrEqual(65);

    const orders = course.lessons.map((l) => l.order);
    const sorted = [...orders].sort((a, b) => a - b);
    expect(orders).toEqual(sorted);

    const home = getLesson("computer-vision");
    expect(home.title.toLowerCase()).toContain("computer vision");
    expect(home.body.length).toBeGreaterThan(50);

    const edges = getLesson("computer-vision", "cv-gradients");
    expect(edges).not.toBeNull();
    expect(edges.body.toLowerCase()).toContain("edge");

    const detection = getLesson("computer-vision", "cv-object-detection");
    expect(detection).not.toBeNull();
    expect(detection.body.toLowerCase()).toContain("yolo");
  });

  it("registers the Data Science course with substantive content", () => {
    expect(hasCourse("data-science")).toBe(true);
    const course = getCourse("data-science");
    expect(course.lessons.length).toBeGreaterThanOrEqual(65);

    const orders = course.lessons.map((l) => l.order);
    const sorted = [...orders].sort((a, b) => a - b);
    expect(orders).toEqual(sorted);

    const home = getLesson("data-science");
    expect(home.title.toLowerCase()).toContain("data science");
    expect(home.body.length).toBeGreaterThan(50);

    const pandas = getLesson("data-science", "ds-pandas-dataframes");
    expect(pandas).not.toBeNull();
    expect(pandas.body.toLowerCase()).toContain("dataframe");

    const regression = getLesson("data-science", "ds-linear-regression");
    expect(regression).not.toBeNull();
    expect(regression.body.toLowerCase()).toContain("regression");
  });

  it("registers the Theory of Computation course with substantive content", () => {
    expect(hasCourse("theory-of-computation")).toBe(true);
    const course = getCourse("theory-of-computation");
    expect(course.lessons.length).toBeGreaterThanOrEqual(65);

    const orders = course.lessons.map((l) => l.order);
    const sorted = [...orders].sort((a, b) => a - b);
    expect(orders).toEqual(sorted);

    const home = getLesson("theory-of-computation");
    expect(home.title.toLowerCase()).toContain("theory of computation");
    expect(home.body.length).toBeGreaterThan(50);

    const dfa = getLesson("theory-of-computation", "toc-dfa");
    expect(dfa).not.toBeNull();
    expect(dfa.body.toLowerCase()).toContain("transition");

    const halting = getLesson("theory-of-computation", "toc-halting");
    expect(halting).not.toBeNull();
    expect(halting.body.toLowerCase()).toContain("undecidable");
  });

  it("registers the Compiler Design course with substantive content", () => {
    expect(hasCourse("compiler-design")).toBe(true);
    const course = getCourse("compiler-design");
    expect(course.lessons.length).toBeGreaterThanOrEqual(65);

    const orders = course.lessons.map((l) => l.order);
    const sorted = [...orders].sort((a, b) => a - b);
    expect(orders).toEqual(sorted);

    const home = getLesson("compiler-design");
    expect(home.title.toLowerCase()).toContain("compiler");
    expect(home.body.length).toBeGreaterThan(50);

    const lexer = getLesson("compiler-design", "cd-hand-lexer");
    expect(lexer).not.toBeNull();
    expect(lexer.body.toLowerCase()).toContain("token");

    const lr0 = getLesson("compiler-design", "cd-lr0");
    expect(lr0).not.toBeNull();
    expect(lr0.body.toLowerCase()).toContain("item");
  });

  it("registers the Cloud Computing course with substantive content", () => {
    expect(hasCourse("cloud-computing")).toBe(true);
    const course = getCourse("cloud-computing");
    expect(course.lessons.length).toBeGreaterThanOrEqual(65);

    const orders = course.lessons.map((l) => l.order);
    const sorted = [...orders].sort((a, b) => a - b);
    expect(orders).toEqual(sorted);

    const home = getLesson("cloud-computing");
    expect(home.title.toLowerCase()).toContain("cloud");
    expect(home.body.length).toBeGreaterThan(50);

    const vpc = getLesson("cloud-computing", "cc-vpc-subnets");
    expect(vpc).not.toBeNull();
    expect(vpc.body.toLowerCase()).toContain("subnet");

    const iam = getLesson("cloud-computing", "cc-iam");
    expect(iam).not.toBeNull();
    expect(iam.body.toLowerCase()).toContain("identity");
  });

  it("registers the Distributed Systems course with substantive content", () => {
    expect(hasCourse("distributed-systems")).toBe(true);
    const course = getCourse("distributed-systems");
    expect(course.lessons.length).toBeGreaterThanOrEqual(65);

    const orders = course.lessons.map((l) => l.order);
    const sorted = [...orders].sort((a, b) => a - b);
    expect(orders).toEqual(sorted);

    const home = getLesson("distributed-systems");
    expect(home.title.toLowerCase()).toContain("distributed");
    expect(home.body.length).toBeGreaterThan(50);

    const raft = getLesson("distributed-systems", "ds-raft");
    expect(raft).not.toBeNull();
    expect(raft.body.toLowerCase()).toContain("leader");

    const cap = getLesson("distributed-systems", "ds-cap");
    expect(cap).not.toBeNull();
    expect(cap.body.toLowerCase()).toContain("partition");
  });

  it("marks DSA, OOP, Discrete Math, and Testing & QA as language-supported courses", () => {
    expect(hasLanguageSupport("dsa")).toBe(true);
    expect(hasLanguageSupport("oop")).toBe(true);
    expect(hasLanguageSupport("discrete-mathematics")).toBe(true);
    expect(hasLanguageSupport("testing-qa")).toBe(true);
    expect(hasLanguageSupport("c")).toBe(false);
    expect(hasLanguageSupport("javascript")).toBe(false);
    expect(hasLanguageSupport("linux-shell")).toBe(false);
    expect(hasLanguageSupport("nlp")).toBe(false);
    expect(hasLanguageSupport("deep-learning")).toBe(false);
    expect(hasLanguageSupport("computer-vision")).toBe(false);
    expect(hasLanguageSupport("data-science")).toBe(false);
    expect(hasLanguageSupport("theory-of-computation")).toBe(false);
    expect(hasLanguageSupport("compiler-design")).toBe(false);
    expect(hasLanguageSupport("cloud-computing")).toBe(false);
    expect(hasLanguageSupport("distributed-systems")).toBe(false);
    expect(LANGUAGE_COURSES.has("dsa")).toBe(true);
    expect(LANGUAGE_COURSES.has("oop")).toBe(true);
    expect(LANGUAGE_COURSES.has("discrete-mathematics")).toBe(true);
    expect(LANGUAGE_COURSES.has("testing-qa")).toBe(true);
  });

  it("provides per-course language lists", () => {
    expect(getCourseLanguages("dsa")).toEqual(["C++", "Java", "Python", "JavaScript"]);
    expect(getCourseLanguages("oop")).toEqual(["C++", "C#", "Java", "Python", "JavaScript"]);
    expect(getCourseLanguages("discrete-mathematics")).toEqual([
      "C++",
      "C#",
      "Java",
      "Python",
      "JavaScript",
    ]);
    expect(getCourseLanguages("testing-qa")).toEqual(["Python", "JavaScript", "Java", "C#"]);
    expect(getCourseLanguages("c")).toBeNull();
    expect(COURSE_LANGUAGE_MAP.dsa).not.toContain("C#");
    expect(COURSE_LANGUAGE_MAP.oop).toContain("C#");
    expect(COURSE_LANGUAGE_MAP["discrete-mathematics"]).toContain("C#");
    expect(COURSE_LANGUAGE_MAP["testing-qa"]).toContain("Python");
    expect(COURSE_LANGUAGE_MAP["testing-qa"]).toContain("C#");
  });

  it("filters code fences by selected language", () => {
    const body = [
      "# Heading",
      "",
      "```cpp",
      "int x = 1;",
      "```",
      "",
      "```python",
      "x = 1",
      "```",
    ].join("\n");

    const forCpp = filterLessonBody(body, "C++");
    expect(forCpp).toContain("```cpp");
    expect(forCpp).not.toContain("```python");

    const forPy = filterLessonBody(body, "Python");
    expect(forPy).toContain("```python");
    expect(forPy).not.toContain("```cpp");
  });

  it("resolves per-language section overrides", () => {
    const body = [
      "## Overview",
      "Generic overview.",
      "",
      "## Overview (Python)",
      "Python-specific overview.",
      "",
      "## Details",
      "Shared details.",
    ].join("\n");

    const pyResult = filterLessonBody(body, "Python");
    expect(pyResult).toContain("Python-specific overview.");
    expect(pyResult).not.toContain("Generic overview.");
    expect(pyResult).toContain("Shared details.");

    const javaResult = filterLessonBody(body, "Java");
    expect(javaResult).toContain("Generic overview.");
    expect(javaResult).not.toContain("Python-specific overview.");
    expect(javaResult).toContain("Shared details.");
  });

  it("keeps untagged code fences when filtering by language", () => {
    const body = ["```", "plain code", "```", "", "```java", "int x = 1;", "```"].join("\n");

    const forPy = filterLessonBody(body, "Python");
    expect(forPy).toContain("plain code");
    expect(forPy).not.toContain("int x = 1;");
  });

  it("includes standalone language sections only for the matching language", () => {
    const body = [
      "## Intro",
      "Shared intro.",
      "",
      "## Properties (C#)",
      "C#-specific properties.",
      "",
      "## @classmethod (Python)",
      "Python classmethod.",
      "",
      "## Outro",
      "Shared outro.",
    ].join("\n");

    const csharpResult = filterLessonBody(body, "C#");
    expect(csharpResult).toContain("C#-specific properties.");
    expect(csharpResult).not.toContain("Python classmethod.");
    expect(csharpResult).toContain("Shared intro.");
    expect(csharpResult).toContain("Shared outro.");

    const pyResult = filterLessonBody(body, "Python");
    expect(pyResult).toContain("Python classmethod.");
    expect(pyResult).not.toContain("C#-specific properties.");

    const javaResult = filterLessonBody(body, "Java");
    expect(javaResult).not.toContain("C#-specific properties.");
    expect(javaResult).not.toContain("Python classmethod.");
    expect(javaResult).toContain("Shared intro.");
  });
});
