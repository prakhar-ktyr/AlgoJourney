---
tutorials:
  - dsa/dsa-sliding-window
  - dsa/dsa-sorting-introduction
  - dsa/dsa-hash-maps-sets
  - dsa/dsa-binary-search
  - dsa/dsa-time-complexity
---

## Overview

You get an array `nums` and a budget `k`. One operation adds 1 to any element, and you can use at most `k` operations in total. Make as many elements equal as possible, and return how many that is.

For `[1, 4, 8, 13]` and `k = 5`, the answer is 2. Raising 1 to 4 costs 3, raising 4 to 8 costs 4, and raising 8 to 13 costs 5, so each of these pairs fits the budget. Three equal numbers are out of reach: the cheapest way is to raise 1 and 4 to 8, and that costs 7 + 4 = 11.

There can be 10⁵ numbers, so an O(n²) solution would need up to 10¹⁰ steps, which is too slow. The numbers go up to 10⁵ as well, so a sum can reach 10¹⁰. That's too large for a 32-bit integer.

> [!NOTE]
> This is LeetCode 1838, the problem that the sheet links to. It's harder than the sheet's title suggests. The title's own question, which number appears most often and which least often, is the first of the interview follow-ups below.

## Concepts

- **Sorting:** puts every number next to the ones that are closest to it in value.
- **Sliding window:** a block of neighbours in an array, from index `left` to index `right`. Both ends only move to the right, so going over all the windows you need takes O(n) steps.
- **Running sum:** add a number when it enters the window and subtract it when it leaves. That way you always know the window's sum without adding everything up again.

## Approach

:::details Hint 1
You can only make numbers larger. If a group of numbers ends up equal, which value should they all end at?
:::

:::details Hint 2
Pick that value. Which of the smaller numbers are the cheapest to raise to it? What should you do with the array first, so that they're easy to find?
:::

:::details Hint 3
In the sorted array, the group is a block of neighbours. How can you tell what it costs to raise the whole block to its last number, without going through it?
:::

Three observations turn this into a problem you can solve with a window:

1. **The target is the group's largest number.** You can only add, so the group can't end below it, and going above it costs more for nothing.
2. **The group is a block of neighbours in the sorted array.** For a given target, the numbers just below it are the cheapest to raise. After sorting, those are the ones directly to its left.
3. **The cost follows from the sum.** If all numbers in the block were equal to the target, they'd add up to `target * size`. What's missing is what you have to pay: `target * size - sum`. For `[4, 8]`, that's 8 × 2 − 12 = 4.

So the brute force is: sort, and for every number as the target, extend the block to the left for as long as the cost stays within `k`. That's O(n²) when the blocks are long.

It does too much work, because neighbouring targets have almost the same block. When you move on to the next target, which is at least as large, every number you already have becomes more expensive to raise, never cheaper. So a number that was too far away for one target is too far away for all later targets. The left end of the block never has to go back.

### Sliding Window

1. Sort `nums`. Start with `left = 0`, `sum = 0` and `best = 0`.
2. For each `right` from 0 to n − 1, make `nums[right]` the target and add it to `sum`.
3. While `nums[right] * (right - left + 1) - sum` is more than `k`, the window is too expensive. Subtract `nums[left]` from `sum` and move `left` one step to the right.
4. Now the window is the largest one that works for this target. If its size, `right - left + 1`, is more than `best`, save it.
5. Return `best`.

Dry run on `[1, 4, 8, 13]` with `k = 5`:

| Target | Window       | Cost             | Too expensive? | Window after step 3 | Size |
| ------ | ------------ | ---------------- | -------------- | ------------------- | ---- |
| 1      | `[1]`        | 1 × 1 − 1 = 0    | no             | `[1]`               | 1    |
| 4      | `[1, 4]`     | 4 × 2 − 5 = 3    | no             | `[1, 4]`            | 2    |
| 8      | `[1, 4, 8]`  | 8 × 3 − 13 = 11  | yes, drop 1    | `[4, 8]`, cost 4    | 2    |
| 13     | `[4, 8, 13]` | 13 × 3 − 25 = 14 | yes, drop 4    | `[8, 13]`, cost 5   | 2    |

A window with a single number costs 0, so `left` never moves past `right`.

**Time:** O(n log n) for the sort. The window itself takes only O(n), because each number enters it once and leaves it at most once. **Space:** O(1), besides what the sort uses.

### Pitfalls

> [!WARNING]
> In C++ and Java, `nums[right] * (right - left + 1)` overflows a 32-bit `int`. The result can be 10⁵ × 10⁵ = 10¹⁰. Convert to a 64-bit type **before** you multiply. Converting the finished product is too late.

