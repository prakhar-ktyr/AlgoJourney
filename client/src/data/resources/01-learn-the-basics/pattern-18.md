---
tutorials:
  - cpp/cpp-for-loop
  - cpp/cpp-data-types | C++ Data Types (characters)
  - java/java-for-loop
  - java/java-type-casting | Java Type Casting (char and int)
  - python/python-for-loops
  - python/python-comprehensions
  - javascript/javascript-loops
  - dsa/dsa-time-complexity
---

## Overview

Print a triangle of letters with N rows, in which every row counts backwards from the N-th letter of the alphabet. The first row is just that letter, and each row after it goes back one letter further, until the last row reaches `A`. The letters in a row are separated by single spaces. For `N = 3`:

```output
C
C B
C B A
```

`alphaTriangle` prints the triangle and returns nothing. N is at most 25, so the letters go no further than Y. There are at most 325 letters, and any straightforward loop is fast enough.

## Concepts

- **Nested loops with a row-dependent inner loop:** row r has r entries, so the inner loop's end depends on the row, as in [Pattern 2](/dsa-sheet/problem/pattern-2).
- **Letters from their codes:** `A` is stored as the number 65, `B` as 66, and so on. So the letter k places after `A` is 65 + k, turned back into a character. [Pattern 14](/dsa-sheet/problem/pattern-14) explains this.
- **Counting from the other end:** as `col` goes 0, 1, 2, …, the value `n - 1 - col` goes N − 1, N − 2, N − 3, …, so a loop that counts up can still walk backwards. The same formula gives you the elements of an array starting from its last one.

## Approach

:::details Hint 1
Read the sample column by column instead of row by row. What do you notice?
:::

:::details Hint 2
The first column holds the N-th letter, which is N − 1 places after `A`. Each step to the right goes back by one letter. So how many places after `A` is the letter in column `col`?
:::

As in [Pattern 15](/dsa-sheet/problem/pattern-15), split the problem into two questions:

- **How long is each row?** Counting rows from 0, row `row` has `row + 1` letters, as in Pattern 14.
- **Which letter goes in each place?** Read the sample column by column: the first column is all `C`, the second is all `B`, and the third is `A`. So the column alone decides the letter. The first column holds the N-th letter, which is N − 1 places after `A`, and every step to the right goes back by one. Counting columns from 0, column `col` holds the letter `n - 1 - col` places after `A`.

So this is Pattern 14's solution with `n - 1 - col` in place of `col` when you work out the letter. The loops don't change at all: `col` still counts up, and the formula makes the letters go down.

### Letters Counting Down

1. Loop `row` from 0 to N − 1. Each pass prints one line.
2. Inside it, loop `col` from 0 to `row`. Print a space if `col` is greater than 0, then the letter `n - 1 - col` places after `A`.
3. After the inner loop, print a line break.

Dry run for `N = 3`:

| `row` | `col` takes | Places after `A`: `n - 1 - col` | Line    |
| ----- | ----------- | ------------------------------- | ------- |
| 0     | 0           | 2                               | `C`     |
| 1     | 0, 1        | 2, 1                            | `C B`   |
| 2     | 0, 1, 2     | 2, 1, 0                         | `C B A` |

In the last row `col` reaches N − 1, where `n - 1 - col` is 0, so the row ends exactly at `A`.

**Time:** O(N²). The rows hold 1, 2, …, N letters, N(N + 1)/2 in total, and each takes O(1) to work out. **Space:** O(1) besides the output.

### Pitfalls

> [!WARNING]
> The N-th letter is N − 1 places after `A`, not N. With `n - col` every letter comes out one too high: for `N = 3` that's `D`, `D C`, `D C B`.

- **Starting at the row's own letter:** every row starts at the N-th letter, whatever its row number. `row - col` in place of `n - 1 - col` gives `A`, `B A`, `C B A` instead.
- **Letters that run on:** if you keep the letter in a variable and move it back after each print, set it to the N-th letter again at the start of every row. Otherwise the second row carries on where the first stopped, and the letters soon run past `A`.

### Interview follow-ups

- **What if every row ends at the last letter instead, as in `C`, `B C`, `A B C`?** Then the letters go up again, and the row decides where they start. Row `row` starts `n - 1 - row` places after `A`, and each column adds one, so place `col` holds the letter `n - 1 - row + col` places after `A`.
- **How would you print it upside down?** Keep the letters and use Pattern 5's row lengths, so that `col` runs while `col < n - row`: `C B A`, `C B`, `C`.
- **Can you avoid building every row from scratch?** Yes. Every row is the beginning of the last one, so build the last row once as a string and print its first `2 * row + 1` characters: `row + 1` letters and the spaces between them. It's still O(N²), because that many characters get printed.

## Approach (C++)

- `'A' + n - 1 - col` is an `int`, so convert the whole expression before printing it: `char('A' + n - 1 - col)`. Pattern 14 explains why.
- You can also loop over the letters themselves. With `char first = 'A' + n - 1;` before the loops, the inner loop is `for (char letter = first; letter >= first - row; letter--)`.

## Approach (Java)

- `'A' + n - 1 - col` is an `int`, so cast the whole expression before printing it: `(char) ('A' + n - 1 - col)`. Pattern 14 explains why.
- You can also loop over the letters themselves. With `char first = (char) ('A' + n - 1);` before the loops, the inner loop is `for (char letter = first; letter >= first - row; letter--)`.

## Approach (Python)

- A `range` can count down, but it leaves out its end, which makes it easy to get wrong here: row `row` would need `range(n - 1, n - 2 - row, -1)`. Keeping `range(row + 1)` and working out `n - 1 - col` avoids that.
- `print(*letters)` prints the letters with one space between them, as in Pattern 3.

## Approach (JavaScript)

- Code360 doesn't offer JavaScript, so this version uses the C++ function's name and parameter.
- `String.fromCharCode(65 + n - 1 - col)` is the letter `n - 1 - col` places after `A`, as in Pattern 14.

## Solution

Time: O(n²)
Space: O(1)

```cpp
void alphaTriangle(int n) {
    for (int row = 0; row < n; row++) {
        for (int col = 0; col <= row; col++) {  // row 0 has 1 letter, row 1 has 2, ...
            if (col > 0) cout << ' ';  // a space between letters, none after the last
            cout << char('A' + n - 1 - col);  // the n-th letter first, then back one per column
        }
        cout << '\n';
    }
}
```

```java
public class Solution {
    public static void alphaTriangle(int n) {
        for (int row = 0; row < n; row++) {
            for (int col = 0; col <= row; col++) { // row 0 has 1 letter, row 1 has 2, ...
                if (col > 0) System.out.print(" "); // a space between letters, none after the last
                // the n-th letter first, then back one per column
                System.out.print((char) ('A' + n - 1 - col));
            }
            System.out.println();
        }
    }
}
```

```python
def alphaTriangle(n: int):
    for row in range(n):
        # the n-th letter first, then back one per column
        letters = [chr(ord("A") + n - 1 - col) for col in range(row + 1)]
        print(*letters)
```

```javascript
function alphaTriangle(n) {
  for (let row = 0; row < n; row++) {
    const letters = [];
    for (let col = 0; col <= row; col++) {
      // 65 is A: the n-th letter first, then back one per column
      letters.push(String.fromCharCode(65 + n - 1 - col));
    }
    console.log(letters.join(" ")); // one space between neighbours
  }
}
```
