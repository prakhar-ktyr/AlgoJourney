---
tutorials:
  - cpp/cpp-for-loop
  - java/java-for-loop
  - python/python-for-loops
  - javascript/javascript-loops
  - dsa/dsa-time-complexity
---

## Overview

Print a triangle in which every row repeats its own number: row 1 is `1`, row 2 is `2 2`, and so on, so row r holds the number r, r times. The numbers in a row are separated by single spaces. For `N = 3`:

```output
1
2 2
3 3 3
```

`triangle` prints the triangle and returns nothing. N is at most 25, so there are at most 325 numbers, and any straightforward loop is fast enough.

## Concepts

- **Nested loops with a row-dependent inner loop:** an outer loop runs once per row, and the inner loop's end depends on the row, so each row has a different length. [Pattern 2](/dsa-sheet/problem/pattern-2) explains this.
- **Outer and inner counters:** inside the inner loop, both counters are available. The outer one says which row you're on, and the inner one says where you are in that row. [Pattern 3](/dsa-sheet/problem/pattern-3) prints the inner one; this problem prints the outer one.

## Approach

:::details Hint 1
In row 3, every number is the same. What decides which number it is?
:::

:::details Hint 2
Use Pattern 3's loops, but print the other counter.
:::

The rows have the same lengths as in Pattern 3: row r has r entries. The entries are different: every entry in row r is r. It depends only on which row you're in, not on where you are in the row.

So keep Pattern 3's loops, counting rows and columns from 1, and print `row` instead of `col`. The inner loop still runs `col` from 1 to `row`, but now `col` only counts how many numbers the row has printed so far.

### Nested Loops

1. Loop `row` from 1 to N. Each pass prints one line.
2. Inside it, loop `col` from 1 to `row`. Print a space if `col` is greater than 1, then `row`.
3. After the inner loop, print a line break.

Dry run for `N = 3`:

| `row` | `col` takes | Line    |
| ----- | ----------- | ------- |
| 1     | 1           | `1`     |
| 2     | 1, 2        | `2 2`   |
| 3     | 1, 2, 3     | `3 3 3` |

**Time:** O(N²). The rows hold 1, 2, …, N numbers, N(N + 1)/2 in total, as in Pattern 2. **Space:** O(1) besides the output.

### Pitfalls

> [!WARNING]
> Print `row`, not `col`. The number stays the same across the whole row, so it has to come from the outer loop. Printing the inner counter gives `1`, `1 2`, `1 2 3`, which is Pattern 3.

- **Counting from 0:** with Pattern 2's loops, which count from 0, row `row` has to print `row + 1`. Printing `row` there makes every number one too small: `0`, `1 1`, `2 2 2`.

### Interview follow-ups

- **What about letters instead of numbers?** `A`, `B B`, `C C C` comes from the same loops: print the letter `row - 1` places after `A`, which is `'A' + row - 1` turned back into a character. That's Pattern 16 in this sheet.
- **Can you print each row without an inner loop?** Most languages can repeat a value with a library call, then join the copies with spaces: `[str(row)] * row` in Python, `Array(row).fill(row)` in JavaScript, `Collections.nCopies(row, String.valueOf(row))` in Java. That's shorter to write but not faster: the call still produces all `row` numbers, so printing the triangle is still O(N²).

## Approach (Java)

- Code360's Java starter names the function `nTriangle`, while C++ and Python name it `triangle`, so the Java solution keeps `nTriangle`.

## Approach (Python)

- `" ".join` needs strings, so each row is built from `str(row)`: `[str(row)] * row` is a list with `row` copies of it. `" ".join([row] * row)` raises a `TypeError`.

## Approach (JavaScript)

- Code360 doesn't offer JavaScript, so this version uses the C++ function's name and parameter.
- `Array(row).fill(row)` is an array holding `row` copies of the number `row`, and `join(" ")` turns it into one string with a space between neighbours.

## Solution

Time: O(n²)
Space: O(1)

```cpp
void triangle(int n) {
    for (int row = 1; row <= n; row++) {  // row r holds the number r, r times
        for (int col = 1; col <= row; col++) {  // col only counts the numbers printed
            if (col > 1) cout << ' ';  // a space between numbers, none after the last
            cout << row;  // the same number across the whole row
        }
        cout << '\n';
    }
}
```

```java
public class Solution {
    public static void nTriangle(int n) {
        for (int row = 1; row <= n; row++) { // row r holds the number r, r times
            for (int col = 1; col <= row; col++) { // col only counts the numbers printed
                if (col > 1) System.out.print(" "); // a space between numbers, none after the last
                System.out.print(row); // the same number across the whole row
            }
            System.out.println();
        }
    }
}
```

```python
def triangle(n: int) -> None:
    for row in range(1, n + 1):  # row r holds the number r, r times
        print(" ".join([str(row)] * row))
```

```javascript
function triangle(n) {
  for (let row = 1; row <= n; row++) {
    console.log(Array(row).fill(row).join(" ")); // row r holds the number r, r times
  }
}
```
