---
tutorials:
  - dsa/dsa-linear-search
  - dsa/dsa-binary-search
  - dsa/dsa-time-complexity
---

## Overview

Find the number `k` in the array `arr` and return its index, counted from 0. If it isn't there, return −1. The array is sorted from small to large, and all its numbers are different.

- `arr = [1, 2, 3, 4, 6]`, `k = 6`: the 6 is at index 4, so return 4.
- `arr = [1, 2, 4, 5, 6]`, `k = 3`: there's no 3, so return −1.

> [!NOTE]
> The sheet calls this entry Linear Search, but it links to GFG's problem "Binary Search", and the function you write there is called `binarySearch`. This note covers both. **Linear search** works on any array. **Binary search** is much faster, but it needs a sorted array, and here you have one.

## Concepts

- **Linear search:** look at the items one after another, until you find the right one or reach the end.
- **Sorted array:** one look at a number tells you something about all the others too. Everything to its left is smaller, and everything to its right is larger.
- **Logarithm:** log₂ n says how many times you can halve n until you get to 1. It grows very slowly: for a million, it's about 20.

## Approach

:::details Hint 1
Suppose the array weren't sorted. How many numbers would you have to look at before you could be sure that `k` isn't there?
:::

:::details Hint 2
The array is sorted. You look at the number in the middle, and it's smaller than `k`. Where can `k` still be?
:::

Think of how you'd look for a name on a list in no particular order. You start at the top and read line by line. That's linear search, and without any order, there's nothing better.

You'd never look up a word in a dictionary like that. You open it somewhere in the middle, see whether your word comes before or after that page, and forget about the other half. That's binary search, and it only works because a dictionary is sorted.

### Linear Search

1. Go through the indexes 0 to n − 1 in order.
2. If `arr[i]` is `k`, return `i`.
3. If the loop ends and you haven't found it, return −1.

For `k = 6` in `[1, 2, 3, 4, 6]`, you look at 1, 2, 3 and 4, then find the 6 at index 4. For `k = 3` in `[1, 2, 4, 5, 6]`, you look at all five numbers before you can return −1.

**Time:** O(n) in the worst case, when `k` is the last number or isn't there at all. In the best case, it's the first number, and that's O(1). If `k` is somewhere in the array and every place is equally likely, you look at about half of the numbers on average, and that's still O(n). **Space:** O(1).

### Binary Search

Compare `k` with the number in the middle. If the middle number is smaller than `k`, then so is everything to its left, and `k` can only be on the right. If it's larger, `k` can only be on the left. Either way, one comparison rules out half of the numbers.

1. Let `low = 0` and `high = n - 1`. They mark the part of the array in which `k` can still be.
2. While `low <= high`, look at the index in the middle: `mid = low + (high - low) / 2`, rounded down.
   - If `arr[mid]` is `k`, return `mid`.
   - If `arr[mid]` is smaller than `k`, go on in the right half: `low = mid + 1`.
   - If it's larger, go on in the left half: `high = mid - 1`.
3. When `low` is larger than `high`, no number is left, so return −1.

Dry run for `k = 6` in `[1, 2, 3, 4, 6]`:

| `low` | `high` | `mid` | `arr[mid]` | What to do          |
| ----- | ------ | ----- | ---------- | ------------------- |
| 0     | 4      | 2     | 3          | too small, go right |
| 3     | 4      | 3     | 4          | too small, go right |
| 4     | 4      | 4     | 6          | found, return 4     |

And for `k = 3` in `[1, 2, 4, 5, 6]`:

| `low` | `high` | `mid` | `arr[mid]` | What to do                 |
| ----- | ------ | ----- | ---------- | -------------------------- |
| 0     | 4      | 2     | 4          | too large, go left         |
| 0     | 1      | 0     | 1          | too small, go right        |
| 1     | 1      | 1     | 2          | too small, go right        |
| 2     | 1      |       |            | nothing is left, return −1 |

**Time:** O(log n), because every step at least halves the part that's left. A thousand numbers take at most 10 steps, and a million take at most 20. **Space:** O(1).

### Pitfalls

> [!WARNING]
> In a linear search, return −1 only **after** the loop. With an `else return -1` inside the loop, the search ends after the first number, no matter what comes later.

- **Binary search on an array that isn't sorted:** it goes to the wrong half and misses the number. In `[5, 1, 4]`, it looks for the 5 on the right side of the 1, and returns −1.
- **`low < high` as the condition of the loop:** then the last remaining number is never checked. In the first example, you'd miss the 6. Use `low <= high`.
- **`low = mid` or `high = mid`:** you already know that `arr[mid]` isn't `k`, so leave it out with `mid + 1` or `mid - 1`. Otherwise the loop may never end: for `low = 3` and `high = 4`, `mid` is 3, and `low` stays at 3 forever.
- **`(low + high) / 2`:** in C++ and Java, the sum can be too large for an `int` when the array has more than a billion numbers. `low + (high - low) / 2` gives the same result without that risk.

### Interview follow-ups

