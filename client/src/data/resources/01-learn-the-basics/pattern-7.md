---
tutorials:
  - cpp/cpp-for-loop
  - java/java-for-loop
  - python/python-for-loops
  - python/python-strings
  - javascript/javascript-loops
  - javascript/javascript-strings
  - dsa/dsa-time-complexity
---

## Overview

Print a pyramid of stars with N rows: the first row has 1 star, each row below it has 2 more, and every row is centred over the last one, which has 2N − 1 stars. Unlike Patterns 1 to 6, the stars touch, with no spaces between them. For `N = 3`:

```output
  *
 ***
*****
```

Each row is some spaces followed by some stars, and nothing comes after the last star: the first row is two spaces and a star. `nStarTriangle` prints the pyramid and returns nothing. The statement's output format mentions returning a 2D array of characters, but the function has nothing to return it with, and the samples are printed rows.

N is at most 20, so the widest row has 39 stars, and any straightforward loop is fast enough.

## Concepts

- **Nested loops:** an outer loop runs once per row, and inner loops print the row, as explained in [Pattern 1](/dsa-sheet/problem/pattern-1).
- **A row in two parts:** two inner loops can run one after the other inside the same outer loop: first one prints the spaces, then the other prints the stars. Each gets its own count, worked out from the row number.
- **Odd numbers:** the star counts 1, 3, 5, … are the odd numbers, and the one at position k, counting from 0, is 2k + 1.

## Approach

:::details Hint 1
For each row of the `N = 3` sample, count the spaces before the stars, and then the stars.
:::

:::details Hint 2
Counting rows from 0, the star counts are 1, 3, 5, so row `row` has `2 * row + 1` stars. The spaces go down by one per row and reach 0 on the last row.
:::

Use the method from Pattern 1: work out exactly what each row contains, as a formula of the row number. A row here has two parts, so it needs two counts.

- **Stars:** 1, 3, 5, …, one odd number per row. Counting rows from 0, row `row` has `2 * row + 1` stars, and the last row, `row = n - 1`, has 2N − 1.
- **Spaces:** the last row starts at the left edge, with no spaces. Each row above it is two stars narrower, one on each side, so it starts one column further right. That gives N − 1 − `row` spaces: N − 1 on the first row, 0 on the last.

So the outer loop runs once per row, and inside it two loops run one after the other: one prints the spaces, the next prints the stars.

### Two Inner Loops

1. Loop `row` from 0 to N − 1. Each pass prints one line.
2. Print N − 1 − `row` spaces.
3. Print `2 * row + 1` stars.
4. Print a line break.

Dry run for `N = 3`, with `·` marking a space:

| `row` | Spaces: `n - 1 - row` | Stars: `2 * row + 1` | Line    |
| ----- | --------------------- | -------------------- | ------- |
| 0     | 2                     | 1                    | `··*`   |
| 1     | 1                     | 3                    | `·***`  |
| 2     | 0                     | 5                    | `*****` |

The rows line up because every row's stars are centred on the same column. Counting columns from 0, row `row` covers columns N − 1 − `row` to N − 1 + `row`, so its middle star is always in column N − 1.

**Time:** O(N²). The stars total 1 + 3 + … + (2N − 1) = N², and the spaces (N − 1) + … + 1 + 0 = N(N − 1)/2. **Space:** O(1) besides the output.

### Pitfalls

> [!WARNING]
> Check both counts on the first and the last row. Row 0 needs N − 1 spaces and 1 star, and row N − 1 needs no spaces and 2N − 1 stars. `n - row` spaces pushes every row one column to the right, and `2 * row` stars prints no star at all on the first row.

- **Spaces between the stars:** unlike Patterns 1 to 6, the stars here touch. Printing `"* "` for each star makes every row about twice as wide, and the rows stop lining up.

### Interview follow-ups

- **How would you print it upside down?** Row `row` then has `row` spaces and 2(N − `row`) − 1 stars. That's Pattern 8 in this sheet.
- **What about a diamond?** Print this pyramid, then the upside-down one under it. That's Pattern 9, where the widest row appears twice.
- **What if the stars are separated by spaces?** Keep the same N − 1 − `row` spaces in front, and print `row + 1` stars with a space between them: `··*`, `·* *`, `* * *`. The gaps do the widening, so each row needs only one more star than the row above.

## Approach (C++)

- `string(k, c)` is a string of k copies of the character `c`, so a whole row can also be printed at once: `cout << string(n - 1 - row, ' ') << string(2 * row + 1, '*') << '\n';`.

## Approach (Java)

- From Java 11, `" ".repeat(k)` is a string of k spaces, so a whole row can also be printed at once: `System.out.println(" ".repeat(n - 1 - row) + "*".repeat(2 * row + 1));`. The loops in the solution work in every Java version.

## Approach (Python)

- `" " * k` is a string of k spaces, so the solution builds each row as spaces plus stars and prints it in one call. `" " * 0` is the empty string, which is exactly what the last row's spaces need.

## Approach (JavaScript)

- Code360 doesn't offer JavaScript, so this version uses the C++ function's name and parameter.
- `" ".repeat(k)` is a string of k spaces, so each row is built as spaces plus stars and printed with one `console.log`.

## Solution

Time: O(n²)
Space: O(1)

```cpp
void nStarTriangle(int n) {
    for (int row = 0; row < n; row++) {
        for (int i = 0; i < n - 1 - row; i++) cout << ' ';  // the last row has no spaces
        for (int i = 0; i < 2 * row + 1; i++) cout << '*';  // 1, 3, 5, ... stars
        cout << '\n';
    }
}
```

```java
public class Solution {
    public static void nStarTriangle(int n) {
        for (int row = 0; row < n; row++) {
            for (int i = 0; i < n - 1 - row; i++) System.out.print(" "); // the last row has no spaces
            for (int i = 0; i < 2 * row + 1; i++) System.out.print("*"); // 1, 3, 5, ... stars
            System.out.println();
        }
    }
}
```

```python
def nStarTriangle(n: int) -> None:
    for row in range(n):
        spaces = " " * (n - 1 - row)  # the last row has no spaces
        stars = "*" * (2 * row + 1)  # 1, 3, 5, ... stars
        print(spaces + stars)
```

```javascript
function nStarTriangle(n) {
  for (let row = 0; row < n; row++) {
    const spaces = " ".repeat(n - 1 - row); // the last row has no spaces
    const stars = "*".repeat(2 * row + 1); // 1, 3, 5, ... stars
    console.log(spaces + stars);
  }
}
```
