---
tutorials:
  - dsa/dsa-hash-maps-sets
  - dsa/dsa-hashing-problems
  - dsa/dsa-two-pointers
  - dsa/dsa-time-complexity
---

## Overview

Two of the numbers in `nums` add up to `target`. Find them, and return their **indexes**, not the numbers themselves. There's always exactly one such pair, and the order of the two indexes doesn't matter.

- `nums = [2, 7, 11, 15]`, `target = 9`: 2 + 7 = 9, so return `[0, 1]`.
- `nums = [3, 2, 4]`, `target = 6`: 2 + 4 = 6, so return `[1, 2]`. You can't use the 3 twice, because there's only one.
- `nums = [3, 3]`, `target = 6`: return `[0, 1]`. These are two different 3s, so you may use both.

There can be 10,000 numbers. That's about 50 million pairs, so checking all of them is slow, and LeetCode's follow-up asks for something faster than O(n²). The sums are no problem: two numbers add up to at most 2 · 10⁹, and that still fits into a 32-bit integer.

## Concepts

- **Complement:** the number that's missing to reach the target. For a number `x`, it's `target - x`. If the target is 9, the complement of 2 is 7.
- **Hash map:** stores a value for each key and finds it in O(1) on average. Here, the keys are numbers from the array, and the values are their indexes. There's more about it in [Hashing Theory](/dsa-sheet/problem/hashing-theory).

## Approach

:::details Hint 1
You're at the number 2, and the target is 9. Which number are you looking for?
:::

:::details Hint 2
How could you find out in one step whether this number has already come up, and where?
:::

:::details Hint 3
For another way: imagine that the numbers are sorted. Add up the smallest and the largest one. If the sum is too small, which of the two can't be part of the answer?
:::

The brute force tries every pair with two nested loops. That's O(n²) time and O(1) space.

Look at what the inner loop does. The outer loop has picked a number `x`, and the inner loop goes through the rest of the array to look for one particular number: the complement, `target - x`. So the real question is "is this number in the array, and at which index?" There are two ways to answer it faster.

### Hash Map

A hash map from each number to its index answers the question in O(1) on average. You don't even have to fill it before you start. Every pair has an earlier and a later number, and when you get to the later one, you've already seen the earlier one. So look back from each number, and fill the map on the way.

1. Start with an empty map called `seen`.
2. For every index `i`, look up the complement, `target - nums[i]`, in `seen`.
3. If it's there, return its index and `i`.
4. If not, store `nums[i]` with its index `i`, and go on.

Dry run on `[3, 2, 4]` with `target = 6`:

| `i` | `nums[i]` | Complement | In `seen`?      | `seen` afterwards |
| --- | --------- | ---------- | --------------- | ----------------- |
| 0   | 3         | 3          | no, it's empty  | 3 → 0             |
| 1   | 2         | 4          | no              | 3 → 0, 2 → 1      |
| 2   | 4         | 2          | yes, at index 1 | return `[1, 2]`   |

**Why it works:** when you get to the later number of the pair, the earlier one is in the map, so you can't miss the pair. What if the same number comes again before that, and its new index replaces the old one? If that number belonged to the pair, both copies would give a valid answer, and the problem promises that there's only one. So the lost index can't matter.

**Time:** O(n) on average, for one lookup and at most one insertion per number. **Space:** O(n) for the map.

### Sort and Two Pointers

In a sorted array, you can find the pair without a map. Put one pointer on the smallest number and one on the largest, and add the two up:

- **The sum is too small:** the left number is too small even with the largest partner. So it can't be in the pair, and you can move on to the next larger one.
- **The sum is too large:** the right number is too large even with the smallest partner. So you can drop that one.

There's a catch, though. The answer has to be the indexes in the original array, and sorting moves the numbers around. So don't sort the numbers. Sort a list of the **indexes** instead, by the numbers they point to.

