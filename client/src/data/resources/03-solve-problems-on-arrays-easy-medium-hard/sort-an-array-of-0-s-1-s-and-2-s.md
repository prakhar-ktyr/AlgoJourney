---
tutorials:
  - dsa/dsa-array-problems
  - dsa/dsa-counting-radix-sort
  - dsa/dsa-two-pointers
  - dsa/dsa-time-complexity
---

## Overview

`nums` holds only 0s, 1s and 2s. Sort it **in place**, so that all the 0s come first, then all the 1s, then all the 2s. You can't use the library's sort function. On LeetCode, the three numbers stand for colours, so the problem is called "Sort Colors" there.

For `[2, 0, 2, 1, 1, 0]`, the array becomes `[0, 0, 1, 1, 2, 2]`. You change the array itself and return nothing.

There are at most 300 numbers, so even a slow O(n²) sort would pass. LeetCode's follow-up asks for more: a single pass over the array, with only O(1) extra space.

## Concepts

- **In place:** you change the array you were given, and don't build a second one.
- **Counting:** when there are only a few different values, it's enough to know how often each one comes up.
- **Regions:** you can divide an array into parts with a few indexes, and say for each part what's in it. Every step of the algorithm keeps these statements true.

## Approach

:::details Hint 1
There are only three different values. What do you have to know about the array to write down the sorted version?
:::

:::details Hint 2
Now for a single pass: when you see a 0, you know which end of the array it belongs to. What about a 2? And what happens to the 1s if all the 0s and 2s are in the right place?
:::

:::details Hint 3
Keep one index for the place where the next 0 goes, and one for the place where the next 2 goes. A third index walks through the array and swaps.
:::

Sorting algorithms that compare the numbers with each other need at least O(n log n) time in the worst case. But here, you know something that makes it much easier: there are only three different values.

### Counting

If you know that the array has two 0s, two 1s and two 2s, you already know what the sorted array looks like.

1. Go through the array, and count the 0s, the 1s and the 2s.
2. Go through it again from the start, and write that many 0s, then the 1s, then the 2s.

**Time:** O(n), with one pass to count and one to write. **Space:** O(1), because it's three counters for any length of the array.

### Dutch National Flag

With a single pass, you have to put every number into place as soon as you see it. The 0s belong at the front and the 2s at the back. If both of these are right, the 1s are left in the middle, where they belong.

So build up the two groups from both ends. Three indexes, `low`, `mid` and `high`, divide the array into four regions:

| Part of the array               | What's in it               |
| ------------------------------- | -------------------------- |
| before `low`                    | only 0s                    |
| from `low` to just before `mid` | only 1s                    |
| from `mid` to `high`            | numbers you don't know yet |
| after `high`                    | only 2s                    |

At the start, you don't know any of the numbers, so `low` and `mid` are 0, and `high` is the last index. Each step looks at `nums[mid]`, the first number you don't know:

- **It's a 0:** swap it with `nums[low]`, and move both `low` and `mid` one place to the right.
- **It's a 1:** it's already in the right region. Move `mid` one place to the right.
- **It's a 2:** swap it with `nums[high]`, and move `high` one place to the left. Leave `mid` where it is, because the number that came from `high` is one you don't know yet.

Stop when `mid` has passed `high`. Then there are no unknown numbers left.

Dry run on `[2, 0, 2, 1, 1, 0]`:

| `low` | `mid` | `high` | `nums[mid]` | What to do               | Array afterwards     |
| ----- | ----- | ------ | ----------- | ------------------------ | -------------------- |
| 0     | 0     | 5      | 2           | swap the indexes 0 and 5 | `[0, 0, 2, 1, 1, 2]` |
| 0     | 0     | 4      | 0           | swap index 0 with itself | `[0, 0, 2, 1, 1, 2]` |
| 1     | 1     | 4      | 0           | swap index 1 with itself | `[0, 0, 2, 1, 1, 2]` |
| 2     | 2     | 4      | 2           | swap the indexes 2 and 4 | `[0, 0, 1, 1, 2, 2]` |
| 2     | 2     | 3      | 1           | only move `mid`          | `[0, 0, 1, 1, 2, 2]` |
| 2     | 3     | 3      | 1           | only move `mid`          | `[0, 0, 1, 1, 2, 2]` |

Now `mid` is 4 and `high` is 3, so you're done.

**Why it works:** every step keeps the four statements in the table of regions true. The interesting case is the 0. The number at `low` is the first of the 1s, so after the swap, this 1 is at `mid`, right behind the other 1s. That's why `mid` can move on. If there are no 1s yet, `low` and `mid` are the same place, and the 0 is swapped with itself.

**Time:** O(n). Every step makes the unknown region one number smaller, so there are exactly n steps. **Space:** O(1).

The name comes from the Dutch flag with its three stripes.

### Pitfalls

> [!WARNING]
> Don't move `mid` after a swap with `high`. The number that came from there can be a 0, and then it still has to go to the front. For `[1, 2, 0]`, you'd get `[1, 0, 2]`.

- **Stopping too early:** the loop runs while `mid <= high`. With `mid < high`, you never look at the last unknown number, and `[1, 0]` stays as it is.
- **Returning a new array:** LeetCode checks the array it gave you. If you build a sorted copy, you still have to write it back.

### Interview follow-ups

