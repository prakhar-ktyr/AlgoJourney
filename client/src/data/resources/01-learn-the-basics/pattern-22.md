---
tutorials:
  - cpp/cpp-for-loop
  - cpp/cpp-math | C++ Math (min and max)
  - java/java-for-loop
  - java/java-math | Java Math (min and max)
  - python/python-for-loops
  - python/python-numbers | Python Numbers (min and max)
  - javascript/javascript-loops
  - javascript/javascript-numbers | JavaScript Numbers (Math.min and Math.max)
  - dsa/dsa-time-complexity
---

## Overview

Print a square made of rings of numbers. The outermost ring is all N, the ring inside it is all N − 1, and so on down to a single 1 in the centre. The numbers in a row touch, with no spaces between them. For `N = 3`:

```output
33333
32223
32123
32223
33333
```

Start from the 1 in the centre. Each of the other N − 1 rings adds one row above, one below, and one column on each side, so the grid has 2N − 1 rows and 2N − 1 columns.

The statement talks about a 2D array, but `getNumberPattern` returns nothing: it prints the rows. N is at most 100, so there are at most 199 × 199 = 39,601 numbers, and any straightforward loop is fast enough.

> [!NOTE]
> The sample for `N = 5` has a typo. Its 4th and 6th rows are shown as `543222325`, but every ring goes all the way round, so they should be `543222345`. The other rows and the other two samples follow the rule, and so do the solutions here.

## Concepts

- **A grid walked by two loops:** the outer loop picks the row, and the inner loop walks across its places, as explained in [Pattern 1](/dsa-sheet/problem/pattern-1).
- **Distance from an edge:** when rows are counted from 0 and the last one is `last`, row `row` is `row` steps from the top edge and `last - row` steps from the bottom edge. Columns work the same way with the left and right edges. In [Pattern 21](/dsa-sheet/problem/pattern-21), the border is where one of these distances is 0.
- **The smallest of several numbers:** every language has a `min` function for this.

## Approach

:::details Hint 1
Look at only the top-left quarter of the grid. For N = 4, its rows are 4444, 4333, 4322 and 4321. How does each number depend on its row and its column?
:::

:::details Hint 2
All the places in one ring hold the same number. What else do they have in common? Think about how far each one is from the edges of the grid.
:::

It's tempting to describe each row in parts: some numbers going down, a run of equal ones, then the numbers going back up. That works, but the lengths of the parts change with every row. As in Pattern 21, it's easier to ask one question about every place: which ring is it in?

The outermost ring is the border. Its places are 0 steps from an edge of the grid, and they hold N. The places in the next ring are 1 step from their nearest edge, and they hold N − 1. Every ring further in is one more step from the edge, and its number is one less. So a place holds **N minus the distance to its nearest edge**.

There are four edges, so there are four distances to compare. Count the rows and columns from 0, and call the last one `last`, which is 2N − 2. A place in row `row` and column `col` is

- `row` steps from the top edge
- `col` steps from the left edge
- `last - row` steps from the bottom edge
- `last - col` steps from the right edge

The nearest edge is the smallest of the four.

### Distance to the Nearest Edge

1. Work out `last = 2 * n - 2`.
2. Loop `row` from 0 to `last`. Each pass prints one line.
3. Inside it, loop `col` from 0 to `last`. Find `edge`, the smallest of `row`, `col`, `last - row` and `last - col`, and print `n - edge`.
4. After the inner loop, print a line break.

Dry run for `N = 3`, where `last` is 4:

| `row` | `edge` for `col` = 0 to 4 | Line: `n - edge` |
| ----- | ------------------------- | ---------------- |
| 0     | 0, 0, 0, 0, 0             | `33333`          |
| 1     | 0, 1, 1, 1, 0             | `32223`          |
| 2     | 0, 1, 2, 1, 0             | `32123`          |
| 3     | 0, 1, 1, 1, 0             | `32223`          |
| 4     | 0, 0, 0, 0, 0             | `33333`          |

The centre is in row N − 1 and column N − 1, so it's N − 1 steps from all four edges. That gives N − (N − 1) = 1, as it should.

