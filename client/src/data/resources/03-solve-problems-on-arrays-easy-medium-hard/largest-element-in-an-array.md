---
tutorials:
  - dsa/dsa-arrays-introduction
  - dsa/dsa-array-operations
  - dsa/dsa-time-complexity
---

## Overview

Return the largest number in the array `arr`. For `[1, 8, 7, 56, 90]`, that's 90.

The largest number may appear more than once: for `[5, 5, 5, 5]`, the answer is 5. And if there's only one number, as in `[10]`, it's the answer.

## Concepts

- **Running maximum:** a variable that always holds the largest number seen so far. It's a small idea, but many later problems in this sheet are built on it.

## Approach

:::details Hint 1
Imagine someone reads the numbers out to you, one at a time. What do you have to remember?
:::

:::details Hint 2
You've only heard the first number so far. Which one is the largest?
:::

One way is to sort the array and take the last number. That's O(n log n), and it puts all the numbers in order, although you only want one of them.

Imagine someone reads the numbers out to you, one at a time. You don't have to write them down. It's enough to remember the largest one so far, and to replace it whenever a larger one comes along. After the last number, you have the answer.

### One Pass

1. Start with `best = arr[0]`. After one number, that's the largest one.
2. Go through the other numbers. If a number is larger than `best`, it becomes the new `best`.
3. Return `best`.

Dry run on `[1, 8, 7, 56, 90]`:

| Number | Larger than `best`? | `best` |
| ------ | ------------------- | ------ |
| 1      | it's the first one  | 1      |
| 8      | yes                 | 8      |
| 7      | no                  | 8      |
| 56     | yes                 | 56     |
| 90     | yes                 | 90     |

**Time:** O(n), with one comparison per number. No algorithm can be faster, because any number you haven't looked at could be the largest. **Space:** O(1).

### Pitfalls

> [!WARNING]
> Don't start with `best = 0`. If all numbers are negative, such as `[-3, -7, -1]`, none of them is larger than 0, so you'd return 0, which isn't even in the array. Start with the first number instead.

- **An empty array:** it has no largest number, and `arr[0]` doesn't exist. The statement doesn't mention this case. In an interview, ask whether it can happen and what to return.

### Interview follow-ups

- **How do you get the index of the largest number?** Remember the index instead of the number: start with `best = 0`, and set `best = i` whenever `arr[i] > arr[best]`. If the largest number appears several times, `>` gives you the first one and `>=` the last one.
- **How many comparisons do you need at least?** n − 1. Every number except the largest has to lose a comparison at some point. Otherwise you couldn't rule it out.
- **How do you find the largest and the smallest number together?** Two separate searches need about 2n comparisons. You can do it with about 1.5n: take the numbers in pairs and compare the two with each other first. Then only the larger one can be a new largest, and only the smaller one a new smallest. That's three comparisons for two numbers instead of four.
- **Can you write it recursively?** Yes. The largest of n numbers is either the last one or the largest of the first n − 1. That needs O(n) space for the call stack, though. If you split the array into two halves instead, the calls go only log₂ n deep, and two processors can each search one half.
- **What if the numbers arrive one at a time, or don't fit into memory?** The same loop works, because it only ever needs `best` and the current number.
- **What about the second largest number, or the k-th largest?** The second largest is [the next problem](/dsa-sheet/problem/second-largest-element-in-an-array-without-sorting) in this sheet. For the k-th largest, keep the k largest numbers in a heap, which takes O(n log k), or use quickselect, which takes O(n) on average.

## Approach (C++)

- The library version is `*max_element(arr.begin(), arr.end())`. It returns an iterator, a kind of pointer to the number, so you need the `*` to get the number itself.

## Approach (Java)

- The library version is `Arrays.stream(arr).max().getAsInt()`. `max` alone returns an `OptionalInt`, because an empty array has no largest number.

## Approach (Python)

- The library version is `max(arr)`. For an empty list, it raises a `ValueError`.

## Approach (JavaScript)

- `Math.max(...arr)` is short, but it passes every number as a separate argument. In Node, that fails with a `RangeError` when the array has more than about 120,000 numbers. The loop always works.
- If you do sort, use `arr.sort((a, b) => a - b)`. Plain `arr.sort()` compares the numbers as text, so the last one of `[5, 80, 9]` would be 9.

## Solution

Time: O(n)
Space: O(1)

```cpp
class Solution {
  public:
    int largest(vector<int> &arr) {
        int best = arr[0];  // the largest number so far
        for (int x : arr) {
            if (x > best) best = x;
        }
        return best;
    }
};
```

```java
class Solution {
    public static int largest(int[] arr) {
        int best = arr[0]; // the largest number so far
        for (int x : arr) {
            if (x > best) best = x;
        }
        return best;
    }
}
```

```python
class Solution:
    def largest(self, arr):
        best = arr[0]  # the largest number so far
        for x in arr:
            if x > best:
                best = x
        return best
```

```javascript
class Solution {
  largest(arr) {
    let best = arr[0]; // the largest number so far
    for (const x of arr) {
      if (x > best) best = x;
    }
    return best;
  }
}
```
