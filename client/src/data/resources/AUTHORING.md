# DSA Problem Notes — Authoring Guide

Problem notes live as `.md` files under `client/src/data/resources/<step-folder>/`. They are **picked up automatically** via Vite's `import.meta.glob` — just drop a file into the right folder and it will appear on the corresponding problem page.

This guide covers the file format. For what a note must contain, how to get the problem statement and starter code, and how to verify the code, see the authoring standard in [`.agents/skills/author-dsa-notes/SKILL.md`](../../../../.agents/skills/author-dsa-notes/SKILL.md).

---

## File Location & Naming

```
client/src/data/resources/<NN-step-slug>/<url-friendly-title>.md
```

Examples:

```
resources/01-learn-the-basics/user-input-output.md
resources/03-solve-problems-on-arrays-easy-medium-hard/trapping-rain-water.md
```

- The **folder** mirrors the sheet's logical step grouping (purely for human navigation — lookup is by slug only).
- The **filename** (without `.md`) is the slug. It must match `slugify(problem.title)` from `lib/slugify.js`, which is also what the routing layer uses.
- A frontmatter `slug:` field can override the filename-derived slug if a title ever needs to change without renaming the file.
- **Files without sections** (empty, or with only frontmatter) are treated as "not yet authored" — the UI shows a "coming soon" state rather than a blank page.
- **Every problem on the sheet has a file**, empty until its note is written. Tests fail if a problem has no file, if a file matches no problem, or if two problems share a title (they would share one page).

---

## Frontmatter

YAML frontmatter at the top of the file. All fields are **optional**.

```yaml
---
time: O(n log n)
space: O(1)
slug: custom-slug-override
concepts:
  - Two pointers
  - Sliding window
tutorials:
  - dsa/dsa-big-o-notation
  - dsa/dsa-time-complexity | Time Complexity
---
```

| Field       | Type   | Description                                                                                                                                                                                                             |
| ----------- | ------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `time`      | String | Default time complexity (e.g. `O(n log n)`)                                                                                                                                                                             |
| `space`     | String | Default space complexity (e.g. `O(1)`)                                                                                                                                                                                  |
| `slug`      | String | Override the slug derived from the filename                                                                                                                                                                             |
| `concepts`  | List   | Fallback concept list when no `## Concepts` section exists in the body. **Inline markdown is not supported** in frontmatter bullets — use a `## Concepts` section in the body instead if you need bold/code formatting. |
| `tutorials` | List   | Links to tutorial lessons. Format: `course-slug/lesson-slug`, optionally followed by `\| Custom Label` for a display name override. A test checks that each lesson exists.                                              |

Notes that follow the authoring standard use only `tutorials`: concepts go in a `## Concepts` section, and time and space go on each solution. Any other field is ignored by the page, and a test rejects it.

---

## Sections

All sections are optional. Order does not matter. The parser splits on `## ` headings outside code blocks. Any other `##` heading, and any text before the first one, is never shown; tests check for both.

| Section         | Purpose                                   |
| --------------- | ----------------------------------------- |
| `## Overview`   | Introductory prose describing the problem |
| `## Approach`   | Strategy / algorithm explanation          |
| `## Concepts`   | Markdown bullet list of key concepts      |
| `## Complexity` | Time/Space complexity (see format below)  |
| `## Solution`   | Fenced code blocks, one per language      |

Any section may also contain arbitrary prose and code blocks — everything is rendered via the shared Markdown component used by tutorial lessons, so problem notes support the same core rich-text features such as paragraphs, lists, inline code, bold text, KaTeX math, and fenced blocks.

In a table, a `|` ends the cell, even inside code or a formula. To show one, write `\|`. HTML tags show up as text. Tests check for them, and that every table row has as many cells as its header.

---

## Solution Code Blocks

Place fenced code blocks inside `## Solution`, tagged with the language:

````markdown
## Solution

```cpp
// C++ reference solution
```

```java
// Java reference solution
```

```python
# Python reference solution
```

```javascript
// JavaScript reference solution
```
````

### Supported Languages

| Canonical  | Aliases accepted    |
| ---------- | ------------------- |
| C++        | `cpp`, `c++`, `cxx` |
| Java       | `java`              |
| Python     | `python`, `py`      |
| JavaScript | `javascript`, `js`  |

Only these four languages appear in the language selector dropdown.

- **Omitting a language** causes the UI to show "A \<lang\> solution hasn't been written yet." Written notes must include all four; a test checks every solution.
- **Omitting `## Solution` entirely** (or including no code fences) hides the Solution heading completely — no fallback message is shown.
- **Only code is shown.** Prose, a code block without a supported language tag, or a second block in the same language under a `## Solution` heading is never displayed (the last block per language wins). A test fails on any of these. Put explanations in `## Approach`.

---

## Multiple Solutions (Alternate Approaches)

You can author more than one `## Solution` section per problem. Add a label after `Solution` (separated by `:`, `-`, or whitespace) to title each approach:

````markdown
## Solution: Brute Force

```cpp
// O(n^2) version
```

## Solution: Optimized

```cpp
// O(n log n) version
```
````

