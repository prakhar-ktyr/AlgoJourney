---
tutorials:
  - cpp/cpp-for-loop
  - cpp/cpp-data-types | C++ Data Types (characters)
  - java/java-for-loop
  - java/java-type-casting | Java Type Casting (char and int)
  - python/python-for-loops
  - python/python-lists | Python Lists (slicing and reversing)
  - javascript/javascript-loops
  - javascript/javascript-strings
  - dsa/dsa-time-complexity
---

## Overview

Print a hill of letters with N rows. Row r climbs from `A` to the r-th letter of the alphabet and comes back down to `A`. The letters are separated by single spaces, and every row is centred over the last one. For `N = 3`:

```output
    A
  A B A
A B C B A
```

The first row starts with 4 spaces and the second with 2, and nothing comes after the last letter of a row. `alphaHill` prints the rows and returns nothing.

N is at most 25, so the letters go no further than Y. There are at most 625 letters, and any straightforward loop is fast enough.

## Concepts

- **A row in parts:** inner loops can run one after the other inside the same outer loop, each with its own count, as in [Pattern 7](/dsa-sheet/problem/pattern-7). A row here has three parts: the spaces in front, the letters going up, and the letters coming back down.
- **Letters from their codes:** `A` is stored as the number 65, `B` as 66, and so on. So the letter k places after `A` is 65 + k, turned back into a character. [Pattern 14](/dsa-sheet/problem/pattern-14) explains this.
- **Palindrome:** text that reads the same forwards and backwards. The statement calls the rows palindromic, and `A B C B A` shows why.

## Approach

:::details Hint 1
Cover everything after the `C` in the last row. You've printed what's left before, in Pattern 14. What do you have to add to finish the row?
:::

:::details Hint 2
The way back down starts one letter before the top. For the spaces, compare a row with the last one: how many letters is it missing on the left, and how many characters does one letter take up?
:::

Start with the letters. Row r is Pattern 14's row, from `A` up to the r-th letter, followed by the same letters on the way back down. The top letter appears only once, so the way down starts one letter before it: `A B C`, then `B A`.

Then work out the spaces in front. Counting rows from 0, row `row` has `2 * row + 1` letters, while the last row has 2N − 1. So N − 1 − `row` letters are missing on each side. As in [Pattern 12](/dsa-sheet/problem/pattern-12), a missing letter leaves **two** blank characters, because each letter takes up two: the letter and the space after it. That makes 2(N − 1 − `row`) spaces in front. The letters missing on the right need nothing, because the line simply ends there.

### Up and Back Down

1. Loop `row` from 0 to N − 1. Each pass prints one line.
2. Print two spaces for each of the `n - 1 - row` letters missing on the left.
3. Print the letters from `A` up to the one `row` places after it, with a space between neighbours.
4. Print the letters back down, from the one `row - 1` places after `A` to `A` itself, with a space before each.
5. Print a line break.

Dry run for `N = 3`, with `·` marking each space in front:

| `row` | Spaces in front | Going up | Back down | Line        |
| ----- | --------------- | -------- | --------- | ----------- |
| 0     | 4               | A        | none      | `····A`     |
| 1     | 2               | A, B     | A         | `··A B A`   |
| 2     | 0               | A, B, C  | B, A      | `A B C B A` |

Row 0 needs no special case. Its way down would start one place before `A`, so that loop doesn't run at all.

**Time:** O(N²). The rows hold 1, 3, …, 2N − 1 letters, N² in total, and there are N(N − 1) spaces in front of them. **Space:** O(1) besides the output.

### Pitfalls

> [!WARNING]
> Print two spaces for each missing letter, not one. With only `n - 1 - row` spaces, the upper rows end up too far left and the hill leans over. For `N = 3` the first `A` then stands over the `B` of the last row instead of the `C`.

- **Printing the top letter twice:** start the way down at `row - 1`. Starting it at `row` gives `A A`, `A B B A`, `A B C C B A`. Pattern 12 does repeat its middle number, so check the sample before you decide where to start.

### Interview follow-ups

