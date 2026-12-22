---
tutorials:
  - cpp/cpp-for-loop
  - java/java-for-loop
  - python/python-for-loops
  - python/python-if-else
  - python/python-operators | Python Operators (unpacking with *)
  - javascript/javascript-loops
  - javascript/javascript-spread-rest
  - dsa/dsa-time-complexity
---

## Overview

Print a square of stars with a diamond-shaped hole in the middle. It has 2N rows, and each row has 2N places separated by single spaces. The first row is all stars. Every row after it has one star fewer on each side, until there's a single star at each end. Then the same rows come back in reverse order. For `N = 3`:

```output
* * * * * *
* *     * *
*         *
*         *
* *     * *
* * * * * *
```

The gap is the part to get right: it's 5 spaces wide on the second row and 9 on the third. The row with a single star at each end appears twice, so even for `N = 1` the output has two rows, `* *` and `* *`.

The statement asks you to return the symmetry, but `symmetry` returns nothing: it prints the rows. N is at most 25, so there are at most 50 rows of 50 places, and any straightforward loop is fast enough.

## Concepts

- **A row in parts:** inner loops can run one after the other inside the same outer loop, each with its own count, as in [Pattern 7](/dsa-sheet/problem/pattern-7). A row here has three parts: stars, a gap, and the same number of stars again.
- **A count with two formulas:** when a count falls and then rises again, use one formula for each half of the rows and choose between them with `condition ? a : b` (in Python, `a if condition else b`), as in [Pattern 10](/dsa-sheet/problem/pattern-10).

## Approach

:::details Hint 1
Cover the top half of the sample. Which earlier pattern has the same outline as the bottom half, with numbers in place of the stars?
:::

:::details Hint 2
Every row has the same number of stars on both sides. Write that number down for all six rows of `N = 3`. What formula gives it in the top half, and what formula in the bottom half?
:::

The bottom half is [Pattern 12](/dsa-sheet/problem/pattern-12) with a star in place of every number: 1, 2, …, N stars on each side, and a gap that closes on the last row. The top half is the same rows in reverse order. Printing each half with its own loop works. But only one number changes from row to row, the number of stars on each side. Once that has a formula, a single loop over all 2N rows is enough.

For `N = 3` the rows have 3, 2, 1, 1, 2, 3 stars on each side. Counting rows from 0:

- **Top half**, `row < n`: the count starts at N and drops by one each row, so it's `n - row`.
- **Bottom half**, `row >= n`: the count starts again at 1 and grows by one each row, so it's `row - n + 1`.

The gap follows from the count. A full row has 2N stars, so with `stars` stars on each side, `2 * (n - stars)` are missing. As in Pattern 12, each missing star leaves **two** blank characters, because a star takes up two: the star itself and the space after it.

### Stars, Gap, Stars

1. Loop `row` from 0 to 2N − 1. Each pass prints one line.
2. Work out `stars`, the number of stars on each side: `n - row` if `row < n`, otherwise `row - n + 1`.
3. Print `stars` stars, each followed by a space.
4. Print two spaces for each of the `2 * (n - stars)` missing stars.
5. Print `stars` stars again, with a space between neighbours and none after the last.
6. Print a line break.

Dry run for `N = 3`, with `·` marking the space printed in place of a missing star:

| `row` | Half   | `stars` | Missing: `2 * (n - stars)` | Line          |
| ----- | ------ | ------- | -------------------------- | ------------- |
| 0     | top    | 3       | 0                          | `* * * * * *` |
| 1     | top    | 2       | 2                          | `* * · · * *` |
| 2     | top    | 1       | 4                          | `* · · · · *` |
| 3     | bottom | 1       | 4                          | `* · · · · *` |
| 4     | bottom | 2       | 2                          | `* * · · * *` |
| 5     | bottom | 3       | 0                          | `* * * * * *` |

The right side lines up because every row fills the same 2N places, each with a star or a blank.

**Time:** O(N²). Each of the 2N rows has 2N places, so there are 4N² in total. **Space:** O(1) besides the output.

### Pitfalls

> [!WARNING]
> Print two spaces for each missing star, not one. With only `2 * (n - stars)` spaces the gap is too narrow, and the right side no longer lines up. For `N = 3` the second row's gap comes out as 3 spaces instead of 5.

