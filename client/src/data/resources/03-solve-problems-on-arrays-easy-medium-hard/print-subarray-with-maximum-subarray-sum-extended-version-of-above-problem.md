---
tutorials:
  - dsa/dsa-array-problems
  - dsa/dsa-dp-introduction
  - dsa/dsa-time-complexity
---

## Overview

> [!NOTE]
> The sheet's title and its link are about two different problems. The title asks for the subarray with the largest sum. The link leads to GFG's problem "Max Sum of 2 Smallest Across Subarrays". This note covers both. The solution at the end is for the GFG problem, because that's the one you can submit.

**The problem from the title:** find the **subarray**, a part of the array without gaps, that has the largest sum. In the [previous problem](/dsa-sheet/problem/kadane-s-algorithm-maximum-subarray-sum), you only needed the sum. Now you need the subarray itself. For `[-2, 1, -3, 4, -1, 2, 1, -5, 4]`, it's `[4, -1, 2, 1]`, from index 3 to index 6.

**The GFG problem:** look at every subarray of `arr` that has at least two numbers, and add up its two smallest numbers. Return the largest of these sums. For `[4, 3, 5, 1]`:

| Subarray       | Two smallest numbers | Sum |
| -------------- | -------------------- | --- |
| `[4, 3]`       | 3 and 4              | 7   |
| `[4, 3, 5]`    | 3 and 4              | 7   |
| `[4, 3, 5, 1]` | 1 and 3              | 4   |
| `[3, 5]`       | 3 and 5              | 8   |
| `[3, 5, 1]`    | 1 and 3              | 4   |
| `[5, 1]`       | 1 and 5              | 6   |

The largest sum is 8.

There can be 100,000 numbers, which makes about 5 billion subarrays. That's too many to check them one by one.

## Concepts

- **Kadane's algorithm:** goes through the array once, and always knows the largest sum of a subarray that ends at the current number. The [previous problem](/dsa-sheet/problem/kadane-s-algorithm-maximum-subarray-sum) explains it step by step.
- **The two smallest numbers:** equal numbers count separately. In `[3, 3, 5]`, the two smallest numbers are 3 and 3.

## Approach

:::details Hint for the problem from the title
From time to time, Kadane's algorithm makes a new start, and from time to time, it finds a new best sum. What do these two moments tell you about the place of the best subarray?
:::

:::details Hint 1 for the GFG problem
Take a subarray, and add one more number to it. How can that change the sum of its two smallest numbers?
:::

:::details Hint 2 for the GFG problem
If a longer subarray is never better, which ones do you still have to look at?
:::

### The Subarray with the Largest Sum

Kadane's algorithm already finds the best subarray. It just doesn't write down where it is. Two notes are enough:

- **When it makes a new start,** the current subarray begins at this index. Remember it as `start`.
- **When it finds a new best sum,** the current subarray is the best one so far. Save where it begins and ends, as `bestStart` and `bestEnd`.

In steps:

1. Set `current` and `best` to `nums[0]`, and `start`, `bestStart` and `bestEnd` to 0.
2. Go through the other indexes. If `current` is negative, make a new start: set `current = nums[i]` and `start = i`. Otherwise, add `nums[i]` to `current`.
3. If `current` is now larger than `best`, set `best = current`, `bestStart = start` and `bestEnd = i`.
4. At the end, return the numbers from `bestStart` to `bestEnd`.

Dry run on `[-2, 1, -3, 4, -1, 2, 1, -5, 4]`:

| `i` | `nums[i]` | `current` | `start` | `best` | Best subarray  |
| --- | --------- | --------- | ------- | ------ | -------------- |
| 0   | −2        | −2        | 0       | −2     | index 0        |
| 1   | 1         | 1         | 1       | 1      | index 1        |
| 2   | −3        | −2        | 1       | 1      | index 1        |
| 3   | 4         | 4         | 3       | 4      | index 3        |
| 4   | −1        | 3         | 3       | 4      | index 3        |
| 5   | 2         | 5         | 3       | 5      | indexes 3 to 5 |
| 6   | 1         | 6         | 3       | 6      | indexes 3 to 6 |
| 7   | −5        | 1         | 3       | 6      | indexes 3 to 6 |
| 8   | 4         | 5         | 3       | 6      | indexes 3 to 6 |

The indexes 3 to 6 hold `[4, -1, 2, 1]`.

**Time:** O(n), like Kadane's algorithm without the notes. **Space:** O(1), apart from the subarray you return.

The code for this problem is in the section for your language, below the follow-ups.

### Neighbouring Pairs

Now for the GFG problem. The brute force makes every subarray longer, one number at a time, and keeps track of its two smallest numbers. That's O(n²).

Look at what happens when a subarray gets one number longer. If the new number is smaller than the second smallest one, it pushes that one out, and the sum gets smaller. If not, nothing changes. So the sum of the two smallest numbers never grows.

Now turn that around. Take any subarray, and remove numbers from its ends until only two are left. The sum never gets smaller on the way. So for every long subarray, there's a pair of neighbours that's at least as good, and it's enough to look at the pairs.

1. For every index `i` from 1 on, add up `arr[i - 1]` and `arr[i]`.
2. Return the largest of these sums.

