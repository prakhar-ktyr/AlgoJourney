---
tutorials:
  - cpp/cpp-for-loop
  - cpp/cpp-booleans
  - java/java-for-loop
  - java/java-booleans
  - python/python-for-loops
  - python/python-booleans
  - javascript/javascript-loops
  - javascript/javascript-booleans
  - dsa/dsa-time-complexity
---

## Overview

Print the border of an N × N square in stars and leave the inside blank. The characters in a row touch, with no spaces between them. For `N = 4`:

```output
****
*  *
*  *
****
```

The first and last rows are all stars. Every row between them has a star at each end and N − 2 spaces in the middle. For `N = 1` the output is a single `*`, and for `N = 2` it's two rows of `**`, because there's no room inside.

The statement asks you to return an N × N matrix, but `getStarPattern` returns nothing: it prints the rows. N is at most 100, so there are at most 10,000 characters, and any straightforward loop is fast enough.

## Concepts

- **A grid walked by two loops:** the outer loop picks the row, and the inner loop walks across its N places, as explained in [Pattern 1](/dsa-sheet/problem/pattern-1).
- **A decision for every place:** a condition inside the inner loop can use both `row` and `col` to choose what to print, as the odd or even test in [Pattern 11](/dsa-sheet/problem/pattern-11) does.
- **Joining tests with "or":** `a || b` (in Python, `a or b`) is true when at least one of the two is true. Joining four tests this way works the same: one true test is enough.

## Approach

:::details Hint 1
The grid has N rows of N places, just like Pattern 1's square. What do the places that hold a star have in common?
:::

:::details Hint 2
Number the rows and columns from 0 to N − 1. Which row numbers and which column numbers belong to the border?
:::

Start from Pattern 1's square, with N rows of N places. Only the character in each place is new, so ask one question about every place: is it on the border?

Number the rows and columns from 0 to N − 1. The border is made of four lines:

- the top row, where `row == 0`
- the bottom row, where `row == n - 1`
- the left column, where `col == 0`
- the right column, where `col == n - 1`

A place on any of these lines holds a star, and every other place holds a space. So join the four tests with "or". A corner lies on two of the lines at once, but that doesn't matter, because one true test is enough.

### Border Test

1. Loop `row` from 0 to N − 1. Each pass prints one line.
2. Inside it, loop `col` from 0 to N − 1. Print a star if `row` is 0 or N − 1, or if `col` is 0 or N − 1. Otherwise print a space.
3. After the inner loop, print a line break.

Dry run for `N = 4`, with `·` marking a space:

| `row` | Top or bottom row? | Stars at `col` | Line   |
| ----- | ------------------ | -------------- | ------ |
| 0     | yes                | 0, 1, 2, 3     | `****` |
| 1     | no                 | 0, 3           | `*··*` |
| 2     | no                 | 0, 3           | `*··*` |
| 3     | yes                | 0, 1, 2, 3     | `****` |

Small squares need no special case. For `N = 1` the only place is in the top row, and for `N = 2` every place is in the top or the bottom row.

**Time:** O(N²). The loops visit N² places, and each takes at most four comparisons. The output has N² characters too, so no solution can do better. **Space:** O(1) besides the output.

### Pitfalls

> [!WARNING]
> Print a space for every place inside the border. If you print only the stars, nothing keeps the two sides apart: for `N = 4` the middle rows come out as `**` instead of `*  *`.

- **Spaces between the stars:** many of the earlier patterns separate neighbours with a space, but here the characters touch. Printing `"* "` for each star makes the rows too wide.
- **"And" instead of "or":** asking for a border row and a border column at the same time leaves only the four corners.

### Interview follow-ups

- **Can you print whole rows instead of testing every place?** Yes. The top and bottom rows are N stars, and every other row is a star, N − 2 spaces and a star. So one test per row, `row == 0 || row == n - 1`, picks which kind to print. It's still O(N²), because the output has N² characters. Take care with `N = 1`: N − 2 is −1 there, and making a string of −1 spaces throws an error in C++, Java and JavaScript. So build the middle row only when a row needs it, not once before the loop.
- **What if there's a space between neighbours?** Print a space before every place except the first in its row, as in Pattern 1. A blank place then takes up two characters, just like a star, so the sides still line up. For `N = 4`:

  ```output
  * * * *
  *     *
  *     *
  * * * *
  ```

- **What if the two diagonals are stars as well?** Add two more tests. `row == col` is the diagonal that starts at the top left, and `row + col == n - 1` is the one that starts at the top right. For `N = 5`:

  ```output
  *****
  ** **
  * * *
  ** **
  *****
  ```

- **What if the border is k stars thick?** Work out how far each place is from its nearest edge, `min(row, col, n - 1 - row, n - 1 - col)`, and print a star when that's less than k. This problem is the case k = 1. Pattern 22 uses the same distance to fill a whole grid with numbers.

## Approach (C++)

- Put brackets around the whole choice: `cout << (border ? '*' : ' ')`. C++ applies `<<` before `?:`, so without the brackets it prints `border` itself, as 1 or 0, and throws the chosen character away. That still compiles, with a warning.

## Approach (Python)

- `row in (0, n - 1)` is a short way to write `row == 0 or row == n - 1`.
- `print` ends the line, so the row is built up in one string and printed once.

## Approach (JavaScript)

- Code360 doesn't offer JavaScript, so this version uses the C++ function's name and parameter.
- `console.log` always ends the line, so the row is built up in one string and printed once.

## Solution

Time: O(n²)
Space: O(1)

```cpp
void getStarPattern(int n) {
    for (int row = 0; row < n; row++) {
        for (int col = 0; col < n; col++) {
            // the top row, the bottom row, the left column or the right column
            bool border = row == 0 || row == n - 1 || col == 0 || col == n - 1;
            cout << (border ? '*' : ' ');
        }
        cout << '\n';
    }
}
```

```java
public class Solution {
    public static void getStarPattern(int n) {
        for (int row = 0; row < n; row++) {
            for (int col = 0; col < n; col++) {
                // the top row, the bottom row, the left column or the right column
                boolean border = row == 0 || row == n - 1 || col == 0 || col == n - 1;
                System.out.print(border ? '*' : ' ');
            }
            System.out.println();
        }
    }
}
```

```python
def getStarPattern(n: int) -> None:
    for row in range(n):
        line = ""
        for col in range(n):
            # the top row, the bottom row, the left column or the right column
            border = row in (0, n - 1) or col in (0, n - 1)
            line += "*" if border else " "
        print(line)
```

```javascript
function getStarPattern(n) {
  for (let row = 0; row < n; row++) {
    let line = "";
    for (let col = 0; col < n; col++) {
      // the top row, the bottom row, the left column or the right column
      const border = row === 0 || row === n - 1 || col === 0 || col === n - 1;
      line += border ? "*" : " ";
    }
    console.log(line);
  }
}
```
