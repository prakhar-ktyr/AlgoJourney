---
tutorials:
  - cpp/cpp-for-loop
  - java/java-for-loop
  - python/python-for-loops
  - javascript/javascript-loops
---

## Overview

Print an N × N square of stars: N rows, each with N stars and a single space between neighbours. For `N = 3`:

```output
* * *
* * *
* * *
```

`nForest` prints the square itself and returns nothing. The spaces go only between stars, never after the last star of a row, and every row ends with a line break.

N is at most 25, so the square has at most 625 stars, and any straightforward loop is fast enough.

## Concepts

- **Nested loops:** a loop inside another loop. The inner loop runs all the way through on every pass of the outer one, so an outer loop of N passes around an inner loop of N passes runs the inner body N × N times. That's a grid: the outer loop picks the row, and the inner loop walks across it. The [For loops](/dsa-sheet/problem/for-loops) note covers single loops.
- **Line breaks:** a row is printed in pieces, or built up as one string, and the line break comes once, after the whole row. Each language section shows how its print call handles line breaks.

## Approach

:::details Hint 1
How many lines does the output have, and what does every line look like?
:::

:::details Hint 2
Use one loop for the lines and a second loop inside it for the stars on a line. Where does the line break go, and where do the spaces go?
:::

Every pattern in this part of the sheet is solved the same way. Look at the output as rows, and work out exactly what each row contains, usually as a formula of the row number. Then an outer loop runs once per row, an inner loop prints that row, and a line break ends it.

Here every row is the same: N stars with a space between neighbours. So the outer loop runs N times, and each time the inner loop prints N stars.

### Nested Loops

1. Loop `row` from 0 to N − 1. Each pass prints one line.
2. Inside it, loop `col` from 0 to N − 1. Print a space if `col` is greater than 0, then a star. The space comes before every star except the first, so it ends up between stars and never after the last one.
3. After the inner loop, print a line break.

Dry run of one row for `N = 3`:

| `col` | Prints          | Line so far |
| ----- | --------------- | ----------- |
| 0     | a star          | `*`         |
| 1     | a space, a star | `* *`       |
| 2     | a space, a star | `* * *`     |

The inner loop ends and the line break is printed. The outer loop repeats this for rows 1 and 2, giving the 3 × 3 square.

**Time:** O(N²). The inner loop runs N times for each of the N rows, printing N² stars. That's also the size of the output, so no solution can do better. **Space:** O(1) besides the output, since the loops keep only two counters. The Python and JavaScript versions build each row as a string before printing it, but that string is just the output line.

### Pitfalls

> [!WARNING]
> Print the line break after the inner loop, once per row. Inside the inner loop, every star lands on its own line. Left out, all N² stars end up on one line.

- **A space after the last star:** printing `"* "` for every star leaves a space at the end of each line, which the sample output doesn't have. Many judges ignore trailing spaces, but printing the space before every star except the first matches the sample exactly.
- **Off-by-one bounds:** `for (int col = 0; col <= n; col++)` runs N + 1 times and prints an extra star. Count from 0 with `<`, or from 1 with `<=`, and keep to one style.

### Interview follow-ups

- **What about an N × M rectangle?** Same loops, with the inner loop running M times instead of N.
- **How would you print only the border, a hollow square?** Print a star when `row` is 0 or N − 1, or `col` is 0 or N − 1, and a space otherwise, still with a space between positions. The grid stays the same; only the character at each position changes.
- **Can you do it with a single loop?** Yes. Loop `k` from 0 to N² − 1 and treat it as the position `row = k / N`, `col = k % N`, using integer division. Print a space before the star unless `col` is 0, and a line break after it when `col` is N − 1. It's still O(N²), because it prints the same N² stars.

## Approach (C++)

- `'\n'` ends a line. `endl` ends it too, but it also flushes the output every time, which slows down programs that print a lot. With N ≤ 25 either works.

## Approach (Java)

- `System.out.print` stays on the current line and `System.out.println()` ends it, so the stars use `print` and the line break uses `println()`.

## Approach (Python)

- `print` ends the line by default, so the solution builds each row first. `["*"] * n` is a list of n stars, and `" ".join(...)` glues them with one space between neighbours and none at the end.

## Approach (JavaScript)

- Code360 doesn't offer JavaScript, so this version uses the C++ function's name and parameter.
- `console.log` always ends the line, so each row is built as one string first. `Array(n).fill("*")` makes n stars, and `.join(" ")` puts one space between neighbours.

## Solution

Time: O(n²)
Space: O(1)

```cpp
void nForest(int n) {
    for (int row = 0; row < n; row++) {  // one line per row
        for (int col = 0; col < n; col++) {  // n stars in every row
            if (col > 0) cout << ' ';  // a space between stars, none after the last
            cout << '*';
        }
        cout << '\n';  // end the row only after all its stars
    }
}
```

```java
public class Solution {
    public static void nForest(int n) {
        for (int row = 0; row < n; row++) { // one line per row
            for (int col = 0; col < n; col++) { // n stars in every row
                if (col > 0) System.out.print(" "); // a space between stars, none after the last
                System.out.print("*");
            }
            System.out.println(); // end the row only after all its stars
        }
    }
}
```

```python
def nForest(n: int) -> None:
    for _ in range(n):  # one line per row
        print(" ".join(["*"] * n))  # n stars, a space between neighbours
```

```javascript
function nForest(n) {
  for (let row = 0; row < n; row++) {
    // One line per row: n stars with a space between neighbours.
    console.log(Array(n).fill("*").join(" "));
  }
}
```
