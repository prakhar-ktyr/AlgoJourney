---
tutorials:
  - dsa/dsa-hash-maps-sets
  - dsa/dsa-hashing-problems
  - dsa/dsa-time-complexity
---

## Overview

Find the longest **subarray** of `arr`, a part of the array without gaps, whose numbers add up to exactly `k`. Return its length, or 0 if there isn't one. The numbers can also be negative.

- `arr = [10, 5, 2, 7, 1, -10]`, `k = 15`: three subarrays have the sum 15. They are `[10, 5]`, `[5, 2, 7, 1]` and the whole array. The longest one has 6 numbers, so return 6.
- `arr = [10, -10, 20, 30]`, `k = 5`: no subarray has the sum 5, so return 0.

The [previous problem](/dsa-sheet/problem/longest-subarray-with-given-sum-k-positives) asks the same question for arrays without negative numbers. Its sliding window relies on the sum never getting smaller while the window grows, and a negative number breaks that. So you need a different idea here.

## Concepts

- **Prefix sum:** the sum of all the numbers from the start of the array up to an index. For `[10, 5, 2]`, the prefix sums are 10, 15 and 17.
- **Subarray sums from prefix sums:** take the prefix sum at the end of the subarray, and subtract the prefix sum just before its start. In `[10, 5, 2]`, the sum of `[5, 2]` is 17 − 10 = 7.
- **Hash map:** stores a value for each key and finds it in O(1) on average. Here it remembers at which index a prefix sum came up. There's more about it in [Hashing Theory](/dsa-sheet/problem/hashing-theory).

## Approach

:::details Hint 1
You know the sum of the first 3 numbers and the sum of the first 8 numbers. What do you know about the five numbers in between?
:::

:::details Hint 2
You're at some index, and the prefix sum there is 25. With `k = 15`, which earlier prefix sum would tell you that there's a subarray with the right sum, ending here?
:::

:::details Hint 3
That earlier prefix sum may have come up at several indexes. Which one gives you the longest subarray?
:::

The brute force tries every start and extends the subarray to the right with a running sum. That's O(n²).

To do better, fix the **end** of the subarray at an index `i`, and ask where it can start. Take the array up to `i`, and cut a piece off the front. The sum of what's left is the prefix sum at `i`, minus the prefix sum of the piece you cut off.

You want this to be `k`. So the piece in front must have the prefix sum **(prefix sum at `i`) − `k`**. You know both of these numbers. That turns the search for a start into a simple question: has this prefix sum come up before, and where? If you put all prefix sums into a hash map as you go, it answers that in O(1) on average.

Two details complete the idea:

- With negative numbers and zeros, the same prefix sum can come up several times. The **earliest** place cuts off the shortest piece, so it leaves the longest subarray. That's why the map only keeps the first index for each prefix sum.
- The subarray may start at index 0. Then nothing is cut off, and the prefix sum of "nothing" is 0. So put 0 into the map before you begin, with the index −1, the place just before the array.

### Prefix Sums and a Hash Map

1. Start with `sum = 0`, `best = 0` and a map `first` that holds the prefix sum 0 with the index −1.
2. For every index `i`, add `arr[i]` to `sum`.
3. Look up `sum - k` in the map. If it's there, the subarray from the next index up to `i` has the sum `k`, and its length is `i - first[sum - k]`. Update `best` if that's longer.
4. If `sum` isn't in the map yet, store it with the index `i`.
5. At the end, return `best`.

Dry run on `[10, 5, 2, 7, 1, -10]` with `k = 15`:

| `i` | `arr[i]` | `sum` | Look for `sum - 15` | Found at index | Length       | `best` |
| --- | -------- | ----- | ------------------- | -------------- | ------------ | ------ |
| 0   | 10       | 10    | −5                  | no             |              | 0      |
| 1   | 5        | 15    | 0                   | −1             | 1 − (−1) = 2 | 2      |
| 2   | 2        | 17    | 2                   | no             |              | 2      |
| 3   | 7        | 24    | 9                   | no             |              | 2      |
| 4   | 1        | 25    | 10                  | 0              | 4 − 0 = 4    | 4      |
| 5   | −10      | 15    | 0                   | −1             | 5 − (−1) = 6 | 6      |

At index 5, the prefix sum 15 comes up for the second time. The map keeps the index 1 for it, because an earlier place always gives a longer subarray.

**Why it works:** every subarray with the sum `k` ends at some index `i`, and the piece in front of it has the prefix sum `sum - k`. When you get to `i`, the map holds the earliest place for every prefix sum before it. So for every end, you find the longest subarray, and `best` is the longest of those.