- **When would you use a linear search?** When the array isn't sorted and you only search once. Sorting it first takes O(n log n), which is more than the search itself. It's also the way to go when you can only read the data from front to back, as in a linked list.
- **What if you search the same unsorted array many times?** Then some preparation pays off. Put every number with its index into a hash map once, in O(n), and each search takes O(1) on average. Or sort the array once and use binary searches.
- **What if `k` appears more than once?** A linear search returns the first place. A binary search returns any of them, whichever it hits first. To get the first or the last one, you have to keep searching after a hit. That's what "Implement Lower Bound" in the sheet's Binary Search step is about.
- **Does a linear search gain anything from a sorted array?** A little. It can stop at the first number that's larger than `k`. The worst case is still O(n).
- **Can you write the binary search with recursion?** Yes. Pass `low` and `high` as parameters, return −1 when `low > high`, and call the function again for one half. The calls need O(log n) space on the stack, which the loop doesn't.

## Approach (C++)

- `find(arr.begin(), arr.end(), k)` is a linear search. It returns an iterator, not an index. If the number is missing, that's `arr.end()`, so subtracting `arr.begin()` gives n, not −1.
- `lower_bound(arr.begin(), arr.end(), k)` is a binary search for the first number that isn't smaller than `k`. Check that it's not `arr.end()` and that it really is `k`. `binary_search` only tells you whether the number is there.

## Approach (Java)

- The library has no linear search for an `int[]`. `Arrays.asList(arr).indexOf(k)` compiles, but it always gives −1, because `Arrays.asList` turns an `int[]` into a list with a single item, the array itself.
- `Arrays.binarySearch(arr, k)` is a binary search. If the number is missing, the result is negative, but not always −1: for `k = 3` in `[1, 2, 4, 5, 6]`, it's −3.

## Approach (Python)

- `arr.index(k)` is a linear search. If the number is missing, it raises a `ValueError` instead of returning −1.
- `bisect_left(arr, k)` from the `bisect` module is a binary search. It returns the index where `k` is, or where it would have to go. So check that the index is inside the list and that `k` is really there.

## Approach (JavaScript)

- `arr.indexOf(k)` is a linear search, and it returns −1 if the number is missing, just as the problem wants it. The library has no binary search.
- Round the middle down with `Math.floor`. `(1 + 4) / 2` is 2.5, and `arr[2.5]` is `undefined`.

## Complexity

| Approach      | Time     | Space | When to use                             |
| ------------- | -------- | ----- | --------------------------------------- |
| Linear Search | O(n)     | O(1)  | The array isn't sorted, or it's tiny    |
| Binary Search | O(log n) | O(1)  | The array is sorted, as in this problem |

## Solution: Linear Search

Time: O(n)
Space: O(1)

```cpp
class Solution {
  public:
    int binarySearch(vector<int>& arr, int k) {
        for (int i = 0; i < (int)arr.size(); i++) {
            if (arr[i] == k) return i;
        }
        return -1;  // only now is it certain that k isn't there
    }
};
```

```java
class Solution {
    public int binarySearch(int[] arr, int k) {
        for (int i = 0; i < arr.length; i++) {
            if (arr[i] == k) return i;
        }
        return -1; // only now is it certain that k isn't there
    }
}
```

```python
class Solution:
    def binarySearch(self, arr: list[int], k: int) -> int:
        for i, number in enumerate(arr):
            if number == k:
                return i
        return -1  # only now is it certain that k isn't there
```

```javascript
class Solution {
  binarySearch(arr, k) {
    for (let i = 0; i < arr.length; i++) {
      if (arr[i] === k) return i;
    }
    return -1; // only now is it certain that k isn't there
  }
}
```

## Solution: Binary Search

Time: O(log n)
Space: O(1)

```cpp
class Solution {
  public:
    int binarySearch(vector<int>& arr, int k) {
        int low = 0, high = (int)arr.size() - 1;  // k can only be in this part
        while (low <= high) {
            int mid = low + (high - low) / 2;
            if (arr[mid] == k) return mid;
            if (arr[mid] < k) {
                low = mid + 1;  // k can only be on the right
            } else {
                high = mid - 1;  // k can only be on the left
            }
        }
        return -1;
    }
};
```

```java
class Solution {
    public int binarySearch(int[] arr, int k) {
        int low = 0, high = arr.length - 1; // k can only be in this part
        while (low <= high) {
            int mid = low + (high - low) / 2;
            if (arr[mid] == k) return mid;
            if (arr[mid] < k) {
                low = mid + 1; // k can only be on the right
            } else {
                high = mid - 1; // k can only be on the left
            }
        }
        return -1;
    }
}
```

```python
class Solution:
    def binarySearch(self, arr: list[int], k: int) -> int:
        low, high = 0, len(arr) - 1  # k can only be in this part
        while low <= high:
            mid = (low + high) // 2
            if arr[mid] == k:
                return mid
            if arr[mid] < k:
                low = mid + 1  # k can only be on the right
            else:
                high = mid - 1  # k can only be on the left
        return -1
```

```javascript
class Solution {
  binarySearch(arr, k) {
    let low = 0;
    let high = arr.length - 1; // k can only be between low and high
    while (low <= high) {
      const mid = Math.floor((low + high) / 2);
      if (arr[mid] === k) return mid;
      if (arr[mid] < k) {
        low = mid + 1; // k can only be on the right
      } else {
        high = mid - 1; // k can only be on the left
      }
    }
    return -1;
  }
}
```
