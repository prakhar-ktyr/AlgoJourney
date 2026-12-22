---
tutorials:
  - dsa/dsa-array-operations
  - dsa/dsa-arrays-introduction
  - dsa/dsa-time-complexity
---

## Overview

Return the second largest number in the array `arr`. It has to be **smaller than the largest**, so several equal numbers count as one. If there's no such number, return −1.

- `[12, 35, 1, 10, 34, 1]` gives 34, right after the 35.
- `[10, 5, 10]` gives 5. The second 10 is as large as the first one, so it doesn't count as second largest.
- `[10, 10, 10]` gives −1, because nothing is smaller than the largest number.

There can be 10⁵ numbers, so comparing every number with every other one is too slow. The sheet also asks you not to sort, so aim for O(n).

All the numbers are at least 1. That's useful: −1 can never be one of them, so it can safely mean "nothing found yet".

## Concepts

- **Running maximum:** a variable that always holds the largest number seen so far, as in [Largest Element in an Array](/dsa-sheet/problem/largest-element-in-an-array). Here you need two of them.

## Approach

:::details Hint 1
If you already knew the largest number, how would you find the second largest?
:::

:::details Hint 2
Now try it in one pass. When you meet a new largest number, what can you say about the old one?
:::

:::details Hint 3
A number isn't larger than the largest one so far. When does it still matter?
:::

With sorting, you'd start at the end of the sorted array and walk back until you find a number that's different from the last one. That's O(n log n), and it does more work than needed.

Without sorting, two passes do the job. The first one finds the largest number, and the second one finds the largest among the numbers that are smaller than that. That's already O(n) and a perfectly good answer.

You can also do both in a single pass if you remember two numbers: the largest and the second largest so far. The main thing to see is what happens when a new largest number comes along. The old largest isn't the largest any more, but it's now the **second largest**. So it moves down one step instead of being thrown away.

### One Pass

1. Start with `largest = -1` and `second = -1`.
2. For each number `x` in `arr`:
   - If `x` is larger than `largest`, the old largest becomes the second largest: set `second = largest`, then `largest = x`.
   - Otherwise, if `x` is smaller than `largest` but larger than `second`, set `second = x`.
   - Otherwise, skip it.
3. Return `second`. If it was never set, it's still −1, which is what the task asks for.

Dry run on `[12, 35, 1, 10, 34, 1]`:

| `x` | What happens                        | `largest` | `second` |
| --- | ----------------------------------- | --------- | -------- |
| 12  | new largest                         | 12        | −1       |
| 35  | new largest, and 12 moves down      | 35        | 12       |
| 1   | smaller than both, skip             | 35        | 12       |
| 10  | smaller than both, skip             | 35        | 12       |
| 34  | between the two, new second largest | 35        | 34       |
| 1   | smaller than both, skip             | 35        | 34       |

**Why it works:** after each number, `largest` and `second` are the two largest different numbers seen so far. A new number can come first, second or not matter at all, and those are the three cases.

**Time:** O(n), because each number needs at most three comparisons. **Space:** O(1).

### Pitfalls

> [!WARNING]
> Check that `x` is smaller than `largest` before you make it the second largest. Without that check, a second copy of the largest number gets in: `[10, 5, 10]` gives 10 instead of 5.

- **Not passing the old largest on:** if you only set `largest = x`, the old value is lost. `[10, 20]` then gives −1 instead of 10.
- **Setting the two in the wrong order:** with `largest = x` first and `second = largest` after it, both hold the new number, and `[10, 20]` gives 20.
- **Starting with `largest = second = arr[0]`:** if the first number is the largest, no other number is larger than `second`, so `[35, 12, 34]` gives 35. Start with a value that's smaller than every number.

### Interview follow-ups

- **What if the numbers can be negative?** Then −1 can be a real number, and it isn't small enough to start with. Start with something that can't be in the array, such as the smallest 64-bit integer if the numbers are 32-bit, or `None` or `null` for "nothing yet".
- **What if equal numbers count separately, so that `[10, 5, 10]` gives 10?** Leave out the check that `x` is smaller than `largest`. An equal number then moves into `second`.
- **How do you find the second smallest?** Turn the comparisons around, and start with a value that's larger than every number.
- **What about the third largest?** Keep three variables in the same way. That's LeetCode 414, "Third Maximum Number". For the k-th largest with a larger k, use a heap that holds the k largest numbers, which takes O(n log k), or quickselect, which takes O(n) on average.
- **Can you do it with fewer comparisons?** Yes, with a knockout tournament. Compare the numbers in pairs, let the winners meet each other, and so on, until one is left. The second largest can only have lost to the largest itself, and the largest had only about log₂ n opponents, so look among those. If all numbers are different, that's about n + log₂ n comparisons: 1,032 for 1,024 numbers.

## Approach (Python)

- `sorted(set(arr))[-2]` is a one-line version, but it sorts, and it fails with an `IndexError` when all numbers are equal.

## Approach (JavaScript)

- `[...new Set(arr)].sort((a, b) => b - a)[1] ?? -1` is a one-line version, but it sorts. Without `?? -1`, it returns `undefined` when all numbers are equal.

## Solution

Time: O(n)
Space: O(1)

```cpp
class Solution {
  public:
    int getSecondLargest(vector<int> &arr) {
        int largest = -1, second = -1;  // -1 means "nothing found yet"
        for (int x : arr) {
            if (x > largest) {
                second = largest;  // the old largest moves down
                largest = x;
            } else if (x < largest && x > second) {
                second = x;
            }
        }
        return second;
    }
};
```

```java
class Solution {
    public int getSecondLargest(int[] arr) {
        int largest = -1, second = -1; // -1 means "nothing found yet"
        for (int x : arr) {
            if (x > largest) {
                second = largest; // the old largest moves down
                largest = x;
            } else if (x < largest && x > second) {
                second = x;
            }
        }
        return second;
    }
}
```

```python
class Solution:
    def getSecondLargest(self, arr: list[int]) -> int:
        largest = second = -1  # -1 means "nothing found yet"
        for x in arr:
            if x > largest:
                second = largest  # the old largest moves down
                largest = x
            elif second < x < largest:
                second = x
        return second
```

```javascript
class Solution {
  getSecondLargest(arr) {
    let largest = -1; // -1 means "nothing found yet"
    let second = -1;
    for (const x of arr) {
      if (x > largest) {
        second = largest; // the old largest moves down
        largest = x;
      } else if (x < largest && x > second) {
        second = x;
      }
    }
    return second;
  }
}
```
