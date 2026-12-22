---
tutorials:
  - cpp/cpp-for-loop
  - cpp/cpp-scope
  - java/java-for-loop
  - java/java-scope
  - python/python-for-loops
  - python/python-operators | Python Operators (unpacking with *)
  - javascript/javascript-loops
  - javascript/javascript-scope
  - dsa/dsa-time-complexity
---

## Overview

Print a triangle of numbers with N rows in which the counting never starts over. Row 1 is `1`, row 2 goes on with `2 3`, row 3 with `4 5 6`, and so on. Row r has r numbers, separated by single spaces. For `N = 3`:

```output
1
2 3
4 5 6
```

This is known as Floyd's triangle. `nNumberTriangle` prints it and returns nothing. N is at most 20, so there are at most 210 numbers, and any straightforward loop is fast enough.

## Concepts

- **Nested loops with a row-dependent inner loop:** row r has r entries, so the inner loop's end depends on the row, as in [Pattern 2](/dsa-sheet/problem/pattern-2).
- **A counter that outlives the rows:** a variable set before a loop keeps its value from one pass to the next. One set inside the loop body starts over on every pass.
- **Triangular numbers:** 1 + 2 + … + r = r(r + 1)/2. That's how many numbers the first r rows hold, so it's also the last number in row r: 1, 3, 6, 10, …

## Approach

:::details Hint 1
Compare the first number of each row with the last number of the row above it.
:::

:::details Hint 2
Every number is one more than the number printed just before it, even across a line break. What could you keep to know the next number, and where would you set it so that a new row doesn't reset it?
:::

The shape is Pattern 2's: row r has r entries. What's new is where the entries come from. In [Pattern 3](/dsa-sheet/problem/pattern-3) each number is its column, and in [Pattern 4](/dsa-sheet/problem/pattern-4) each number is its row. Here the numbers simply run on in reading order, 1, 2, 3, 4, 5, 6, …, and each row carries on where the one above it stopped.

So there's no need to work a number out from `row` and `col`. Keep one counter, `num`, that always holds the next number to print. Set it to 1 before the loops, and add 1 each time you print it. The loops then only decide where each line ends.

### Running Counter

1. Set `num` to 1, before the loops.
2. Loop `row` from 1 to N. Each pass prints one line.
3. Inside it, loop `col` from 1 to `row`. Print a space if `col` is greater than 1, then print `num` and add 1 to it.
4. After the inner loop, print a line break. Leave `num` as it is.

Dry run for `N = 3`:

| `row` | `num` before the row | Line    | `num` after the row |
| ----- | -------------------- | ------- | ------------------- |
| 1     | 1                    | `1`     | 2                   |
| 2     | 2                    | `2 3`   | 4                   |
| 3     | 4                    | `4 5 6` | 7                   |

**Time:** O(N²). The rows hold 1, 2, …, N numbers, N(N + 1)/2 in total, and each is printed once. **Space:** O(1) besides the output, because the counter is a single number.

### Pitfalls

> [!WARNING]
> Set `num` to 1 before the outer loop, not inside it. Inside, every row starts over at 1, and you print Pattern 3 instead: `1`, `1 2`, `1 2 3`.

- **Adding 1 once per row:** `num` has to go up after every number, so the `+ 1` belongs in the inner loop. In the outer loop, it repeats one number across each row: `1`, `2 2`, `3 3 3`, which is Pattern 4.
- **Padding the numbers:** row 4 is `7 8 9 10`, and from there on the columns no longer line up, because some numbers have two digits. That's expected. The samples put exactly one space between numbers.

### Interview follow-ups

- **Can you print row r alone, without the rows above it?** Yes. The rows above it hold 1 + 2 + … + (r − 1) = r(r − 1)/2 numbers, so row r starts with r(r − 1)/2 + 1. Row 4, for example, starts with 4 · 3/2 + 1 = 7. That takes O(r) time, instead of the O(r²) of printing every row down to it.
- **Which row is the number k in?** Row r ends with r(r + 1)/2, so k is in the first row whose last number is at least k. For k = 8, row 3 ends with 6 and row 4 with 10, so 8 is in row 4. Checking the rows one by one takes O(√k) steps, and a binary search over the row number takes O(log k).
- **What if the longest row comes first?** Keep the counter and use Pattern 5's row lengths: `1 2 3`, `4 5`, `6`. The counter doesn't depend on the shape.
- **What about letters, as in `A`, `B C`, `D E F`?** Keep the same counter and print the letter `num - 1` places after `A`. [Pattern 14](/dsa-sheet/problem/pattern-14) shows how to turn a number into a letter. The alphabet runs out in row 7, so ask what should come after Z.

## Approach (C++)

- `cout << num++` prints and counts in one step: `num++` gives the old value, then adds 1. `++num` adds first, so the triangle would start at 2.
- When r can be large, work out a row's first number in 64 bits, as in `(long long)r * (r - 1) / 2 + 1`. In `int`, `r * (r - 1)` overflows from r = 46,342 on.

## Approach (Java)

- `System.out.print(num++)` prints and counts in one step: `num++` gives the old value, then adds 1. `++num` adds first, so the triangle would start at 2.
- When r can be large, work out a row's first number in 64 bits, as in `(long) r * (r - 1) / 2 + 1`. In `int`, `r * (r - 1)` overflows from r = 46,342 on.

## Approach (Python)

- `range(num, num + row)` is the next `row` numbers, starting at `num`. `print(*range(num, num + row))` prints them with one space between them, as in Pattern 3, and `num += row` then moves past all of them at once.
- Python has no `++`. `num++` is a syntax error, and `++num` runs but changes nothing, because Python reads it as two plus signs. Write `num += 1` instead.

## Approach (JavaScript)

- Code360 doesn't offer JavaScript, so this version uses the C++ function's name and parameter.
- Declare the counter with `let`. A `const` can't be given a new value, so the first `num++` would throw a `TypeError`.
- `nums.push(num++)` adds the current number to the row and then moves on to the next one: `num++` gives the old value, then adds 1.

## Solution

Time: O(n²)
Space: O(1)

```cpp
void nNumberTriangle(int n) {
    int num = 1;  // the next number to print, never reset between rows
    for (int row = 1; row <= n; row++) {
        for (int col = 1; col <= row; col++) {
            if (col > 1) cout << ' ';  // a space between numbers, none after the last
            cout << num++;  // print the number, then move on to the next one
        }
        cout << '\n';
    }
}
```

```java
public class Solution {
    public static void nNumberTriangle(int n) {
        int num = 1; // the next number to print, never reset between rows
        for (int row = 1; row <= n; row++) {
            for (int col = 1; col <= row; col++) {
                if (col > 1) System.out.print(" "); // a space between numbers, none after the last
                System.out.print(num++); // print the number, then move on to the next one
            }
            System.out.println();
        }
    }
}
```

```python
def nNumberTriangle(n: int) -> None:
    num = 1  # the next number to print, never reset between rows
    for row in range(1, n + 1):
        print(*range(num, num + row))  # the next `row` numbers
        num += row  # move past them
```

```javascript
function nNumberTriangle(n) {
  let num = 1; // the next number to print, never reset between rows
  for (let row = 1; row <= n; row++) {
    const nums = [];
    for (let col = 1; col <= row; col++) nums.push(num++); // take the next number
    console.log(nums.join(" ")); // one space between neighbours
  }
}
```
