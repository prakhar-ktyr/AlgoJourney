---
tutorials:
  - dsa/dsa-two-pointers
  - dsa/dsa-array-operations
  - dsa/dsa-time-complexity
---

## Overview

`nums` is sorted, so equal numbers stand next to each other. Bring the different (**distinct**) numbers to the front of the array, each one once and in the same order, and return how many there are. The task calls this number `k`.

You work **in place**, so the numbers have to be in `nums` itself, not in a new array. Only the first `k` places are checked. It doesn't matter what's in the places after them, and the array doesn't have to get shorter.

For `[0, 0, 1, 1, 1, 2, 2, 3, 3, 4]`, there are five different numbers. Return 5, and `nums` has to start with 0, 1, 2, 3, 4.

There can be 30,000 numbers. If you delete the duplicates one by one, every deletion moves all the numbers after it, which can add up to hundreds of millions of moves. So aim for O(n).

## Concepts

- **Sorted means grouped:** all copies of a number are neighbours. To find out whether a number is new, compare it with the last one you kept.
- **Two pointers, one reading and one writing:** the first index goes over every number, and the second one marks the place where the next different number goes.
- **In place:** change the array itself and use only a few extra variables, no second array.

## Approach

:::details Hint 1
The array is sorted. Where can the copies of a number be?
:::

:::details Hint 2
Suppose the front of the array already holds the numbers you want to keep. How do you decide whether the next number has to join them?
:::

:::details Hint 3
Deleting is slow, because everything behind the gap has to move. Do you need to delete anything at all?
:::

The first idea may be a set, because it keeps each number only once. That works, but it needs O(n) extra space, and it doesn't use the fact that the array is sorted.

Deleting the duplicates from the array needs no extra space, but it's slow: every deletion moves all the later numbers one place to the left, so it's O(n²).

Turn the question around. Don't ask which numbers have to go, but which ones **stay**, and collect those at the front. The places at the front are free to use, because you've already read the numbers in them.

You need to know only one thing: how many numbers you've kept so far. Call it `k`. They're in the places 0 to `k - 1`, so `nums[k - 1]` is the last one you kept, and `k` is the place for the next one.

### Two Pointers

1. The first number always stays, so start with `k = 1`.
2. Let `i` go from 1 to n − 1. If `nums[i]` is different from `nums[k - 1]`, it's a new number: set `nums[k] = nums[i]` and add 1 to `k`. If it's the same, it's a duplicate, so skip it.
3. Return `k`.

Dry run on `[0, 0, 1, 1, 1, 2, 2, 3, 3, 4]`:

| `i` | `nums[i]` | Last one kept | What to do          | Kept so far       |
| --- | --------- | ------------- | ------------------- | ----------------- |
| 1   | 0         | 0             | skip it             | `[0]`             |
| 2   | 1         | 0             | write it to index 1 | `[0, 1]`          |
| 3   | 1         | 1             | skip it             | `[0, 1]`          |
| 4   | 1         | 1             | skip it             | `[0, 1]`          |
| 5   | 2         | 1             | write it to index 2 | `[0, 1, 2]`       |
| 6   | 2         | 2             | skip it             | `[0, 1, 2]`       |
| 7   | 3         | 2             | write it to index 3 | `[0, 1, 2, 3]`    |
| 8   | 3         | 3             | skip it             | `[0, 1, 2, 3]`    |
| 9   | 4         | 3             | write it to index 4 | `[0, 1, 2, 3, 4]` |

At the end, the whole array is `[0, 1, 2, 3, 4, 2, 2, 3, 3, 4]`. The last five numbers are leftovers that nobody looks at.

**Why it works:** the array is sorted, so a number that's different from the last one you kept is larger than all the ones you kept, and it can't be there yet. And `k` never gets ahead of `i`, so you only overwrite numbers that you've already read.

**Time:** O(n), because `i` goes over the array once. **Space:** O(1).

### Pitfalls

