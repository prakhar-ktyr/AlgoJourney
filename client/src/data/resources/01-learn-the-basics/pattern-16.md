---
tutorials:
  - cpp/cpp-for-loop
  - cpp/cpp-data-types | C++ Data Types (characters)
  - java/java-for-loop
  - java/java-type-casting | Java Type Casting (char and int)
  - python/python-for-loops
  - python/python-strings
  - javascript/javascript-loops
  - dsa/dsa-time-complexity
---

## Overview

Print a triangle of letters with N rows in which every row repeats a single letter: row 1 is `A`, row 2 is `B B`, row 3 is `C C C`, and so on. Row r holds r copies of the r-th letter of the alphabet, separated by single spaces. For `N = 3`:

```output
A
B B
C C C
```

The statement asks you to return the Alpha-Ramp, but `alphaRamp` returns nothing: it prints the rows. N is at most 25, so the letters go no further than Y and the alphabet never runs out. There are at most 325 letters, and any straightforward loop is fast enough.

## Concepts

- **Nested loops with a row-dependent inner loop:** row r has r entries, so the inner loop's end depends on the row, as in [Pattern 2](/dsa-sheet/problem/pattern-2).
- **An entry that depends only on the row:** its value is known before the inner loop starts, and the inner loop just repeats it, as in [Pattern 4](/dsa-sheet/problem/pattern-4).
- **Letters from their codes:** `A` is stored as the number 65, `B` as 66, and so on. So the letter k places after `A` is 65 + k, turned back into a character. [Pattern 14](/dsa-sheet/problem/pattern-14) explains this.

## Approach

:::details Hint 1
Write 1 for `A`, 2 for `B` and 3 for `C`. Which earlier pattern do you get?
:::

:::details Hint 2
The letter stays the same along a row and changes from one row to the next. Which loop's counter should it come from?
:::

With numbers in place of the letters, this is Pattern 4: `1`, `2 2`, `3 3 3`. As in [Pattern 15](/dsa-sheet/problem/pattern-15), two separate questions settle it:

- **How long is each row?** Counting rows from 0, row `row` has `row + 1` letters, as in Pattern 14.
- **Which letter goes in each place?** The same one across the whole row: `A` in row 0, `B` in row 1, `C` in row 2. So row `row` holds the letter `row` places after `A`, and the column doesn't matter.

That makes it Pattern 14's solution with `row` in place of `col` when you work out the letter. And since the letter doesn't change within a row, you can work it out once, before the inner loop. The inner loop then only counts how many copies to print.

### One Letter per Row

1. Loop `row` from 0 to N − 1. Each pass prints one line.
2. Work out the row's letter: add `row` to the code of `A` and turn the sum back into a character.
3. Loop `col` from 0 to `row`. Print a space if `col` is greater than 0, then the letter.
4. After the inner loop, print a line break.

Dry run for `N = 3`:

| `row` | Code: 65 + `row` | Letter | Copies: `row + 1` | Line    |
| ----- | ---------------- | ------ | ----------------- | ------- |
| 0     | 65               | `A`    | 1                 | `A`     |
| 1     | 66               | `B`    | 2                 | `B B`   |
| 2     | 67               | `C`    | 3                 | `C C C` |

**Time:** O(N²). The rows hold 1, 2, …, N letters, N(N + 1)/2 in total, and each is printed once. **Space:** O(1) besides the output.

### Pitfalls

> [!WARNING]
> Work the letter out from the row, not from the column. With `col` in its place, the letters change along each row, and you print Pattern 14 instead: `A`, `A B`, `A B C`.

- **Moving the letter on too often:** if you keep the letter in a variable, move it on once per row, after the inner loop. Doing it after every print gives `A`, `B C`, `D E F`.
- **Counting the rows from 1:** `A` is 0 places after itself, so adding `row` would start the triangle at B: `B`, `C C`, `D D D`. Add `row - 1` there, or count from 0 as here.

### Interview follow-ups

- **Can you print a row without an inner loop?** Yes. Most languages can repeat a value with a library call and join the copies with spaces, as the Python and JavaScript solutions do. It's shorter to write but not faster: the call still produces every letter, so the triangle still takes O(N²).
- **What if the letters run the other way, as in `C`, `B B`, `A A A`?** Count back from the last letter: row `row` holds the letter `n - 1 - row` places after `A`.
- **What if every row counts down from the last letter, as in `C`, `C B`, `C B A`?** Now the letter depends on the column again: column `col` holds the letter `n - 1 - col` places after `A`. That's Pattern 18.
- **What if each row climbs to its letter and comes back down, as in `A`, `A B A`, `A B C B A`?** Print the letters from `A` up to the row's letter, then back down to `A`. Centred, that's Pattern 17.

## Approach (C++)

- `'A' + row` is an `int`, but storing it in a `char`, as in `char letter = 'A' + row;`, turns it back into a character. `cout << letter` then prints the letter, while `cout << 'A' + row` would print the number.

## Approach (Java)

- `'A' + row` is an `int`, and Java won't store it in a `char` without a cast. `char letter = 'A' + row;` doesn't compile, so write `char letter = (char) ('A' + row);`.

## Approach (Python)

- `[letter] * (row + 1)` is a list with `row + 1` copies of the letter, and `" ".join(...)` puts one space between them. A letter is already a string, so there's no need for the `str(...)` that Pattern 4's numbers needed.

## Approach (JavaScript)

- Code360 doesn't offer JavaScript, so this version uses the C++ function's name and parameter.
- `Array(row + 1).fill(letter)` is an array holding `row + 1` copies of the letter, and `join(" ")` turns it into one string with a space between neighbours.

## Solution

Time: O(n²)
Space: O(1)

```cpp
void alphaRamp(int n) {
    for (int row = 0; row < n; row++) {
        char letter = 'A' + row;  // the whole row repeats this letter
        for (int col = 0; col <= row; col++) {  // row 0 has 1 copy, row 1 has 2, ...
            if (col > 0) cout << ' ';  // a space between letters, none after the last
            cout << letter;
        }
        cout << '\n';
    }
}
```

```java
public class Solution {
    public static void alphaRamp(int n) {
        for (int row = 0; row < n; row++) {
            char letter = (char) ('A' + row); // the whole row repeats this letter
            for (int col = 0; col <= row; col++) { // row 0 has 1 copy, row 1 has 2, ...
                if (col > 0) System.out.print(" "); // a space between letters, none after the last
                System.out.print(letter);
            }
            System.out.println();
        }
    }
}
```

```python
def alphaRamp(n: int) -> None:
    for row in range(n):
        letter = chr(ord("A") + row)  # the whole row repeats this letter
        print(" ".join([letter] * (row + 1)))
```

```javascript
function alphaRamp(n) {
  for (let row = 0; row < n; row++) {
    const letter = String.fromCharCode(65 + row); // 65 is A; the whole row repeats this letter
    const copies = Array(row + 1).fill(letter);
    console.log(copies.join(" ")); // one space between neighbours
  }
}
```
