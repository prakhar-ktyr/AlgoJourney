---
tutorials:
  - dsa/dsa-bit-manipulation
  - dsa/dsa-hash-maps-sets
  - dsa/dsa-time-complexity
---

## Overview

`nums` holds n different numbers, all of them from 0 to n. That range has n + 1 numbers, so exactly one of them isn't in the array. Return that one.

For `nums = [3, 0, 1]`, n is 3, so the full range is 0, 1, 2, 3. The array has 0, 1 and 3, so the answer is 2.

The missing number can also be n itself. For `[0, 1]`, n is 2, the range is 0, 1, 2, and the answer is 2.

n is at most 10,000, so even a slow solution would pass. LeetCode's follow-up asks for the interesting one: O(n) time and only O(1) extra space.

## Concepts

- **Sum of 0 to n:** it's n · (n + 1) / 2. For n = 3, that's 3 · 4 / 2 = 6, which is 0 + 1 + 2 + 3.
- **XOR (`^`):** compares two numbers bit by bit. A bit of the result is 1 if the two bits are different, and 0 if they're the same. Three rules follow from that:
  - `x ^ x` is 0, because all the bits are the same.
  - `x ^ 0` is `x`.
  - The order doesn't matter, so in a long chain, equal numbers cancel out wherever they are: `5 ^ 3 ^ 5` is 3.

## Approach

:::details Hint 1
You know exactly which numbers there should be, and which ones there are. What's the simplest way to compare the two groups?
:::

:::details Hint 2
Without extra memory, you can't remember which numbers you've seen. Is there a single value that you could compute for both groups, and that shows what's missing?
:::

:::details Hint 3
For another way: what happens when you XOR all the numbers that should be there with all the numbers that are there?
:::

The brute force searches the array for 0, then for 1, and so on, until one isn't there. That's O(n²). Sorting is faster, O(n log n): in the sorted array, look for the first index `i` where `nums[i]` isn't `i`. And with a hash set of all the numbers, each of the n + 1 searches takes O(1) on average, so you get O(n) time, but also O(n) extra space.

All three compare the two groups number by number. But you don't have to know which numbers are there one by one. It's enough to squeeze each group into a **single value**, in a way that shows the difference. There are two good ways to do that.

### Sum

If no number were missing, the sum would be 0 + 1 + … + n. Leaving one out makes the sum smaller by exactly that number.

1. Compute the expected sum, `n * (n + 1) / 2`.
2. Subtract every number in `nums` from it.
3. What's left is the missing number.

For `[3, 0, 1]`, the expected sum is 6 and the real one is 3 + 0 + 1 = 4. The answer is 6 − 4 = 2.

**Time:** O(n) for adding up the numbers. **Space:** O(1).

### XOR

XOR all the numbers from 0 to n, and all the numbers in `nums`. Every number that's in the array appears twice in this chain, so it cancels itself out. The missing one appears only once, and it's all that remains.

You don't need a second loop for the numbers from 0 to n, because the indexes already give you 0 to n − 1. Only n itself is left, so start with that.

1. Start with `x = n`.
2. For every index `i`, set `x = x ^ i ^ nums[i]`.
3. Return `x`.

Dry run on `[3, 0, 1]`, starting with `x = 3`:

| `i` | `nums[i]` | `x ^ i ^ nums[i]` | New `x` |
| --- | --------- | ----------------- | ------- |
| 0   | 3         | `3 ^ 0 ^ 3`       | 0       |
| 1   | 0         | `0 ^ 1 ^ 0`       | 1       |
| 2   | 1         | `1 ^ 2 ^ 1`       | 2       |

In total, that's `3 ^ 0 ^ 3 ^ 1 ^ 0 ^ 2 ^ 1`. The two 3s, the two 0s and the two 1s cancel out, and 2 remains.

**Time:** O(n), one pass over the array. **Space:** O(1).

### Pitfalls

> [!WARNING]
> The range goes up to n, not up to n − 1. If you leave out n, the result is wrong for every array. For `[0, 1]`, both the sum and the XOR give 0 instead of 2.

- **Overflow in the sum:** with n up to 10,000, the sum is at most 50,005,000, and that fits into 32 bits. From n = 65,536 on, it doesn't. Then use a 64-bit type in C++ and Java, or XOR, whose result never needs more bits than the numbers you put in.
- **Expecting a missing number in the middle:** if you search the sorted array for the first index with the wrong number, every index can be right, as in `[0, 1]`. Then the answer is n.

### Interview follow-ups