- **Printing the middle row once:** each half has its own row with a single star at each end, so there are two of them, and 2N rows in all. Pattern 10 shares its middle row between the halves, but this problem doesn't.
- **Off by one in the bottom half:** `row - n` leaves row N without any stars, and every row after it gets one star too few on each side. The count has to start again at 1, not at 0, which is what the `+ 1` in `row - n + 1` does.

### Interview follow-ups

- **Can you write the count as one formula?** Yes: `max(n - row, row - n + 1)`. In the top half the second value is 0 or less, and in the bottom half the first one is, so the larger of the two is always the right one.
- **Can you decide for each place on its own whether it holds a star?** Yes. Count how far the row is from the nearest of the top and bottom rows, `min(row, 2 * n - 1 - row)`, and how far the place is from the nearest end of its row, `min(col, 2 * n - 1 - col)`. The place holds a star when the two add up to less than N, because every step away from the top or bottom row takes one star off each side.
- **What if the row with a single star at each end should appear only once?** Then there are 2N − 1 rows, and `abs(n - 1 - row) + 1` gives the stars on each side: N, …, 2, 1, 2, …, N.
- **What if the full row is in the middle instead, and the first and last rows have a single star at each end?** Keep the code that prints a row and change only the count, so that it grows from 1 to N and shrinks back to 1. With the full row printed once, that's Pattern 20.

## Approach (C++)

- `string(4 * (n - stars), ' ')` is a string of that many spaces, two for each missing star, so printing it can replace the gap loop.

## Approach (Java)

- From Java 11, `"* ".repeat(stars)` and `"  ".repeat(2 * (n - stars))` are strings made of that many copies, so printing them can replace the first two inner loops.

## Approach (Python)

- `["*"] * stars` is a list of `stars` stars. `print(*side, *blanks, *side)` passes the whole row as separate arguments, and `print` puts one space between them. So a blank argument `" "` for each missing star leaves the two characters it needs: the blank itself and the space after it.

## Approach (JavaScript)

- Code360 doesn't offer JavaScript, so this version uses the C++ function's name and parameter.
- `Array(stars).fill("*")` is an array of `stars` stars, and `[...side, ...blanks, ...side]` puts the three parts into one array. `join(" ")` adds a space between neighbours, so one `" "` for each missing star leaves the two characters it needs.

## Solution

Time: O(n²)
Space: O(1)

```cpp
void symmetry(int n) {
    for (int row = 0; row < 2 * n; row++) {  // 2n rows, n in each half
        int stars = row < n ? n - row : row - n + 1;  // per side: n down to 1, then 1 up to n
        for (int i = 0; i < stars; i++) cout << "* ";
        for (int i = 0; i < 2 * (n - stars); i++) cout << "  ";  // two spaces per missing star
        for (int i = 0; i < stars; i++) {
            if (i > 0) cout << ' ';  // a space between stars, none after the last
            cout << '*';
        }
        cout << '\n';
    }
}
```

```java
public class Solution {
    public static void symmetry(int n) {
        for (int row = 0; row < 2 * n; row++) { // 2n rows, n in each half
            int stars = row < n ? n - row : row - n + 1; // per side: n down to 1, then 1 up to n
            for (int i = 0; i < stars; i++) System.out.print("* ");
            // two spaces for each missing star
            for (int i = 0; i < 2 * (n - stars); i++) System.out.print("  ");
            for (int i = 0; i < stars; i++) {
                if (i > 0) System.out.print(" "); // a space between stars, none after the last
                System.out.print("*");
            }
            System.out.println();
        }
    }
}
```

```python
def symmetry(n: int):
    for row in range(2 * n):  # 2n rows, n in each half
        stars = n - row if row < n else row - n + 1  # per side: n down to 1, then 1 up to n
        side = ["*"] * stars
        blanks = [" "] * (2 * (n - stars))  # one blank for each missing star
        print(*side, *blanks, *side)
```

```javascript
function symmetry(n) {
  for (let row = 0; row < 2 * n; row++) {
    const stars = row < n ? n - row : row - n + 1; // per side: n down to 1, then 1 up to n
    const side = Array(stars).fill("*");
    const blanks = Array(2 * (n - stars)).fill(" "); // one blank for each missing star
    console.log([...side, ...blanks, ...side].join(" ")); // one space between neighbours
  }
}
```
