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

Print a triangle of numbers with N rows: row 1 is `1`, row 2 is `1 2`, and so on, so row r holds the numbers 1 to r. It's Pattern 2's triangle with numbers in place of the stars, and the numbers in a row are separated by single spaces. For `N = 3`:

```output
1
1 2
1 2 3
```

`nTriangle` prints the triangle and returns nothing. N is at most 25, so there are at most 325 numbers, and any straightforward loop is fast enough.

## Concepts

- **Nested loops with a row-dependent inner loop:** an outer loop runs once per row, and the inner loop's end depends on the row, so each row has a different length. [Pattern 2](/dsa-sheet/problem/pattern-2) explains this.
- **Counting from 1:** a loop's counter can start at any value. The numbers here start at 1, so counting the columns from 1 makes the counter itself the number to print.

## Approach

:::details Hint 1
Compare the output with Pattern 2's triangle. What took the place of each star?
:::

:::details Hint 2
If the inner loop counts from 1, which variable already holds the number to print?
:::

The shape is Pattern 2's: row r has r entries. Only the entries change. In every row the first entry is 1, the second is 2, and the k-th is k, so each entry is its position in the row.

Count rows and columns from 1 this time. Then row `row` runs `col` from 1 to `row`, and the number to print is `col` itself. Pattern 2's loops count from 0, so with them you'd print `col + 1`. Both work. Counting from 1 saves the `+ 1` and makes the bound read naturally: row 3 runs `col` from 1 to 3.

### Nested Loops

1. Loop `row` from 1 to N. Each pass prints one line.
2. Inside it, loop `col` from 1 to `row`. Print a space if `col` is greater than 1, then `col`.
3. After the inner loop, print a line break.

Dry run for `N = 3`:

| `row` | `col` takes | Line    |
| ----- | ----------- | ------- |
| 1     | 1           | `1`     |
| 2     | 1, 2        | `1 2`   |
| 3     | 1, 2, 3     | `1 2 3` |

**Time:** O(N²). The rows hold 1, 2, …, N numbers, N(N + 1)/2 in total, as in Pattern 2. **Space:** O(1) besides the output.

### Pitfalls

> [!WARNING]
> Match the printed number to how you count. Copying Pattern 2's loops, which count from 0, and printing `col` starts every row at 0: `0`, `0 1`, `0 1 2`. With those loops, print `col + 1`, or count from 1 as here.

- **Printing the wrong counter:** `row` in place of `col` repeats the row's number across the row, giving `1`, `2 2`, `3 3 3`, which is Pattern 4.

### Interview follow-ups

- **What if the numbers keep counting from one row to the next?** For `N = 3` that's `1`, `2 3`, `4 5 6`, known as Floyd's triangle. Keep one counter outside both loops, starting at 1. Print it in place of `col`, and add 1 to it after each number. That's Pattern 13 in this sheet.
- **What about letters instead of numbers?** `A`, `A B`, `A B C` comes from the same loops: print the letter `col - 1` places after `A`, which is `'A' + col - 1` turned back into a character. That's Pattern 14.
- **How would you print it upside down?** The first row then holds 1 to N, and each row after it holds one number fewer: `1 2 3`, `1 2`, `1`. That's Pattern 6.

## Approach (C++)

- `cout << ' ' + col` doesn't print a space and then `col`. In arithmetic a `char` is just its character code, and a space is 32, so `' ' + col` is the number 33 when `col` is 1, and `cout` prints `33`. Send them as separate steps, as in `cout << ' ' << col`.

## Approach (Java)

- Print the space as the string `" "`, not the character `' '`, whenever it meets a number. In arithmetic a `char` is just its character code, and a space is 32, so `System.out.print(' ' + col)` prints `33` when `col` is 1. `" " + col` joins them as text instead.

## Approach (Python)

- `range(1, row + 1)` gives the numbers 1 to `row`. A `range` leaves out its end, hence the `+ 1`.
- `print(*range(1, row + 1))` passes those numbers to `print` as separate arguments, like `print(1, 2, 3)` for row 3. `print` puts one space between its arguments and ends the line.
- `" ".join(...)`, used in Pattern 2, needs strings: `" ".join(range(1, row + 1))` raises a `TypeError`. Convert the numbers first, as in `" ".join(map(str, range(1, row + 1)))`.

## Approach (JavaScript)

- Code360 doesn't offer JavaScript, so this version uses the C++ function's name and parameter.
- `console.log` always ends the line, so each row is collected in an array first. `join(" ")` turns the numbers into one string with a space between neighbours.

## Solution

Time: O(n²)
Space: O(1)

```cpp
void nTriangle(int n) {
    for (int row = 1; row <= n; row++) {  // row r holds the numbers 1 to r
        for (int col = 1; col <= row; col++) {
            if (col > 1) cout << ' ';  // a space between numbers, none after the last
            cout << col;  // counting from 1, the column is the number to print
        }
        cout << '\n';
    }
}
```

```java
public class Solution {
    public static void nTriangle(int n) {
        for (int row = 1; row <= n; row++) { // row r holds the numbers 1 to r
            for (int col = 1; col <= row; col++) {
                if (col > 1) System.out.print(" "); // a space between numbers, none after the last
                System.out.print(col); // counting from 1, the column is the number to print
            }
            System.out.println();
        }
    }
}
```

```python
def nTriangle(n: int) -> None:
    for row in range(1, n + 1):  # row r holds the numbers 1 to r
        print(*range(1, row + 1))  # print puts one space between its arguments
```

```javascript
function nTriangle(n) {
  for (let row = 1; row <= n; row++) {
    const numbers = [];
    for (let col = 1; col <= row; col++) numbers.push(col); // row r holds the numbers 1 to r
    console.log(numbers.join(" ")); // one space between neighbours
  }
}
```