1. Make a list `order` with the indexes 0 to n − 1, and sort it by `nums[index]`.
2. Start with `left = 0` and `right = n - 1`, which are places in `order`.
3. Add up `nums[order[left]]` and `nums[order[right]]`.
4. If the sum is `target`, return `order[left]` and `order[right]`. If it's too small, move `left` one step to the right. If it's too large, move `right` one step to the left. Then go back to step 3.

Dry run on `[5, 1, 9, 4, 3]` with `target = 7`. In sorted order, the numbers are 1, 3, 4, 5, 9, so `order` is `[1, 4, 3, 0, 2]`:

| Left number | Right number | Sum | Next step                      |
| ----------- | ------------ | --- | ------------------------------ |
| 1           | 9            | 10  | too large, so drop the 9       |
| 1           | 5            | 6   | too small, so drop the 1       |
| 3           | 5            | 8   | too large, so drop the 5       |
| 3           | 4            | 7   | found: the indexes are 4 and 3 |

**Why it works:** you only drop a number when it's too small or too large for every partner that's left. So the two numbers of the pair are never dropped before they meet.

**Time:** O(n log n) for sorting. After that, every step drops a number, so the pointers need at most n − 1 steps. **Space:** O(n) for the list of indexes.

### Pitfalls

> [!WARNING]
> Look up the complement **before** you store the current number. If you store it first, a number can find itself: for `[3, 2, 4]` and `target = 6`, you'd get `[0, 0]`, as if there were two 3s.

- **Returning the numbers:** the answer to the first example is `[0, 1]`, not `[2, 7]`.
- **Sorting the array itself:** then you find the right numbers, but you no longer know where they were.

### Interview follow-ups

- **What if the array is already sorted?** Then use the two pointers directly on the array. No index gets lost, so you need no extra list. That's O(n) time and O(1) space, and it's LeetCode 167.
- **What if you only have to say whether there's a pair?** Then you don't need the indexes. A hash set is enough in place of the map. If you're allowed to change the array, you can also sort it and use the two pointers, without a list of your own.
- **How do you count all the pairs?** Store how often each number has come up, not where. At every number, first add the count of its complement to the answer, then count the number itself. For `[1, 1, 1]` and `target = 2`, that gives 3.
- **What about three numbers with a given sum?** Sort the array and fix one number. Then the other two are this problem again, on a sorted array. That's O(n²) in total, and it's the "3-Sum Problem", later in this sheet.
- **Is the hash map always O(n)?** On average, yes. In the worst case, many numbers end up in the same place in the table, and every lookup has to go through them, which can make it O(n²). If you need a guarantee, take the solution with sorting: it's always O(n log n).

## Approach (C++)

- Look up keys with `find` or `count`. `seen[complement]` creates the key if it's missing and returns 0, and that looks as if the number were at index 0.
- `iota` from `<numeric>` fills `order` with 0, 1, 2 and so on.

## Approach (Java)

- `seen.get(...)` returns `null` for a missing key. If you assign that to an `int`, you get a `NullPointerException`. So use an `Integer` and compare it with `null`, or ask `containsKey` first.
- `Arrays.sort` only takes a comparator for objects, so `order` has to be an `Integer[]`, not an `int[]`.

## Approach (Python)

- `target - number in seen` is O(1) on average for a dictionary. The same check on the list `nums` goes through the whole list, which makes the solution O(n²). So does `nums.index(...)`.

## Approach (JavaScript)

- Ask with `seen.has(complement)`, not with `if (seen.get(complement))`. The stored index can be 0, and JavaScript treats 0 as false.
- `sort()` without a comparator compares numbers as text, so 10 comes before 9. Always pass one, as in the solution.

## Complexity

| Approach              | Time            | Space | When to use                                                          |
| --------------------- | --------------- | ----- | -------------------------------------------------------------------- |
| Hash Map              | O(n) on average | O(n)  | The best choice for this problem                                     |
| Sort and Two Pointers | O(n log n)      | O(n)  | When the array is already sorted: then it's O(n) time and O(1) space |

## Solution: Hash Map

Time: O(n) on average
Space: O(n)

