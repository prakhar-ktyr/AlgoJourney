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

Print a triangle of letters with N rows: row 1 is `A`, row 2 is `A B`, and so on, so row r holds the first r letters of the alphabet. It's Pattern 3's triangle with letters in place of the numbers, and the letters in a row are separated by single spaces. For `N = 3`:

```output
A
A B
A B C
```

`nLetterTriangle` prints the triangle and returns nothing. N is at most 20, so the letters go no further than T and the alphabet never runs out. There are at most 210 letters, and any straightforward loop is fast enough.

## Concepts

- **Nested loops with a row-dependent inner loop:** row r has r entries, so the inner loop's end depends on the row, as in [Pattern 2](/dsa-sheet/problem/pattern-2).
- **Character codes:** a computer stores every character as a number, its code. `A` is 65, `B` is 66, and so on up to `Z`, which is 90. The capital letters follow each other with no gaps, so the letter k places after `A` has the code 65 + k.

## Approach

:::details Hint 1
Write 1 for `A`, 2 for `B` and 3 for `C`. Which earlier pattern do you get?
:::

:::details Hint 2
Every letter is stored as a number, and `B` is one more than `A`. How can you use the column number to get from `A` to the letter you need?
:::

With numbers in place of the letters, this is [Pattern 3](/dsa-sheet/problem/pattern-3): `1`, `1 2`, `1 2 3`. The loops stay the same, so the only new question is how to get from a column number to its letter.

Letters are stored as numbers, one after the other, so you can calculate with them: the letter k places after `A` has the code of `A` plus k. In the first column k is 0, in the second it's 1, and so on. That's why it's easier to count the columns from 0 here, where Pattern 3 counted from 1: column `col` then holds the letter `col` places after `A`.

The sum is still a number, though, such as 65 + 2 = 67. Turn it back into a character before you print it, and 67 becomes `C`. Each language has its own way to do that, shown in its section below.

### Letters From Their Codes

1. Loop `row` from 0 to N − 1. Each pass prints one line.
2. Inside it, loop `col` from 0 to `row`. Print a space if `col` is greater than 0.
3. Then add `col` to the code of `A`, turn the sum back into a character, and print it.
4. After the inner loop, print a line break.

Dry run for `N = 3`:

| `row` | `col` takes | Codes: 65 + `col` | Line    |
| ----- | ----------- | ----------------- | ------- |
| 0     | 0           | 65                | `A`     |
| 1     | 0, 1        | 65, 66            | `A B`   |
| 2     | 0, 1, 2     | 65, 66, 67        | `A B C` |

**Time:** O(N²). The rows hold 1, 2, …, N letters, N(N + 1)/2 in total, and each takes O(1) to work out. **Space:** O(1) besides the output.

### Pitfalls

> [!WARNING]
> Turn the sum back into a character before you print it. Adding to a letter's code gives a number, and printing it as it is gives `65`, `65 66`, `65 66 67` instead of letters.

- **Counting the columns from 1:** `A` is 0 places after itself. With Pattern 3's loops, adding `col` starts every row at B: `B`, `B C`, `B C D`. Add `col - 1` there, or count from 0 as here.
- **Adding the row instead of the column:** that repeats one letter across each row, `A`, `B B`, `C C C`, which is Pattern 16.

### Interview follow-ups

- **How would you print it upside down?** Keep the letters and use Pattern 5's row lengths, so the first row is the longest: `A B C`, `A B`, `A`. That's Pattern 15.
- **What if N can be more than 26?** Ask what should come after Z. The next codes aren't letters: 91 is `[`. To start again at `A`, add `col % 26` instead of `col`, which goes back to 0 after 25.
- **What about small letters?** They follow each other as well, starting with `a` at 97. Start from `a` instead of `A` and change nothing else.
- **How do you get from a letter back to its position?** Subtract the code of `A`: for `C`, 67 − 65 = 2. Problems that count letters use this all the time. They keep an array of 26 counters and use each letter's position as its index.

## Approach (C++)

- `'A' + col` is an `int`, so `cout << 'A' + col` prints a number. Convert the whole sum: `char('A' + col)`. In `(char)'A' + col`, only the `A` is converted, and the sum is an `int` again.
- You can also loop over the letters themselves: `for (char letter = 'A'; letter <= 'A' + row; letter++)`. `letter` stays a `char`, so `cout << letter` prints a letter without converting anything.

## Approach (Java)

- `'A' + col` is an `int`, so `System.out.print('A' + col)` prints a number. Cast the whole sum: `(char) ('A' + col)`. In `(char) 'A' + col`, the cast covers only the `A`, and the sum is an `int` again.
- You can also loop over the letters themselves: `for (char letter = 'A'; letter <= 'A' + row; letter++)`. `letter` stays a `char`, so printing it gives a letter without a cast.

## Approach (Python)

- A letter is a string here, and `"A" + 1` raises a `TypeError`. Use `ord` and `chr` to go between the two: `ord("A")` is 65, and `chr(65)` is `"A"`. So the letter is `chr(ord("A") + col)`.
- `print(*letters)` prints the letters with one space between them, as in Pattern 3.
- `ascii_uppercase` from the `string` module is the whole alphabet as one string, so `print(*ascii_uppercase[:row + 1])` prints a row too. Learn the `ord` and `chr` way as well: `ord` also takes you from a letter to its position, which many string problems need.

## Approach (JavaScript)

- Code360 doesn't offer JavaScript, so this version uses the C++ function's name and parameter.
- A letter is a string here, and `"A" + 1` joins the two into `"A1"`. Use the codes instead: `"A".charCodeAt(0)` is 65, and `String.fromCharCode(65)` is `"A"`. So the letter is `String.fromCharCode(65 + col)`.

## Solution

Time: O(n²)
Space: O(1)

```cpp
void nLetterTriangle(int n) {
    for (int row = 0; row < n; row++) {
        for (int col = 0; col <= row; col++) {  // row 0 has 1 letter, row 1 has 2, ...
            if (col > 0) cout << ' ';  // a space between letters, none after the last
            cout << char('A' + col);  // the letter col places after A
        }
        cout << '\n';
    }
}
```

```java
public class Solution {
    public static void nLetterTriangle(int n) {
        for (int row = 0; row < n; row++) {
            for (int col = 0; col <= row; col++) { // row 0 has 1 letter, row 1 has 2, ...
                if (col > 0) System.out.print(" "); // a space between letters, none after the last
                System.out.print((char) ('A' + col)); // the letter col places after A
            }
            System.out.println();
        }
    }
}
```

```python
def nLetterTriangle(n: int) -> None:
    for row in range(n):
        letters = [chr(ord("A") + col) for col in range(row + 1)]  # col places after A
        print(*letters)
```

```javascript
function nLetterTriangle(n) {
  for (let row = 0; row < n; row++) {
    const letters = [];
    for (let col = 0; col <= row; col++) {
      letters.push(String.fromCharCode(65 + col)); // 65 is A, so this is col places after A
    }
    console.log(letters.join(" ")); // one space between neighbours
  }
}
```
