---
tutorials:
  - dsa/dsa-array-problems
  - dsa/dsa-dp-introduction
  - dsa/dsa-merge-sort
  - dsa/dsa-time-complexity
---

## Overview

`nums` holds positive and negative numbers. Find the **subarray**, a part of the array without gaps, whose numbers have the largest sum. Return this sum. The subarray has to contain at least one number.

For `[-2, 1, -3, 4, -1, 2, 1, -5, 4]`, the answer is 6, the sum of `[4, -1, 2, 1]`. The −1 makes the sum smaller, but it's worth taking along, because it connects the 4 with the 2 and the 1.

If all the numbers are negative, the best you can do is to take the largest one alone. For `[-3, -1, -2]`, the answer is −1.

There can be 100,000 numbers, which makes about 5 billion subarrays. That's too many to check them all. The sums stay between −10⁹ and 10⁹, so they fit into a 32-bit integer.

## Concepts

- **Running sum:** a variable that you update with every number, so you don't have to add up the same numbers again.
- **Dynamic programming:** you solve small versions of a problem first, and each answer helps you with the next one. Here, the answer for one index leads to the answer for the next index.
- **Divide and conquer:** you cut the problem into two halves, solve each one, and combine the answers, as in [Merge Sort](/dsa-sheet/problem/merge-sort). The second solution works this way.

## Approach

:::details Hint 1
Look only at the subarrays that end at one particular index. Suppose you know the best of them. How do you get the best one that ends at the next index?
:::

:::details Hint 2
You carry a sum with you from the left. When does it help the next number, and when does it only make things worse?
:::

The brute force tries every start, extends the subarray to the right with a running sum, and remembers the largest sum. That's O(n²).

To do better, group the subarrays by the index where they **end**. What does the best subarray that ends at index `i` look like? There are only two options:

- It's just `nums[i]`.
- It's longer. Then it's `nums[i]` together with a subarray that ends at `i - 1`. Of course, you'd take the best one of those.

So once you know the best sum for `i - 1`, you get the one for `i` in a single step. And the choice is simple. If the old sum is positive, it helps the new number, so take it along. If it's negative, it only pulls the new number down, so leave it behind and start again. Think of a negative sum as a debt: nobody would take it along voluntarily.

### Kadane's Algorithm

1. Start with the first number: `current = nums[0]` and `best = nums[0]`.
2. For every other number, set `current = max(number, current + number)`. That's the best sum of a subarray that ends here.
3. If `current` is larger than `best`, update `best`.
4. At the end, return `best`.

Dry run on `[-2, 1, -3, 4, -1, 2, 1, -5, 4]`:

| Number | `current + number` | `current`      | `best` |
| ------ | ------------------ | -------------- | ------ |
| −2     |                    | −2             | −2     |
| 1      | −1                 | 1, a new start | 1      |
| −3     | −2                 | −2             | 1      |
| 4      | 2                  | 4, a new start | 4      |
| −1     | 3                  | 3              | 4      |
| 2      | 5                  | 5              | 5      |
| 1      | 6                  | 6              | 6      |
| −5     | 1                  | 1              | 6      |
| 4      | 5                  | 5              | 6      |

**Why it works:** `current` is always the largest sum of a subarray that ends at the current number. The best subarray of the whole array ends at some number too. When you get there, `current` is its sum, so `best` can't miss it.

**Time:** O(n), one pass with a few steps per number. **Space:** O(1).

### Divide and Conquer

LeetCode's follow-up asks for this one. It's slower than Kadane's algorithm, but the idea is useful for harder versions of the problem.

Cut the array in the middle. The best subarray is then in one of three places:

- completely in the left half
- completely in the right half
- across the middle, with numbers from both halves

The first two are the same problem with half as many numbers, so recursion solves them. In the third case, the subarray contains the last number of the left half and the first number of the right half. So walk from the middle to the left with a running sum, and remember the largest sum on the way. Do the same to the right. The two results together are the best sum across the middle.

