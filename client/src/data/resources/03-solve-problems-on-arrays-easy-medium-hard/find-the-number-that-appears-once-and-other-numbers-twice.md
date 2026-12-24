---
tutorials:
  - dsa/dsa-bit-manipulation
  - dsa/dsa-hash-maps-sets
  - dsa/dsa-time-complexity
---

## Overview

In `nums`, every number appears exactly twice, except for one. Return the one that appears only once.

For `[4, 1, 2, 1, 2]`, the 1 and the 2 both appear twice, so the answer is 4.

The two copies of a number can be anywhere in the array. The problem asks for O(n) time and a constant amount of extra space. That rules out the two obvious tools: sorting takes O(n log n) time, and a hash map takes O(n) space.

## Concepts

- **Binary numbers:** a computer stores 5 as `101`, which is one 4, no 2 and one 1. Each digit is called a **bit**.
- **XOR (`^`):** compares two numbers bit by bit. A bit of the result is 1 if the two bits are different, and 0 if they're the same. Three rules follow from that:
  - `x ^ x` is 0, because all the bits are the same.
  - `x ^ 0` is `x`.
  - The order doesn't matter: `a ^ b ^ a` is the same as `a ^ a ^ b`.

## Approach

:::details Hint 1
How would you solve it if you could use as much memory as you like? What does your solution remember about each number?
:::

:::details Hint 2
You're looking for an operation that makes a number disappear when it comes for the second time. What's `x ^ x`?
:::

:::details Hint 3
The two copies of a number usually aren't next to each other. Does that matter for XOR?
:::

The brute force looks for a second copy of every number. It needs no extra memory, but it takes O(n²) time.

With a hash set, one pass is enough. When a number comes for the first time, put it into the set. When it comes for the second time, take it out again. At the end, only the number without a second copy is left. That's O(n) time on average, but the set can grow to about n / 2 numbers.

Look at what the set does: the first copy switches something on, and the second copy switches it off again. XOR can do that with a **single number** in place of the set. Think of the bits of a variable `x` as a row of light switches. `x ^ number` flips the switches at the places where `number` has a 1. If you do the same thing again, you flip the same switches back, and it's as if the number had never been there. It doesn't matter what else was flipped in between.

### XOR

1. Start with `x = 0`.
2. For every number, set `x = x ^ number`.
3. Return `x`.

Dry run on `[4, 1, 2, 1, 2]`:

| Number | In binary | `x` afterwards | `x` in binary |
| ------ | --------- | -------------- | ------------- |
| start  |           | 0              | `000`         |
| 4      | `100`     | 4              | `100`         |
| 1      | `001`     | 5              | `101`         |
| 2      | `010`     | 7              | `111`         |
| 1      | `001`     | 6              | `110`         |
| 2      | `010`     | 4              | `100`         |

**Why it works:** the order doesn't matter, so you can put the pairs next to each other: `4 ^ (1 ^ 1) ^ (2 ^ 2)`. Every pair gives 0, and `4 ^ 0 ^ 0` is 4.

**Time:** O(n), one operation per number. **Space:** O(1).

### Pitfalls

> [!WARNING]
> This only works because every other number appears an **even** number of times. With three copies, they don't cancel out: for `[2, 2, 2, 3]`, you'd get `2 ^ 3`, which is 1, and that number isn't even in the array.

- **Counting the first number twice:** if you start with `x = nums[0]`, the loop has to begin at index 1. Otherwise the first number cancels itself out. Starting with 0 avoids the question.
- **Reading `^` as "to the power of":** in all four languages, it's XOR.

### Interview follow-ups

- **What if two numbers appear once, and all the others twice?** XOR all the numbers. The pairs cancel out, and what's left is `a ^ b`, where a and b are the two single numbers. They're different, so at least one bit of the result is 1, and at this place one of them has a 1 and the other has a 0. Split the numbers into two groups by this bit. The two copies of a number always end up in the same group, but a and b don't. Now each group has one single number, so XOR each group on its own. For `[1, 2, 1, 3, 2, 5]`, you get 3 and 5. That's LeetCode 260, and "Find the two numbers appearing odd number of times" in the sheet's Bit Manipulation step.
- **What if the others appear three times?** Count the bits. For each of the 32 places, count how many numbers have a 1 there. The numbers with three copies add 0 or 3 each, so the remainder after dividing by 3 comes from the single number. Put its bits together from these remainders. That's O(32 · n) time and O(1) space. It's LeetCode 137.
- **What if the array is sorted?** Then the two copies are neighbours, and binary search finds the single number in O(log n). That's "Single element in a Sorted Array", later in this sheet.
- **Can you do it with sums?** Yes. Add up the different numbers, double the result, and subtract the sum of the whole array. For the example, that's 2 · (4 + 1 + 2) − 10 = 4. But to find the different numbers, you need a set, so it takes O(n) space again.
- **Does it work with negative numbers?** Yes. A negative number is stored as bits too, so its two copies still cancel out: `(-3) ^ (-3)` is 0.
- **What if there may be no single number at all?** Then XOR gives 0, which looks the same as the single number 0. Check the length of the array: if every number has a second copy, it's even.

## Approach (C++)

- `accumulate(nums.begin(), nums.end(), 0, bit_xor<int>())` from `<numeric>` does the loop for you.

## Approach (Java)

- `Arrays.stream(nums).reduce(0, (x, y) -> x ^ y)` does the loop for you.

## Approach (Python)

- `reduce(xor, nums)` does the loop for you, with `reduce` from `functools` and `xor` from `operator`.

## Approach (JavaScript)

- `nums.reduce((x, y) => x ^ y, 0)` does the loop for you.
- `^` turns its inputs into 32-bit integers. That's no problem for the numbers here, but it breaks for larger ones: `(2 ** 32 + 5) ^ 0` is 5.

## Solution

Time: O(n)
Space: O(1)

```cpp
class Solution {
public:
    int singleNumber(vector<int>& nums) {
        int x = 0;
        for (int number : nums) {
            x ^= number;  // the second copy undoes what the first one did
        }
        return x;
    }
};
```

```java
class Solution {
    public int singleNumber(int[] nums) {
        int x = 0;
        for (int number : nums) {
            x ^= number; // the second copy undoes what the first one did
        }
        return x;
    }
}
```

```python
class Solution:
    def singleNumber(self, nums: list[int]) -> int:
        x = 0
        for number in nums:
            x ^= number  # the second copy undoes what the first one did
        return x
```

```javascript
var singleNumber = function (nums) {
  let x = 0;
  for (const number of nums) {
    x ^= number; // the second copy undoes what the first one did
  }
  return x;
};
```