For `[4, 3, 5, 1]`, the sums are 7, 8 and 6. The largest one is 8.

**Time:** O(n), one addition per pair. **Space:** O(1).

### Pitfalls

> [!WARNING]
> In the problem from the title, keep `start` and `bestStart` apart. A new start doesn't mean that the new subarray is going to be better. For `[5, -7, 3]`, there's a new start at the 3, but `[5]` is still the best subarray. If you overwrote `bestStart` there, your result would go from index 2 to index 0.

- **Starting with `best = 0`:** if all the numbers are negative, you'd never save a subarray. Start with the first number. Then you get `[-1]` for `[-3, -1, -2]`.
- **Adding up the two largest numbers in the GFG problem:** they may be far apart, and only neighbours count. For `[5, 1, 4]`, the answer is 5 + 1 = 6, not 5 + 4 = 9.

### Interview follow-ups

- **What if several subarrays have the largest sum?** Ask which one is wanted. The code in this note returns the one that ends first, because only a larger sum replaces the best one. If there are several with the same end, you get the longest, because it takes a sum of 0 along. For `[1, -1, 2]`, that's the whole array. If you make a new start for `current <= 0`, you get `[2]`.
- **How do you find the longest or the shortest of all of them?** When `current` is equal to `best`, compare the lengths too. For the longest one, keep a sum of 0. For the shortest one, make a new start.
- **What if the subarrays in the GFG problem need at least k numbers?** You can still remove numbers from the ends, but only until k are left. So look at the subarrays with exactly k numbers. Move a window of this size through the array, and keep its numbers sorted, for example in a balanced tree. That's O(n log k).

## Approach (C++)

This function solves the problem from the title. It returns the subarray with the largest sum:

```cpp
vector<int> maxSubarray(vector<int>& nums) {
    int current = nums[0], best = nums[0];
    int start = 0, bestStart = 0, bestEnd = 0;
    for (int i = 1; i < (int)nums.size(); i++) {
        if (current < 0) {
            current = nums[i];  // a new start
            start = i;
        } else {
            current += nums[i];
        }
        if (current > best) {
            best = current;
            bestStart = start;
            bestEnd = i;
        }
    }
    return vector<int>(nums.begin() + bestStart, nums.begin() + bestEnd + 1);
}
```

## Approach (Java)

This function solves the problem from the title. It returns the subarray with the largest sum:

```java
static int[] maxSubarray(int[] nums) {
    int current = nums[0], best = nums[0];
    int start = 0, bestStart = 0, bestEnd = 0;
    for (int i = 1; i < nums.length; i++) {
        if (current < 0) {
            current = nums[i]; // a new start
            start = i;
        } else {
            current += nums[i];
        }
        if (current > best) {
            best = current;
            bestStart = start;
            bestEnd = i;
        }
    }
    return Arrays.copyOfRange(nums, bestStart, bestEnd + 1);
}
```

## Approach (Python)

This function solves the problem from the title. It returns the subarray with the largest sum:

```python
def maxSubarray(nums):
    current = best = nums[0]
    start = bestStart = bestEnd = 0
    for i in range(1, len(nums)):
        if current < 0:
            current = nums[i]  # a new start
            start = i
        else:
            current += nums[i]
        if current > best:
            best = current
            bestStart = start
            bestEnd = i
    return nums[bestStart : bestEnd + 1]
```

## Approach (JavaScript)

This function solves the problem from the title. It returns the subarray with the largest sum:

```javascript
function maxSubarray(nums) {
  let current = nums[0];
  let best = nums[0];
  let start = 0;
  let bestStart = 0;
  let bestEnd = 0;
  for (let i = 1; i < nums.length; i++) {
    if (current < 0) {
      current = nums[i]; // a new start
      start = i;
    } else {
      current += nums[i];
    }
    if (current > best) {
      best = current;
      bestStart = start;
      bestEnd = i;
    }
  }
  return nums.slice(bestStart, bestEnd + 1);
}
```

## Solution

Time: O(n)
Space: O(1)

```cpp
class Solution {
  public:
    int maxSum(vector<int> &arr) {
        int best = arr[0] + arr[1];
        for (int i = 2; i < (int)arr.size(); i++) {
            best = max(best, arr[i - 1] + arr[i]);  // longer subarrays are never better
        }
        return best;
    }
};
```

```java
class Solution {
    public int maxSum(int arr[]) {
        int best = arr[0] + arr[1];
        for (int i = 2; i < arr.length; i++) {
            best = Math.max(best, arr[i - 1] + arr[i]); // longer subarrays are never better
        }
        return best;
    }
}
```

```python
class Solution:
    def maxSum(self, arr):
        best = arr[0] + arr[1]
        for i in range(2, len(arr)):
            best = max(best, arr[i - 1] + arr[i])  # longer subarrays are never better
        return best
```

```javascript
class Solution {
  maxSum(arr) {
    let best = arr[0] + arr[1];
    for (let i = 2; i < arr.length; i++) {
      best = Math.max(best, arr[i - 1] + arr[i]); // longer subarrays are never better
    }
    return best;
  }
}
```