1. If there's only one number, return it.
2. Solve the left half and the right half with recursion.
3. Find the best sum across the middle.
4. Return the largest of the three results.

For the example, the left half is `[-2, 1, -3, 4, -1]` and the right half is `[2, 1, -5, 4]`. The best sum in each of them is 4. From the middle to the left, the best sum is −1 + 4 = 3. To the right, it's 2 + 1 = 3. So the best sum across the middle is 6, and that's the answer.

**Time:** O(n log n), for the same reason as in merge sort. Cutting in half gives you about log₂ n levels, and on each level, the walks from the middle visit every number once. **Space:** O(log n) for the recursion, which is only 18 calls deep for 100,000 numbers.

### Pitfalls

> [!WARNING]
> Don't start with `best = 0`. If all the numbers are negative, no sum gets above 0, and you'd return 0 for `[-3, -1, -2]` instead of −1. Start with the first number.

- **Going back to 0 too early:** there's another common version of Kadane's algorithm. It adds the number to the sum, updates `best`, and then sets a negative sum back to 0. That's also right, but only in this order. If you go back to 0 before you update `best`, you get 0 for `[-3, -1, -2]` again.
- **Starting `current` with the smallest integer:** in C++ and Java, the first `current + number` then overflows if the number is negative. In Java, the result is a huge positive number.

### Interview follow-ups

- **How do you return the subarray itself?** Remember the index where you last made a new start. Whenever you update `best`, save this start and the current index. The [next problem](/dsa-sheet/problem/print-subarray-with-maximum-subarray-sum-extended-version-of-above-problem) in the sheet shows how.
- **What if the subarray may be empty?** Then the answer is never below 0. Start with `current = 0` and `best = 0`, and use `max(0, current + number)`.
- **Is this dynamic programming?** Yes. The small problems are "the best sum that ends at index `i`". A table with n entries would work too, but you only ever need the last entry, so one variable is enough.
- **What if the array is a circle, with the last number next to the first one?** Then the best subarray may go over the end. In this case, the numbers that it leaves out are a normal subarray, the one with the smallest sum. So compare two values: the normal result, and the sum of all the numbers minus the smallest subarray sum. If all the numbers are negative, only the normal result counts, because the other one stands for an empty subarray. That's LeetCode 918.
- **What about the largest product instead of the largest sum?** A negative number can turn the smallest product into the largest one. So keep both for every index, the largest and the smallest. That's "Maximum Product Subarray", later in this sheet.
- **How do you find the rectangle with the largest sum in a matrix?** Choose a top row and a bottom row, and add up each column between them. That gives you a single row of numbers, and Kadane's algorithm finds its best part. For all pairs of rows, that's O(rows² · columns) time.
- **What's divide and conquer good for here?** For each half, return four values: the sum of all its numbers, the best sum that starts at its left end, the best sum that ends at its right end, and the best sum anywhere. From these, you get the four values of the whole in O(1), and the time goes down to O(n). A segment tree stores exactly these values. It can answer the question for any part of the array in O(log n), even if the numbers change in between.

## Approach (Python)

- In the second solution, pass the indexes to the recursive calls, not slices. `nums[:mid]` copies the numbers, and that costs O(n) extra space.
- `max(left, total)` calls a function, and that's slow in a loop. The second solution uses `if` there, which makes it about twice as fast.

## Approach (JavaScript)

- Use `-Infinity` as the start value when you look for a maximum. `Number.MIN_VALUE` isn't negative: it's the smallest number above 0.

## Complexity

| Approach           | Time       | Space    | When to use                                                     |
| ------------------ | ---------- | -------- | --------------------------------------------------------------- |
| Kadane's Algorithm | O(n)       | O(1)     | The best choice for this problem                                |
| Divide and Conquer | O(n log n) | O(log n) | When you're asked for it, or as a step towards the segment tree |

## Solution: Kadane's Algorithm

Time: O(n)
Space: O(1)

