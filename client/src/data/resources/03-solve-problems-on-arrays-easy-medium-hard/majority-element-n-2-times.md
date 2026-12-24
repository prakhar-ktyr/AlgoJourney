---
tutorials:
  - dsa/dsa-hash-maps-sets
  - dsa/dsa-time-complexity
---

## Overview

One of the numbers in `nums` appears more than n / 2 times, where n is the length of the array. This number is called the **majority element**. Return it. The problem promises that there always is one.

- `[3, 2, 3]`: the 3 appears 2 times out of 3, so return 3.
- `[2, 2, 1, 1, 1, 2, 2]`: the 2 appears 4 times out of 7. That's more than 3.5, so return 2.

Exactly half isn't enough: `[1, 1, 2, 2]` has no majority element.

There can be 50,000 numbers. If you go through the whole array again for every number, that's up to 2.5 billion steps. LeetCode's follow-up asks for O(n) time and O(1) extra space.

## Concepts

- **Majority:** more than half. So there are more copies of the majority element than of all the other numbers together, and there can't be two such numbers.
- **Hash map:** stores a value for each key and finds it in O(1) on average. Here, it could hold a counter for each number.

## Approach

:::details Hint 1
How would you do it with as much extra memory as you like?
:::

:::details Hint 2
Imagine that the array is sorted. At which index do you find the majority element for sure?
:::

:::details Hint 3
Now without extra memory: take two **different** numbers out of the array. Can the majority element lose its majority that way?
:::

The brute force counts the copies of every number with a pass of its own. That's O(n²) time and O(1) space. There are two quick improvements:

- **Counting with a hash map:** one pass is enough to count all the numbers. As soon as a count is larger than n / 2, you have the answer. That's O(n) time on average, but it needs O(n) space.
- **Sorting:** in the sorted array, the copies of the majority element stand next to each other and fill more than half of the array. Such a long block always covers the middle, wherever it starts. So the answer is `nums[n / 2]`, after O(n log n) time for sorting.

For O(n) time **and** O(1) space, you need another idea. Take two **different** numbers out of the array. At most one of them is the majority element. So it loses one copy at most, while the others lose at least one number. It was ahead before, so it's still ahead. You can repeat that until there are no two different numbers left. Then all the numbers that remain are copies of the majority element.

You don't really have to take anything out. Go through the array, and remember only the numbers that are still waiting for a different partner. They're always copies of the same number, because two different ones would already have cancelled each other out. So all you have to store is this number, the `candidate`, and how many copies are waiting, the `count`.

### Boyer–Moore Voting

1. Start with `count = 0`.
2. Go through the numbers. If `count` is 0, no copies are waiting, so the current number becomes the new `candidate`.
3. If the number equals `candidate`, add 1 to `count`, because one more copy is waiting. If it's different, subtract 1, because it cancels out with one of the waiting copies.
4. After the last number, return `candidate`.

Dry run on `[2, 2, 1, 1, 1, 2, 2]`:

| Number | What happens             | `candidate` | `count` |
| ------ | ------------------------ | ----------- | ------- |
| 2      | new candidate            | 2           | 1       |
| 2      | one more copy is waiting | 2           | 2       |
| 1      | cancels out with a 2     | 2           | 1       |
| 1      | cancels out with a 2     | 2           | 0       |
| 1      | new candidate            | 1           | 1       |
| 2      | cancels out with the 1   | 1           | 0       |
| 2      | new candidate            | 2           | 1       |

The answer is 2.

**Why it works:** the two numbers that cancel out are always different. So every copy of the majority element that disappears takes one of the other numbers with it. There are fewer of those, so at least one copy is left at the end. But the only numbers left at the end are the waiting ones, and they're all copies of `candidate`. So `candidate` must be the majority element.

**Time:** O(n), one pass with a few steps per number. **Space:** O(1), for two variables.

### Pitfalls

> [!WARNING]
> The answer is only right if there **is** a majority element. For `[1, 2, 3]`, you get 3, which appears just once. If the problem doesn't promise a majority element, go through the array a second time, count the candidate, and check that it appears more than n / 2 times.

- **Not counting the new candidate:** the number that becomes the candidate is itself a waiting copy, so `count` has to go up to 1. If it stays at 0, every number replaces the one before it, and you always return the last number.
- **Reading `count` as the number of copies:** it only counts the ones that are still waiting. In the dry run, it's 1 at the end, although there are four 2s.

### Interview follow-ups

- **What about all the numbers that appear more than n / 3 times?** There can be two of them, but not more. So keep two candidates with two counts. A number that's different from both cancels out with one copy of each. At the end, check both in a second pass. That's "Majority Element (n/3 times)", later in this sheet.
- **What if the array is sorted?** Then the answer is the number in the middle, `nums[n / 2]`, and that takes O(1) time. If you first have to find out whether there's a majority element at all, look for the first and the last copy of the middle number with binary search. That's O(log n).
- **Can you do it with bits?** Yes. For each of the 32 places, count how many numbers have a 1 there. If it's more than half of them, the majority element has a 1 there too, and otherwise a 0. That's O(32 · n) time and O(1) space.
- **What if you pick numbers at random?** Pick one, count its copies, and stop if it's the majority element. Every pick is right with a chance of more than 1/2, so on average, you need fewer than two tries. That's O(n) time on average and O(1) space, but with bad luck it can take longer.

## Approach (C++)

- `nth_element(nums.begin(), nums.begin() + nums.size() / 2, nums.end())` puts the right number into the middle without sorting everything else. It takes O(n) on average, so you can use it instead of `sort`.

## Approach (Python)

- `Counter(nums).most_common(1)[0][0]`, with `Counter` from `collections`, is the hash map version in one line. It needs O(n) space.

## Approach (JavaScript)

- If you sort, take `nums[Math.floor(n / 2)]`. With an odd length, `n / 2` isn't a whole number, and you'd get `undefined`.

## Solution

Time: O(n)
Space: O(1)

```cpp
class Solution {
public:
    int majorityElement(vector<int>& nums) {
        int candidate = 0, count = 0;
        for (int number : nums) {
            if (count == 0) candidate = number;  // no copies are waiting
            if (number == candidate) {
                count++;
            } else {
                count--;  // the two cancel each other out
            }
        }
        return candidate;
    }
};
```

```java
class Solution {
    public int majorityElement(int[] nums) {
        int candidate = 0, count = 0;
        for (int number : nums) {
            if (count == 0) candidate = number; // no copies are waiting
            if (number == candidate) {
                count++;
            } else {
                count--; // the two cancel each other out
            }
        }
        return candidate;
    }
}
```

```python
class Solution:
    def majorityElement(self, nums: list[int]) -> int:
        candidate = count = 0
        for number in nums:
            if count == 0:
                candidate = number  # no copies are waiting
            if number == candidate:
                count += 1
            else:
                count -= 1  # the two cancel each other out
        return candidate
```

```javascript
var majorityElement = function (nums) {
  let candidate = 0;
  let count = 0;
  for (const number of nums) {
    if (count === 0) candidate = number; // no copies are waiting
    if (number === candidate) {
      count++;
    } else {
      count--; // the two cancel each other out
    }
  }
  return candidate;
};
```