- **Can you print the letters with a single loop?** Yes. Row `row` has `2 * row + 1` places. Counting them from 0, place `col` is `col` steps from the left end and `2 * row - col` steps from the right end. Its letter is as many places after `A` as the smaller of the two: `min(col, 2 * row - col)`.
- **What if the letters touch, with no spaces between them?** Then each letter takes up one character, so print one space for each missing letter:

  ```output
    A
   ABA
  ABCBA
  ```

- **How would you print a diamond?** Print the hill, then its rows again in reverse order without the last one: a second outer loop runs `row` from N − 2 down to 0. That makes 2N − 1 rows, with the widest one in the middle.
- **What if each row goes down to `A` and back up, as in `A`, `B A B`, `C B A B C`?** The spaces stay the same. The letter now depends on how far a place is from the middle of its row, so place `col` holds the letter `abs(row - col)` places after `A`.

## Approach (C++)

- `'A' + k` is an `int`, so convert the whole sum before printing it: `char('A' + k)`. Pattern 14 explains why.
- `string(2 * (n - 1 - row), ' ')` is a string of that many spaces, so printing it can replace the first inner loop.

## Approach (Java)

- `" " + (char) ('A' + k)` joins a space and a letter into text. With single quotes, `' ' + (char) ('A' + k)` adds the two character codes instead, and prints 98 when the letter is B.
- From Java 11, `" ".repeat(2 * (n - 1 - row))` is a string of that many spaces, so printing it can replace the first inner loop.

## Approach (Python)

- `up[:-1]` is the list without its last entry, the top letter, and `[::-1]` turns it around. In the first row `up` is just `["A"]`, so the way down is empty.
- Build the line as one string, with the spaces joined on by `+`. `print` puts a space between its arguments, so passing the spaces in front as an argument of their own would push every row one column to the right.

## Approach (JavaScript)

- Code360 doesn't offer JavaScript, so this version uses the C++ function's name and parameter.
- `"  ".repeat(k)` repeats the two spaces k times, and `letters.join(" ")` puts one space between neighbours. `"  ".repeat(0)` is the empty string, so the last row needs no special case.

## Solution

Time: O(n²)
Space: O(1)

```cpp
void alphaHill(int n) {
    for (int row = 0; row < n; row++) {
        for (int i = 0; i < n - 1 - row; i++) cout << "  ";  // two spaces per missing letter
        for (int k = 0; k <= row; k++) {  // from A up to the row's letter
            if (k > 0) cout << ' ';
            cout << char('A' + k);
        }
        for (int k = row - 1; k >= 0; k--) {  // back down to A, without repeating the top letter
            cout << ' ' << char('A' + k);
        }
        cout << '\n';
    }
}
```

```java
public class Solution {
    public static void alphaHill(int n) {
        for (int row = 0; row < n; row++) {
            for (int i = 0; i < n - 1 - row; i++) System.out.print("  "); // two per missing letter
            for (int k = 0; k <= row; k++) { // from A up to the row's letter
                if (k > 0) System.out.print(" ");
                System.out.print((char) ('A' + k));
            }
            for (int k = row - 1; k >= 0; k--) { // back down to A, without repeating the top letter
                System.out.print(" " + (char) ('A' + k));
            }
            System.out.println();
        }
    }
}
```

```python
def alphaHill(n: int):
    for row in range(n):
        up = [chr(ord("A") + k) for k in range(row + 1)]  # from A up to the row's letter
        down = up[:-1][::-1]  # back down to A, without repeating the top letter
        print("  " * (n - 1 - row) + " ".join(up + down))  # two spaces per missing letter
```

```javascript
function alphaHill(n) {
  for (let row = 0; row < n; row++) {
    const letters = [];
    for (let k = 0; k <= row; k++) letters.push(String.fromCharCode(65 + k)); // 65 is A
    for (let k = row - 1; k >= 0; k--) letters.push(String.fromCharCode(65 + k)); // back down
    console.log("  ".repeat(n - 1 - row) + letters.join(" ")); // two spaces per missing letter
  }
}
```
