---
tutorials:
  - dsa/dsa-array-operations
  - dsa/dsa-stack-problems
  - dsa/dsa-time-complexity
---

## Overview

A number in `arr` is a **leader** if no number to its right is larger than it. The last number is always a leader, because there's nothing to its right. Return all the leaders in the order in which they stand in the array.

For `[16, 17, 4, 3, 5, 2]`:

| Number | Is there a larger one to its right? | Leader? |
| ------ | ----------------------------------- | ------- |
| 16     | yes, 17                             | no      |
| 17     | no                                  | yes     |
| 4      | yes, 5                              | no      |
| 3      | yes, 5                              | no      |
| 5      | no                                  | yes     |
| 2      | no, it's the last number            | yes     |

So return `[17, 5, 2]`.

An equal number to the right is fine: in `[30, 10, 10, 5]`, all four numbers are leaders.

## Concepts

- **Largest number so far:** one variable that holds the largest number you've seen. Compare it with each new number, and update it if the new one is larger.

## Approach

:::details Hint 1
To find out whether a number is a leader, do you have to know all the numbers to its right, or is one of them enough?
:::

:::details Hint 2
In which direction do you have to go through the array, so that you already know this one number when you need it?
:::

The brute force compares every number with all the numbers to its right. That's O(n²).

But you don't need all of them. If a number is at least as large as the **largest** number to its right, it's at least as large as every number there. So one comparison per number is enough, if you know the largest one.

From left to right, that's hard to know, because the numbers you need are still ahead of you. So go from **right to left**. Then you've already seen everything to the right of the current number, and one variable can hold the largest of it.

### Scan from the Right

1. Start with an empty list `result`, and set `largest` to the last number. That makes sure that the last number passes the check in step 2.
2. Go from the last number to the first. If the number is at least as large as `largest`, it's a leader. Add it to `result`, and set `largest` to it.
3. You found the leaders from right to left, so reverse `result` at the end.

Dry run on `[16, 17, 4, 3, 5, 2]`:

| Number | `largest` before | Leader? | `result` afterwards |
| ------ | ---------------- | ------- | ------------------- |
| 2      | 2                | yes     | `[2]`               |
| 5      | 2                | yes     | `[2, 5]`            |
| 3      | 5                | no      | `[2, 5]`            |
| 4      | 5                | no      | `[2, 5]`            |
| 17     | 5                | yes     | `[2, 5, 17]`        |
| 16     | 17               | no      | `[2, 5, 17]`        |

Reversed, that's `[17, 5, 2]`.

**Why it works:** when you get to a number, `largest` is the largest number to its right. Only a leader can change it, because any other number is smaller than something to its right.

**Time:** O(n), one pass and one reversal. **Space:** O(1) besides the result.

### Pitfalls

> [!WARNING]
> Compare with `>=`, not with `>`. An equal number to the right doesn't stop a number from being a leader. For `[10, 4, 2, 4, 1]`, you'd get `[10, 4]` with `>` instead of `[10, 4, 4, 1]`. You'd lose the first 4, and the 1 too, because the last number is compared with itself.

- **Forgetting to reverse:** the problem wants the leaders in the order of the array, and you find them from right to left.
- **Adding every leader at the front of the list:** that gives you the right order without reversing, but each time, all the leaders in the list have to move by one place. If every number is a leader, that's O(n²).

### Interview follow-ups

- **What if a leader has to be larger than everything to its right?** Then compare with `>`, and start with `largest = -1` instead of the last number, so that the last number still passes. There are no negative numbers here, so −1 is low enough. You may know this version as a question about buildings: which ones can see the ocean on the right, if every building at least as high blocks the view? That's LeetCode 1762 (premium).
- **What if the numbers come in one at a time from the left, and you always need the current leaders?** Keep the leaders in a stack. A new number ends the leadership of every smaller number before it. So remove numbers from the top for as long as they're smaller than the new one, and then put the new one on top. For `[16, 17, 4, 3, 5]`, the stack ends up as `[17, 5]`. Every number is added once and removed at most once, so that's O(n) in total. It's called a monotonic stack, and you'll need it again for "Next Greater Element", later in this sheet.
- **What if you need the largest number to the right of every number?** Use the same scan, and start with `largest = -1`. At each index, write down `largest` before you update it. That's LeetCode 1299, which wants −1 for the last number.

## Approach (Java)

- `Collections.reverse(result)` reverses the list in place.

## Approach (Python)

- `result.insert(0, number)` is the slow way of adding at the front. For 100,000 leaders, it takes a few seconds, while `append` and one `reverse()` need a few milliseconds.

## Approach (JavaScript)

- `unshift` adds at the front, and it has to move all the other numbers. Use `push`, and `reverse()` at the end.

## Solution

Time: O(n)
Space: O(1) besides the result

```cpp
class Solution {
  public:
    vector<int> leaders(vector<int>& arr) {
        vector<int> result;
        int largest = arr.back();  // the largest number to the right
        for (int i = (int)arr.size() - 1; i >= 0; i--) {
            if (arr[i] >= largest) {
                result.push_back(arr[i]);
                largest = arr[i];
            }
        }
        reverse(result.begin(), result.end());  // they were found from right to left
        return result;
    }
};
```

```java
class Solution {
    static ArrayList<Integer> leaders(int arr[]) {
        ArrayList<Integer> result = new ArrayList<>();
        int largest = arr[arr.length - 1]; // the largest number to the right
        for (int i = arr.length - 1; i >= 0; i--) {
            if (arr[i] >= largest) {
                result.add(arr[i]);
                largest = arr[i];
            }
        }
        Collections.reverse(result); // they were found from right to left
        return result;
    }
}
```

```python
class Solution:
    def leaders(self, arr: list[int]) -> list[int]:
        result = []
        largest = arr[-1]  # the largest number to the right
        for number in reversed(arr):
            if number >= largest:
                result.append(number)
                largest = number
        result.reverse()  # they were found from right to left
        return result
```

```javascript
class Solution {
  leaders(a) {
    const result = [];
    let largest = a[a.length - 1]; // the largest number to the right
    for (let i = a.length - 1; i >= 0; i--) {
      if (a[i] >= largest) {
        result.push(a[i]);
        largest = a[i];
      }
    }
    return result.reverse(); // they were found from right to left
  }
}
```
