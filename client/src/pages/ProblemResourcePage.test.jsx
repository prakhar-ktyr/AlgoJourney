import { describe, it, expect, beforeEach, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { ReaderModeProvider } from "../context/ReaderModeContext";
import ProblemResourcePage from "./ProblemResourcePage";

const renderAt = (slug) =>
  render(
    <MemoryRouter initialEntries={[`/dsa-sheet/problem/${slug}`]}>
      <ReaderModeProvider>
        <Routes>
          <Route path="/dsa-sheet/problem/:slug" element={<ProblemResourcePage />} />
        </Routes>
      </ReaderModeProvider>
    </MemoryRouter>,
  );

describe("ProblemResourcePage", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("renders course material for a known problem", () => {
    renderAt("user-input-output");
    expect(screen.getByRole("heading", { name: "User Input / Output" })).toBeInTheDocument();
    expect(screen.getByTestId("language-selector")).toBeInTheDocument();
    expect(screen.getByTestId("solution-code")).toHaveTextContent(
      "int multiplication(int A, int B)",
    );
  });

  it("switches code snippet when language changes", async () => {
    const user = userEvent.setup();
    renderAt("user-input-output");
    const select = screen.getByLabelText("Select code snippet language");
    await user.selectOptions(select, "Python");
    const code = screen.getByTestId("solution-code");
    expect(code).toHaveTextContent("def multiplication(self, A, B)");
    expect(code).not.toHaveTextContent("int multiplication(int A, int B)");
  });

  it("swaps per-language prose sections when the language changes", async () => {
    const user = userEvent.setup();
    renderAt("user-input-output");
    // The C++ part of the approach mentions the iostream library.
    expect(screen.getAllByText(/iostream/i).length).toBeGreaterThan(0);
    await user.selectOptions(screen.getByLabelText("Select code snippet language"), "Python");
    // The Python part takes the place of the C++ part.
    expect(screen.getAllByText(/arbitrary precision/i).length).toBeGreaterThan(0);
    expect(screen.queryAllByText(/iostream/i)).toHaveLength(0);
  });

  it("shows the shared approach together with the selected language's part", async () => {
    const user = userEvent.setup();
    renderAt("if-else-statements");
    // Shared text, shown for every language.
    expect(screen.getByText("A Crucial Beginner Trap:")).toBeInTheDocument();
    // The C++ part, under its own sub-heading.
    expect(screen.getByRole("heading", { name: "C++ specifics" })).toBeInTheDocument();
    expect(screen.getByText(/we construct our logic using/)).toBeInTheDocument();

    await user.selectOptions(screen.getByLabelText("Select code snippet language"), "Python");
    expect(screen.getByText("A Crucial Beginner Trap:")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Python specifics" })).toBeInTheDocument();
    expect(screen.queryByText(/we construct our logic using/)).not.toBeInTheDocument();
  });

  it("shows a replacing language section instead of the shared one", async () => {
    const user = userEvent.setup();
    renderAt("user-input-output");
    expect(screen.getByText(/calculate and return their mathematical product/)).toBeInTheDocument();
    // GFG links Java to a different problem, so the Java sections replace the shared ones.
    await user.selectOptions(screen.getByLabelText("Select code snippet language"), "Java");
    expect(screen.getByText("Formatted Output")).toBeInTheDocument();
    expect(screen.queryByText(/calculate and return their mathematical product/)).toBeNull();
    expect(screen.queryByText(/applying the multiplication operator/)).toBeNull();
    expect(screen.queryByRole("heading", { name: "Java specifics" })).toBeNull();
  });

  it("shows the ## Concepts section rather than the shorter frontmatter list", () => {
    renderAt("median-of-2-sorted-arrays");
    expect(screen.getByText("Sentinel values:")).toBeInTheDocument();
    expect(screen.queryByText("Median definition (odd vs even length)")).toBeNull();
  });

  it("persists the selected language across mounts", async () => {
    const user = userEvent.setup();
    const { unmount } = renderAt("user-input-output");
    await user.selectOptions(screen.getByLabelText("Select code snippet language"), "Java");
    unmount();
    renderAt("user-input-output");
    expect(screen.getByLabelText("Select code snippet language")).toHaveValue("Java");
  });

  it("treats complexity and solution as optional when absent", () => {
    renderAt("what-are-arrays-strings");
    expect(screen.queryByRole("heading", { name: "Complexity" })).not.toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Solution" })).not.toBeInTheDocument();
  });

  it("renders explanatory prose in the global Complexity section", () => {
    renderAt("gcd-or-hcf");
    expect(screen.getByRole("heading", { name: "Complexity" })).toBeInTheDocument();
    expect(
      screen.getByText(/A beginner-friendly way to understand this is to focus only on the/i),
    ).toBeInTheDocument();
  });

  it("shows a not-found message for unknown slugs", () => {
    renderAt("999999-does-not-exist");
    expect(screen.getByText("Problem Not Found")).toBeInTheDocument();
  });

  it("copies the current snippet to the clipboard via the Copy button", async () => {
    const user = userEvent.setup();
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText },
    });
    renderAt("user-input-output");
    // The C++ approach section also renders an inline code block, so there are
    // multiple "Copy C++ code" buttons — scope to the solution block via its testId.
    const solutionBlock = screen.getByTestId("solution-code").closest(".rounded-lg");
    const copyBtn = within(solutionBlock).getByRole("button", {
      name: /copy c\+\+ code to clipboard/i,
    });
    await user.click(copyBtn);
    expect(writeText).toHaveBeenCalledTimes(1);
    expect(writeText.mock.calls[0][0]).toContain("int multiplication(int A, int B)");
    expect(await screen.findByText(/copied/i)).toBeInTheDocument();
  });

  it("renders concept bullets with inline markdown formatting (bold + code)", () => {
    renderAt("user-input-output");
    // Per-language Concepts section for the default language (C++) uses
    // **bold** terms and `inline code` — both should render as elements,
    // not as raw markdown characters.
    const cinCode = screen.getAllByText("cin").find((el) => el.tagName === "CODE");
    expect(cinCode).toBeDefined();
    expect(screen.queryByText(/\*\*cin\*\*/)).not.toBeInTheDocument();
  });

  it("renders bold labels in approach as strong elements with no raw ** markers", () => {
    renderAt("user-input-output");
    // C++ Approach uses **Input:** and **Output:** — these must become <strong>,
    // not leak the literal ** characters into the DOM.
    expect(screen.queryByText(/\*\*/)).not.toBeInTheDocument();
    const inputLabel = screen.getByText("Input:", { selector: "strong" });
    expect(inputLabel).toBeInTheDocument();
  });
});