- **Building everything around the most frequent number:** in `[1, 1, 1, 10, 11, 12, 13]`, the 1 already appears three times. But with `k = 6`, you can raise 10, 11 and 12 to 13 and get four. Every number has to be tried as the target.
- **Trying targets that aren't in the array:** it isn't wrong, but it's never better, so it only costs time.
- **Skipping the sort:** then the numbers closest to the target can be anywhere, and a window of neighbours means nothing.

### Interview follow-ups

- **Which number appears most often, and which least often?** That's the question in the sheet's title. Count every number with a hash map, as in [Counting frequencies](/dsa-sheet/problem/counting-frequencies-of-array-elements). Then go through the map once and remember the keys with the largest and the smallest count. For `[10, 5, 10, 15, 10, 5]`, the counts are 3 for 10, 2 for 5 and 1 for 15, so the answers are 10 and 15. That's O(n) time and O(n) space. Ask what to return when two numbers are tied.
- **Can you use binary search instead?** Yes. For a fixed target, the cost only grows as the block gets longer, so you can search for the longest block that fits. Store the prefix sums, so that the sum of any block takes O(1). That's O(n log n) time as well, but it needs O(n) extra space. The window is simpler.
- **Does the window ever have to shrink?** Not really, because only a larger window can improve the answer. Replace the `while` with an `if`, and the window either grows by one or moves along at the same size. At the end, its size n − `left` is the answer.
- **Can you avoid the O(n log n) sort?** The numbers are at most 10⁵, so counting sort works. That makes the whole solution O(n + 10⁵).
- **What if an operation can also subtract 1?** That's LeetCode 2968. The best target is then the middle number of the window, its median, because that's where the total distance is smallest. Prefix sums give the cost of raising the lower half and lowering the upper half, and the same sliding window works.

## Approach (C++)

- `(long long)nums[right] * (right - left + 1)` converts the first factor, so the multiplication is done with 64 bits. `sum` has to be a `long long` too.

## Approach (Java)

- `(long) nums[right] * (right - left + 1)` converts the first factor, so the multiplication is done with 64 bits. `(long) (nums[right] * …)` would convert the result after it has already overflowed.

## Approach (Python)

- Integers never overflow, so no conversion is needed. `nums.sort()` sorts the list in place.

## Approach (JavaScript)

- `nums.sort()` without a function compares the numbers as text and puts 10 before 9. Always pass `(a, b) => a - b`.
- Numbers are exact up to about 9 × 10¹⁵, so 10¹⁰ is no problem.

## Solution

Time: O(n log n)
Space: O(1), besides the sort

```cpp
class Solution {
public:
    int maxFrequency(vector<int>& nums, int k) {
        sort(nums.begin(), nums.end());
        long long sum = 0;  // of the numbers in the window
        int left = 0, best = 0;
        for (int right = 0; right < (int)nums.size(); right++) {
            sum += nums[right];
            // while raising the whole window to nums[right] costs too much, drop its first number
            while ((long long)nums[right] * (right - left + 1) - sum > k) {
                sum -= nums[left];
                left++;
            }
            best = max(best, right - left + 1);
        }
        return best;
    }
};
```

```java
class Solution {
    public int maxFrequency(int[] nums, int k) {
        Arrays.sort(nums);
        long sum = 0; // of the numbers in the window
        int left = 0, best = 0;
        for (int right = 0; right < nums.length; right++) {
            sum += nums[right];
            // while raising the whole window to nums[right] costs too much, drop its first number
            while ((long) nums[right] * (right - left + 1) - sum > k) {
                sum -= nums[left];
                left++;
            }
            best = Math.max(best, right - left + 1);
        }
        return best;
    }
}
```

```python
class Solution:
    def maxFrequency(self, nums: list[int], k: int) -> int:
        nums.sort()
        total = 0  # sum of the numbers in the window
        left = best = 0
        for right, target in enumerate(nums):
            total += target
            # while raising the whole window to the target costs too much, drop its first number
            while target * (right - left + 1) - total > k:
                total -= nums[left]
                left += 1
            best = max(best, right - left + 1)
        return best
```

```javascript
var maxFrequency = function (nums, k) {
  nums.sort((a, b) => a - b);
  let sum = 0; // of the numbers in the window
  let left = 0;
  let best = 0;
  for (let right = 0; right < nums.length; right++) {
    sum += nums[right];
    // while raising the whole window to nums[right] costs too much, drop its first number
    while (nums[right] * (right - left + 1) - sum > k) {
      sum -= nums[left];
      left++;
    }
    best = Math.max(best, right - left + 1);
  }
  return best;
};
```
