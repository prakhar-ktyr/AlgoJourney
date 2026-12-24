---
tutorials:
  - dsa/dsa-array-operations
  - dsa/dsa-time-complexity
---

## Overview

Rotate the array `arr` to the **right** by one place: every number moves one place to the right, and the last one, which would fall off the end, comes back at the front. GFG calls this direction clockwise.

For `[1, 2, 3, 4, 5]`:

| Index  | 0   | 1   | 2   | 3   | 4   |
| ------ | --- | --- | --- | --- | --- |
| Before | 1   | 2   | 3   | 4   | 5   |
| After  | 5   | 1   | 2   | 3   | 4   |

`rotate` returns nothing. The judge looks at the array you were given, so a new array that you build on the side doesn't count.

> [!NOTE]
> The sheet's title says left, but the GFG problem that it links to rotates to the right. This note solves the GFG problem. Rotating to the left is the mirror image, and it's the first of the interview follow-ups below.

## Concepts

- **Rotation:** all numbers move by the same distance in the same direction. A number that falls off one end comes back at the other end.
- **Overwriting:** writing to a place destroys the number that was there. So before you write to a place, make sure that its old number has been copied somewhere else.
- **In place:** change the array itself and use only a few extra variables, no second array.

## Approach

:::details Hint 1
One number doesn't just move one place to the right. Which one is it, and what happens to it when you start moving the others?
:::

:::details Hint 2
Suppose you copy the 1 into the place of the 2. Where's the 2 now? In which order can you move the numbers so that none of them gets lost?
:::

The simplest way uses a second array. Put the last number at index 0, put every other number one index further than before, and copy everything back. That's O(n) time, but it also takes O(n) extra space, although each number only has to move by one place.

So let the numbers move inside the array itself. Each one goes into the place of its right neighbour, and it overwrites whatever is there. That means a number can only move after its right neighbour has moved. The 3 has to wait for the 4, and the 4 has to wait for the 5.

The 5 is the last number. It doesn't have to wait for anybody, but its new place, index 0, isn't free yet. So keep it in a variable for now. Then the 4 can move, then the 3, and so on, from right to left. When they're all done, index 0 is free, and the 5 goes there.

### Shift by One Place

1. Save the last number in a variable, `last`.
2. Let `i` go from the last index down to 1, and set `arr[i] = arr[i - 1]`.
3. Set `arr[0] = last`.

Dry run on `[1, 2, 3, 4, 5]`, with `last = 5`:

| Step              | Array             |
| ----------------- | ----------------- |
| start             | `[1, 2, 3, 4, 5]` |
| `arr[4] = arr[3]` | `[1, 2, 3, 4, 4]` |
| `arr[3] = arr[2]` | `[1, 2, 3, 3, 4]` |
| `arr[2] = arr[1]` | `[1, 2, 2, 3, 4]` |
| `arr[1] = arr[0]` | `[1, 1, 2, 3, 4]` |
| `arr[0] = last`   | `[5, 1, 2, 3, 4]` |

**Why it works:** every step writes to a place whose old number is already safe. For the last place, it's in `last`. For every other place, it was copied one place to the right in the step before. So no number gets lost.

**Time:** O(n), because each number moves once. **Space:** O(1), for one variable.

### Pitfalls

> [!WARNING]
> Don't move the numbers from left to right. `arr[1] = arr[0]` destroys the old `arr[1]` before it has moved, and the same happens in every later step. For `[1, 2, 3, 4, 5]`, you'd get `[5, 1, 1, 1, 1]`.

- **Not saving the last number:** the first step of the loop overwrites it, so save it before the loop.
- **Letting `i` go down to 0:** `arr[i - 1]` is then `arr[-1]`, which is outside the array in C++ and Java. The loop ends at index 1.
- **A special case for one number:** you don't need it. The loop doesn't run, and `last` goes back to where it came from.

### Interview follow-ups

