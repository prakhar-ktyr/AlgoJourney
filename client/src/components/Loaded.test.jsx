import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { act, render, screen } from "@testing-library/react";
import { startTransition, useState } from "react";
import Loaded from "./Loaded";

/** A page with a text, and a button that opens the next one as the router does. */
function Page({ text, next }) {
  const [current, setCurrent] = useState(text);
  return (
    <>
      <button onClick={() => startTransition(() => setCurrent(next))}>Next</button>
      <Loaded promise={current}>{(value) => <p>{value}</p>}</Loaded>
    </>
  );
}

const show = (page) => act(async () => render(page));
const openNext = () => act(async () => screen.getByRole("button", { name: "Next" }).click());
const pass = (ms) => act(() => vi.advanceTimersByTimeAsync(ms));

describe("Loaded", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("keeps the text before it for a moment, then says that it's loading", async () => {
    let finish;
    const next = new Promise((resolve) => (finish = resolve));
    await show(<Page text={Promise.resolve("First")} next={next} />);
    expect(screen.getByText("First")).toBeInTheDocument();

    await openNext();
    await pass(299);
    expect(screen.getByText("First")).toBeInTheDocument();
    expect(screen.queryByText("Loading…")).toBeNull();

    await pass(1);
    expect(screen.queryByText("First")).toBeNull();
    expect(screen.getByText("Loading…")).toBeInTheDocument();

    await act(async () => finish("Second"));
    expect(screen.queryByText("Loading…")).toBeNull();
    expect(screen.getByText("Second")).toBeInTheDocument();
  });

  it("goes straight to a text that's there in time", async () => {
    await show(<Page text={Promise.resolve("First")} next={Promise.resolve("Second")} />);
    await openNext();
    expect(screen.getByText("Second")).toBeInTheDocument();
  });

  it("offers another try when the text can't be loaded", async () => {
    await show(<Page text={Promise.reject(new Error("offline"))} />);
    // The message waits, because index.html may be loading the site's new version.
    await pass(1999);
    expect(screen.getByText("Loading…")).toBeInTheDocument();
    await pass(1);
    expect(screen.getByRole("alert")).toHaveTextContent("This page couldn't be loaded.");
    expect(screen.getByRole("button", { name: "Try again" })).toBeInTheDocument();
  });
});
