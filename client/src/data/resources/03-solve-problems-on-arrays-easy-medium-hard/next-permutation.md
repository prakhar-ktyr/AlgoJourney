---
tutorials:
  - dsa/dsa-two-pointers
  - dsa/dsa-backtracking
  - dsa/dsa-time-complexity
---

## Overview

A **permutation** of an array is one of the orders in which you can write its numbers. Imagine a list of all of them, sorted like the words in a dictionary. For the numbers 1, 2 and 3, it looks like this:

`[1, 2, 3]`, `[1, 3, 2]`, `[2, 1, 3]`, `[2, 3, 1]`, `[3, 1, 2]`, `[3, 2, 1]`

`nums` is somewhere in such a list. Change it into the permutation that comes next. If it's already the last one, go back to the first one, which has its numbers in ascending order.

- `[1, 2, 3]` becomes `[1, 3, 2]`.
- `[3, 2, 1]` is the last one, so it becomes `[1, 2, 3]`.
- `[1, 1, 5]` becomes `[1, 5, 1]`. As you see, some of the numbers can be equal.

You have to change the array **in place** and use only O(1) extra space. There can be 100 numbers. If they're all different, the number of permutations has 158 digits, so you can't go through a list of them.

## Concepts

- **Dictionary order:** to compare two arrays, look for the first place where they're different. The array with the smaller number there comes first. What comes after that place doesn't matter. So `[1, 3, 2]` comes before `[2, 1, 3]`.
- **Digits of a number:** if the numbers are single digits, you can read the array as one large number. 132 is smaller than 213, so the order is the same. The next permutation is then the next larger number with the same digits.
- **Reversing a part of an array:** swap its first and its last number, then the next two towards the middle, and so on, as in [Reverse an array](/dsa-sheet/problem/reverse-an-array).

## Approach

:::details Hint 1
Try it by hand first. What's the next larger number that has the same digits as 13542? Which digits stay where they are?
:::

:::details Hint 2
Look at the last three digits, 5, 4 and 2. Why can't you get a larger number by moving only these three around?
:::

:::details Hint 3
So the 3 has to be replaced with a larger digit. Which one do you take? And in which order do the others follow, if the number should be as small as possible?
:::

The brute force creates all the permutations, sorts them, and looks for `nums`. Even with 12 numbers, that's 479 million permutations.

You want the smallest possible step forward. The places at the front count the most, so leave them alone for as long as you can, and look for a change near the end. Take `[2, 1, 5, 4, 3, 0, 0]`:

- **Where does the change start?** The last five numbers, 5, 4, 3, 0 and 0, are in descending order. That's the largest order they can have, so moving only them around doesn't help. The number before them has to change. That's the 1, the first number from the right that's smaller than the number after it.
- **What takes its place?** It has to be larger than 1, but no larger than necessary. Of the five numbers after it, that's the 3. Swap the 1 and the 3, and you get `[2, 3, 5, 4, 1, 0, 0]`.
- **What about the rest?** With the 3 in this place, the array already comes later in the list, no matter what follows. So make the rest as small as possible, which means ascending order. It's still in descending order, so you don't have to sort it. Just reverse it: `[2, 3, 0, 0, 1, 4, 5]`.

### Find, Swap, Reverse

1. Go from right to left until you find an index `i` with `nums[i] < nums[i + 1]`. Everything after `i` is in descending order.
2. If you find one, go from right to left again until you get to the first number that's larger than `nums[i]`. Swap the two.
3. Reverse everything after index `i`. If there's no `i` at all, the whole array is in descending order. Then `nums` is the last permutation, and reversing the whole array gives you the first one.

Dry run on `[2, 1, 5, 4, 3, 0, 0]`:

| Step                                                              | Array                   |
| ----------------------------------------------------------------- | ----------------------- |
| 1 is smaller than 5, so `i = 1`                                   | `[2, 1, 5, 4, 3, 0, 0]` |
| From the right, 3 is the first number larger than 1, so swap them | `[2, 3, 5, 4, 1, 0, 0]` |
| Reverse everything after index 1                                  | `[2, 3, 0, 0, 1, 4, 5]` |

**Why it works:** three things may not be obvious.

- **Is the first larger number from the right the best one to swap?** Yes. The part after `i` is in descending order, so from the right, the numbers only get larger. The first one that's larger than `nums[i]` is the smallest of the larger ones.
- **Is the rest still in descending order after the swap?** Yes. The old `nums[i]` goes to a place where the numbers on its left are larger, and the ones on its right aren't.
- **Is there really no permutation in between?** A later one can't have its first difference after `i`, because the part after `i` was already in its largest order. If the first difference is at `i`, the smallest possible number there is the one you took, and the smallest order after it is ascending. If it's even further to the left, the permutation comes later still.

