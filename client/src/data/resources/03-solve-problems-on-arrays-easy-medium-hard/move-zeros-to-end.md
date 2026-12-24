---
tutorials:
  - dsa/dsa-two-pointers
  - dsa/dsa-array-problems
  - dsa/dsa-time-complexity
---

## Overview

Move all the zeros in `nums` to the end. The other numbers have to stay in the same order. You work **in place**, without a copy of the array, and return nothing.

`[0, 1, 0, 3, 12]` becomes `[1, 3, 12, 0, 0]`: 1, 3 and 12 are still in this order, and the two zeros come after them. `[12, 3, 1, 0, 0]` would be wrong, because the order has changed.

## Concepts

- **Two pointers, one reading and one writing:** the first index goes over every number, and the second one marks the place where the next number that you want to keep in front goes. You know this from [Remove duplicates](/dsa-sheet/problem/remove-duplicates-from-sorted-array).
- **In place:** change the array itself and use only a few extra variables, no second array.
- **Swap:** let two items change places.

## Approach

:::details Hint 1
Forget the zeros for a moment. Which numbers end up at the front of the array, and in which order?
:::

:::details Hint 2
You go through the array from left to right and have found `k` numbers so far that aren't zero. Where does the next one belong?
:::

:::details Hint 3
Something is in that place already. What is it, and where would you like to have it?
:::

With a second array, this is easy: copy all the numbers that aren't zero, and fill the rest with zeros. But that's the copy the problem doesn't allow.

You can do the same thing inside the array. Don't push the zeros to the back. Bring the **other numbers** to the front instead. Go through the array and count in `k` how many numbers that aren't zero you've found. The next one belongs at index `k`, right after the ones you already have. When you're through, the first `k` places are right, and a second loop fills the rest with zeros.

That's already O(n) time and O(1) space. But look at what's at index `k` when you write to it. All the numbers that aren't zero have moved to the front, so between them and your current position there's nothing left but zeros. Don't overwrite the zero at index `k`, then. **Swap** it with the number, and it moves back on its own. The second loop isn't needed any more.

### Two Pointers

1. Start with `k = 0`. That's how many numbers you've placed so far, and also the index for the next one.
2. Let `i` go over every index from left to right. If `nums[i]` isn't 0, swap `nums[k]` and `nums[i]`, and add 1 to `k`. If it's 0, go on.

Dry run on `[0, 1, 0, 3, 12]`:

| `i` | `nums[i]` | What to do        | Array              | `k` afterwards |
| --- | --------- | ----------------- | ------------------ | -------------- |
| 0   | 0         | go on             | `[0, 1, 0, 3, 12]` | 0              |
| 1   | 1         | swap with index 0 | `[1, 0, 0, 3, 12]` | 1              |
| 2   | 0         | go on             | `[1, 0, 0, 3, 12]` | 1              |
| 3   | 3         | swap with index 1 | `[1, 3, 0, 0, 12]` | 2              |
| 4   | 12        | swap with index 2 | `[1, 3, 12, 0, 0]` | 3              |

**Why it works:** at any moment, the array has three parts:

- the indexes 0 to k − 1 hold the numbers that aren't zero, in their old order
- the indexes `k` to i − 1 hold only zeros
- everything from index `i` on hasn't been looked at yet

A swap adds the next number to the end of the first part, and it puts a zero at the end of the second part. When `i` reaches the end, the third part is empty, and the array is done. If there hasn't been a zero yet, `k` equals `i`, and the number is swapped with itself, which changes nothing.

**Time:** O(n), because `i` goes over the array once, with at most one swap per number. **Space:** O(1).

### Pitfalls

> [!WARNING]
> Don't swap the zeros with numbers from the end of the array. `[0, 1, 0, 3, 12]` would turn into `[12, 1, 3, 0, 0]`. The zeros are in the right places, but the other numbers have lost their order.