**Time:** O(N²). The loops visit (2N − 1)² places, and each takes the smallest of four numbers. The output has at least that many digits too, so no solution can do better. **Space:** O(1) besides the output.

### Pitfalls

> [!WARNING]
> The grid has 2N − 1 rows and columns, not 2N, because there's only one 1 in the centre. With 2N, `N = 3` prints a 6 × 6 grid with four 1s in the middle.

- **Comparing only two distances:** `n - min(row, col)` is right in the top-left quarter, but the numbers keep falling after the centre. For `N = 3`, the last row comes out as 3, 2, 1, 0, −1.
- **Lining the numbers up:** from `N = 10`, some numbers have two digits, so the rows no longer all have the same length. The samples don't go that far, and the statement doesn't ask for padding, so print the numbers just as they are.

### Interview follow-ups

- **Can you work out the number from the centre instead?** Yes. The centre is in row and column `n - 1`, and a place's ring is the **larger** of its distances from that row and that column. So the number is `max(abs(row - (n - 1)), abs(col - (n - 1))) + 1`.
- **What if 1 is on the outside and N in the centre?** Print `edge + 1` instead of `n - edge`.
- **How would you store the pattern in a 2D array and fill it ring by ring?** For each `k` from 0 to N − 1, write `n - k` into rows `k` and `last - k` and columns `k` and `last - k`, going only from `k` to `last - k`. Every place belongs to one ring, so it's still O(N²) time, but the array needs O(N²) space. Filling each ring's whole square and then writing over the inside also works, but takes O(N³) time.
- **What number is at one given place, when N is too large to build the grid?** The formula needs only `row`, `col` and N, so it takes O(1) time.
- **How would you line up the columns when N is 10 or more?** Pad every number with spaces to the width of N, and put a space between neighbours. The first three rows for `N = 10`:

  ```output
  10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10
  10  9  9  9  9  9  9  9  9  9  9  9  9  9  9  9  9  9 10
  10  9  8  8  8  8  8  8  8  8  8  8  8  8  8  8  8  9 10
  ```

## Approach (C++)

- Write `min({a, b, c, d})` with braces to compare more than two numbers. Without them, `min` takes only two, and a third argument is treated as a comparison function, so the code doesn't compile.

## Approach (Java)

- `Math.min` takes exactly two numbers, so nest the calls: the nearest of the top and bottom edges, the nearest of the left and right edges, and then the smaller of those two.

## Approach (Python)

- `min` takes any number of arguments. `print` ends the line, so the row is built up in one string and printed once.

## Approach (JavaScript)

- Code360 doesn't offer JavaScript, so this version uses the C++ function's name and parameter.
- `Math.min` takes any number of arguments. `console.log` always ends the line, so the row is built up in one string and printed once.

## Solution

Time: O(n²)
Space: O(1)

```cpp
void getNumberPattern(int n) {
    int last = 2 * n - 2;  // the last row and the last column
    for (int row = 0; row <= last; row++) {
        for (int col = 0; col <= last; col++) {
            int edge = min({row, col, last - row, last - col});  // steps to the nearest edge
            cout << n - edge;
        }
        cout << '\n';
    }
}
```

```java
public class Solution {
    public static void getNumberPattern(int n) {
        int last = 2 * n - 2; // the last row and the last column
        for (int row = 0; row <= last; row++) {
            for (int col = 0; col <= last; col++) {
                // steps to the nearest edge
                int edge = Math.min(Math.min(row, last - row), Math.min(col, last - col));
                System.out.print(n - edge);
            }
            System.out.println();
        }
    }
}
```

```python
def getNumberPattern(n: int) -> None:
    last = 2 * n - 2  # the last row and the last column
    for row in range(last + 1):
        line = ""
        for col in range(last + 1):
            edge = min(row, col, last - row, last - col)  # steps to the nearest edge
            line += str(n - edge)
        print(line)
```

```javascript
function getNumberPattern(n) {
  const last = 2 * n - 2; // the last row and the last column
  for (let row = 0; row <= last; row++) {
    let line = "";
    for (let col = 0; col <= last; col++) {
      const edge = Math.min(row, col, last - row, last - col); // steps to the nearest edge
      line += n - edge;
    }
    console.log(line);
  }
}
```