- **Which of the two would you choose?** Both take O(n) time and O(1) space. Counting is easier to get right. But it only works for plain numbers, because it throws them away and writes new ones. If the items are objects with a colour, you need the swaps, which move the objects themselves.
- **Do equal items stay in their order?** With plain numbers, nobody can tell. With objects, the Dutch National Flag method can change it. Take two different objects with the value 2, called `2a` and `2b`: `[2a, 2b, 0]` becomes `[0, 2b, 2a]`. If the order matters, copy the objects into a second array, first the 0s, then the 1s, then the 2s. That needs O(n) space.
- **What if there are only two values?** Then you only need `low`: go through the array and swap every 0 to the front. "[Move Zeros to end](/dsa-sheet/problem/move-zeros-to-end)" does the same with the numbers that aren't 0.
- **What if there are k values?** Counting still works, with k counters. That's O(n + k) time and O(k) space.
- **Where else do you need this?** In [quick sort](/dsa-sheet/problem/quick-sort), when many numbers are equal. The same three regions split the array into the numbers smaller than the pivot, equal to it, and larger than it. The equal ones are finished after one pass.
- **What if it's a linked list?** In a singly linked list, you can't walk back from the end. Instead, hang every node onto one of three lists, one for each value, and join the lists at the end. That's "Sort a LL of 0's 1's and 2's by changing links", later in the sheet.

## Approach (Java)

- Java has no built-in swap for two places in an `int[]`, so use a helper variable.

## Approach (Python)

- `nums = sorted(nums)` doesn't work, and not only because of the rule about sorting. It makes the name `nums` point to a new list, and the list that LeetCode checks stays the same. To replace the content, write `nums[:] = ...`.

## Approach (JavaScript)

- `[nums[low], nums[mid]] = [nums[mid], nums[low]]` swaps two numbers. The line before it has to end with a semicolon. Otherwise JavaScript reads the bracket as part of that line.

## Complexity

| Approach            | Time | Space | When to use                                      |
| ------------------- | ---- | ----- | ------------------------------------------------ |
| Counting            | O(n) | O(1)  | Plain numbers, and two passes are fine           |
| Dutch National Flag | O(n) | O(1)  | You need a single pass, or the items are objects |

## Solution: Counting

Time: O(n)
Space: O(1)

```cpp
class Solution {
public:
    void sortColors(vector<int>& nums) {
        int count[3] = {0, 0, 0};
        for (int number : nums) count[number]++;
        int i = 0;
        for (int value = 0; value < 3; value++) {
            for (int c = 0; c < count[value]; c++) nums[i++] = value;
        }
    }
};
```

```java
class Solution {
    public void sortColors(int[] nums) {
        int[] count = new int[3];
        for (int number : nums) count[number]++;
        int i = 0;
        for (int value = 0; value < 3; value++) {
            for (int c = 0; c < count[value]; c++) nums[i++] = value;
        }
    }
}
```

```python
class Solution:
    def sortColors(self, nums: list[int]) -> None:
        count = [0, 0, 0]
        for number in nums:
            count[number] += 1
        i = 0
        for value in range(3):
            for _ in range(count[value]):
                nums[i] = value
                i += 1
```

```javascript
var sortColors = function (nums) {
  const count = [0, 0, 0];
  for (const number of nums) count[number]++;
  let i = 0;
  for (let value = 0; value < 3; value++) {
    for (let c = 0; c < count[value]; c++) nums[i++] = value;
  }
};
```

## Solution: Dutch National Flag

Time: O(n)
Space: O(1)

```cpp
class Solution {
public:
    void sortColors(vector<int>& nums) {
        int low = 0, mid = 0, high = (int)nums.size() - 1;
        while (mid <= high) {
            if (nums[mid] == 0) {
                swap(nums[low], nums[mid]);
                low++;
                mid++;
            } else if (nums[mid] == 1) {
                mid++;
            } else {
                swap(nums[mid], nums[high]);
                high--;  // mid stays, because the number from high is new
            }
        }
    }
};
```

```java
class Solution {
    public void sortColors(int[] nums) {
        int low = 0, mid = 0, high = nums.length - 1;
        while (mid <= high) {
            if (nums[mid] == 0) {
                swap(nums, low, mid);
                low++;
                mid++;
            } else if (nums[mid] == 1) {
                mid++;
            } else {
                swap(nums, mid, high);
                high--; // mid stays, because the number from high is new
            }
        }
    }

    private void swap(int[] nums, int i, int j) {
        int temp = nums[i];
        nums[i] = nums[j];
        nums[j] = temp;
    }
}
```

```python
class Solution:
    def sortColors(self, nums: list[int]) -> None:
        low = mid = 0
        high = len(nums) - 1
        while mid <= high:
            if nums[mid] == 0:
                nums[low], nums[mid] = nums[mid], nums[low]
                low += 1
                mid += 1
            elif nums[mid] == 1:
                mid += 1
            else:
                nums[mid], nums[high] = nums[high], nums[mid]
                high -= 1  # mid stays, because the number from high is new
```

```javascript
var sortColors = function (nums) {
  let low = 0;
  let mid = 0;
  let high = nums.length - 1;
  while (mid <= high) {
    if (nums[mid] === 0) {
      [nums[low], nums[mid]] = [nums[mid], nums[low]];
      low++;
      mid++;
    } else if (nums[mid] === 1) {
      mid++;
    } else {
      [nums[mid], nums[high]] = [nums[high], nums[mid]];
      high--; // mid stays, because the number from high is new
    }
  }
};
```
