---
name: author-dsa-notes
description: Use when writing, editing or reviewing a DSA problem note, the Markdown file in client/src/data/resources/ that a DSA sheet problem page shows. Covers which platform to follow, getting the problem statement, what each section must contain, how to verify the code, and when a note is done.
---

# Authoring DSA Problem Notes

A note is for a learner who tried the problem and got stuck. After reading it, they should understand the problem, be able to solve it on their own, and be ready for everything an interviewer asks about it: the key idea, the expected approaches, their time and space, the pitfalls and the likely follow-up questions.

Make notes **complete and intuitive**. Cover all of that, and explain it so a learner follows it on first read: in plain words, in the order you'd discover it, with an example wherever an idea is abstract.

Write **one problem at a time**. Finish, verify and get the note reviewed before starting the next.

This file is the content standard. `client/src/data/resources/AUTHORING.md` is the format reference: frontmatter, headings, per-language sections and supported Markdown. Notes written before this standard don't all follow it, so follow this file, not them.

## 1. Pick the platform

- Find the problem's entry in `client/src/data/striversSheet.js`: `title`, `difficulty`, `lcLink`, `gfgLink`, `cnLink`.
- Its note is `client/src/data/resources/<NN-step-slug>/<slugify(title)>.md`. Every problem already has one, empty until written. A test fails if a problem has no file or a file matches no problem.
- Work from **one** platform: **LeetCode, unless there's no LeetCode link or the problem is locked (premium); then GeeksforGeeks; then anything else** (Code360, InterviewBit, …). Go by the link's actual site, not the field name: some `lcLink` fields hold GFG, Code360, InterviewBit or SPOJ links.
- When LeetCode is the platform, ignore the other links: don't download them, compare them or write about them. The note is about understanding the problem, and one version is enough.
- A `gfgLink` can be an object keyed by language, when the sheet links each language to a different GFG problem. When GFG is the platform, use a `(Language, replace)` section for a language whose link is a different problem (see `01-learn-the-basics/user-input-output.md`).

## 2. Get the statement and starter code

```bash
npx --yes dsa-problem-downloader <problem-link> --lang cpp -o <scratch-folder>
```

Run it for the chosen platform's link only, once per language: `cpp`, `java`, `python3`, `js`. `--list` shows the languages a problem offers. Work in a scratch folder outside the repo.

- Use the starter code in all four languages, so every solution has the exact signature the learner submits.
- A locked LeetCode problem stops the downloader with "This problem has no starter code to download". Treat the problem as having no LeetCode link and move on to the next platform. Do the same for any problem you can't download. Don't ask for or set `DSA_COOKIE`, and never paste cookies into a chat.
- A GFG download has two parts. Only its end is what the learner sees in GFG's editor: the `Solution` class to fill in, often after a commented definition of a type it uses, such as `Node`. Everything above that is GFG's hidden driver, which is compiled with the learner's code and runs it.
  - Write the note from the visible part only: use its signature and names, and don't mention classes, imports or helpers that exist only in the driver.
  - A Python solution imports what it uses, such as `deque`, because the learner can't see the driver's imports.
  - Use the driver only to run your solutions the way GFG judges them.
- GFG downloads leave out GFG's separate constraints and expected time and space. Take those from the statement when it has them, and never make them up.
- Code360 offers no JavaScript. Write the JavaScript solution with the C++ function's name and parameters, and say so in `## Approach (JavaScript)`.
- Don't fetch problem pages any other way: GFG serves an empty JavaScript shell and Code360 blocks scripted requests.

## 3. Write the note

The page shows only these `##` headings: `Overview`, `Concepts`, `Approach`, `Complexity` and `Solution`, plus language versions such as `## Approach (Java)`. It drops any other `##` heading, and a test catches it. Use `###` inside a section.

````markdown
---
tutorials:
  - dsa/dsa-time-complexity
---

## Overview

## Concepts

## Approach

## Solution

Time: O(n)
Space: O(1)

```cpp

```

```java

```

```python

```

```javascript

```
````

