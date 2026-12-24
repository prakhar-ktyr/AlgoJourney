import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { act, render, screen } from "@testing-library/react";
import { Link, MemoryRouter, Route, Routes, useNavigate } from "react-router-dom";
import Loaded from "./Loaded";
import ScrollPosition from "./ScrollPosition";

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

const open = (first, second) =>
  act(async () =>
    render(
      <MemoryRouter initialEntries={["/first"]}>
        <ScrollPosition />
        <Routes>
          <Route path="/first" element={<Page text={first} />} />
          <Route path="/second" element={<Page text={second} />} />
        </Routes>
      </MemoryRouter>,
    ),
  );
const click = (role, name) => act(async () => screen.getByRole(role, { name }).click());

describe("ScrollPosition", () => {
  beforeEach(() => vi.spyOn(window, "scrollTo"));
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it("starts a page at its top when it's opened through a link", async () => {
    await open(Promise.resolve("First"), Promise.resolve("Second"));
    expect(window.scrollTo).not.toHaveBeenCalled();

    await click("link", "Next");
    expect(screen.getByRole("heading")).toHaveTextContent("Second");
    expect(window.scrollTo).toHaveBeenCalledExactlyOnceWith(0, 0);
  });

  it("doesn't move the page that's still there while the next one loads", async () => {
    let finish;
    const second = new Promise((resolve) => (finish = resolve));
    await open(Promise.resolve("First"), second);
    await click("link", "Next");
    expect(screen.getByRole("heading")).toHaveTextContent("First");
    expect(window.scrollTo).not.toHaveBeenCalled();

    await act(async () => finish("Second"));
    expect(screen.getByRole("heading")).toHaveTextContent("Second");
    expect(window.scrollTo).toHaveBeenCalledExactlyOnceWith(0, 0);
  });

  it("returns to the old position on Back", async () => {
    await open(Promise.resolve("First"), Promise.resolve("Second"));
    vi.stubGlobal("scrollY", 1500);
    window.dispatchEvent(new Event("scroll"));
    await click("link", "Next");
    window.scrollTo.mockClear();

    await click("button", "Back");
    expect(screen.getByRole("heading")).toHaveTextContent("First");
    expect(window.scrollTo).toHaveBeenCalledExactlyOnceWith(0, 1500);
  });
});
