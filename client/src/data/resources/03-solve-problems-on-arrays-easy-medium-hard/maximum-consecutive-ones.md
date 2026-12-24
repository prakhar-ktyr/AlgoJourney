---
tutorials:
  - dsa/dsa-arrays-introduction
  - dsa/dsa-time-complexity
---

## Overview

`nums` holds only 0s and 1s. Return the length of the longest **run** of 1s, which means the largest number of 1s that stand right next to each other.

- `[1, 1, 0, 1, 1, 1]` has a run of two 1s and a run of three, so the answer is 3.
- `[1, 0, 1, 1, 0, 1]` has runs of one, two and one, so the answer is 2.

If there's no 1 at all, the answer is 0.

There can be 100,000 numbers. If they're all 1, counting the run again from every start takes about 5 billion steps, so aim for a single pass.

## Concepts

- **Run:** equal items that stand next to each other with nothing in between.
- **Running count:** a variable that you update with every item, so you never have to go back and count again.

## Approach

:::details Hint 1
You read the numbers one by one. What do you have to remember about the 1s so that you know, at any moment, how long the current run is?
:::

:::details Hint 2
What happens to that count when a 0 comes? And how do you keep the length of an earlier, longer run?
:::

The brute force starts at every index and counts how many 1s follow without a gap. That's O(n²), because it counts the same 1s again and again. In a run of five 1s, it counts five from the first one, then four from the second one, and so on.

But starting in the middle of a run is pointless. It can only give a smaller number than starting at its first 1. So go through each run just once, and count while you read. You need two variables: `run`, the length of the run that you're in right now, and `best`, the longest one so far.

### One Pass

1. Start with `run = 0` and `best = 0`.
2. Go through the numbers. For a 1, add 1 to `run`, and if `run` is now larger than `best`, update `best`. For a 0, set `run` back to 0.
3. Return `best`.

Dry run on `[1, 1, 0, 1, 1, 1]`:

| Number | `run` | `best` |
| ------ | ----- | ------ |
| 1      | 1     | 1      |
| 1      | 2     | 2      |
| 0      | 0     | 2      |
| 1      | 1     | 2      |
| 1      | 2     | 2      |
| 1      | 3     | 3      |

**Why it works:** after every number, `run` is the length of the run that ends right there. Every run has a last 1, and when you get to it, `run` is the full length of that run. So `best` has seen the length of every run.

**Time:** O(n), with a constant amount of work per number. **Space:** O(1).

### Pitfalls

> [!WARNING]
> Don't update `best` only when a 0 ends a run. If the array ends with a 1, no 0 comes after the last run, and you never count it: `[1, 1, 0, 1, 1, 1]` would give 2. Update `best` at every 1, or once more after the loop.

- **Setting `run` to 1 at a 0:** the 0 isn't part of any run, so the count starts at 0 again.
- **Setting `best` back as well:** only the current run ends at a 0. The record stays.

### Interview follow-ups

- **What if you may turn up to k zeros into ones?** Then you're looking for the longest part of the array with at most k zeros in it. Use a sliding window: move the right end on by one number at a time and count the zeros inside. While there are more than k, move the left end on. That's O(n) time and O(1) space. For `[1, 1, 0, 1, 1, 1]` and k = 1, the answer is 6. It's LeetCode 1004, "Max Consecutive Ones III", and it's in the sheet's sliding window step.
- **How do you return where the longest run starts?** Whenever you update `best`, also remember its first index, which is `i - run + 1`.
- **What about the longest run of any equal items, not only of 1s?** Compare each item with the one before it. If they're equal, add 1. If not, set `run` to 1 this time, because the new item is the start of its own run.
- **What if the array is a circle, so the last number is next to the first one?** Then a run can go over the end. Go around twice, with the index `i % n`, and never return more than n. For `[1, 1, 0, 1, 1, 1]`, the answer is 5.
- **What if the numbers come one at a time, and you can't store them?** Nothing changes. You only need the current number and the two variables.

## Approach (Python)

- `max(len(run) for run in "".join(map(str, nums)).split("0"))` does it in one line: turn the list into a string, cut it at every 0, and take the longest piece. It's O(n) too, but it builds a string and a list on the way.

## Solution

Time: O(n)
Space: O(1)

```cpp
class Solution {
public:
    int findMaxConsecutiveOnes(vector<int>& nums) {
        int run = 0, best = 0;
        for (int number : nums) {
            if (number == 1) {
                run++;
                best = max(best, run);
            } else {
                run = 0;  // the next 1 starts a new run
            }
        }
        return best;
    }
};
```

```java
class Solution {
    public int findMaxConsecutiveOnes(int[] nums) {
        int run = 0, best = 0;
        for (int number : nums) {
            if (number == 1) {
                run++;
                best = Math.max(best, run);
            } else {
                run = 0; // the next 1 starts a new run
            }
        }
        return best;
    }
}
```

```python
class Solution:
    def findMaxConsecutiveOnes(self, nums: list[int]) -> int:
        run = best = 0
        for number in nums:
            if number == 1:
                run += 1
                best = max(best, run)
            else:
                run = 0  # the next 1 starts a new run
        return best
```

```javascript
var findMaxConsecutiveOnes = function (nums) {
  let run = 0;
  let best = 0;
  for (const number of nums) {
    if (number === 1) {
      run++;
      best = Math.max(best, run);
    } else {
      run = 0; // the next 1 starts a new run
    }
  }
  return best;
};
```
