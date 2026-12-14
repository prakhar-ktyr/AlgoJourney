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

Print a diamond of stars made of 2N rows: Pattern 7's pyramid, with Pattern 8's upside-down pyramid directly under it. The widest row, 2N − 1 stars, appears twice, once at the bottom of the pyramid and once at the top of the upside-down half. The stars touch, with no spaces between them. For `N = 3`:

```output
  *
 ***
*****
*****
 ***
  *
```

Even for `N = 1` the output has two rows, `*` and `*`. Each row is some spaces followed by some stars, with nothing after the last star. `nStarDiamond` prints the diamond and returns nothing. N is at most 20, so there are at most 40 rows of at most 39 stars, and any straightforward loop is fast enough.

## Concepts

- **A row in two parts:** inside the row loop, one loop prints the spaces and the next prints the stars, each with its own count worked out from the row number, as in [Pattern 7](/dsa-sheet/problem/pattern-7).
- **One shape after another:** two row loops placed one after the other print two shapes stacked on top of each other. Here the top half is Pattern 7's pyramid and the bottom half is [Pattern 8](/dsa-sheet/problem/pattern-8)'s upside-down one.

## Approach

:::details Hint 1
Split the sample into a top half and a bottom half. Have you printed either half before?
:::

:::details Hint 2
The top half is Pattern 7 and the bottom half is Pattern 8. Count the sample's rows: how many times does the widest row appear?
:::

Cut the diamond between its two widest rows. The top N rows are Pattern 7's pyramid, and the bottom N rows are Pattern 8's upside-down pyramid. So the diamond is those two solutions, one after the other. Counting each half's rows from 0:

- **Top half:** row `row` has N − 1 − `row` spaces, then `2 * row + 1` stars.
- **Bottom half:** row `row` has `row` spaces, then 2(N − `row`) − 1 stars.

Each half prints its widest row, 2N − 1 stars, once, so that row appears twice in the middle, exactly as the sample shows.

### Two Halves

1. Loop `row` from 0 to N − 1. Print N − 1 − `row` spaces, `2 * row + 1` stars and a line break.
2. Then loop `row` from 0 to N − 1 again. Print `row` spaces, 2(N − `row`) − 1 stars and a line break.

Dry run for `N = 3`, with `·` marking a space:

| Half   | `row` | Spaces | Stars | Line    |
| ------ | ----- | ------ | ----- | ------- |
| top    | 0     | 2      | 1     | `··*`   |
| top    | 1     | 1      | 3     | `·***`  |
| top    | 2     | 0      | 5     | `*****` |
| bottom | 0     | 0      | 5     | `*****` |
| bottom | 1     | 1      | 3     | `·***`  |
| bottom | 2     | 2      | 1     | `··*`   |

**Time:** O(N²). Each half prints N² stars, 2N² in all, plus N(N − 1) spaces. **Space:** O(1) besides the output.

### Pitfalls

> [!WARNING]
> Print the widest row twice. The sample has 2N rows, with two rows of 2N − 1 stars in the middle, and `N = 1` prints `*` twice. The more common diamond shares its middle row and has 2N − 1 rows, one row short of what this problem expects.

- **Spaces between the stars:** as in Patterns 7 and 8, the stars touch. Printing `"* "` for each star makes the rows about twice as wide, and they stop lining up.

### Interview follow-ups

- **How would you print the usual diamond, with 2N − 1 rows?** Start the bottom half from its second row, `row = 1`, so the widest row is printed only once.
- **Can you do it with a single loop over the rows?** Yes. Loop `row` from 0 to 2N − 1 and map each row to the top-half row it mirrors: `k = row` while `row < n`, and `k = 2 * n - 1 - row` after that. Then print N − 1 − `k` spaces and `2 * k + 1` stars. It prints the same diamond, still in O(N²).

## Approach (Python)

- `" " * k` is a string of k spaces and `"*" * k` a string of k stars, so each row is built as one string and printed in one call. `" " * 0` is the empty string, so the rows without spaces need no special case.

## Approach (JavaScript)

- Code360 doesn't offer JavaScript, so this version uses the C++ function's name and parameter.
- `" ".repeat(k)` is a string of k spaces and `"*".repeat(k)` a string of k stars, so each row is built as one string and printed with one `console.log`.

## Solution

Time: O(n²)
Space: O(1)

```cpp
void nStarDiamond(int n) {
    for (int row = 0; row < n; row++) {  // top half: Pattern 7's pyramid
        for (int i = 0; i < n - 1 - row; i++) cout << ' ';
        for (int i = 0; i < 2 * row + 1; i++) cout << '*';
        cout << '\n';
    }
    for (int row = 0; row < n; row++) {  // bottom half: Pattern 8, starting again at 2n - 1 stars
        for (int i = 0; i < row; i++) cout << ' ';
        for (int i = 0; i < 2 * (n - row) - 1; i++) cout << '*';
        cout << '\n';
    }
}
```

```java
public class Solution {
    public static void nStarDiamond(int n) {
        for (int row = 0; row < n; row++) { // top half: Pattern 7's pyramid
            for (int i = 0; i < n - 1 - row; i++) System.out.print(" ");
            for (int i = 0; i < 2 * row + 1; i++) System.out.print("*");
            System.out.println();
        }
        for (int row = 0; row < n; row++) { // bottom half: Pattern 8, starting again at 2n - 1 stars
            for (int i = 0; i < row; i++) System.out.print(" ");
            for (int i = 0; i < 2 * (n - row) - 1; i++) System.out.print("*");
            System.out.println();
        }
    }
}
```

```python
def nStarDiamond(n: int) -> None:
    for row in range(n):  # top half: Pattern 7's pyramid
        print(" " * (n - 1 - row) + "*" * (2 * row + 1))
    for row in range(n):  # bottom half: Pattern 8, starting again at 2n - 1 stars
        print(" " * row + "*" * (2 * (n - row) - 1))
```

```javascript
function nStarDiamond(n) {
  for (let row = 0; row < n; row++) {
    // Top half: Pattern 7's pyramid.
    console.log(" ".repeat(n - 1 - row) + "*".repeat(2 * row + 1));
  }
  for (let row = 0; row < n; row++) {
    // Bottom half: Pattern 8, starting again at 2n - 1 stars.
    console.log(" ".repeat(row) + "*".repeat(2 * (n - row) - 1));
  }
}
```
