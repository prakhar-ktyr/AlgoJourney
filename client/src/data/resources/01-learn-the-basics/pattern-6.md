---
tutorials:
  - cpp/cpp-for-loop
  - java/java-for-loop
  - python/python-for-loops
  - python/python-operators | Python Operators (unpacking with *)
  - javascript/javascript-loops
  - dsa/dsa-time-complexity
---

## Overview

Print Pattern 3's number triangle upside down: the first row is `1 2 … N`, and each row after it drops its last number, down to a lone `1` in the last row. The numbers in a row are separated by single spaces. For `N = 3`:

```output
1 2 3
1 2
1
```

`nNumberTriangle` prints the triangle and returns nothing. N is at most 20 here, so there are at most 210 numbers, and any straightforward loop is fast enough.

## Concepts

- **Rows that shrink:** counting rows from 0, row `row` has N − `row` entries, as in [Pattern 5](/dsa-sheet/problem/pattern-5).
- **Rows that count up from 1:** the k-th entry of every row is k, as in [Pattern 3](/dsa-sheet/problem/pattern-3), so an inner loop that counts from 1 can print its own counter.

## Approach

:::details Hint 1
Which earlier pattern has the same row lengths? Which one has the same numbers inside each row?
:::

:::details Hint 2
Counting rows from 0, row `row` holds the numbers 1 to N − `row`.
:::

This pattern combines two earlier ones. Its row lengths are Pattern 5's: counting rows from 0, row `row` has N − `row` entries. Its rows count up from 1 like Pattern 3's: the k-th entry is k. So take Pattern 5's outer loop, and let the inner loop count from 1 to N − `row` and print its own counter.

The two loops start counting at different values on purpose. The outer loop counts from 0, so that the row's length is simply N − `row`. The inner loop counts from 1, so that its counter is the number to print.

As in Pattern 5, the outer loop can also run backwards: let `len` go from N down to 1 and print 1 to `len` on each line. That's Pattern 3's inner loop under a reversed outer loop, and it prints the same triangle.

### Nested Loops

1. Loop `row` from 0 to N − 1. Each pass prints one line.
2. Inside it, loop `col` from 1 to N − `row`. Print a space if `col` is greater than 1, then `col`.
3. After the inner loop, print a line break.

Dry run for `N = 3`:

| `row` | `n - row` | `col` takes | Line    |
| ----- | --------- | ----------- | ------- |
| 0     | 3         | 1, 2, 3     | `1 2 3` |
| 1     | 2         | 1, 2        | `1 2`   |
| 2     | 1         | 1           | `1`     |

**Time:** O(N²). The rows hold N, N − 1, …, 1 numbers, N(N + 1)/2 in total. **Space:** O(1) besides the output.

### Pitfalls

> [!WARNING]
> The inner loop counts from 1, so its bound is inclusive: `col <= n - row`. Writing `col < n - row`, as in Pattern 5, where the count starts at 0, drops the last number of every row and leaves the last line empty.

- **Counting the inner loop from 0 as well:** that works with `col < n - row`, but then the number to print is `col + 1`. Printing `col` starts every row at 0.

### Interview follow-ups

- **What about letters instead of numbers?** `A B C`, `A B`, `A` comes from the same loops: print the letter `col - 1` places after `A`, which is `'A' + col - 1` turned back into a character. That's Pattern 15 in this sheet.
- **What if each row counts down instead?** For `N = 3` that's `3 2 1`, `2 1`, `1`. The rows have the same lengths, so only the inner loop changes: it runs `col` from N − `row` down to 1.

## Approach (Python)

- `range(1, n - row + 1)` gives the numbers 1 to N − `row`. A `range` leaves out its end, hence the `+ 1`.
- `print(*range(...))` passes those numbers to `print` as separate arguments, and `print` puts one space between its arguments and ends the line, as in Pattern 3.

## Approach (JavaScript)

- Code360 doesn't offer JavaScript, so this version uses the C++ function's name and parameter.
- `console.log` always ends the line, so each row is collected in an array first. `join(" ")` turns the numbers into one string with a space between neighbours.

## Solution

Time: O(n²)
Space: O(1)

```cpp
void nNumberTriangle(int n) {
    for (int row = 0; row < n; row++) {  // row 0 holds 1 to n, row 1 holds 1 to n - 1, ...
        for (int col = 1; col <= n - row; col++) {
            if (col > 1) cout << ' ';  // a space between numbers, none after the last
            cout << col;  // counting from 1, the column is the number to print
        }
        cout << '\n';
    }
}
```

```java
public class Solution {
    public static void nNumberTriangle(int n) {
        for (int row = 0; row < n; row++) { // row 0 holds 1 to n, row 1 holds 1 to n - 1, ...
            for (int col = 1; col <= n - row; col++) {
                if (col > 1) System.out.print(" "); // a space between numbers, none after the last
                System.out.print(col); // counting from 1, the column is the number to print
            }
            System.out.println();
        }
    }
}
```

```python
def nNumberTriangle(n: int) -> None:
    for row in range(n):  # row 0 holds 1 to n, row 1 holds 1 to n - 1, ...
        print(*range(1, n - row + 1))  # print puts one space between its arguments
```

```javascript
function nNumberTriangle(n) {
  for (let row = 0; row < n; row++) {
    // Row 0 holds 1 to n, row 1 holds 1 to n - 1, ...
    const numbers = [];
    for (let col = 1; col <= n - row; col++) numbers.push(col);
    console.log(numbers.join(" ")); // one space between neighbours
  }
}
```
