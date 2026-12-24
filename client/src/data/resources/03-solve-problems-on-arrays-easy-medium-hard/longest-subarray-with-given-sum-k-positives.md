---
tutorials:
  - dsa/dsa-sliding-window
  - dsa/dsa-two-pointers
  - dsa/dsa-time-complexity
---

## Overview

A **subarray** is a part of the array without gaps, such as three numbers that stand next to each other. Find the longest subarray of `a` whose numbers add up to exactly `k`, and return its length.

For `a = [1, 2, 3, 1, 1, 1, 1]` and `k = 3`, four subarrays have the sum 3: `[1, 2]`, `[3]`, and `[1, 1, 1]` twice. The longest of them have 3 numbers, so the answer is 3.

The constraints say a lot about the solution:

- **No negative numbers.** The values go from 0 to 10⁹. The sheet's title says positives, but 0 is allowed too. This is what makes the fast solution possible.
- **Up to 5 million numbers**, with a time limit of 1 second. Checking every subarray is O(n²) and out of the question. You need O(n).
- **`k` goes up to 10¹⁸**, and the sum of the array can get up to 5 · 10¹⁵. Both need 64-bit integers.

## Concepts

- **Sliding window:** a part of the array between two indexes, `left` and `right`. Instead of building every subarray from scratch, you move one end at a time and update the sum.
- **A sum that can't shrink:** without negative numbers, adding a number on the right makes the sum larger or leaves it the same. Removing one on the left makes it smaller or leaves it the same.

## Approach

:::details Hint 1
You have a subarray and know its sum. How do you get the sum of the subarray that's one number longer, without adding everything up again?
:::

:::details Hint 2
The sum of your subarray is already larger than `k`. Can it still become `k` if you add more numbers on the right?
:::

:::details Hint 3
So which end do you have to move when the sum is too large, and which one when it's too small?
:::

The brute force tries every start and extends the subarray to the right, one number at a time, with a running sum. That's O(n²), more than 12 trillion steps for 5 million numbers.

Most of these subarrays can't be the answer, though. Suppose that the sum from `left` to `right` is already larger than `k`. No number is negative, so making the subarray longer on the right can't bring the sum down. This `left` is finished for good. The only thing that can help is to remove numbers on the left.

That gives you a clear rule. Take in the next number on the right. If the sum is too large now, remove numbers on the left until it isn't. Neither end ever has to go back.

### Sliding Window

1. Start with `left = 0`, `sum = 0` and `best = 0`.
2. Let `right` go over every index, and add `a[right]` to `sum`.
3. While `sum` is larger than `k`, subtract `a[left]` from it and move `left` one place to the right.
4. If `sum` is now exactly `k`, the window has `right - left + 1` numbers. Update `best` if that's longer.
5. At the end, return `best`.

Dry run on `[1, 2, 3, 1, 1, 1, 1]` with `k = 3`:

| New number | Sum with it | Removed on the left | Window      | Sum | `best` |
| ---------- | ----------- | ------------------- | ----------- | --- | ------ |
| 1          | 1           |                     | `[1]`       | 1   | 0      |
| 2          | 3           |                     | `[1, 2]`    | 3   | 2      |
| 3          | 6           | 1 and 2             | `[3]`       | 3   | 2      |
| 1          | 4           | 3                   | `[1]`       | 1   | 2      |
| 1          | 2           |                     | `[1, 1]`    | 2   | 2      |
| 1          | 3           |                     | `[1, 1, 1]` | 3   | 3      |
| 1          | 4           | 1                   | `[1, 1, 1]` | 3   | 3      |

**Why it works:** you only remove a number when the sum is too large. So for every `right`, the window is the longest one ending there whose sum isn't larger than `k`. If its sum is exactly `k`, it's the longest subarray with the sum `k` that ends at `right`. If the sum is smaller, no subarray that ends at `right` has the sum `k`: a longer one is already above `k`, and a shorter one can't have a larger sum than this one. One of the positions of `right` is the end of the best subarray, so you find it.

**Time:** O(n), even though there's a loop inside the loop. Every number enters the window once and leaves it at most once, which makes at most 2n steps in total. **Space:** O(1).

