---
tutorials:
  - dsa/dsa-array-operations
  - dsa/dsa-two-pointers
  - dsa/dsa-time-complexity
---

## Overview

Rotate `nums` to the **right** by `k` steps. In one step, every number moves one place to the right, and the last one comes back at the front.

For `nums = [1, 2, 3, 4, 5, 6, 7]` and `k = 3`:

| After  | Array                   |
| ------ | ----------------------- |
| step 1 | `[7, 1, 2, 3, 4, 5, 6]` |
| step 2 | `[6, 7, 1, 2, 3, 4, 5]` |
| step 3 | `[5, 6, 7, 1, 2, 3, 4]` |

Compare the last line with the original array. The last 3 numbers, 5, 6 and 7, are now at the front, and the other four come after them. Both groups are still in their old order. That's what a rotation by `k` does: it moves the **last `k` numbers to the front**.

You have to change `nums` itself, because `rotate` returns nothing. `k` can be larger than the number of items: `nums = [1, 2]` with `k = 3` is allowed.

With up to 100,000 numbers and up to 100,000 steps, moving everything one place at a time would be up to 10 billion moves. So find the final position of each number directly.

> [!NOTE]
> This is LeetCode 189, the problem that the sheet links to. The sheet's title says left, but LeetCode rotates to the right. Rotating to the left by d places is the first of the interview follow-ups below.

## Concepts

- **`%` (modulo):** the remainder of a division. `(i + k) % n` goes `k` places further than `i` and continues at index 0 when it passes the end.
- **Reversing in place:** swap the two ends and move towards the middle, as in [Reverse an array](/dsa-sheet/problem/reverse-an-array). You need it for any part of the array, not only for the whole one.
- **In place:** change the array itself and use only a few extra variables, no second array.

## Approach

:::details Hint 1
What does the array look like after n steps, when there are n numbers? And after n + 2 steps?
:::

:::details Hint 2
Where does the number at index `i` end up after all `k` steps? If you had a second array, could you put it there right away?
:::

:::details Hint 3
For O(1) extra space: the last `k` numbers have to come to the front. Which simple operation on the whole array brings them there, even if their order is wrong at first?
:::

The brute force does what the problem says: rotate by one place, as in the [previous problem](/dsa-sheet/problem/left-rotate-an-array-by-one-place), and repeat that `k` times. That's O(n · k), up to 10 billion moves.

A first observation makes `k` smaller. After n steps, every number has gone around once and is back where it started. So only the remainder counts: rotating 7 numbers by 10 steps is the same as rotating them by 3. Start every solution with `k = k % n`.

The second observation removes the repetition. You know where each number ends up: the one at index `i` moves to index `i + k`, and if that's past the end, it continues from the front. In code, that's `(i + k) % n`.

### Extra Array

1. Replace `k` with `k % n`.
2. Make a new array `rotated` of size n. For every index `i`, set `rotated[(i + k) % n] = nums[i]`.
3. Copy `rotated` back into `nums`.

For `[1, 2, 3, 4, 5, 6, 7]` and `k = 3`, the 1 goes from index 0 to index 3, and the 5 goes from index 4 to (4 + 3) % 7 = 0.

You need the second array because you can't put a number straight into its new place in `nums`. The number there hasn't been moved yet, and you'd lose it.

**Time:** O(n), one pass to fill the new array and one to copy it back. **Space:** O(n) for the new array.

### Three Reversals

To do without the second array, look at the two groups again. The last `k` numbers have to come to the front, and the others go behind them. Reversing the whole array does exactly that. The only problem is that each group is now backwards:

```text
original           1 2 3 4 | 5 6 7
reverse all        7 6 5 | 4 3 2 1    the groups are in the right places, but backwards
reverse group 1    5 6 7 | 4 3 2 1
reverse group 2    5 6 7 | 1 2 3 4    done
```

A group that's backwards is easy to repair: reverse it once more.

1. Replace `k` with `k % n`.
2. Reverse the whole array.
3. Reverse the first `k` numbers, the indexes 0 to k − 1.
4. Reverse the rest, the indexes `k` to n − 1.

**Why it works:** the first reversal swaps the two groups and turns each of them around. The second and the third turn each group back, without moving any number from one group to the other. Two reversals cancel out, so the order inside each group is the original one.

**Time:** O(n). Every number takes part in at most two swaps, one in the first reversal and one in the second or third. **Space:** O(1).

### Pitfalls

> [!WARNING]
> `k` can be larger than n. Without `k = k % n`, `nums = [1, 2]` with `k = 3` makes you reverse "the first 3 numbers" of an array with 2, which reads and writes outside the array.

- **Rotating the wrong way:** for a right rotation, the first group has `k` numbers after the big reversal. If you use n − k there, you rotate to the left instead. Check it on a small example.
- **Mixing up counts and indexes:** the first `k` numbers end at index k − 1, not at `k`.
- **Assigning a new array to `nums`:** in Java, Python and JavaScript, that only makes your own variable point to another array. LeetCode looks at the original one.

### Interview follow-ups