> [!WARNING]
> Return **how many** numbers you kept, not the index of the last one. Some versions let the writing index point at the last number that was kept, starting at 0. Then the answer is that index plus 1.

- **Building a new array:** LeetCode looks at `nums` itself. A new array with the right numbers doesn't count, even if `k` is right.
- **Deleting while you go forward:** after a deletion, the next number moves into the gap, and the loop steps right over it. `[0, 0, 0, 1]` ends up as `[0, 0, 1]`.

### Interview follow-ups

- **What if every number may stay up to twice?** That's LeetCode 80. Compare with the number two places back in the part you kept: a number stays if `k < 2` or if it's different from `nums[k - 2]`. `[1, 1, 1, 2, 2, 3]` becomes `[1, 1, 2, 2, 3]`. For up to m copies, use `nums[k - m]`. Don't use `nums[i - 2]` for this, because it may have been overwritten already.
- **What if the array isn't sorted?** Then a copy can be anywhere, and comparing with the last number isn't enough. Remember the numbers you've seen in a hash set, which takes O(n) time and O(n) space. Or sort first, which takes O(n log n) but loses the original order.
- **What if there are only a few different numbers in a huge array?** Use binary search to jump to the first number that's larger than the current one. With d different numbers, that takes O(d log n).
- **Which other problems use a reading and a writing index?** "Move Zeros to end", soon in this sheet, keeps everything that isn't 0 and then fills the rest with zeros. LeetCode 27, "Remove Element", keeps everything that's different from a given value. Only the test for what stays changes.
- **How does it work for a sorted linked list?** There you don't have to move anything. As long as the next node holds the same value, skip it by changing one link. That's LeetCode 83.

## Approach (C++)

- The library function `unique` does exactly this, so `return unique(nums.begin(), nums.end()) - nums.begin();` is a complete solution. In an interview, be ready to write the loop yourself.

## Approach (Java)

- An array in Java can't change its length. That's why the task asks for `k` and ignores the places after it.

## Approach (Python)

- `nums = sorted(set(nums))` only makes your own variable point to a new list, and LeetCode's list stays as it was. `nums[:] = sorted(set(nums))` does change it, but it needs O(n) extra space and an unnecessary sort.

## Approach (JavaScript)

- `nums = [...new Set(nums)]` only makes your own variable point to a new array, and LeetCode's array stays as it was.
- `nums.splice(i, 1)` deletes a number, but it moves all the later ones, so a loop with `splice` is O(n²).

## Solution

Time: O(n)
Space: O(1)

```cpp
class Solution {
public:
    int removeDuplicates(vector<int>& nums) {
        int k = 1;  // how many numbers are kept; they're in nums[0..k - 1]
        for (int i = 1; i < (int)nums.size(); i++) {
            if (nums[i] != nums[k - 1]) {  // different from the last one kept
                nums[k] = nums[i];
                k++;
            }
        }
        return k;
    }
};
```

```java
class Solution {
    public int removeDuplicates(int[] nums) {
        int k = 1; // how many numbers are kept; they're in nums[0..k - 1]
        for (int i = 1; i < nums.length; i++) {
            if (nums[i] != nums[k - 1]) { // different from the last one kept
                nums[k] = nums[i];
                k++;
            }
        }
        return k;
    }
}
```

```python
class Solution:
    def removeDuplicates(self, nums: list[int]) -> int:
        k = 1  # how many numbers are kept; they're in nums[0..k - 1]
        for i in range(1, len(nums)):
            if nums[i] != nums[k - 1]:  # different from the last one kept
                nums[k] = nums[i]
                k += 1
        return k
```

```javascript
var removeDuplicates = function (nums) {
  let k = 1; // how many numbers are kept; they're in nums[0..k - 1]
  for (let i = 1; i < nums.length; i++) {
    if (nums[i] !== nums[k - 1]) {
      // different from the last one kept
      nums[k] = nums[i];
      k++;
    }
  }
  return k;
};
```