- Untitled `## Solution` headings get auto-numbered ("Approach 1", "Approach 2", …) when more than one is present.
- A single untitled `## Solution` renders exactly as before — no subheading.
- Each solution section parses its own code fences per language. A solution that lacks code for the currently-selected language shows a small "not written yet" note inline so other approaches stay visible.

### Per-Solution Complexity

Add `Time:` / `Space:` lines at the very top of a `## Solution` body, before the first code fence:

````markdown
## Solution: Brute Force

Time: O(n^2)
Space: O(1)

```cpp
// ...
```
````

They render as a small caption under the approach heading. If **every** solution declares its own complexity, a top-level Complexity section that holds only `Time:` / `Space:` lines is hidden to avoid duplication; one with more content, such as a table comparing the solutions, still shows. Mixing — some solutions with their own complexity, others without — keeps the global section visible as the default for the unannotated ones.

---

## Complexity Section

The standalone `## Complexity` section uses this format:

```markdown
## Complexity

Time: O(n)
Space: O(1)

Optional explanation shown below the summary.
```

Frontmatter `time` / `space` fields are the simpler alternative; use the section form when you need a per-language section or when you want to add a language-agnostic explanation, proof, or intuition beneath the complexity summary. Any prose after the leading `Time:` / `Space:` lines is rendered below them.

---

## Per-Language Sections

Append a language name in parentheses to a section heading to add content that is shown **only** when that language is selected in the dropdown. It appears **below** the shared section (the one with no suffix), under a "_Language_ specifics" sub-heading. Write the explanation once in the shared section, and use language sections for syntax, library calls and quirks that apply to one language only.

**Supported on:** Overview, Approach, Concepts, Complexity.
**Not supported on:** Solution (language selection there is handled by the code fence tag).

```markdown
## Approach

The idea, the steps and a dry run. Shown for every language.

## Approach (C++)

Shown below the shared Approach when C++ is selected, under "C++ specifics".

## Approach (Python)

Shown below the shared Approach when Python is selected, under "Python specifics".

## Concepts (C++)

- **`cin`:** reads from standard input — `cin >> A >> B;`
- **`cout`:** writes to standard output — `cout << result;`

## Complexity (Python)

Space: O(n)

Slicing copies the list, so the Python version needs extra space.
```

Language names are case-insensitive and accept the same aliases as code fences (`cpp`, `c++`, `py`, `js`, etc.).

- If there is **no shared section**, the language section is shown on its own, without a sub-heading.
- In **Complexity**, a language's `Time:` / `Space:` lines take the place of the shared values, and its explanation is added below the shared one.

### Replacing the shared section

Add `replace` when a language needs different content **instead of** the shared section, for example when the sheet links that language to a different problem:

```markdown
## Overview

Multiply two integers **A** and **B** and return the result.

## Overview (Java, replace)

Java readers see only this: given a String `S` and an Integer `N`, print them in a specific format.
```

---

## Inline Markdown

The following inline formatting is supported in Overview, Approach, and Concepts sections:

```markdown
**bold text**
_italic text_ or _italic text_
`inline code`
**`bold + inline code`** ← nesting is supported
**`fn()` (label):** ← bold wrapping code + plain text
Inline math: $O(\log n)$
Block math: $$a = qb + r$$
```

Headings inside sections (e.g. `### Sub-heading`) are also supported.

Fenced code blocks inside prose sections (e.g. inside `## Approach`) render as styled code components but are **not** selectable by the language dropdown — they are static illustrations embedded in the explanation text.

### Collapsible Details Blocks

Use `:::details` when you want to tuck away a derivation, proof, or optional deep-dive without breaking the main flow:

```markdown
:::details Why is this $O(\log n)$?
Extra explanation, lists, code, and math all work here.

$$T(n) = T(n/2) + O(1)$$
:::
```

---

## Complete Example

This example shows the format features in one file. To keep it short, its solution has only two languages; a written note needs all four.

````markdown
---
time: O(1)
space: O(1)
tutorials:
  - dsa/dsa-big-o-notation | Big O Notation
---

## Overview

Multiply two integers **A** and **B** and return the result.

## Overview (Java, replace)

Given a String `S` and an Integer `N`, print them in a specific format.

## Approach

Apply the `*` operator directly. Maximum product is 100,000,000,
which fits in a 32-bit signed integer.

## Approach (C++)

In C++, we use the `<iostream>` library:

- **Input:** `cin` with the extraction operator `>>`
- **Output:** `cout` with the insertion operator `<<`

## Approach (Python)

Python's `int` is arbitrary-precision, so overflow is not a concern.
Just return `A * B`.

## Concepts

- **Variables:** named containers for values
- **Return statement:** sends the result back to the caller

## Concepts (C++)

- **`cin`:** reads from standard input — `cin >> A >> B;`
- **`cout`:** writes to standard output — `cout << result;`
- **`#include <iostream>`:** required header for cin/cout

## Complexity (Python)

Time: O(1)
Space: O(1)

## Solution

```cpp
int solve(int A, int B) { return A * B; }
```

```python
def solve(A, B): return A * B
```
````
