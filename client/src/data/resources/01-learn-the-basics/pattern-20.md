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

Print a butterfly of stars with 2N − 1 rows. Each row has 2N places separated by single spaces. The first row has a single star at each end, and every row after it has one star more on each side, until the middle row is all stars. Then the same rows come back in reverse order. For `N = 3`:

```output
*         *
* *     * *
* * * * * *
* *     * *
*         *
```

The gap between the wings is the part to get right: it's 9 spaces wide on the first row and 5 on the second. The full row in the middle appears only once.

The statement asks you to return the symmetry, but `symmetry` returns nothing: it prints the rows. N is at most 25, so there are at most 49 rows of 50 places, and any straightforward loop is fast enough.

> [!NOTE]
> The second sample shows a single `*` for `N = 1`, which doesn't fit the rule. A row has the same number of stars on both sides, so `N = 1` gives `* *`, just like the rows of [Pattern 19](/dsa-sheet/problem/pattern-19)'s sample for `N = 1`. The solutions here follow the rule. If your submission fails only for `N = 1`, print a single `*` in that case.

## Concepts

- **A row in parts:** inner loops can run one after the other inside the same outer loop, each with its own count, as in [Pattern 7](/dsa-sheet/problem/pattern-7). A row here has three parts: the left wing, a gap, and the right wing.
- **A count that rises and falls:** use one formula for the rows up to the peak and another for the rows after it, and choose between them with `condition ? a : b` (in Python, `a if condition else b`), as in [Pattern 10](/dsa-sheet/problem/pattern-10).

## Approach

:::details Hint 1
Cover the right half of every row. Apart from the spaces between the stars, which earlier pattern is left?
:::

:::details Hint 2
Only the middle row is full. How many stars is each of the other rows missing, and how many characters does one missing star leave blank?
:::

The left wing is Pattern 10's triangle with spaces between the stars: 1, 2, 3, 2, 1 stars for `N = 3`. The right wing is its mirror image, so in every row it has the same number of stars, pushed to the right edge. One number therefore describes a whole row: how many stars it has on each side.

Pattern 10 has the formulas for that number. Counting rows from 0:

- **Up to the middle**, `row < n`: the count grows from 1 to N, so it's `row + 1`.
- **After the middle**, `row >= n`: the count shrinks from N − 1 to 1. Row N has N − 1 stars and row 2N − 2 has 1, so the row number and the count always add up to 2N − 1. That makes the count `2 * n - 1 - row`.

What's left is the gap. A full row has 2N stars, so with `stars` stars on each side, `2 * (n - stars)` are missing. Each missing star leaves **two** blank characters, because a star takes up two: the star itself and the space after it. Pattern 19 builds its rows in the same way, and only the count is different.

### Two Wings and a Gap

1. Loop `row` from 0 to 2N − 2. Each pass prints one line.
2. Work out `stars`, the number of stars on each side: `row + 1` if `row < n`, otherwise `2 * n - 1 - row`.
3. Print `stars` stars, each followed by a space.
4. Print two spaces for each of the `2 * (n - stars)` missing stars.
5. Print `stars` stars again, with a space between neighbours and none after the last.
6. Print a line break.

Dry run for `N = 3`, with `·` marking the space printed in place of a missing star:

| `row` | `row < n`? | `stars` | Missing: `2 * (n - stars)` | Line          |
| ----- | ---------- | ------- | -------------------------- | ------------- |
| 0     | yes        | 1       | 4                          | `* · · · · *` |
| 1     | yes        | 2       | 2                          | `* * · · * *` |
| 2     | yes        | 3       | 0                          | `* * * * * *` |
| 3     | no         | 2       | 2                          | `* * · · * *` |
| 4     | no         | 1       | 4                          | `* · · · · *` |

The middle row needs no special case. Nothing is missing there, so the gap loop doesn't run and the wings meet.

**Time:** O(N²). Each of the 2N − 1 rows has 2N places, so there are 2N(2N − 1) in total. **Space:** O(1) besides the output.

### Pitfalls

> [!WARNING]
> Print the full row only once. There are 2N − 1 rows, so the second half starts with N − 1 stars on each side, not N. Pattern 19 is different: it prints the row in its middle twice.

- **One space for each missing star:** a star takes up two characters, so a missing one leaves two blanks. With one blank each, the first three rows for `N = 3` come out 7, 9 and 11 characters wide, and the right wing no longer lines up.

### Interview follow-ups

- **Can you write the count as one formula?** Yes, the same one as in Pattern 10: `n - abs(n - 1 - row)`. It's N minus the row's distance from the middle row.
- **Can you decide for each place on its own whether it holds a star?** Yes. Count how far the row is from the middle row, `abs(n - 1 - row)`, and how far the place is from the nearest end of its row, `min(col, 2 * n - 1 - col)`. The place holds a star when the two add up to less than N, because every step away from the middle row takes one star off each side.
- **What if the stars touch, with no spaces between them?** Then a star takes up one character, so print one space for each missing star:

  ```output
  *    *
  **  **
  ******
  **  **
  *    *
  ```

## Approach (C++)

- `string(4 * (n - stars), ' ')` is a string of that many spaces, two for each missing star, so printing it can replace the gap loop.

## Approach (Java)

- From Java 11, `"* ".repeat(stars)` and `"  ".repeat(2 * (n - stars))` are strings made of that many copies, so printing them can replace the first two inner loops.

## Approach (Python)

- `["*"] * stars` is a list of `stars` stars. `print(*wing, *blanks, *wing)` passes the whole row as separate arguments, and `print` puts one space between them. So a blank argument `" "` for each missing star leaves the two characters it needs: the blank itself and the space after it.

## Approach (JavaScript)

- Code360 doesn't offer JavaScript, so this version uses the C++ function's name and parameter.
- `Array(stars).fill("*")` is an array of `stars` stars, and `[...wing, ...blanks, ...wing]` puts the three parts into one array. `join(" ")` adds a space between neighbours, so one `" "` for each missing star leaves the two characters it needs.

## Solution

Time: O(n²)
Space: O(1)

```cpp
void symmetry(int n) {
    for (int row = 0; row < 2 * n - 1; row++) {  // 2n - 1 rows, the full one in the middle
        int stars = row < n ? row + 1 : 2 * n - 1 - row;  // per side: 1 up to n, then back to 1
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
        for (int row = 0; row < 2 * n - 1; row++) { // 2n - 1 rows, the full one in the middle
            int stars = row < n ? row + 1 : 2 * n - 1 - row; // per side: 1 up to n, back to 1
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
    for row in range(2 * n - 1):  # 2n - 1 rows, the full one in the middle
        stars = row + 1 if row < n else 2 * n - 1 - row  # per side: 1 up to n, then back to 1
        wing = ["*"] * stars
        blanks = [" "] * (2 * (n - stars))  # one blank for each missing star
        print(*wing, *blanks, *wing)
```

```javascript
function symmetry(n) {
  for (let row = 0; row < 2 * n - 1; row++) {
    const stars = row < n ? row + 1 : 2 * n - 1 - row; // per side: 1 up to n, then back to 1
    const wing = Array(stars).fill("*");
    const blanks = Array(2 * (n - stars)).fill(" "); // one blank for each missing star
    console.log([...wing, ...blanks, ...wing].join(" ")); // one space between neighbours
  }
}
```
