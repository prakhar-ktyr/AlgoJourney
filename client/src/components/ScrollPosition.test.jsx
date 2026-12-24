import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { act, cleanup, render, screen } from "@testing-library/react";
import { Link, MemoryRouter, Route, Routes, useNavigate } from "react-router-dom";
import Loaded from "./Loaded";

function Page({ text }) {
  const navigate = useNavigate();
  return (
    <>
      <Loaded promise={text}>{(value) => <h1>{value}</h1>}</Loaded>
      <Link to="/second">Next</Link>
      <button onClick={() => navigate(-1)}>Back</button>
    </>
  );
}

/** Opens the first page, also as a reload does: only the tab's storage is still there then. */
async function open(first = Promise.resolve("First"), second = Promise.resolve("Second")) {
  cleanup();
  vi.resetModules();
  const { default: ScrollPosition } = await import("./ScrollPosition");
  await act(async () =>
    render(
      <MemoryRouter initialEntries={[{ pathname: "/first", key: "first" }]}>
        <ScrollPosition />
        <Routes>
          <Route path="/first" element={<Page text={first} />} />
          <Route path="/second" element={<Page text={second} />} />
        </Routes>
      </MemoryRouter>,
    ),
  );
}
const click = (role, name) => act(async () => screen.getByRole(role, { name }).click());
/** What a browser says before a reload, and when another tab or site is opened. */
const leave = () => document.dispatchEvent(new Event("visibilitychange"));

describe("ScrollPosition", () => {
  beforeEach(() => {
    sessionStorage.clear();
    // A page without its text is too short to scroll.
    vi.spyOn(window, "scrollTo").mockImplementation((x, y) =>
      vi.stubGlobal("scrollY", document.querySelector("h1") ? y : 0),
    );
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it("starts a page at its top when it's opened through a link", async () => {
    await open();
    window.scrollTo(0, 1500);
    await click("link", "Next");
    expect(screen.getByRole("heading")).toHaveTextContent("Second");
    expect(window.scrollY).toBe(0);
  });

  it("doesn't move the page that's still there while the next one loads", async () => {
    let finish;
    const second = new Promise((resolve) => (finish = resolve));
    await open(undefined, second);
    window.scrollTo(0, 1500);
    await click("link", "Next");
    expect(screen.getByRole("heading")).toHaveTextContent("First");
    expect(window.scrollY).toBe(1500);

    await act(async () => finish("Second"));
    expect(screen.getByRole("heading")).toHaveTextContent("Second");
    expect(window.scrollY).toBe(0);
  });

  it("returns to the old position on Back", async () => {
    await open();
    window.scrollTo(0, 1500);
    await click("link", "Next");
    window.scrollTo(0, 700);
    await click("button", "Back");
    expect(screen.getByRole("heading")).toHaveTextContent("First");
    expect(window.scrollY).toBe(1500);
  });

  it("returns to the old position after a reload, once the text is there", async () => {
    await open();
    window.scrollTo(0, 1500);
    leave();

    let finish;
    await open(new Promise((resolve) => (finish = resolve)));
    expect(screen.getByText("Loading…")).toBeInTheDocument();
    expect(window.scrollY).toBe(0);
    await act(async () => finish("First"));
    expect(window.scrollY).toBe(1500);
  });

  it.each([
    ["is still loading", () => {}, "Loading…"],
    ["can't be loaded", (resolve, reject) => setTimeout(reject), "Try again"],
  ])("keeps the old position when a page is left whose text %s", async (_, load, shown) => {
    await open();
    window.scrollTo(0, 1500);
    leave();

    vi.useFakeTimers();
    await open(new Promise(load));
    await act(() => vi.advanceTimersByTimeAsync(3000));
    expect(screen.getByText(shown)).toBeInTheDocument();
    await click("link", "Next");
    leave();

    await open();
    expect(window.scrollY).toBe(1500);
  });

  it("turns off the browser's own way to return to the old position", async () => {
    await open();
    expect(window.history.scrollRestoration).toBe("manual");
  });

  it("still returns on Back when the browser blocks the tab's storage", async () => {
    const blocked = () => {
      throw new Error("blocked");
    };
    vi.spyOn(sessionStorage, "getItem").mockImplementation(blocked);
    vi.spyOn(sessionStorage, "setItem").mockImplementation(blocked);
    await open();
    window.scrollTo(0, 1500);
    leave();
    await click("link", "Next");
    await click("button", "Back");
    expect(window.scrollY).toBe(1500);
  });
});