**Time:** O(n) on average, for one lookup and at most one insertion per number. **Space:** O(n), because there can be up to n + 1 different prefix sums.

### Pitfalls

> [!WARNING]
> Don't overwrite an index that's already in the map. For the longest subarray, you need the first one. With the latest index instead, `[1, 0, 3]` and `k = 3` gives 1 instead of 2.

- **Forgetting the prefix sum 0 at index −1:** then you miss every subarray that starts at index 0. In the example, you'd return 4 instead of 6.
- **A 32-bit sum:** the prefix sums can get much larger than the numbers themselves. Use `long long` in C++ and `long` in Java for the sum and for the keys of the map.

### Interview follow-ups

- **What if there are no negative numbers?** Then use the sliding window from the [previous problem](/dsa-sheet/problem/longest-subarray-with-given-sum-k-positives). It's also O(n), and it needs only O(1) space.
- **How do you count all the subarrays with the sum `k`?** Store how **often** each prefix sum has come up, not where. At every index, add the count for `sum - k` to the answer. That's "Count subarrays with given sum", later in this sheet.
- **How do you find the longest subarray with as many 0s as 1s?** Count every 0 as −1. The two are balanced exactly when the sum is 0, so it's this problem with `k = 0`. That's LeetCode 525.
- **What if the sum only has to be divisible by `k`?** Then look at the remainders of the prefix sums. If two prefix sums have the same remainder, the sum of the part between them is divisible by `k`. So store the first index for each remainder. For a negative prefix sum, `%` gives a negative remainder in C++, Java and JavaScript, so add `k` to it.
- **What about the shortest subarray with the sum `k`?** Then you want the latest place for each prefix sum, so overwrite the index every time.

## Approach (C++)

- Look up keys with `first.find(...)` or `first.count(...)`. `first[sum - k]` creates the key if it's missing, with the index 0, and that gives you wrong answers later.
- `first.emplace(sum, i)` only stores the index if the key isn't there yet. That's exactly what you need.

## Approach (Java)

- `first.putIfAbsent(sum, i)` only stores the index if the key isn't there yet.
- The keys are `Long`, so write `0L` for the first one. If you look up an `int`, as in `first.containsKey(0)`, Java searches for an `Integer`, and that's never equal to a `Long`.

## Approach (Python)

- `first.setdefault(total, i)` only stores the index if the key isn't there yet.

## Approach (JavaScript)

- Check with `first.has(sum - k)`, not with `if (first.get(sum - k))`. The stored index can be 0, and JavaScript treats 0 as false.

## Solution

Time: O(n) on average
Space: O(n)

```cpp
class Solution {
  public:
    int longestSubarray(vector<int>& arr, int k) {
        unordered_map<long long, int> first;  // prefix sum -> its first index
        first[0] = -1;  // nothing cut off in front
        long long sum = 0;
        int best = 0;
        for (int i = 0; i < (int)arr.size(); i++) {
            sum += arr[i];
            auto it = first.find(sum - k);
            if (it != first.end()) best = max(best, i - it->second);
            first.emplace(sum, i);  // does nothing if this sum is already there
        }
        return best;
    }
};
```

```java
class Solution {
    public int longestSubarray(int[] arr, int k) {
        Map<Long, Integer> first = new HashMap<>(); // prefix sum -> its first index
        first.put(0L, -1); // nothing cut off in front
        long sum = 0;
        int best = 0;
        for (int i = 0; i < arr.length; i++) {
            sum += arr[i];
            if (first.containsKey(sum - k)) best = Math.max(best, i - first.get(sum - k));
            first.putIfAbsent(sum, i); // does nothing if this sum is already there
        }
        return best;
    }
}
```

```python
class Solution:
    def longestSubarray(self, arr, k):
        first = {0: -1}  # prefix sum -> its first index
        total = best = 0
        for i, number in enumerate(arr):
            total += number
            if total - k in first:
                best = max(best, i - first[total - k])
            first.setdefault(total, i)  # does nothing if this sum is already there
        return best
```

```javascript
class Solution {
  longestSubarray(arr, k) {
    const first = new Map([[0, -1]]); // prefix sum -> its first index
    let sum = 0;
    let best = 0;
    for (let i = 0; i < arr.length; i++) {
      sum += arr[i];
      if (first.has(sum - k)) best = Math.max(best, i - first.get(sum - k));
      if (!first.has(sum)) first.set(sum, i);
    }
    return best;
  }
}
```