### Pitfalls

> [!WARNING]
> This only works without negative numbers. With one, a sum above `k` can come down again, and you've already thrown away the start. For `[5, -2]` and `k = 3`, the window removes the 5 at once and finds nothing, but the whole array has the sum 3. The [next problem](/dsa-sheet/problem/longest-subarray-with-sum-k-positives-negatives) shows what to do then.

- **A 32-bit sum:** three numbers of 10⁹ are already too much for an `int`. Use `long long` in C++ and `long` in Java.
- **`if` instead of `while` when you remove numbers:** one large number can push out several small ones, like the 3 in the dry run. For `[1, 1, 3]` and `k = 3`, removing only one number leaves the sum at 4, and you miss the `[3]`.
- **Comparing with `k` before you remove numbers:** the window often reaches `k` only after that. For `[2, 3]` and `k = 3`, you'd find nothing.

### Interview follow-ups

- **What if there are negative numbers?** Then use prefix sums and a hash map. It's still O(n) on average, but it needs O(n) extra space. That's the [next problem](/dsa-sheet/problem/longest-subarray-with-sum-k-positives-negatives) in the sheet.
- **Why not use the hash map here too?** It gives the right answer, but it may have to store up to 5 million prefix sums. The window only needs a few variables.
- **How do you return the subarray itself?** Whenever you update `best`, also remember `left`. The subarray starts there and has `best` numbers.
- **What if the sum only has to be at most `k`?** Use the same window, and update `best` after every number, once you've removed what was too much.
- **What about the shortest subarray with a sum of at least `k`?** Turn the rule around. Whenever the sum has reached `k`, note the length, remove a number on the left, and check again. That's LeetCode 209.

## Approach (Java)

- Declare the sum as `long`. `sum += a[right]` with an `int` sum overflows without an error, and you get a wrong answer.

## Approach (Python)

- Python's integers can't overflow. But 5 million numbers are a lot for a Python loop, so keep the loop short, and don't use slices or `sum()` inside it.

## Approach (JavaScript)

- Code360 doesn't offer JavaScript for this problem. The solution below uses the same function name and parameters as the C++ version.
- JavaScript's numbers are exact for integers up to 2⁵³, which is about 9 · 10¹⁵. The largest possible sum, 5 · 10¹⁵, is below that. A `k` above that limit may be rounded, but then it's larger than any possible sum anyway.

## Solution

Time: O(n)
Space: O(1)

```cpp
int longestSubarrayWithSumK(vector<int> a, long long k) {
    int left = 0, best = 0;
    long long sum = 0;  // the sum of a[left..right]
    for (int right = 0; right < (int)a.size(); right++) {
        sum += a[right];
        while (sum > k) {  // more numbers on the right can't make it smaller
            sum -= a[left];
            left++;
        }
        if (sum == k) best = max(best, right - left + 1);
    }
    return best;
}
```

```java
public class Solution {
    public static int longestSubarrayWithSumK(int []a, long k) {
        int left = 0, best = 0;
        long sum = 0; // the sum of a[left..right]
        for (int right = 0; right < a.length; right++) {
            sum += a[right];
            while (sum > k) { // more numbers on the right can't make it smaller
                sum -= a[left];
                left++;
            }
            if (sum == k) best = Math.max(best, right - left + 1);
        }
        return best;
    }
}
```

```python
def longestSubarrayWithSumK(a: [int], k: int) -> int:
    left = total = best = 0  # total is the sum of a[left..right]
    for right, number in enumerate(a):
        total += number
        while total > k:  # more numbers on the right can't make it smaller
            total -= a[left]
            left += 1
        if total == k:
            best = max(best, right - left + 1)
    return best
```

```javascript
function longestSubarrayWithSumK(a, k) {
  let left = 0;
  let sum = 0; // the sum of a[left..right]
  let best = 0;
  for (let right = 0; right < a.length; right++) {
    sum += a[right];
    while (sum > k) {
      // more numbers on the right can't make it smaller
      sum -= a[left];
      left++;
    }
    if (sum === k) best = Math.max(best, right - left + 1);
  }
  return best;
}
```