- **Deleting zeros during the loop:** when you remove an item, the next one moves into its place, and the loop steps right over it. `[0, 0, 1]` ends up as `[0, 1, 0]`. Each deletion also moves all the later numbers, so it's O(n²).
- **Overwriting without filling up:** if you write `nums[k] = nums[i]` instead of swapping, you need the second loop that writes the zeros. Without it, you get `[1, 3, 12, 3, 12]`.
- **Adding 1 to `k` for zeros too:** then `k` is always equal to `i`, and nothing ever moves.

### Interview follow-ups

- **Can you keep the number of operations as small as possible?** That's LeetCode's own follow-up. Count how often each version writes to the array. The version with two loops always writes n times. The one with swaps leaves the numbers before the first zero alone, if you skip the swaps where `i` equals `k`, and it writes twice for every other number that isn't zero. For 999 zeros and then a 1, that's 2 writes instead of 1,000. But for one zero and then 999 other numbers, it's 1,998 against 1,000. So swapping pays off when there are many zeros. Both versions are O(n).
- **What if the order of the other numbers doesn't matter?** Then the swap from the warning above is fine: one pointer looks for zeros from the left, another one looks for other numbers from the right, and they swap until they meet. That needs at most one swap per zero.
- **How do you move the zeros to the front?** Do the same from right to left. `k` starts at the last index and goes down. `[0, 1, 0, 3, 12]` becomes `[0, 0, 1, 3, 12]`.
- **Does this also work for "even numbers first, then the odd ones, both in their old order"?** No. The even numbers would be fine, but the swaps mix up the odd ones: `[1, 3, 2]` turns into `[2, 3, 1]`. It works here only because all zeros are the same, so you can't tell when their order changes. For two groups that both have to keep their order, use a second array.
- **Which other problems work like this?** LeetCode 27, "Remove Element", collects everything that's different from a given value. "Sort an array of 0's 1's and 2's", later in this sheet, extends the idea to three groups.

## Approach (C++)

- `stable_partition(nums.begin(), nums.end(), [](int x) { return x != 0; });` does the whole job, and it keeps the order in both groups. It may use extra memory for that.
- `fill(remove(nums.begin(), nums.end(), 0), nums.end(), 0);` is the version with two loops: `remove` brings the other numbers to the front and returns the place where they end.

## Approach (Python)

- `nums.sort(key=lambda x: x == 0)` works too. The key is `False` for the other numbers and `True` for zeros, `False` comes first, and Python's sort keeps the order of equal keys. But it's a sort, so it's O(n log n) in general, and it needs extra memory.

## Approach (JavaScript)

- Swap with `[nums[k], nums[i]] = [nums[i], nums[k]]`. If the line before it has no semicolon at the end, JavaScript reads the `[` as a continuation of that line, and you get an error or a wrong result.

## Solution

Time: O(n)
Space: O(1)

```cpp
class Solution {
public:
    void moveZeroes(vector<int>& nums) {
        int k = 0;  // how many numbers are placed; also the index for the next one
        for (int i = 0; i < (int)nums.size(); i++) {
            if (nums[i] != 0) {
                swap(nums[k], nums[i]);  // the zero at index k moves back to index i
                k++;
            }
        }
    }
};
```

```java
class Solution {
    public void moveZeroes(int[] nums) {
        int k = 0; // how many numbers are placed; also the index for the next one
        for (int i = 0; i < nums.length; i++) {
            if (nums[i] != 0) {
                int temp = nums[k]; // swap: the zero at index k moves back to index i
                nums[k] = nums[i];
                nums[i] = temp;
                k++;
            }
        }
    }
}
```

```python
class Solution:
    def moveZeroes(self, nums: list[int]) -> None:
        k = 0  # how many numbers are placed; also the index for the next one
        for i in range(len(nums)):
            if nums[i] != 0:
                nums[k], nums[i] = nums[i], nums[k]  # the zero at index k moves back to index i
                k += 1
```

```javascript
var moveZeroes = function (nums) {
  let k = 0; // how many numbers are placed; also the index for the next one
  for (let i = 0; i < nums.length; i++) {
    if (nums[i] !== 0) {
      [nums[k], nums[i]] = [nums[i], nums[k]]; // the zero at index k moves back to index i
      k++;
    }
  }
};
```
