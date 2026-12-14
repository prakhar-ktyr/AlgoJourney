---
tutorials:
  - cpp/cpp-for-loop
  - java/java-for-loop
  - python/python-for-loops
  - javascript/javascript-loops
  - dsa/dsa-time-complexity
---

## Overview

Print the lower-left half of an N × N square of stars: the first row has 1 star, the second has 2, and so on, until the last row has all N. Stars in a row are separated by single spaces, as in Pattern 1. For `N = 3`:

```output
*
* *
* * *
```

`nForest` prints the triangle and returns nothing. N is at most 25, so there are at most 325 stars, and any straightforward loop is fast enough.

## Concepts

- **Nested loops:** an outer loop runs once per row and an inner loop prints the row, as explained in [Pattern 1](/dsa-sheet/problem/pattern-1).
- **An inner loop that depends on the outer one:** the inner loop's end can use the outer loop's counter, so each pass of the outer loop does a different amount of work. That's how rows of different lengths get printed.
- **1 + 2 + … + N = N(N + 1)/2:** the number of stars in the triangle, and the reason this kind of loop is O(N²).

## Approach

:::details Hint 1
Write down how many stars each row has. How does that count relate to the row number?
:::

:::details Hint 2
Keep the outer loop from Pattern 1, but make the inner loop's end depend on the row.
:::

The method from Pattern 1 still works: work out what each row contains, then print it with an outer loop for the rows and an inner loop for each row. The only new thing is that the rows have different lengths. Counting rows from 0, row 0 has 1 star, row 1 has 2 and row 2 has 3, so row `row` has `row + 1` stars. The inner loop runs `row + 1` times instead of N.

### Nested Loops

1. Loop `row` from 0 to N − 1. Each pass prints one line.
2. Inside it, loop `col` from 0 while `col <= row`. Print a space if `col` is greater than 0, then a star.
3. After the inner loop, print a line break.

Dry run for `N = 3`:

| `row` | `col` takes | Line    |
| ----- | ----------- | ------- |
| 0     | 0           | `*`     |
| 1     | 0, 1        | `* *`   |
| 2     | 0, 1, 2     | `* * *` |

**Time:** O(N²). The rows have 1, 2, …, N stars, N(N + 1)/2 in total. That's about half of the N × N square, but halving doesn't change how the work grows: it's still proportional to N². **Space:** O(1) besides the output.

### Pitfalls

> [!WARNING]
> Match the inner loop's bound to how you count rows. Counting from 0, row `row` has `row + 1` stars, so the inner loop runs while `col <= row`. Writing `col < row` drops a star from every row and prints an empty first line. Counting rows from 1 also works, as long as the inner loop counts from 1 too.

- **Using N as the inner bound:** `col < n` prints N stars in every row, which is Pattern 1's square, not a triangle.

### Interview follow-ups

- **How would you print it upside down?** Row `row` then has N − `row` stars, so the inner loop runs while `col < n - row`. That's Pattern 5 in this sheet.
- **What if the rows show numbers instead of stars?** Print `col + 1` in place of each star and the rows become `1`, `1 2`, `1 2 3`, which is Pattern 3. Print `row + 1` and they become `1`, `2 2`, `3 3 3`, which is Pattern 4. The loops stay the same; only what's printed at each position changes.

## Approach (Python)

- `["*"] * (row + 1)` is a list of `row + 1` stars, and `" ".join(...)` glues them with one space between neighbours. Building the whole row first suits `print`, which ends the line every time it's called.

## Approach (JavaScript)

- Code360 doesn't offer JavaScript, so this version uses the C++ function's name and parameter.
- `console.log` always ends the line, so each row is built as one string first: `Array(row + 1).fill("*")` makes the row's stars, and `.join(" ")` puts one space between neighbours.

## Solution

Time: O(n²)
Space: O(1)

```cpp
void nForest(int n) {
    for (int row = 0; row < n; row++) {  // one line per row
        for (int col = 0; col <= row; col++) {  // row 0 has 1 star, row 1 has 2, ...
            if (col > 0) cout << ' ';  // a space between stars, none after the last
            cout << '*';
        }
        cout << '\n';
    }
}
```

```java
public class Solution {
    public static void nForest(int n) {
        for (int row = 0; row < n; row++) { // one line per row
            for (int col = 0; col <= row; col++) { // row 0 has 1 star, row 1 has 2, ...
                if (col > 0) System.out.print(" "); // a space between stars, none after the last
                System.out.print("*");
            }
            System.out.println();
        }
    }
}
```

```python
def nForest(n: int) -> None:
    for row in range(n):  # one line per row
        print(" ".join(["*"] * (row + 1)))  # row 0 has 1 star, row 1 has 2, ...
```

```javascript
function nForest(n) {
  for (let row = 0; row < n; row++) {
    const stars = Array(row + 1).fill("*"); // row 0 has 1 star, row 1 has 2, ...
    console.log(stars.join(" ")); // one space between neighbours
  }
}
```
