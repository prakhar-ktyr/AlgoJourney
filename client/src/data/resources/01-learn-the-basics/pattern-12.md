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

Print N rows of numbers. Row r counts up from 1 to r on the left and back down from r to 1 on the right, with a gap in between. The gap gets narrower with every row, and on the last row it's closed. Neighbouring numbers are separated by single spaces. For `N = 3`:

```output
1         1
1 2     2 1
1 2 3 3 2 1
```

The gap is the part to get right. It's 9 spaces wide on the first row, then 5, and on the last row only the usual single space is left between the two 3s. `numberCrown` prints the rows and returns nothing.

N is at most 20, so there are at most 420 numbers, and any straightforward loop is fast enough.

## Concepts

- **Nested loops:** an outer loop runs once per row, and inner loops print the row, as explained in [Pattern 1](/dsa-sheet/problem/pattern-1).
- **A row in parts:** inner loops can run one after the other inside the same outer loop, each with its own count, as in [Pattern 7](/dsa-sheet/problem/pattern-7). A row here has three parts: numbers going up, a gap, and numbers going down.
- **Counting down:** a loop can also start at r, continue while the counter is at least 1, and subtract 1 each time. It goes through r, r − 1, …, 1.

## Approach

:::details Hint 1
Compare each row with the last one, which has no gap. Which numbers are missing, and how many?
:::

:::details Hint 2
Row r is missing 2(N − r) numbers, all of them in the middle. How many characters does one number take up on the last row, counting the space after it?
:::

The numbers are the easy part: count up from 1 to r, then down from r to 1. To find the gap, compare each row with the last one, which has none.

The last row holds 2N numbers: 1 to N, then N back to 1. Every other row is that same row with its middle rubbed out. Row r still shows 1 to r on both sides, so the numbers from r + 1 to N are missing, once on the left and once on the right. That's 2(N − r) missing numbers.

A missing number leaves **two** blank characters, because on the last row each number takes up two: the digit and the space after it. So row r prints two spaces for each of its 2(N − r) missing numbers.

### Three Inner Loops

1. Loop `row` from 1 to N. Each pass prints one line.
2. Print the numbers from 1 to `row`, each followed by a space.
3. Print two spaces for each of the `2 * (n - row)` missing numbers.
4. Print the numbers from `row` down to 1, with a space between neighbours and none after the last 1.
5. Print a line break.

Dry run for `N = 3`, with `·` marking the space printed in place of a missing number:

| `row` | Going up | Missing: `2 * (n - row)` | Going down | Line          |
| ----- | -------- | ------------------------ | ---------- | ------------- |
| 1     | 1        | 4                        | 1          | `1 · · · · 1` |
| 2     | 1, 2     | 2                        | 2, 1       | `1 2 · · 2 1` |
| 3     | 1, 2, 3  | 0                        | 3, 2, 1    | `1 2 3 3 2 1` |

The right side lines up because every row has the same 2N places, and a place takes two characters whether its number is printed or missing.

**Time:** O(N²). Each of the N rows has 2N places, a number or a blank, so there are 2N² in total. **Space:** O(1) besides the output.

### Pitfalls

> [!WARNING]
> Print two spaces for each missing number, not one. With only `2 * (n - row)` spaces, the gap is too narrow and the right side no longer lines up. For `N = 3` the first row's gap comes out as 5 spaces instead of 9.

- **Starting the right side at `row - 1`:** the row's largest number is printed twice, once on each side. Counting down from `row - 1` gives `1 2 3 2 1` instead of `1 2 3 3 2 1`.
- **Reversing the text of the left side:** that works while every number has one digit, but from `N = 10` it turns `10` into `01`. The samples stop at `N = 7`, so they don't show it. Count down, or reverse the list of numbers instead of the text.

### Interview follow-ups

- **What if there are no spaces between the numbers?** Then each number takes one character, so a missing number leaves one space, and the gap is 2(N − r) spaces: `1····1`, `12··21`, `123321`.
- **Do the rows still line up when N is 10 or more?** Not quite. The numbers from 10 up take an extra character, so from row 10 on the lines get wider. To keep them aligned, give every place as many characters as N has digits: pad shorter numbers with spaces, and fill a missing number's place with blanks.
- **Can you do it with one inner loop?** Yes. Let `col` go through the row's 2N places, counting from 1. The full last row has the number `min(col, 2 * n + 1 - col)` in place `col`: 1, 2, …, N, N, …, 2, 1. Print that number if it's at most `row`, and a blank if it isn't.

## Approach (C++)

- Two spaces are a string, so put them in double quotes. Single quotes are for one character. Two spaces between single quotes still compile, with a warning, but they make a number, and `cout` prints `8224`.

## Approach (Java)

- `num + " "` joins the number and a space into text. With single quotes, `num + ' '` is a sum instead, because a `char` is its character code and a space is 32: it prints `33` when `num` is 1.

## Approach (Python)

- `print(*up, *blanks, *reversed(up))` passes the whole row as separate arguments, and `print` puts one space between them. So a blank argument `" "` for each missing number leaves the two characters it needs: the blank itself and the space after it.
- `reversed(up)` goes through the list from its last number to its first. It reverses the numbers, not their digits, so 10 stays 10.

## Approach (JavaScript)

- Code360 doesn't offer JavaScript, so this version uses the C++ function's name and parameter.
- `console.log` always ends the line, so the row's 2N places are collected in an array first. `join(" ")` adds a space between neighbours, so pushing one `" "` for each missing number leaves the two characters it needs.

## Solution

Time: O(n²)
Space: O(1)

```cpp
void numberCrown(int n) {
    for (int row = 1; row <= n; row++) {
        for (int num = 1; num <= row; num++) cout << num << ' ';
        for (int i = 0; i < 2 * (n - row); i++) cout << "  ";  // two spaces per missing number
        for (int num = row; num >= 1; num--) {
            cout << num;
            if (num > 1) cout << ' ';  // no space after the last 1
        }
        cout << '\n';
    }
}
```

```java
public class Solution {
    public static void numberCrown(int n) {
        for (int row = 1; row <= n; row++) {
            for (int num = 1; num <= row; num++) System.out.print(num + " ");
            // two spaces for each missing number
            for (int i = 0; i < 2 * (n - row); i++) System.out.print("  ");
            for (int num = row; num >= 1; num--) {
                System.out.print(num);
                if (num > 1) System.out.print(" "); // no space after the last 1
            }
            System.out.println();
        }
    }
}
```

```python
def numberCrown(n: int) -> None:
    for row in range(1, n + 1):
        up = list(range(1, row + 1))
        blanks = [" "] * (2 * (n - row))  # one blank for each missing number
        print(*up, *blanks, *reversed(up))
```

```javascript
function numberCrown(n) {
  for (let row = 1; row <= n; row++) {
    const places = [];
    for (let num = 1; num <= row; num++) places.push(num);
    for (let i = 0; i < 2 * (n - row); i++) places.push(" "); // one blank for each missing number
    for (let num = row; num >= 1; num--) places.push(num);
    console.log(places.join(" ")); // one space between neighbours
  }
}
```
