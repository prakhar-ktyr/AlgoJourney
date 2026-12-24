---
tutorials:
  - dsa/dsa-hash-maps-sets
  - dsa/dsa-hashing-problems
  - dsa/dsa-time-complexity
---

## Overview

**Consecutive** numbers follow each other without a gap, such as 5, 6, 7. Find the longest run of consecutive numbers that are all in `nums`, and return its length. The numbers can be anywhere in the array, in any order.

- `[100, 4, 200, 1, 3, 2]`: the array has 1, 2, 3 and 4, so the answer is 4.
- `[1, 0, 1, 2]`: the longest run is 0, 1, 2, so the answer is 3. The second 1 doesn't make it longer.
- An empty array is allowed. Then the answer is 0.

The problem asks for an algorithm that runs in O(n) time. Sorting takes O(n log n), so that's too slow here.

## Concepts

- **Hash set:** stores every value once, and tells you in O(1) on average whether a value is in it. There's more about it in [Hashing Theory](/dsa-sheet/problem/hashing-theory).

## Approach

:::details Hint 1
You're at the number 4, and you want to know how far the run goes on. Which question do you have to ask about the array, again and again? What makes the answer fast?
:::

:::details Hint 2
If you count up from 1, you get the whole run 1, 2, 3, 4. What do you get if you count up from 2, 3 or 4? Is that worth the time?
:::

:::details Hint 3
How can you tell, with a single question, that a number is the first one of its run?
:::

The brute force takes every number `x` and looks for `x + 1`, `x + 2` and so on. Each of these searches goes through the whole array, so that's O(n³) in the worst case.

With a sorted array, it's easier. The numbers of a run are next to each other, so you count how far each run goes, and skip equal numbers. That takes O(n log n) time for sorting. In an interview, it's a good first answer, but this problem asks for O(n).

So go back to the brute force and make it faster. The first step is the search: put all the numbers into a hash set, and the question "is `x + 1` there?" takes O(1) on average.

That isn't enough yet. Suppose the array has the numbers 1 to 100,000. From 1, you count 100,000 numbers. From 2, you count 99,999, and so on. That's about 5 billion steps, and nearly all of them count something you've already counted. Only the count from the **first** number of a run is useful, because it gives you the whole run.

How do you recognise the first number of a run? The number before it is missing. So if `x - 1` is in the set, `x` isn't the first one, and you can skip it.

### Hash Set

1. Put all the numbers into a hash set.
2. Go through the numbers in the set. If `x - 1` is in the set too, skip `x`.
3. If not, `x` is the first number of a run. Count how many of `x`, `x + 1`, `x + 2` and so on are in the set, until one is missing.
4. Return the largest count.

Dry run on `[100, 4, 200, 1, 3, 2]`:

| `x` | Is `x - 1` in the set? | Run        | Length |
| --- | ---------------------- | ---------- | ------ |
| 100 | no                     | 100        | 1      |
| 4   | yes, 3                 | skip it    |        |
| 200 | no                     | 200        | 1      |
| 1   | no                     | 1, 2, 3, 4 | 4      |
| 3   | yes, 2                 | skip it    |        |
| 2   | yes, 1                 | skip it    |        |

The order in which you go through the set doesn't matter.

**Time:** O(n) on average. There's a loop inside a loop, but you only count from the first number of each run, and every number belongs to just one run. So all the counting together takes at most n steps. **Space:** O(n) for the set.

### Pitfalls

> [!WARNING]
> Go through the numbers in the **set**, not in the array. The array can have many copies of the first number of a run, and you'd count the same run again for each of them. With 50,000 zeros and the numbers 1 to 50,000, that's 2.5 billion steps.

- **Leaving out the check for `x - 1`:** the answer is still right, but it takes O(n²) steps if there's a long run, as above.
- **Starting with `best = 1`:** for an empty array, the answer is 0.

### Interview follow-ups

- **How do you return the numbers of the longest run?** Save its first number together with its length. The rest follows from these two.
- **When is sorting the better choice?** When there's no O(n) extra memory for a set and you may sort the array in place, or when it's sorted already. After sorting, a single pass is enough. Remember to skip equal numbers, or `[0, 1, 1, 2]` gives 2 instead of 3.
- **What if the numbers come in one at a time, and you need the longest run after each of them?** Keep a hash map that stores the length of each run at both of its ends. When a new number `x` comes in, look up the run that ends at `x - 1` and the run that starts at `x + 1`. Together with `x`, they form one run. Store its length at its two new ends. That's O(1) on average for each number. Ignore a number that you've already seen.
- **Is it really always O(n)?** On average. A hash set gets slow if many numbers end up in the same place in its table. If you need a guarantee, sorting is always O(n log n).

## Approach (C++)

- Use `unordered_set`. A plain `set` is a sorted tree, so each lookup takes O(log n), and the whole solution O(n log n).

## Approach (Java)

- Use a `HashSet`. A `TreeSet` takes O(log n) for each lookup.

## Approach (Python)

- `x + 1 in nums` works for a list too, but it goes through the whole list. Make a set first: `numbers = set(nums)`.

## Approach (JavaScript)

- `nums.includes(x + 1)` goes through the whole array. Use a `Set` and `has`.

## Solution

Time: O(n) on average
Space: O(n)

```cpp
class Solution {
public:
    int longestConsecutive(vector<int>& nums) {
        unordered_set<int> numbers(nums.begin(), nums.end());
        int best = 0;
        for (int x : numbers) {
            if (numbers.count(x - 1)) continue;  // x isn't the first number of its run
            int last = x;
            while (numbers.count(last + 1)) last++;
            best = max(best, last - x + 1);
        }
        return best;
    }
};
```

```java
class Solution {
    public int longestConsecutive(int[] nums) {
        Set<Integer> numbers = new HashSet<>();
        for (int x : nums) numbers.add(x);
        int best = 0;
        for (int x : numbers) {
            if (numbers.contains(x - 1)) continue; // x isn't the first number of its run
            int last = x;
            while (numbers.contains(last + 1)) last++;
            best = Math.max(best, last - x + 1);
        }
        return best;
    }
}
```

```python
class Solution:
    def longestConsecutive(self, nums: list[int]) -> int:
        numbers = set(nums)
        best = 0
        for x in numbers:
            if x - 1 in numbers:
                continue  # x isn't the first number of its run
            last = x
            while last + 1 in numbers:
                last += 1
            best = max(best, last - x + 1)
        return best
```

```javascript
var longestConsecutive = function (nums) {
  const numbers = new Set(nums);
  let best = 0;
  for (const x of numbers) {
    if (numbers.has(x - 1)) continue; // x isn't the first number of its run
    let last = x;
    while (numbers.has(last + 1)) last++;
    best = Math.max(best, last - x + 1);
  }
  return best;
};
```
