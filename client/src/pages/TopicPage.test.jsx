import { describe, it, expect } from "vitest";
import { act, render, screen } from "@testing-library/react";
import { Link, MemoryRouter, Route, Routes } from "react-router-dom";
import { ReaderModeProvider } from "../context/ReaderModeContext";
import TopicPage from "./TopicPage";

/** Await this: a lesson's text is loaded while the page renders. */
const renderPage = (path, link = null) =>
  act(async () =>
    render(
      <MemoryRouter initialEntries={[path]}>
        <ReaderModeProvider>
          {link}
          <Routes>
            <Route path="/tutorials/:slug" element={<TopicPage />} />
            <Route path="/tutorials/:slug/:lessonSlug" element={<TopicPage />} />
          </Routes>
        </ReaderModeProvider>
      </MemoryRouter>,
    ),
  );

describe("TopicPage — coming-soon / not-found topics", () => {
  it("renders 404-like message for unknown slug", async () => {
    await renderPage("/tutorials/nonexistent-xyz");
    expect(screen.getByText("Topic Not Found")).toBeInTheDocument();
  });

  it("shows link to browse all tutorials on 404", async () => {
    await renderPage("/tutorials/nonexistent-xyz");
    expect(screen.getByText("Browse all tutorials")).toHaveAttribute("href", "/tutorials");
  });
});

describe("TopicPage — Rust course", () => {
  it("renders the course landing page (first lesson) at /tutorials/rust", async () => {
    await renderPage("/tutorials/rust");
    const headings = screen.getAllByRole("heading", { name: /Rust Tutorial/ });
    expect(headings.length).toBeGreaterThanOrEqual(1);
    expect(
      await screen.findByRole("heading", { name: "Why Should I Learn Rust?" }),
    ).toBeInTheDocument();
    const navItems = screen.getAllByRole("link");
    expect(navItems.length).toBeGreaterThan(10);
  });

  it("renders a specific lesson by slug", async () => {
    await renderPage("/tutorials/rust/rust-ownership");
    expect(await screen.findByRole("heading", { name: /Rust Ownership/ })).toBeInTheDocument();
  });

  it("shows a Lesson Not Found page for an unknown lesson slug", async () => {
    await renderPage("/tutorials/rust/no-such-lesson");
    expect(screen.getByText("Lesson Not Found")).toBeInTheDocument();
  });
});

describe("TopicPage — C course", () => {
  it("renders the course landing page (first lesson) at /tutorials/c", async () => {
    await renderPage("/tutorials/c");
    expect(screen.getByRole("heading", { level: 1, name: "C Tutorial" })).toBeInTheDocument();
    expect(
      await screen.findByRole("heading", { name: "Welcome to the C Tutorial" }),
    ).toBeInTheDocument();
    const navItems = screen.getAllByRole("link");
    expect(navItems.length).toBeGreaterThan(10);
  });

  it("renders a specific lesson by slug", async () => {
    await renderPage("/tutorials/c/c-pointers");
    expect(await screen.findByRole("heading", { name: /C Pointers/ })).toBeInTheDocument();
  });

  it("keeps all its code after a course where one language is selected", async () => {
    await renderPage("/tutorials/dsa", <Link to="/tutorials/c/c-pointers">To the C course</Link>);
    expect(screen.getByLabelText("Code language")).toHaveValue("C++");

    await act(async () => screen.getByRole("link", { name: "To the C course" }).click());
    expect(await screen.findByRole("heading", { name: "C Pointers" })).toBeInTheDocument();
    expect(screen.queryByLabelText("Code language")).toBeNull();
    expect(screen.getAllByRole("button", { name: /^Copy C code/i }).length).toBeGreaterThan(0);
  });

  it("shows a Lesson Not Found page for an unknown lesson slug", async () => {
    await renderPage("/tutorials/c/no-such-lesson");
    expect(screen.getByText("Lesson Not Found")).toBeInTheDocument();
  });
});
