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

Print Pattern 7's pyramid upside down: the first row has 2N − 1 stars, each row below it has 2 fewer, and the last row has a single star, with every row centred under the first. The stars touch, with no spaces between them. For `N = 3`:

```output
*****
 ***
  *
```

Each row is some spaces followed by some stars, with nothing after the last star: the last row is two spaces and a star. `nStarTriangle` prints the triangle and returns nothing. N is at most 20, so the widest row has 39 stars, and any straightforward loop is fast enough.

## Concepts

- **A row in two parts:** inside the row loop, one loop prints the spaces and the next prints the stars, each with its own count worked out from the row number, as in [Pattern 7](/dsa-sheet/problem/pattern-7).
- **Counts that shrink:** a count such as 2(N − `row`) − 1 gets smaller as `row` grows, which turns a shape upside down, as in [Pattern 5](/dsa-sheet/problem/pattern-5).

## Approach

:::details Hint 1
For each row of the `N = 3` sample, count the spaces before the stars, and then the stars. Compare them with Pattern 7's rows.
:::

:::details Hint 2
Counting rows from 0, row `row` has `row` spaces. Its star counts go 2N − 1, 2N − 3, …, 1.
:::

These are Pattern 7's rows in reverse order, so each row still has two parts: spaces, then stars. Counting rows from 0, work out both counts.

- **Spaces:** the first row starts at the left edge, and each row after it starts one column further right, so row `row` has `row` spaces.
- **Stars:** the first row has 2N − 1, and each row after it has 2 fewer, one fewer on each side. So row `row` has 2N − 1 − 2 × `row` = 2(N − `row`) − 1 stars, which comes down to 1 on the last row, `row = n - 1`.

Equivalently, keep Pattern 7's formulas and run its outer loop backwards, from N − 1 down to 0.

### Two Inner Loops

1. Loop `row` from 0 to N − 1. Each pass prints one line.
2. Print `row` spaces.
3. Print 2(N − `row`) − 1 stars.
4. Print a line break.

Dry run for `N = 3`, with `·` marking a space:

| `row` | Spaces: `row` | Stars: `2 * (n - row) - 1` | Line    |
| ----- | ------------- | -------------------------- | ------- |
| 0     | 0             | 5                          | `*****` |
| 1     | 1             | 3                          | `·***`  |
| 2     | 2             | 1                          | `··*`   |

As in Pattern 7, every row is centred on column N − 1, counting columns from 0: row `row` covers columns `row` to 2N − 2 − `row`.

**Time:** O(N²). It prints Pattern 7's N² stars and N(N − 1)/2 spaces, in reverse order. **Space:** O(1) besides the output.

### Pitfalls

> [!WARNING]
> Keep the brackets in `2 * (n - row) - 1`. Without them, `2 * n - row - 1` takes `row` away only once, so each row loses one star instead of two, and the right side comes out straight instead of sloping.

- **Spaces between the stars:** as in Pattern 7, the stars touch. Printing `"* "` for each star makes the rows about twice as wide, and they stop lining up.

### Interview follow-ups

- **How would you print a diamond?** Print Pattern 7's pyramid, then this triangle. That's Pattern 9 in this sheet, where the widest row appears twice, once at the end of each half.
- **What about an hourglass?** Print this triangle, then Pattern 7's pyramid, so the rows narrow to a single star and widen again. To print the single star only once, start the pyramid from its second row, `row = 1`.

## Approach (Python)

- `" " * row` is a string of `row` spaces, and `" " * 0` is the empty string, so the first row needs no special case. Each row is built as spaces plus stars and printed in one call.

## Approach (JavaScript)

- Code360 doesn't offer JavaScript, so this version uses the C++ function's name and parameter.
- `" ".repeat(row)` is a string of `row` spaces, and `" ".repeat(0)` is the empty string, so the first row needs no special case. Each row is built as spaces plus stars and printed with one `console.log`.

## Solution

Time: O(n²)
Space: O(1)

```cpp
void nStarTriangle(int n) {
    for (int row = 0; row < n; row++) {
        int stars = 2 * (n - row) - 1;  // 2n - 1 on the first row, then 2 fewer each row
        for (int i = 0; i < row; i++) cout << ' ';  // row r starts with r spaces
        for (int i = 0; i < stars; i++) cout << '*';
        cout << '\n';
    }
}
```

```java
public class Solution {
    public static void nStarTriangle(int n) {
        for (int row = 0; row < n; row++) {
            int stars = 2 * (n - row) - 1; // 2n - 1 on the first row, then 2 fewer each row
            for (int i = 0; i < row; i++) System.out.print(" "); // row r starts with r spaces
            for (int i = 0; i < stars; i++) System.out.print("*");
            System.out.println();
        }
    }
}
```

```python
def nStarTriangle(n: int) -> None:
    for row in range(n):
        spaces = " " * row  # row r starts with r spaces
        stars = "*" * (2 * (n - row) - 1)  # 2n - 1 on the first row, then 2 fewer each row
        print(spaces + stars)
```

```javascript
function nStarTriangle(n) {
  for (let row = 0; row < n; row++) {
    const spaces = " ".repeat(row); // row r starts with r spaces
    const stars = "*".repeat(2 * (n - row) - 1); // 2n - 1 on the first row, then 2 fewer each row
    console.log(spaces + stars);
  }
}
```