```cpp
class Solution {
public:
    int maxSubArray(vector<int>& nums) {
        int current = nums[0], best = nums[0];
        for (int i = 1; i < (int)nums.size(); i++) {
            current = max(nums[i], current + nums[i]);  // start again or keep the old sum
            best = max(best, current);
        }
        return best;
    }
};
```

```java
class Solution {
    public int maxSubArray(int[] nums) {
        int current = nums[0], best = nums[0];
        for (int i = 1; i < nums.length; i++) {
            current = Math.max(nums[i], current + nums[i]); // start again or keep the old sum
            best = Math.max(best, current);
        }
        return best;
    }
}
```

```python
class Solution:
    def maxSubArray(self, nums: list[int]) -> int:
        current = best = nums[0]
        for i in range(1, len(nums)):
            current = max(nums[i], current + nums[i])  # start again or keep the old sum
            best = max(best, current)
        return best
```

```javascript
var maxSubArray = function (nums) {
  let current = nums[0];
  let best = nums[0];
  for (let i = 1; i < nums.length; i++) {
    current = Math.max(nums[i], current + nums[i]); // start again or keep the old sum
    best = Math.max(best, current);
  }
  return best;
};
```

## Solution: Divide and Conquer

Time: O(n log n)
Space: O(log n)

```cpp
class Solution {
public:
    int maxSubArray(vector<int>& nums) { return solve(nums, 0, (int)nums.size() - 1); }

private:
    int solve(vector<int>& nums, int start, int end) {
        if (start == end) return nums[start];
        int mid = start + (end - start) / 2;
        int left = INT_MIN, right = INT_MIN;  // the best sums from the middle to each side
        int sum = 0;
        for (int i = mid; i >= start; i--) {
            sum += nums[i];
            left = max(left, sum);
        }
        sum = 0;
        for (int i = mid + 1; i <= end; i++) {
            sum += nums[i];
            right = max(right, sum);
        }
        int halves = max(solve(nums, start, mid), solve(nums, mid + 1, end));
        return max(halves, left + right);
    }
};
```

```java
class Solution {
    public int maxSubArray(int[] nums) {
        return solve(nums, 0, nums.length - 1);
    }

    private int solve(int[] nums, int start, int end) {
        if (start == end) return nums[start];
        int mid = start + (end - start) / 2;
        int left = Integer.MIN_VALUE, right = Integer.MIN_VALUE; // the best sums to each side
        int sum = 0;
        for (int i = mid; i >= start; i--) {
            sum += nums[i];
            left = Math.max(left, sum);
        }
        sum = 0;
        for (int i = mid + 1; i <= end; i++) {
            sum += nums[i];
            right = Math.max(right, sum);
        }
        int halves = Math.max(solve(nums, start, mid), solve(nums, mid + 1, end));
        return Math.max(halves, left + right);
    }
}
```

```python
class Solution:
    def maxSubArray(self, nums: list[int]) -> int:
        def solve(start, end):
            if start == end:
                return nums[start]
            mid = (start + end) // 2
            left = right = float("-inf")  # the best sums from the middle to each side
            total = 0
            for i in range(mid, start - 1, -1):
                total += nums[i]
                if total > left:
                    left = total
            total = 0
            for i in range(mid + 1, end + 1):
                total += nums[i]
                if total > right:
                    right = total
            return max(solve(start, mid), solve(mid + 1, end), left + right)

        return solve(0, len(nums) - 1)
```

```javascript
var maxSubArray = function (nums) {
  const solve = (start, end) => {
    if (start === end) return nums[start];
    const mid = Math.floor((start + end) / 2);
    let left = -Infinity; // the best sums from the middle to each side
    let right = -Infinity;
    let sum = 0;
    for (let i = mid; i >= start; i--) {
      sum += nums[i];
      left = Math.max(left, sum);
    }
    sum = 0;
    for (let i = mid + 1; i <= end; i++) {
      sum += nums[i];
      right = Math.max(right, sum);
    }
    return Math.max(solve(start, mid), solve(mid + 1, end), left + right);
  };
  return solve(0, nums.length - 1);
};
```
