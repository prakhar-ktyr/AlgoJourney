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

Print an upside-down triangle of letters with N rows. The first row holds the first N letters of the alphabet, and each row below it loses the last letter of the row above, until only `A` is left. The letters in a row are separated by single spaces. For `N = 3`:

```output
A B C
A B
A
```

`nLetterTriangle` prints the triangle and returns nothing. It has the same name as the function in Pattern 14, which prints this triangle the other way up. The statement's output format mentions a 2D array of characters, but the samples are simply printed rows.

N is at most 20, so there are at most 210 letters, and any straightforward loop is fast enough.

## Concepts

- **Rows that get shorter:** counting rows from 0, row `row` has `n - row` entries, as in [Pattern 5](/dsa-sheet/problem/pattern-5).
- **Letters from their codes:** `A` is stored as the number 65, `B` as 66, and so on. So the letter k places after `A` is 65 + k, turned back into a character. [Pattern 14](/dsa-sheet/problem/pattern-14) explains this.

## Approach

:::details Hint 1
There are two separate questions here: how many letters does each row have, and which letter goes in each place?
:::

:::details Hint 2
Every row starts again at `A`, so a letter depends only on its column, as in Pattern 14. Only the end of the inner loop changes from row to row. Counting from 0, what's the last column of row `row`?
:::

Split the problem into two questions that don't depend on each other:

- **How long is each row?** The first row has N letters, and each row below it has one fewer. Counting rows from 0, row `row` has N − `row` letters, as in Pattern 5.
- **Which letter goes in each place?** Every row starts again at `A`, so the column alone decides the letter. Counting columns from 0, column `col` holds the letter `col` places after `A`, as in Pattern 14.

Put the two answers together and you get Pattern 14's solution with a different end for the inner loop: `col < n - row` instead of `col <= row`. The same split works for most triangle patterns: one rule for the length of a row, and one for what goes in each place.

### Nested Loops

1. Loop `row` from 0 to N − 1. Each pass prints one line.
2. Inside it, loop `col` from 0 to N − `row` − 1. Print a space if `col` is greater than 0, then the letter `col` places after `A`.
3. After the inner loop, print a line break.

Dry run for `N = 3`:

| `row` | Letters: `n - row` | `col` takes | Line    |
| ----- | ------------------ | ----------- | ------- |
| 0     | 3                  | 0, 1, 2     | `A B C` |
| 1     | 2                  | 0, 1        | `A B`   |
| 2     | 1                  | 0           | `A`     |

**Time:** O(N²). The rows hold N, N − 1, …, 1 letters, N(N + 1)/2 in total, and each takes O(1) to work out. **Space:** O(1) besides the output.

### Pitfalls

> [!WARNING]
> The columns count from 0, so the inner loop runs while `col < n - row`. With `col <= n - row`, every row gets one letter too many: for `N = 3` that's `A B C D`, `A B C`, `A B`.

- **Letters that run on:** if you keep the letter in a variable and move it on after each print, set it back to `A` at the start of every row. Otherwise you get `A B C`, `D E`, `F`, because the letter behaves like Pattern 13's counter, which never starts over.

### Interview follow-ups

- **What if each row loses its first letter instead, as in `A B C`, `B C`, `C`?** Then the end of the row stays put and its start moves. Loop `col` from `row` to N − 1, and print the letter `col` places after `A` as before.
- **How would you line the rows up on the right?** Print two spaces for each missing letter in front of the row, which makes `2 * row` spaces. With `·` marking those spaces, that's `A B C`, `··A B`, `····A`. It's two and not one because each letter takes up two characters, counting the space next to it, as in [Pattern 12](/dsa-sheet/problem/pattern-12).
- **Can you avoid building every row from scratch?** Yes. Every row is the beginning of the first one, so build the first row once as a string, and print its first 2(N − `row`) − 1 characters: N − `row` letters and the spaces between them. It's still O(N²), because that many characters get printed, and it needs O(N) memory for the string.

## Approach (C++)

- `'A' + col` is an `int`, so convert the whole sum back before printing it: `char('A' + col)`. Pattern 14 explains why.

## Approach (Java)

- `'A' + col` is an `int`, so cast the whole sum before printing it: `(char) ('A' + col)`. Pattern 14 explains why.

## Approach (Python)

- `range(n - row)` goes from 0 to `n - row - 1`, which is exactly `n - row` columns.
- `chr(ord("A") + col)` is the letter `col` places after `A`, as in Pattern 14. `print(*letters)` then prints the row with one space between neighbours.

## Approach (JavaScript)

- Code360 doesn't offer JavaScript, so this version uses the C++ function's name and parameter.
- `String.fromCharCode(65 + col)` is the letter `col` places after `A`, as in Pattern 14.

## Solution

Time: O(n²)
Space: O(1)

```cpp
void nLetterTriangle(int n) {
    for (int row = 0; row < n; row++) {
        for (int col = 0; col < n - row; col++) {  // n letters, then n - 1, ..., then 1
            if (col > 0) cout << ' ';  // a space between letters, none after the last
            cout << char('A' + col);  // every row starts again at A
        }
        cout << '\n';
    }
}
```

```java
public class Solution {
    public static void nLetterTriangle(int n) {
        for (int row = 0; row < n; row++) {
            for (int col = 0; col < n - row; col++) { // n letters, then n - 1, ..., then 1
                if (col > 0) System.out.print(" "); // a space between letters, none after the last
                System.out.print((char) ('A' + col)); // every row starts again at A
            }
            System.out.println();
        }
    }
}
```

```python
def nLetterTriangle(n: int):
    for row in range(n):
        letters = [chr(ord("A") + col) for col in range(n - row)]  # one letter fewer each row
        print(*letters)
```

```javascript
function nLetterTriangle(n) {
  for (let row = 0; row < n; row++) {
    const letters = [];
    for (let col = 0; col < n - row; col++) {
      letters.push(String.fromCharCode(65 + col)); // 65 is A, where every row starts again
    }
    console.log(letters.join(" ")); // one space between neighbours
  }
}
```