**Time:** O(n). The two searches and the reversal each go over the array at most once. **Space:** O(1).

### Pitfalls

> [!WARNING]
> Be careful when numbers are equal. The number that you swap with `nums[i]` has to be larger, not just as large. If you accept an equal one, `[1, 5, 1]` turns into `[1, 1, 5]`, and that's a step backwards. The right answer is `[5, 1, 1]`.

- **Forgetting the last permutation:** if there's no `i`, your loop ends at −1. Don't swap anything then, because there's no `nums[-1]`.
- **Swapping with the number right after `i`:** that's the largest one of the rest, not the smallest one that's larger. For `[1, 3, 2]`, you'd get `[3, 2, 1]` instead of `[2, 1, 3]`.

### Interview follow-ups

- **How do you find the previous permutation?** Turn both comparisons around. From the right, find the first number that's larger than the number after it. Swap it with the first number from the right that's smaller. Then reverse the rest.
- **How do you find the next larger number with the same digits?** Do the same with the digits of the number. The only difference is the end: if there's no `i`, there's no larger number, and you return −1. That's LeetCode 556.
- **Can you use it to list all the permutations?** Yes. Sort the array, and go to the next permutation until you're back at the start. That works with equal numbers too, and you don't get duplicates: `[1, 1, 2, 3]` gives you 12 different permutations. The other common way is backtracking, as in LeetCode 46 and 47.
- **How do you find the k-th permutation?** You don't have to take k steps. With n different numbers, there are (n − 1)! permutations for each first number. So a division tells you the first number. The same works for the second one, and so on. That's LeetCode 60.

## Approach (C++)

- `next_permutation(nums.begin(), nums.end())` from `<algorithm>` does exactly this. It returns `false` when it goes back to the first permutation. There's a `prev_permutation` too.

## Approach (Python)

- `nums[-1]` isn't an error in Python. It's the last number. So if you forget the case without an `i`, you get a wrong answer and no warning: `[3, 2, 1]` becomes `[2, 1, 3]`.
- `nums[i + 1:] = nums[i + 1:][::-1]` reverses the rest in one line, but it needs O(n) extra space for the copies.

## Solution

Time: O(n)
Space: O(1)

```cpp
class Solution {
public:
    void nextPermutation(vector<int>& nums) {
        int i = (int)nums.size() - 2;
        while (i >= 0 && nums[i] >= nums[i + 1]) i--;  // the rest is in descending order
        if (i >= 0) {
            int j = (int)nums.size() - 1;
            while (nums[j] <= nums[i]) j--;  // the smallest number that's larger than nums[i]
            swap(nums[i], nums[j]);
        }
        reverse(nums.begin() + (i + 1), nums.end());
    }
};
```

```java
class Solution {
    public void nextPermutation(int[] nums) {
        int i = nums.length - 2;
        while (i >= 0 && nums[i] >= nums[i + 1]) i--; // the rest is in descending order
        if (i >= 0) {
            int j = nums.length - 1;
            while (nums[j] <= nums[i]) j--; // the smallest number that's larger than nums[i]
            swap(nums, i, j);
        }
        for (int left = i + 1, right = nums.length - 1; left < right; left++, right--) {
            swap(nums, left, right); // reverse the rest
        }
    }

    private void swap(int[] nums, int a, int b) {
        int temp = nums[a];
        nums[a] = nums[b];
        nums[b] = temp;
    }
}
```

```python
class Solution:
    def nextPermutation(self, nums: list[int]) -> None:
        i = len(nums) - 2
        while i >= 0 and nums[i] >= nums[i + 1]:
            i -= 1  # the rest is in descending order
        if i >= 0:
            j = len(nums) - 1
            while nums[j] <= nums[i]:
                j -= 1  # looking for the smallest number that's larger than nums[i]
            nums[i], nums[j] = nums[j], nums[i]
        left, right = i + 1, len(nums) - 1
        while left < right:  # reverse the rest
            nums[left], nums[right] = nums[right], nums[left]
            left += 1
            right -= 1
```

```javascript
var nextPermutation = function (nums) {
  const swap = (a, b) => ([nums[a], nums[b]] = [nums[b], nums[a]]);
  let i = nums.length - 2;
  while (i >= 0 && nums[i] >= nums[i + 1]) i--; // the rest is in descending order
  if (i >= 0) {
    let j = nums.length - 1;
    while (nums[j] <= nums[i]) j--; // the smallest number that's larger than nums[i]
    swap(i, j);
  }
  for (let left = i + 1, right = nums.length - 1; left < right; left++, right--) {
    swap(left, right); // reverse the rest
  }
};
```