- **How do you rotate to the left by d places, as in the sheet's title?** The first d numbers go to the back. Use the same three reversals in a different order: reverse the first d numbers, reverse the rest, then reverse the whole array. For `[1, 2, 3, 4, 5, 6, 7]` and d = 2, you get `[2, 1, 3, 4, 5, 6, 7]`, `[2, 1, 7, 6, 5, 4, 3]` and `[3, 4, 5, 6, 7, 1, 2]`. Take d % n first here too. Or use what you have: d places to the left is the same as n − d places to the right.
- **Can you do it in O(1) space and move every number only once?** Yes, with **cyclic replacements**. Pick up the number at index 0, put it into its final place, `k` further on, and pick up the number that was there. Put that one into its final place, and so on, until you're back at index 0. If n and `k` have a common divisor larger than 1, you come back before you've moved all the numbers, so start again at index 1, and continue until you've moved n numbers. With 6 numbers and `k = 2`, there are two rounds: one over the even indexes and one over the odd ones. In general, there are gcd(n, k) rounds. It's O(n) time and O(1) space like the reversals, but it's easier to get wrong.
- **Which version would you choose?** The reversals. They need no extra memory, and there's only one helper to get right. The extra array is fine when memory doesn't matter, and it's the easiest one to explain.
- **What if the array is rotated often, but rarely read?** Don't move anything. Add up the steps and remember where the array starts, or do a single rotation by the total, modulo n, before the next read.
- **How do you rotate a linked list?** You only change links: connect the last node to the first, so that the list is a ring, then cut it after n − k nodes, counted from the old first node. That's LeetCode 61, "Rotate List".

## Approach (C++)

- The library can do it in one line: `std::rotate(nums.begin(), nums.end() - k, nums.end());`, after `k %= nums.size();`. The second argument is the number that comes to the front. You need the `std::` because your own method is called `rotate` too and hides the library's function.
- The end of a range isn't part of it, here and everywhere in the library. So `reverse(nums.begin(), nums.begin() + k)` reverses the indexes 0 to k − 1, which are the first `k` numbers.

## Approach (Java)

- There's no library call that reverses an `int[]`, so write the helper yourself.
- `System.arraycopy(rotated, 0, nums, 0, n)` copies the new array back.

## Approach (Python)

- `nums[:] = nums[-k:] + nums[:-k]` does it in one line after `k %= len(nums)`, with O(n) extra space. `nums[:] =` changes the list that LeetCode looks at. `nums = …` only makes your own variable point to a new list.

## Approach (JavaScript)

- `nums.unshift(...nums.splice(nums.length - k))` does it in one line, after `k %= nums.length`: `splice` cuts off the last `k` numbers, and `unshift` puts them in front.

## Complexity

| Approach        | Time | Space | When to use                                   |
| --------------- | ---- | ----- | --------------------------------------------- |
| Extra Array     | O(n) | O(n)  | To explain the idea, or if memory is no issue |
| Three Reversals | O(n) | O(1)  | In an interview, when they ask for O(1) space |

## Solution: Extra Array

Time: O(n)
Space: O(n)

```cpp
class Solution {
public:
    void rotate(vector<int>& nums, int k) {
        int n = nums.size();
        k %= n;  // n steps change nothing
        vector<int> rotated(n);
        for (int i = 0; i < n; i++) {
            rotated[(i + k) % n] = nums[i];  // k places further, around the end
        }
        nums = rotated;
    }
};
```

```java
class Solution {
    public void rotate(int[] nums, int k) {
        int n = nums.length;
        k %= n; // n steps change nothing
        int[] rotated = new int[n];
        for (int i = 0; i < n; i++) {
            rotated[(i + k) % n] = nums[i]; // k places further, around the end
        }
        System.arraycopy(rotated, 0, nums, 0, n);
    }
}
```

```python
class Solution:
    def rotate(self, nums: list[int], k: int) -> None:
        n = len(nums)
        k %= n  # n steps change nothing
        rotated = [0] * n
        for i in range(n):
            rotated[(i + k) % n] = nums[i]  # k places further, around the end
        nums[:] = rotated
```

```javascript
var rotate = function (nums, k) {
  const n = nums.length;
  k %= n; // n steps change nothing
  const rotated = new Array(n);
  for (let i = 0; i < n; i++) {
    rotated[(i + k) % n] = nums[i]; // k places further, around the end
  }
  for (let i = 0; i < n; i++) nums[i] = rotated[i];
};
```

## Solution: Three Reversals

Time: O(n)
Space: O(1)

```cpp
class Solution {
public:
    void rotate(vector<int>& nums, int k) {
        k %= nums.size();  // n steps change nothing
        reverse(nums.begin(), nums.end());  // the last k numbers are now in front, backwards
        reverse(nums.begin(), nums.begin() + k);  // turn them around
        reverse(nums.begin() + k, nums.end());  // turn the others around
    }
};
```

```java
class Solution {
    public void rotate(int[] nums, int k) {
        int n = nums.length;
        k %= n; // n steps change nothing
        reverse(nums, 0, n - 1); // the last k numbers are now in front, backwards
        reverse(nums, 0, k - 1); // turn them around
        reverse(nums, k, n - 1); // turn the others around
    }

    // reverses the numbers from index left to index right
    private void reverse(int[] nums, int left, int right) {
        while (left < right) {
            int temp = nums[left];
            nums[left] = nums[right];
            nums[right] = temp;
            left++;
            right--;
        }
    }
}
```

```python
class Solution:
    def rotate(self, nums: list[int], k: int) -> None:
        def reverse(left: int, right: int) -> None:
            """Reverses the numbers from index left to index right."""
            while left < right:
                nums[left], nums[right] = nums[right], nums[left]
                left += 1
                right -= 1

        n = len(nums)
        k %= n  # n steps change nothing
        reverse(0, n - 1)  # the last k numbers are now in front, backwards
        reverse(0, k - 1)  # turn them around
        reverse(k, n - 1)  # turn the others around
```

```javascript
var rotate = function (nums, k) {
  // reverses the numbers from index left to index right
  const reverse = (left, right) => {
    while (left < right) {
      [nums[left], nums[right]] = [nums[right], nums[left]];
      left++;
      right--;
    }
  };

  const n = nums.length;
  k %= n; // n steps change nothing
  reverse(0, n - 1); // the last k numbers are now in front, backwards
  reverse(0, k - 1); // turn them around
  reverse(k, n - 1); // turn the others around
};
```