With two or more solutions, name each one (`## Solution: Memoization`, `## Solution: Tabulation`) and add a `## Complexity` table.

### Depth and focus

There's no length target. A note is as long as the problem needs for a learner to understand it and handle an interview on it, so explain each idea fully rather than squeezing it into fewer words. The length should come from explaining, though, not from extra material:

- Leave out other platforms' versions of the problem, approaches no interviewer would ask about, and tangents.
- Say each thing once, in the section where it belongs. Don't restate the problem in the Approach, or the Approach in a language section.
- Don't fill a part just because this guide lists it. Skip what the problem doesn't need.

### Overview

- The problem in plain words: what you're given, what to return, and any rule that's easy to miss (in place, indices rather than values, how ties are ordered, …).
- A small example, worked through: why the output is what it is. A table or grid helps for trees, matrices and intervals. Add a second example only when it shows a rule the first doesn't.
- What the constraints imply: n ≤ 10⁵ rules out O(n²), and sums up to 10¹⁴ need 64-bit integers. Skip it when they imply nothing.

### Concepts

- A bullet for each thing the learner needs to know first: `- **Name:** what it is and why this problem needs it.` Use this section, not the frontmatter `concepts` list.
- Link lessons that teach those concepts in the frontmatter `tutorials` list, as `course-slug/lesson-slug` with an optional `| Label`. Lessons live in `client/src/data/courses/`. A test checks that each one exists. Leave out the frontmatter when there's nothing to link.

### Approach

The main part, in this order:

1. **Hints.** One to three collapsible hints, from a nudge to almost the answer, so a stuck learner can take one and try again:

   ```markdown
   :::details Hint 1
   What do you know about the array once it's sorted?
   :::
   ```

2. **The key idea.** How to think about the problem: the observations that lead to the solution, in the order you'd find them. When there's a natural brute force, start with it and its cost, since that's what you'd say first in an interview, and show why it falls short.
3. **The solution**, under a `###` heading named after the technique:
   - the steps, numbered
   - a dry run on the Overview's example (a small table or a few aligned lines work well)
   - why it works (put a long proof in a `:::details` block)
   - time and space, with the reason: which loop runs how many times, and what's stored

   Give another approach its own `###` and coded solution when an interviewer may ask you to write it too: memoization and tabulation for DP, recursive and iterative versions when the problem is about a traversal, or a brute force that's a real answer on its own. Explain any other approach an interviewer may bring up well enough to discuss it: the idea, its cost, and when you'd pick it.

4. **Pitfalls.** The mistakes that cost submissions (wrong order, duplicates, negatives, overflow, off-by-one, empty input), each with what goes wrong and how to avoid it. Put the worst one in a `> [!WARNING]` box.
5. **Interview follow-ups.** Under `### Interview follow-ups`, the questions an interviewer is likely to ask next, each with its answer: a changed constraint, a variant of the problem, or a trade-off between approaches.

### Language sections

A section such as `## Approach (Java)` appears below the shared one, under "Java specifics". Use it for what differs in that language:

- the library call the solution relies on and what it costs (`sort`, `Collections.sort`, `heapq`)
- quirks that break solutions: `int` overflow in C++ and Java, JavaScript's `sort()` comparing numbers as strings, Python's recursion limit, integer division

Don't repeat the shared explanation or the time and space. Skip a language with nothing specific.

### Complexity

Only when the note has two or more solutions: a table comparing them.

```markdown
| Approach    | Time  | Space | When to use                       |
| ----------- | ----- | ----- | --------------------------------- |
| Brute force | O(n²) | O(1)  | small n, or to check the others   |
| Hash map    | O(n)  | O(n)  | fastest, when O(n) memory is fine |
```

Leave `Time:` and `Space:` lines out of this section and the frontmatter, because each solution carries its own.

### Solutions

- Use `## Solution` for a single solution. With several, use one `## Solution: <Name>` each, in the Approach's order and named the same way.
- Its first lines are `Time:` and `Space:`. After them come only the four code blocks, tagged `cpp`, `java`, `python` and `javascript`. Any other text under the heading is never shown. Tests catch it and check that all four languages are there.
- Include only what the learner submits: the class or function from the starter code, with its exact signature, and no driver `main()`.
- Use clear names and comment the lines that carry the idea, not every line.
- Write the same algorithm in each language, the way that language is usually written.

