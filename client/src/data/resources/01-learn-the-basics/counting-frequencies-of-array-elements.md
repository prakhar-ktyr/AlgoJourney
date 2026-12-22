---
tutorials:
  - dsa/dsa-hash-maps-sets
  - dsa/dsa-hash-tables
  - dsa/dsa-array-operations
  - dsa/dsa-time-complexity
---

## Overview

You get an array `arr` of n numbers, and every number is between 1 and n. Count how often each of the numbers from 1 to n appears, and return the n counts as an array: first the count of 1, then the count of 2, and so on. A number that never appears gets a 0.

For `[2, 3, 2, 3, 5]`, n is 5, so the answer has a place for each number from 1 to 5:

| Number | 1   | 2   | 3   | 4   | 5   |
| ------ | --- | --- | --- | --- | --- |
| Count  | 0   | 2   | 2   | 0   | 1   |

That gives `[0, 2, 2, 0, 1]`.

The statement numbers the places of the result from 1, but the first index in your code is 0. So the count of the number `x` belongs at index `x - 1`.

## Concepts

- **Count array:** an array in which the number itself decides which place is used, so no searching is needed. [Hashing Theory](/dsa-sheet/problem/hashing-theory) introduces it.
- **Shifting an index:** when the numbers start at 1 and the indexes at 0, subtract 1 to get from a number to its place.

## Approach

:::details Hint 1
All the numbers are between 1 and n, and the answer has exactly n places. Where does the count of the number 5 belong?
:::

:::details Hint 2
Go through `arr` only once. What can you do with each number at the moment you see it?
:::

The direct way is to take the numbers from 1 to n one by one and go through the whole array for each of them, counting matches. That's n passes over n items, so O(n²).

Most of that work looks at items that don't match. Turn it around: instead of asking for each number "where do you appear?", go through the array once and ask each item "which count do you belong to?" The item answers that by itself, because the number `x` always belongs to index `x - 1`. So one step is enough for each item.

### Count Array

1. Create an array `result` with n zeros.
2. For each number `x` in `arr`, add 1 to `result[x - 1]`.
3. Return `result`.

Dry run on `[2, 3, 2, 3, 5]`:

| `x` | Index `x - 1` | `result`          |
| --- | ------------- | ----------------- |
| 2   | 1             | `[0, 1, 0, 0, 0]` |
| 3   | 2             | `[0, 1, 1, 0, 0]` |
| 2   | 1             | `[0, 2, 1, 0, 0]` |
| 3   | 2             | `[0, 2, 2, 0, 0]` |
| 5   | 4             | `[0, 2, 2, 0, 1]` |

Nobody added anything for 1 and 4, so their places still hold the 0 they started with.

**Time:** O(n): one pass to create the zeros and one over the array. **Space:** O(n) for the answer itself, and nothing on top of it.

### Pitfalls

> [!WARNING]
> Use `result[x - 1]`, not `result[x]`. Without the shift, all counts end up one place too far to the right, and the number n belongs to an index that doesn't exist.

- **Leaving out the numbers that don't appear:** if you count with a hash map and return what's in it, 1 and 4 are missing from the answer. Every number from 1 to n needs its place, even with a count of 0.

### Interview follow-ups

- **What if the numbers can be anything, such as negative or as large as 10⁹?** Then they can't be used as indexes any more. Count with a hash map: for each number, add 1 to the value stored under it. That's still O(n) time on average, with O(n) space at most.
- **Can you do it without a second array?** Yes, if you may change `arr`, because one entry can hold two numbers at once. First subtract 1 from every entry, so the values go from 0 to n − 1. Then, for each index `i`, read the old value `x = arr[i] % n` and add n to `arr[x]`. Adding n doesn't change the remainder, so the old values stay readable. At the end, `arr[i] / n` (rounded down) tells you how often n was added at index `i`, and that's the count of the number `i + 1`:

  | Step                       | Array               |
  | -------------------------- | ------------------- |
  | Subtract 1                 | `[1, 2, 1, 2, 4]`   |
  | Add 5 for each item        | `[1, 12, 11, 2, 9]` |
  | Divide by 5, rounding down | `[0, 2, 2, 0, 1]`   |

  An entry can grow to about n², which no longer fits in a 32-bit `int` once n is above roughly 46,000. Use 64-bit numbers then.

- **What if the array is already sorted?** Equal numbers are next to each other, so go through the array and count the length of each run. That needs no extra memory besides the answer.
- **How do you find the numbers that are missing or that appear twice?** They're the places with a 0 or a 2 in the result. The sheet's Arrays step has a problem about exactly that: "Find the repeating and missing number".

## Approach (C++)

- `vector<int> result(n, 0)` creates the n zeros. Every number is at least 1, so `x - 1` is never negative.

## Approach (Java)

- The method returns an `ArrayList<Integer>`, but counting in an `int[]` first is simpler and faster. A new `int[]` starts out filled with zeros.
- `new ArrayList<>(n)` is still **empty**. The n is only the room it reserves, so calling `set` on it throws an exception. If you want to count in the list itself, start with `new ArrayList<>(Collections.nCopies(n, 0))`.

## Approach (Python)

- Write `result[x - 1] += 1`. If you leave out the shift, Python raises an `IndexError` only when the number n appears. In all other cases it returns wrong counts without complaining.

## Approach (JavaScript)

- Use `new Array(n).fill(0)`. Without `fill`, the places are empty, and adding 1 to `undefined` gives `NaN`.

## Solution

Time: O(n)
Space: O(n)

```cpp
class Solution {
  public:
    vector<int> frequencyCount(vector<int>& arr) {
        vector<int> result(arr.size(), 0);
        for (int x : arr) result[x - 1]++;  // the count of x belongs at index x - 1
        return result;
    }
};
```

```java
class Solution {
    public ArrayList<Integer> frequencyCount(int[] arr) {
        int[] count = new int[arr.length];
        for (int x : arr) count[x - 1]++; // the count of x belongs at index x - 1

        ArrayList<Integer> result = new ArrayList<>();
        for (int c : count) result.add(c);
        return result;
    }
}
```

```python
class Solution:
    def frequencyCount(self, arr):
        result = [0] * len(arr)
        for x in arr:
            result[x - 1] += 1  # the count of x belongs at index x - 1
        return result
```

```javascript
class Solution {
  frequencyCount(arr) {
    const result = new Array(arr.length).fill(0);
    for (const x of arr) result[x - 1]++; // the count of x belongs at index x - 1
    return result;
  }
}
```