- **How do you rotate to the left by one place, as in the sheet's title?** Mirror every step. `[1, 2, 3, 4, 5]` becomes `[2, 3, 4, 5, 1]`:

  | Step              | Right by one                                         | Left by one                                        |
  | ----------------- | ---------------------------------------------------- | -------------------------------------------------- |
  | Save              | the last number                                      | the first number                                   |
  | Move              | `arr[i] = arr[i - 1]`, with `i` from n − 1 down to 1 | `arr[i] = arr[i + 1]`, with `i` from 0 up to n − 2 |
  | Put the saved one | at index 0                                           | at index n − 1                                     |

- **How do you rotate by k places?** You could do this k times, but that takes O(n · k). Three reversals do it in O(n) for any k. That's the [next problem](/dsa-sheet/problem/left-rotate-an-array-by-d-places) in the sheet.
- **Can you do it with swaps only?** Yes. For every index `i` from 1 to n − 1, swap `arr[0]` and `arr[i]`. Index 0 then plays the role of the variable: it always holds the number that belongs in the next place. For `[1, 2, 3, 4]`, you get `[2, 1, 3, 4]`, `[3, 1, 2, 4]` and `[4, 1, 2, 3]`.
- **What if the array gets rotated again and again?** Then don't move anything. Remember in a variable `start` where the array begins, and read number `i` from `arr[(start + i) % n]`. Rotating only changes `start`, so it's O(1). A ring buffer, a queue in an array of fixed size, works like that.
- **What about a linked list?** There, no other node has to move. You take the last node off and put it at the front. In a singly linked list, that's still O(n), because you have to walk to the node before the last one first.

## Approach (C++)

- The library can do it in one line: `std::rotate(arr.rbegin(), arr.rbegin() + 1, arr.rend());`. You need the `std::` even after `using namespace std;`, because your own method is called `rotate` too, and inside the class it hides the library's function. For the left rotation, use `begin()` and `end()` instead of `rbegin()` and `rend()`.

## Approach (Java)

- `System.arraycopy(arr, 0, arr, 1, arr.length - 1)` can replace the loop. It's safe even though it copies within the same array: it works as if the numbers went to a temporary array first.

## Approach (Python)

- `arr.insert(0, arr.pop())` does it in one line. It's O(n) as well, because `insert` moves all the other items.
- `arr = [arr[-1]] + arr[:-1]` only makes your own variable point to a new list, and the judge's list stays as it was. With `arr[:] = …` you'd change the list itself, but you'd still need O(n) extra space.

## Approach (JavaScript)

- `arr.unshift(arr.pop())` does it in one line. It's O(n) as well, because `unshift` moves all the other numbers.

## Solution

Time: O(n)
Space: O(1)

```cpp
class Solution {
  public:
    void rotate(vector<int> &arr) {
        int n = arr.size();
        int last = arr[n - 1];  // the loop overwrites it first
        for (int i = n - 1; i > 0; i--) {
            arr[i] = arr[i - 1];  // the old arr[i] has already been copied
        }
        arr[0] = last;
    }
};
```

```java
class Solution {
    public void rotate(int[] arr) {
        int n = arr.length;
        int last = arr[n - 1]; // the loop overwrites it first
        for (int i = n - 1; i > 0; i--) {
            arr[i] = arr[i - 1]; // the old arr[i] has already been copied
        }
        arr[0] = last;
    }
}
```

```python
class Solution:
    def rotate(self, arr: list[int]) -> None:
        last = arr[-1]  # the loop overwrites it first
        for i in range(len(arr) - 1, 0, -1):
            arr[i] = arr[i - 1]  # the old arr[i] has already been copied
        arr[0] = last
```

```javascript
class Solution {
  rotate(arr) {
    const last = arr[arr.length - 1]; // the loop overwrites it first
    for (let i = arr.length - 1; i > 0; i--) {
      arr[i] = arr[i - 1]; // the old arr[i] has already been copied
    }
    arr[0] = last;
  }
}
```
