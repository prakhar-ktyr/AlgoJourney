---
tutorials:
  - cpp/cpp-for-loop
  - java/java-for-loop
  - python/python-for-loops
  - javascript/javascript-loops
  - dsa/dsa-time-complexity
---

## Overview

Print the upper-left half of an N × N square of stars: the first row has all N stars, and each row after it has one star fewer, down to a single star in the last row. It's Pattern 2's triangle upside down, and the stars in a row are separated by single spaces. For `N = 3`:

```output
* * *
* *
*
```

`seeding` prints the triangle and returns nothing. N is at most 25, so there are at most 325 stars, and any straightforward loop is fast enough.

## Concepts

- **Nested loops with a row-dependent inner loop:** an outer loop runs once per row, and the inner loop's end depends on the row, so each row has a different length. [Pattern 2](/dsa-sheet/problem/pattern-2) explains this.
- **An inner loop that shrinks:** an end such as N − `row` gets smaller as `row` grows, so each row is one shorter than the row above it.

## Approach

:::details Hint 1
Counting rows from 0, how many stars does row 0 have? Row 1? Row `row`?
:::

:::details Hint 2
Keep Pattern 2's loops and change only where the inner loop stops.
:::

Count rows from 0, as in Pattern 2. Row 0 has N stars, row 1 has N − 1, and in general row `row` has N − `row`. Check both ends against the sample: row 0 gets all N stars, and the last row, `row = n - 1`, gets 1. So the only change from Pattern 2 is the inner loop's end: it runs N − `row` times instead of `row + 1`.

Another way to see it: these are Pattern 2's rows in reverse order. So you can also run the outer loop backwards, from the longest row to the shortest: let `len` go from N down to 1 and print `len` stars on each line. Both print the same triangle. The solution below uses the first way.

### Nested Loops

1. Loop `row` from 0 to N − 1. Each pass prints one line.
2. Inside it, loop `col` from 0 while `col < n - row`. Print a space if `col` is greater than 0, then a star.
3. After the inner loop, print a line break.

Dry run for `N = 3`:

| `row` | `n - row` | `col` takes | Line    |
| ----- | --------- | ----------- | ------- |
| 0     | 3         | 0, 1, 2     | `* * *` |
| 1     | 2         | 0, 1        | `* *`   |
| 2     | 1         | 0           | `*`     |

**Time:** O(N²). The rows have N, N − 1, …, 1 stars, which are Pattern 2's N(N + 1)/2 stars in reverse order. **Space:** O(1) besides the output.

### Pitfalls

> [!WARNING]
> Check the inner bound at both ends. `col <= n - row` runs one extra time, so the first row gets N + 1 stars and the last row gets 2. With rows and columns counted from 0, the bound is `col < n - row`.

- **Counting rows from 1:** row r then has N − r + 1 stars, not N − r. Keeping `n - row` with rows counted from 1 drops a star from every row, and the last row comes out empty.

### Interview follow-ups

- **What if the rows show numbers instead of stars?** Print each position's number, counting from 1, in place of its star: `1 2 3`, `1 2`, `1`. That's Pattern 6 in this sheet.
- **How would you print Pattern 2 followed by this triangle, as one shape?** The rows grow from 1 star to N and shrink back to 1, so there are 2N − 1 rows. Print Pattern 2's N rows, then this pattern's rows without its first one, since the N-star row would otherwise appear twice. Or use one loop over `row` from 0 to 2N − 2: the row has `row + 1` stars while `row < n`, and `2 * n - 1 - row` stars after that. Pattern 10 in this sheet is this shape, printed with no spaces between the stars.

## Approach (Python)

- `["*"] * (n - row)` is a list of `n - row` stars, which `" ".join(...)` glues with one space between neighbours. The brackets around `n - row` matter: `["*"] * n - row` makes a list of n stars, then tries to subtract `row` from the list and raises a `TypeError`.

## Approach (JavaScript)

- Code360 doesn't offer JavaScript, so this version uses the C++ function's name and parameter.
- `console.log` always ends the line, so each row is built as one string first: `Array(n - row).fill("*")` makes the row's stars, and `join(" ")` puts one space between neighbours.

## Solution

Time: O(n²)
Space: O(1)

```cpp
void seeding(int n) {
    for (int row = 0; row < n; row++) {  // one line per row
        for (int col = 0; col < n - row; col++) {  // row 0 has n stars, row 1 has n - 1, ...
            if (col > 0) cout << ' ';  // a space between stars, none after the last
            cout << '*';
        }
        cout << '\n';
    }
}
```

```java
public class Solution {
    public static void seeding(int n) {
        for (int row = 0; row < n; row++) { // one line per row
            for (int col = 0; col < n - row; col++) { // row 0 has n stars, row 1 has n - 1, ...
                if (col > 0) System.out.print(" "); // a space between stars, none after the last
                System.out.print("*");
            }
            System.out.println();
        }
    }
}
```

```python
def seeding(n: int) -> None:
    for row in range(n):  # one line per row
        print(" ".join(["*"] * (n - row)))  # row 0 has n stars, row 1 has n - 1, ...
```

```javascript
function seeding(n) {
  for (let row = 0; row < n; row++) {
    const stars = Array(n - row).fill("*"); // row 0 has n stars, row 1 has n - 1, ...
    console.log(stars.join(" ")); // one space between neighbours
  }
}
```
