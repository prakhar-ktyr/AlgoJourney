---
tutorials:
  - cpp/cpp-for-loop
  - java/java-for-loop
  - python/python-for-loops
  - python/python-if-else
  - python/python-strings
  - javascript/javascript-loops
  - javascript/javascript-strings
  - dsa/dsa-time-complexity
---

## Overview

Print a triangle that points to the right: the rows grow from 1 star to N, then shrink back to 1. That makes 2N − 1 rows, and the longest row, with N stars, appears once, in the middle. The stars touch, and every row starts at the left edge. For `N = 3`:

```output
*
**
***
**
*
```

For `N = 1` the output is a single `*`. `nStarTriangle` prints the triangle and returns nothing. N is at most 20, so there are at most 39 rows, and any straightforward loop is fast enough.

## Concepts

- **Nested loops:** an outer loop runs once per row, and an inner loop prints the row's stars, as in [Pattern 2](/dsa-sheet/problem/pattern-2).
- **A count that rises and falls:** a count that climbs to a peak and comes back down can be written as two formulas, one for the rows up to the peak and one for the rows after it. Choosing between two values is what the conditional operator does: `condition ? a : b` in C++, Java and JavaScript, `a if condition else b` in Python.

## Approach

:::details Hint 1
How many rows does the output have? Write down each row's star count for `N = 3`.
:::

:::details Hint 2
Counting rows from 0, rows 0 to N − 1 have `row + 1` stars. What formula gives the counts after the middle row?
:::

The first idea is to print two triangles: rows growing from 1 to N stars, as in Pattern 2, then rows shrinking from N − 1 back to 1. That works. But the whole shape is also one list of rows whose star count rises and then falls, so a single loop over all 2N − 1 rows can print it, as long as each row's count has a formula.

Count rows from 0, so the rows are 0 to 2N − 2 and the middle one is `row = n - 1`.

- **Up to the middle**, `row < n`: the counts are 1, 2, …, N, so a row has `row + 1` stars.
- **After the middle**, `row >= n`: each row has one star fewer than the row before, down to 1 on the last row. `2 * n - 1 - row` fits: row N gets N − 1 stars, and row 2N − 2 gets 1.

Each row is then just that many stars.

### One Loop, Two Cases

1. Loop `row` from 0 to 2N − 2. Each pass prints one line.
2. Work out the star count: `row + 1` if `row < n`, otherwise `2 * n - 1 - row`.
3. Print that many stars, then a line break.

Dry run for `N = 3`:

| `row` | `row < n`? | Stars | Line  |
| ----- | ---------- | ----- | ----- |
| 0     | yes        | 1     | `*`   |
| 1     | yes        | 2     | `**`  |
| 2     | yes        | 3     | `***` |
| 3     | no         | 2     | `**`  |
| 4     | no         | 1     | `*`   |

**Time:** O(N²). The stars total 1 + 2 + … + N + (N − 1) + … + 1 = N². **Space:** O(1) besides the output.

### Pitfalls

> [!WARNING]
> Print the longest row only once. The output has 2N − 1 rows, and `N = 1` prints a single `*`. Printing two full triangles, each with its own N-star row, repeats the middle row. That's Pattern 9's rule, not this problem's.

- **Off by one after the middle:** `2 * n - row` gives every row after the middle one star too many, so the N-star row appears twice and the last row has 2 stars.

### Interview follow-ups

- **Can you write the count as one formula?** Yes: a row's count is N minus its distance from the middle row, `n - abs(n - 1 - row)`. The middle row has N stars, and the first and last rows, N − 1 rows away from it, have 1.
- **How would you point it to the left?** Print `n - stars` spaces before the stars of each row, so that every row ends in the same column.

## Approach (Python)

- Python writes the choice between two values as `a if condition else b`, where C++, Java and JavaScript write `condition ? a : b`. The solution uses it for the star count.
- `"*" * stars` is a string of `stars` stars, so each row is printed in one call.

## Approach (JavaScript)

- Code360 doesn't offer JavaScript, so this version uses the C++ function's name and parameter.
- `"*".repeat(stars)` is a string of `stars` stars, so each row is printed with one `console.log`.

## Solution

Time: O(n²)
Space: O(1)

```cpp
void nStarTriangle(int n) {
    for (int row = 0; row < 2 * n - 1; row++) {  // 2n - 1 rows, the longest in the middle
        int stars = row < n ? row + 1 : 2 * n - 1 - row;  // 1, 2, ..., n, then back down to 1
        for (int i = 0; i < stars; i++) cout << '*';
        cout << '\n';
    }
}
```

```java
public class Solution {
    public static void nStarTriangle(int n) {
        for (int row = 0; row < 2 * n - 1; row++) { // 2n - 1 rows, the longest in the middle
            int stars = row < n ? row + 1 : 2 * n - 1 - row; // 1, 2, ..., n, then back down to 1
            for (int i = 0; i < stars; i++) System.out.print("*");
            System.out.println();
        }
    }
}
```

```python
def nStarTriangle(n: int) -> None:
    for row in range(2 * n - 1):  # 2n - 1 rows, the longest in the middle
        stars = row + 1 if row < n else 2 * n - 1 - row  # 1, 2, ..., n, then back down to 1
        print("*" * stars)
```

```javascript
function nStarTriangle(n) {
  for (let row = 0; row < 2 * n - 1; row++) {
    const stars = row < n ? row + 1 : 2 * n - 1 - row; // 1, 2, ..., n, then back down to 1
    console.log("*".repeat(stars));
  }
}
```
