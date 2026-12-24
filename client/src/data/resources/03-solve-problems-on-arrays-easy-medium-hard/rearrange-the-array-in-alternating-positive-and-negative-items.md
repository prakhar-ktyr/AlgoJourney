---
tutorials:
  - dsa/dsa-two-pointers
  - dsa/dsa-array-operations
  - dsa/dsa-time-complexity
---

## Overview

Half of the numbers in `nums` are positive, and the other half are negative. Return an array in which they take turns: first a positive number, then a negative one, then a positive one, and so on. Numbers with the same sign have to keep their order.

For `[3, 1, -2, -5, 2, -4]`, the positive numbers are 3, 1 and 2, in this order. The negative ones are −2, −5 and −4. So the result is `[3, -2, 1, -5, 2, -4]`.

There can be 200,000 numbers, so an O(n²) solution is too slow. You don't have to work in place: you may return a new array.

## Concepts

- **Keeping the order:** if a positive number comes before another positive number in `nums`, it also has to come before it in the result. The same goes for the negative numbers.
- **Even and odd indexes:** the result starts with a positive number, so the positive numbers get the indexes 0, 2, 4 and so on. The negative ones get 1, 3, 5 and so on.

## Approach

:::details Hint 1
Go through `nums` from left to right. At which index of the result does the first positive number go? And the second one?
:::

:::details Hint 2
What do you have to remember to know the right place for every number as soon as you see it?
:::

The direct way is to separate the numbers first. Put the positive ones into one list and the negative ones into another. Then build the result by taking one number from each list in turn. That's O(n) time, and O(n) extra space for the two lists.

That's a good solution, but you don't need the lists. You know the right place for every number as soon as you see it: the first positive number goes to index 0, the second one to index 2, and so on. For the negative numbers, it's 1, 3 and so on. So you only have to remember the next free place for each kind.

### Two Write Positions

1. Create `result` with n places. Set `positive = 0` and `negative = 1`. These are the next free places for each kind.
2. Go through `nums`. Write a positive number to `result[positive]`, then add 2 to `positive`. Write a negative number to `result[negative]`, then add 2 to `negative`.
3. Return `result`.

Dry run on `[3, 1, -2, -5, 2, -4]`:

| Number | Goes to index | `positive` | `negative` | `result`                |
| ------ | ------------- | ---------- | ---------- | ----------------------- |
| 3      | 0             | 2          | 1          | `[3, _, _, _, _, _]`    |
| 1      | 2             | 4          | 1          | `[3, _, 1, _, _, _]`    |
| −2     | 1             | 4          | 3          | `[3, -2, 1, _, _, _]`   |
| −5     | 3             | 4          | 5          | `[3, -2, 1, -5, _, _]`  |
| 2      | 4             | 6          | 5          | `[3, -2, 1, -5, 2, _]`  |
| −4     | 5             | 6          | 7          | `[3, -2, 1, -5, 2, -4]` |

**Why it works:** the numbers of each kind are written from left to right, in the same order as in `nums`. There are n / 2 numbers of each kind and n / 2 places for them, so every place gets exactly one number.

**Time:** O(n), one pass. **Space:** O(1) besides the result, which has n places.

### Pitfalls

> [!WARNING]
> Don't swap every misplaced number with the next one that has the right sign. The signs come out right, but the order doesn't. For `[-1, -2, 3, 4]`, you'd get `[3, -2, 4, -1]` instead of `[3, -1, 4, -2]`.

- **Starting with the wrong sign:** the result begins with a positive number, even if `nums` doesn't. For `[-1, 1]`, return `[1, -1]`.
- **Writing into an empty result:** `result` needs all its n places before you write to index 2 or 4. With an empty C++ vector or Python list, you'd write to a place that doesn't exist.

### Interview follow-ups

- **What if there are more numbers of one kind than of the other?** Then let them take turns for as long as you have both, and add the rest at the end, in their order. For `[1, 2, -4, -5, 3, 4]`, that's `[1, -4, 2, -5, 3, 4]`. Use the version with two lists here, because one of the write positions would run past the end.
- **What if you have to do it in place?** Go through the array. When a number has the wrong sign for its place, find the next number with the right sign, and move it here. All the numbers in between move one place to the right, so the order stays the same. That's O(1) space, but O(n²) time in the worst case.
- **What if the order doesn't matter?** Then you can do it in place in O(n). One index walks over the even places until it finds a negative number. Another one walks over the odd places until it finds a positive number. Swap the two, and go on.

## Approach (Python)

- With slices, you can fill all the places of one kind at once. After `result = [0] * len(nums)`, write `result[0::2] = [x for x in nums if x > 0]` and `result[1::2] = [x for x in nums if x < 0]`.

## Solution

Time: O(n)
Space: O(1) besides the result

```cpp
class Solution {
public:
    vector<int> rearrangeArray(vector<int>& nums) {
        vector<int> result(nums.size());
        int positive = 0, negative = 1;  // the next free place for each kind
        for (int number : nums) {
            if (number > 0) {
                result[positive] = number;
                positive += 2;
            } else {
                result[negative] = number;
                negative += 2;
            }
        }
        return result;
    }
};
```

```java
class Solution {
    public int[] rearrangeArray(int[] nums) {
        int[] result = new int[nums.length];
        int positive = 0, negative = 1; // the next free place for each kind
        for (int number : nums) {
            if (number > 0) {
                result[positive] = number;
                positive += 2;
            } else {
                result[negative] = number;
                negative += 2;
            }
        }
        return result;
    }
}
```

```python
class Solution:
    def rearrangeArray(self, nums: list[int]) -> list[int]:
        result = [0] * len(nums)
        positive, negative = 0, 1  # the next free place for each kind
        for number in nums:
            if number > 0:
                result[positive] = number
                positive += 2
            else:
                result[negative] = number
                negative += 2
        return result
```

```javascript
var rearrangeArray = function (nums) {
  const result = new Array(nums.length);
  let positive = 0; // the next free place for each kind
  let negative = 1;
  for (const number of nums) {
    if (number > 0) {
      result[positive] = number;
      positive += 2;
    } else {
      result[negative] = number;
      negative += 2;
    }
  }
  return result;
};
```