```cpp
class Solution {
public:
    vector<int> twoSum(vector<int>& nums, int target) {
        unordered_map<int, int> seen;  // number -> its index
        for (int i = 0; i < (int)nums.size(); i++) {
            auto it = seen.find(target - nums[i]);
            if (it != seen.end()) return {it->second, i};
            seen[nums[i]] = i;  // only now, so that a number can't find itself
        }
        return {};  // never happens, because there's always a pair
    }
};
```

```java
class Solution {
    public int[] twoSum(int[] nums, int target) {
        Map<Integer, Integer> seen = new HashMap<>(); // number -> its index
        for (int i = 0; i < nums.length; i++) {
            Integer j = seen.get(target - nums[i]); // null if it hasn't come up
            if (j != null) return new int[] {j, i};
            seen.put(nums[i], i); // only now, so that a number can't find itself
        }
        return new int[0]; // never happens, because there's always a pair
    }
}
```

```python
class Solution:
    def twoSum(self, nums: list[int], target: int) -> list[int]:
        seen = {}  # number -> its index
        for i, number in enumerate(nums):
            if target - number in seen:
                return [seen[target - number], i]
            seen[number] = i  # only now, so that a number can't find itself
        return []  # never happens, because there's always a pair
```

```javascript
var twoSum = function (nums, target) {
  const seen = new Map(); // number -> its index
  for (let i = 0; i < nums.length; i++) {
    const complement = target - nums[i];
    if (seen.has(complement)) return [seen.get(complement), i];
    seen.set(nums[i], i); // only now, so that a number can't find itself
  }
  return []; // never happens, because there's always a pair
};
```

## Solution: Sort and Two Pointers

Time: O(n log n)
Space: O(n)

```cpp
class Solution {
public:
    vector<int> twoSum(vector<int>& nums, int target) {
        int n = nums.size();
        vector<int> order(n);
        iota(order.begin(), order.end(), 0);  // 0, 1, 2, and so on
        sort(order.begin(), order.end(), [&](int a, int b) { return nums[a] < nums[b]; });
        int left = 0, right = n - 1;
        while (left < right) {
            int sum = nums[order[left]] + nums[order[right]];
            if (sum == target) return {order[left], order[right]};
            if (sum < target) {
                left++;  // too small even with the largest partner
            } else {
                right--;  // too large even with the smallest partner
            }
        }
        return {};  // never happens, because there's always a pair
    }
};
```

```java
class Solution {
    public int[] twoSum(int[] nums, int target) {
        int n = nums.length;
        Integer[] order = new Integer[n];
        for (int i = 0; i < n; i++) order[i] = i;
        Arrays.sort(order, (a, b) -> Integer.compare(nums[a], nums[b]));
        int left = 0, right = n - 1;
        while (left < right) {
            int sum = nums[order[left]] + nums[order[right]];
            if (sum == target) return new int[] {order[left], order[right]};
            if (sum < target) {
                left++; // too small even with the largest partner
            } else {
                right--; // too large even with the smallest partner
            }
        }
        return new int[0]; // never happens, because there's always a pair
    }
}
```

```python
class Solution:
    def twoSum(self, nums: list[int], target: int) -> list[int]:
        order = sorted(range(len(nums)), key=lambda i: nums[i])
        left, right = 0, len(nums) - 1
        while left < right:
            total = nums[order[left]] + nums[order[right]]
            if total == target:
                return [order[left], order[right]]
            if total < target:
                left += 1  # too small even with the largest partner
            else:
                right -= 1  # too large even with the smallest partner
        return []  # never happens, because there's always a pair
```

```javascript
var twoSum = function (nums, target) {
  const order = nums.map((_, i) => i).sort((a, b) => nums[a] - nums[b]);
  let left = 0;
  let right = nums.length - 1;
  while (left < right) {
    const sum = nums[order[left]] + nums[order[right]];
    if (sum === target) return [order[left], order[right]];
    if (sum < target) {
      left++; // too small even with the largest partner
    } else {
      right--; // too large even with the smallest partner
    }
  }
  return []; // never happens, because there's always a pair
};
```
