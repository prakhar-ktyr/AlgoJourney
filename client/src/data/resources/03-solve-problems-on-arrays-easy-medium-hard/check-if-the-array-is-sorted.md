---
tutorials:
  - dsa/dsa-array-operations
  - dsa/dsa-arrays-introduction
  - dsa/dsa-time-complexity
---

## Overview

Return `true` if `nums` could have been made by **rotating a sorted array**, and `false` if not. Rotating means taking some numbers off the front and putting them at the back, in the same order. Taking none is allowed too, so an array that's simply sorted also gives `true`.

- `[3, 4, 5, 1, 2]` gives `true`: it's `[1, 2, 3, 4, 5]` with the 1 and the 2 moved to the back.
- `[2, 1, 3, 4]` gives `false`: in sorted order, these numbers are `[1, 2, 3, 4]`, and you can't rotate that into `[2, 1, 3, 4]`.
- `[1, 2, 3]` gives `true`, because it's already sorted.

Numbers can appear more than once. Sorted means that they never get smaller from left to right, so `[1, 1, 2]` is sorted.

> [!NOTE]
> This is LeetCode 1752, the problem that the sheet links to. It asks for a little more than the sheet's title. The plain question, whether an array is sorted, is the first step of the approach below.

## Concepts

- **Drop:** a place where a number is larger than the one after it. A sorted array has none.
- **Reading an array as a circle:** pretend that the first number comes right after the last one. In code, `(i + 1) % n` is the index after `i`, and after the last index it goes back to 0.

## Approach

:::details Hint 1
How do you check whether an array is sorted, without any rotation? Which numbers do you have to compare?
:::

:::details Hint 2
In `[3, 4, 5, 1, 2]`, how many times is a number larger than the next one? Could that happen twice in a rotated sorted array?
:::

:::details Hint 3
Before the rotation, the last number and the first number of `nums` were neighbours. What has to be true for them?
:::

The brute force is to try all n rotations and check whether one of them is sorted. That's O(n²). With at most 100 numbers, it would even be fast enough, but a single pass can do it.

Start with the simpler question from the sheet's title: is an array sorted? Compare each number with the next one. If a number is larger than the next one, that's a **drop**. An array is sorted exactly when it has no drop.

Now rotate a sorted array. `[1, 2, 3, 4, 5]` becomes `[3, 4, 5, 1, 2]`, and that has one drop, from 5 to 1. It's the place where the old end meets the old start. All the other neighbours were neighbours before, so they're still in order.

Counting drops isn't quite enough yet, though: `[2, 1, 3, 4]` has only one, and the answer is `false`. There's one more pair to check. If this were a rotated sorted array, the last number, 4, would have come right before the first one, 2. It's larger, so that's a second drop.

So read the array as a circle, in which the first number follows the last one. Rotating doesn't change the circle, only the place where you start reading. A sorted array written around a circle goes up all the way and drops only once, from the largest number back to the smallest.

### Count the Drops

1. Start with `drops = 0`.
2. For every index `i` from 0 to n − 1, compare `nums[i]` with the next number, `nums[(i + 1) % n]`. If `nums[i]` is larger, add 1 to `drops`.
3. Return `true` if `drops` is 0 or 1, and `false` if it's more.

Dry run on the three examples, with the drops in bold:

| Array             | Once around the circle    | Drops | Answer  |
| ----------------- | ------------------------- | ----- | ------- |
| `[3, 4, 5, 1, 2]` | 3 → 4 → **5 → 1** → 2 → 3 | 1     | `true`  |
| `[2, 1, 3, 4]`    | **2 → 1** → 3 → **4 → 2** | 2     | `false` |
| `[1, 2, 3]`       | 1 → 2 → **3 → 1**         | 1     | `true`  |

**Why it works:** if there's exactly one drop, start reading right after it. You get once around the circle without meeting another drop, so you've read the numbers in sorted order, and `nums` is a rotation of that. If there's no drop at all, all numbers are equal, because you can't go up and still end where you started. And if there are two or more drops, a starting point can only hide one of them, between the end and the start, so no rotation is sorted.

**Time:** O(n), with one comparison per number. **Space:** O(1).

### Pitfalls

> [!WARNING]
> Don't forget to compare the last number with the first one. Without that step, `[2, 1, 3, 4]` has only one drop, and you'd return `true`.

- **Counting equal neighbours as drops:** use `>`, not `>=`. With `>=`, `[1, 1, 1]` has three drops and gives `false`.
- **Asking for exactly one drop:** if all numbers are equal, or if there's only one number, there's no drop at all. So check for `drops <= 1`.

### Interview follow-ups

- **What if you only have to check whether the array is sorted?** Leave out the step from the last number to the first, and return `false` at the first drop. That's still O(n), but it can stop early.
- **Where does the sorted order start?** Right after the drop, and that's where the smallest number is. If you already know that the array is a rotated sorted array and all numbers are different, binary search finds this place in O(log n). That's LeetCode 153, "Find Minimum in Rotated Sorted Array", later in this sheet.
- **How many steps to the right does it take to sort the array?** One step moves the last number to the front. If the sorted order starts at index `s`, everything from there on has to go to the front, which takes n − `s` steps, or none if `s` is 0. For `[3, 4, 5, 1, 2]`, `s` is 3, so it takes two. LeetCode 2855 asks for this.
- **What if it may also be sorted in decreasing order?** Count the rises in the same way. If there's at most one, it's a rotated array in decreasing order.
- **Can you do it faster than O(n)?** No. A number in the wrong place could be anywhere, so you have to look at all of them.

## Approach (C++)

- For the plain question, the library has `is_sorted(nums.begin(), nums.end())`.

## Approach (Python)

- `nums[-1]` is the last number, so you can compare each number with the one **before** it, and the circle needs no `%`: `sum(nums[i - 1] > nums[i] for i in range(len(nums))) <= 1`.

## Approach (JavaScript)

- If you forget the `% n`, the last comparison is with `undefined`, which is always false. You won't get an error, just a wrong answer for arrays like `[2, 1, 3, 4]`.

## Solution

Time: O(n)
Space: O(1)

```cpp
class Solution {
public:
    bool check(vector<int>& nums) {
        int n = nums.size(), drops = 0;
        for (int i = 0; i < n; i++) {
            if (nums[i] > nums[(i + 1) % n]) drops++;  // after the last number comes the first
        }
        return drops <= 1;
    }
};
```

```java
class Solution {
    public boolean check(int[] nums) {
        int n = nums.length, drops = 0;
        for (int i = 0; i < n; i++) {
            if (nums[i] > nums[(i + 1) % n]) drops++; // after the last number comes the first
        }
        return drops <= 1;
    }
}
```

```python
class Solution:
    def check(self, nums: list[int]) -> bool:
        n = len(nums)
        drops = 0
        for i in range(n):
            if nums[i] > nums[(i + 1) % n]:  # after the last number comes the first
                drops += 1
        return drops <= 1
```

```javascript
var check = function (nums) {
  const n = nums.length;
  let drops = 0;
  for (let i = 0; i < n; i++) {
    if (nums[i] > nums[(i + 1) % n]) drops++; // after the last number comes the first
  }
  return drops <= 1;
};
```