- **Sum or XOR, which one is better?** Both take one pass and one variable. The sum is easier to explain. XOR can't overflow, and you'll need the idea again in the "[number that appears once](/dsa-sheet/problem/find-the-number-that-appears-once-and-other-numbers-twice)" problem.
- **What if the array is already sorted?** Use binary search in O(log n). Before the missing number, every index holds its own number. After it, every number is one larger than its index. So look at the middle: if `nums[mid]` is `mid`, the missing number is further to the right. Otherwise it's at `mid` or to the left.
- **What if two numbers are missing?** The difference of the sums now gives you both together, say 6. The two are different, so one of them is at most half of that, and the other one is larger. Do the same trick again, but only with the numbers up to 3: the sum of 0 to 3, minus the numbers in the array that are at most 3. That's the smaller missing number, and the rest is the larger one. For `[5, 0, 3, 1]`, with a range from 0 to 5, you get 2 and 4.
- **What if one number is missing and another one appears twice?** A single sum isn't enough then, because you have two unknown numbers. "Find the repeating and missing number", later in this sheet, is about exactly that.
- **What if you may change the array?** Put every number at its own index by swapping, and leave out n, which has no index. Then the index with the wrong number is the answer, or n if every index is right. It's also O(n) time and O(1) space, but longer than the two solutions here.

## Approach (C++)

- If n could be larger, write `long long expected = (long long)n * (n + 1) / 2;`. The cast has to come before the multiplication, because the product of two `int`s is computed as an `int`.

## Approach (Java)

- If n could be larger, write `long expected = (long) n * (n + 1) / 2;`. Without the cast, `n * (n + 1) / 2` gives 705082704 for n = 100,000, and Java doesn't report an error.

## Approach (Python)

- `len(nums) * (len(nums) + 1) // 2 - sum(nums)` is the whole solution. Use `//`, because `/` gives a floating-point number.

## Approach (JavaScript)

- `^` works with 32-bit integers in JavaScript. That's more than enough here.

## Complexity

| Approach | Time | Space | When to use                                       |
| -------- | ---- | ----- | ------------------------------------------------- |
| Sum      | O(n) | O(1)  | It's the easiest to explain; watch for overflow   |
| XOR      | O(n) | O(1)  | When the sum could overflow, or to show the trick |

## Solution: Sum

Time: O(n)
Space: O(1)

```cpp
class Solution {
public:
    int missingNumber(vector<int>& nums) {
        int n = nums.size();
        int missing = n * (n + 1) / 2;  // the sum of all numbers from 0 to n
        for (int number : nums) missing -= number;
        return missing;  // nothing was subtracted for the missing one
    }
};
```

```java
class Solution {
    public int missingNumber(int[] nums) {
        int n = nums.length;
        int missing = n * (n + 1) / 2; // the sum of all numbers from 0 to n
        for (int number : nums) missing -= number;
        return missing; // nothing was subtracted for the missing one
    }
}
```

```python
class Solution:
    def missingNumber(self, nums: list[int]) -> int:
        n = len(nums)
        missing = n * (n + 1) // 2  # the sum of all numbers from 0 to n
        for number in nums:
            missing -= number
        return missing  # nothing was subtracted for the missing one
```

```javascript
var missingNumber = function (nums) {
  const n = nums.length;
  let missing = (n * (n + 1)) / 2; // the sum of all numbers from 0 to n
  for (const number of nums) missing -= number;
  return missing; // nothing was subtracted for the missing one
};
```

## Solution: XOR

Time: O(n)
Space: O(1)

```cpp
class Solution {
public:
    int missingNumber(vector<int>& nums) {
        int n = nums.size();
        int x = n;  // the indexes only cover 0 to n - 1
        for (int i = 0; i < n; i++) {
            x ^= i ^ nums[i];  // every number that's there cancels out
        }
        return x;
    }
};
```

```java
class Solution {
    public int missingNumber(int[] nums) {
        int n = nums.length;
        int x = n; // the indexes only cover 0 to n - 1
        for (int i = 0; i < n; i++) {
            x ^= i ^ nums[i]; // every number that's there cancels out
        }
        return x;
    }
}
```

```python
class Solution:
    def missingNumber(self, nums: list[int]) -> int:
        x = len(nums)  # the indexes only cover 0 to n - 1
        for i, number in enumerate(nums):
            x ^= i ^ number  # every number that's there cancels out
        return x
```

```javascript
var missingNumber = function (nums) {
  let x = nums.length; // the indexes only cover 0 to n - 1
  for (let i = 0; i < nums.length; i++) {
    x ^= i ^ nums[i]; // every number that's there cancels out
  }
  return x;
};
```