### Theory entries

Some sheet entries are topics, not problems: C++ STL, Java Collections, Hashing Theory, Time Complexity, Introduction to LinkedList, Graph Representation, DP Introduction, and so on. For these:

- **Overview:** what the topic is and where the sheet uses it.
- **Approach:** the essentials, with `###` sub-headings, small examples, common mistakes and the questions interviews ask about the topic. No hints.
- **Solution:** runnable examples in all four languages when the topic involves code, such as building an adjacency list.
- **Language-specific topics** (C++ STL, Java Collections): put the ideas and costs in the shared sections, and each language's equivalents in its language section.
- If a lesson already covers the topic, link it in `tutorials` and keep the note to what the sheet's problems need.

### Formatting

The page uses its own Markdown renderer (`client/src/components/Markdown.jsx`), not GitHub's.

- **Supported:**
  - `###` headings, paragraphs, lists, tables and fenced code
  - `$…$` and `$$…$$` math
  - `> [!NOTE]`, `[!TIP]`, `[!IMPORTANT]`, `[!WARNING]` and `[!CAUTION]` boxes
  - `:::details Title` … `:::` blocks
  - links, and `{{term||definition}}` tooltips
- **List items, quotes and boxes can hold code blocks, tables and lists.** In a list, indent them to the item's text: two spaces under `- `, three under `1. `.
- **Write `\|` for a `|` in a table cell,** even inside code or a formula. An unescaped one ends the cell, and a test catches it.
- **Use backticks for identifiers and expressions** and `$…$` for maths. In plain text, `max_sum` or `a*b*c` can turn into italics.
- **Text before the first `##` heading is never shown,** and a test catches it.

## 4. Verify

1. Compile and run every solution in all four languages, on the statement's examples and the edge cases the note mentions:
   - C++: `g++ -std=c++17 -Wall -Wextra`
   - Java: `java Main.java`
   - Python: `python3`
   - JavaScript: `node`

   For GFG, run the solution inside the downloaded driver with the example input. For LeetCode and Code360, write a small `main` that calls the function.

2. Compare every solution against a simple, obviously correct reference on a few hundred small random inputs: the note's brute force, or one you write in the scratch folder when the note has none.
3. Check every dry run against a real run, and every complexity claim against the code.
4. Run `npx prettier --write <note>`. The commit hook formats notes anyway, including the JavaScript code blocks, so this makes the reviewed code match what gets committed.
5. From `client/`, run `npx vitest run src/data` and `npm run lint`.
6. Run `npm run dev` and open `http://localhost:3000/dsa-sheet/problem/<slug>`. Read the page in at least two languages, one of them with a language section.
7. Read it once more as a learner preparing for an interview on this problem. Could they explain the solution, justify its time and space, avoid the pitfalls and answer the follow-ups from the note alone? Is each explanation easy to follow on first read? Fill any gap, clarify anything confusing, and cut what doesn't help.

## 5. Done when

- [ ] The note follows one platform: LeetCode when it has a LeetCode link that isn't locked, otherwise GFG, otherwise the next one. Its starter code was fetched in all four languages.
- [ ] The Overview explains the problem, works an example and says what the constraints imply.
- [ ] Concepts are listed, and matching lessons are linked in `tutorials`.
- [ ] The Approach has hints, the key idea, the solution (steps, dry run, why it works, time and space), pitfalls and interview follow-ups.
- [ ] Language sections hold only language-specific points.
- [ ] There's a Complexity table only when there are two or more solutions.
- [ ] Every solution has `Time:` and `Space:` lines and code in all four languages with the platform's signature.
- [ ] Every solution ran in all four languages and matched a reference on random inputs.
- [ ] A learner could handle an interview on the problem from the note alone, and every explanation is easy to follow.
- [ ] Tests, lint and Prettier pass, and the page was checked in the browser.
