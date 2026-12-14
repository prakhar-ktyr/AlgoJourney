---
tutorials:
  - cpp/cpp-for-loop
  - java/java-for-loop
  - python/python-for-loops
  - python/python-comprehensions
  - python/python-operators | Python Operators (unpacking with *)
  - javascript/javascript-loops
  - dsa/dsa-time-complexity
---

## Overview

Print a triangle of 1s and 0s. Row r has r numbers, as in Pattern 2's triangle, and the numbers in a row alternate between 1 and 0. The rows don't all start the same way: the first row starts with 1, the second with 0, the third with 1 again, and so on. The numbers are separated by single spaces. For `N = 4`:

```output
1
0 1
1 0 1
0 1 0 1
```

`nBinaryTriangle` prints the triangle and returns nothing. N is at most 20, so there are at most 210 numbers, and any straightforward loop is fast enough.

## Concepts

- **Nested loops with a row-dependent inner loop:** counting rows from 0, row `row` has `row + 1` entries, as in [Pattern 2](/dsa-sheet/problem/pattern-2).
- **Parity:** a whole number is even when `x % 2 == 0` and odd otherwise. Adding 1 flips the parity, so `row + col` switches between even and odd with every step along a row and with every step down a column, like the squares of a chessboard.

## Approach

:::details Hint 1
Look at where the 1s are. Does an entry depend on its row, its column, or both?
:::

:::details Hint 2
Counting rows and columns from 0, compare each entry with `row + col`. When is the entry 1?
:::

The rows have Pattern 2's lengths, so only the entries are new. Count rows and columns from 0 and look at how the entries change:

- Along a row, each step to the right flips the entry: `1 0 1`.
- Down a column, each step flips it too: the first column reads 1, 0, 1, 0.

A step in either direction adds 1 to `row + col`, which flips it between even and odd. So the entries follow the parity of `row + col`, like the colours of a chessboard: the entry is 1 when `row + col` is even and 0 when it's odd. Check the corner: row 0, column 0 has sum 0, which is even, so the triangle starts with 1.

Many solutions flip a value instead: start each row with 1 when `row` is even and 0 when it's odd, then switch the value after every entry with `value = 1 - value`. It prints the same triangle. The formula just saves keeping track of the value.

### Checkerboard Parity

1. Loop `row` from 0 to N − 1. Each pass prints one line.
2. Inside it, loop `col` from 0 to `row`. Print a space if `col` is greater than 0, then 1 if `row + col` is even and 0 if it's odd.
3. After the inner loop, print a line break.

Dry run for `N = 4`:

| `row` | `row + col` for each `col` | Line      |
| ----- | -------------------------- | --------- |
| 0     | 0                          | `1`       |
| 1     | 1, 2                       | `0 1`     |
| 2     | 2, 3, 4                    | `1 0 1`   |
| 3     | 3, 4, 5, 6                 | `0 1 0 1` |

**Time:** O(N²). The rows hold 1, 2, …, N numbers, N(N + 1)/2 in total, and each takes O(1) to work out. **Space:** O(1) besides the output.

### Pitfalls

> [!WARNING]
> Not every row starts with 1: the second row is `0 1`. Starting each row at 1 and alternating, which is the same as printing 1 when `col` is even, gives `1`, `1 0`, `1 0 1`, which is wrong from the second row on. The entry depends on the row and the column together.

- **Carrying the flipped value into the next row:** with the flip approach, set each row's first value from the row number. Carrying on from where the previous row stopped prints `0 1 0` as the third row.

### Interview follow-ups

- **What about an N × N square?** Use Pattern 1's square loops with the same rule: every row has N entries, and an entry is 1 when `row + col` is even. That's a full checkerboard of 1s and 0s.
- **Can you get the parity without `%`?** Yes. For a non-negative whole number, `x & 1` is its last binary digit, which is 0 when x is even and 1 when it's odd. So the entry is `1 - ((row + col) & 1)`.

## Approach (C++)

- Wrap the whole conditional in brackets when you send it to `cout`: `cout << ((row + col) % 2 == 0 ? 1 : 0)`. `<<` binds more tightly than `==` and `?:`, so without the outer brackets `cout << (row + col) % 2 == 0 ? 1 : 0` compares the stream itself with 0 and doesn't compile.

## Approach (Python)

- `[1 if (row + col) % 2 == 0 else 0 for col in range(row + 1)]` is a list comprehension that builds the row's entries, using Python's `a if condition else b` for the choice. `print(*values)` then prints them with one space between them, as in Pattern 3.

## Approach (JavaScript)

- Code360 doesn't offer JavaScript, so this version uses the C++ function's name and parameter.
- `console.log` always ends the line, so each row is collected in an array first. `join(" ")` turns the numbers into one string with a space between neighbours.

## Solution

Time: O(n²)
Space: O(1)

```cpp
void nBinaryTriangle(int n) {
    for (int row = 0; row < n; row++) {
        for (int col = 0; col <= row; col++) {  // row 0 has 1 entry, row 1 has 2, ...
            if (col > 0) cout << ' ';  // a space between entries, none after the last
            cout << ((row + col) % 2 == 0 ? 1 : 0);  // 1 where row + col is even
        }
        cout << '\n';
    }
}
```

```java
public class Solution {
    public static void nBinaryTriangle(int n) {
        for (int row = 0; row < n; row++) {
            for (int col = 0; col <= row; col++) { // row 0 has 1 entry, row 1 has 2, ...
                if (col > 0) System.out.print(" "); // a space between entries, none after the last
                System.out.print((row + col) % 2 == 0 ? 1 : 0); // 1 where row + col is even
            }
            System.out.println();
        }
    }
}
```

```python
def nBinaryTriangle(n: int) -> None:
    for row in range(n):
        # 1 where row + col is even and 0 where it's odd, like the squares of a chessboard
        values = [1 if (row + col) % 2 == 0 else 0 for col in range(row + 1)]
        print(*values)
```

```javascript
function nBinaryTriangle(n) {
  for (let row = 0; row < n; row++) {
    const values = [];
    for (let col = 0; col <= row; col++) {
      values.push((row + col) % 2 === 0 ? 1 : 0); // 1 where row + col is even
    }
    console.log(values.join(" ")); // one space between neighbours
  }
}
```
