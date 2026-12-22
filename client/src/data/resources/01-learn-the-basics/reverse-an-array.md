---
tutorials:
  - dsa/dsa-two-pointers
  - dsa/dsa-recursion-basics
  - dsa/dsa-array-operations
  - dsa/dsa-time-complexity
---

## Overview

Reverse the array `arr` **in place**: the first item goes to the last position, the second item to the second-to-last position, and so on. `reverseArray` returns nothing. The judge looks at the array you were given, so a new array that you build on the side doesn't count.

For `[1, 4, 3, 2, 6, 5]`:

| Index  | 0   | 1   | 2   | 3   | 4   | 5   |
| ------ | --- | --- | --- | --- | --- | --- |
| Before | 1   | 4   | 3   | 2   | 6   | 5   |
| After  | 5   | 6   | 2   | 3   | 4   | 1   |

The items at the two ends have changed places, then the next two, then the two in the middle. When the number of items is odd, the middle one stays where it is: `[4, 5, 2]` becomes `[2, 5, 4]`.

The sheet lists this problem as recursion practice, so this note covers both a loop and a recursive version.

## Concepts

- **In place:** change the array itself and use only a few extra variables, no second array.
- **Swap:** let two items change places. Writing to the first place destroys the item that was there, so save it in a variable first, or use your language's shortcut.
- **Two pointers:** two indexes that move through the array together. Here one starts at each end, and they meet in the middle.
- **Recursion:** a function that calls itself on a smaller piece of the same problem. It needs a **base case**, a piece so small that there's nothing left to do.

## Approach

:::details Hint 1
Which item has to move to index 0? And where does the item that was there have to go?
:::

:::details Hint 2
Swap the first and the last item. Both are now in their final places. Which part of the array is still left to reverse?
:::

The simplest way uses a second array: copy the items into it from back to front, then copy them back. That's O(n) time, but it also takes O(n) extra space, and the task is to work in place.

Look at where a single item goes. With n items, the one at index `i` moves to index `n - 1 - i`, and the one from `n - 1 - i` moves to index `i`. The items change places in pairs, so one swap puts two items in their final places, and no second array is needed.

After you swap the two ends, those two are done. What's left is the same problem again, one step smaller: reverse everything between them. You can write that as a loop or as recursion.

### Two Pointers

1. Put `left` on the first index and `right` on the last.
2. While `left < right`, swap `arr[left]` and `arr[right]`. Then move `left` one step to the right and `right` one step to the left.

Dry run on `[1, 4, 3, 2, 6, 5]`:

| `left` | `right` | Swap                            | Array                |
| ------ | ------- | ------------------------------- | -------------------- |
| 0      | 5       | 1 and 5                         | `[5, 4, 3, 2, 6, 1]` |
| 1      | 4       | 4 and 6                         | `[5, 6, 3, 2, 4, 1]` |
| 2      | 3       | 3 and 2                         | `[5, 6, 2, 3, 4, 1]` |
| 3      | 2       | none, the pointers have crossed | `[5, 6, 2, 3, 4, 1]` |

At any moment, everything outside `left` and `right` is already in its final place. When the loop stops, at most one item is left between them: the middle one, which doesn't have to move.

**Time:** O(n), because each of the n / 2 swaps takes constant time. **Space:** O(1), for the two indexes.

### Recursion

The recursive version says the same thing in two sentences: swap the two ends, then reverse what's between them. A helper `reversePart(arr, left, right)` reverses the items from `left` to `right`:

1. **Base case:** if `left >= right`, the part has one item or none, so return.
2. Swap `arr[left]` and `arr[right]`.
3. Call `reversePart(arr, left + 1, right - 1)` for the part in between.

`reverseArray` makes the first call, with the whole array. Dry run on `[1, 4, 3, 2, 6, 5]`:

```text
reversePart(0, 5)        swap 1 and 5    [5, 4, 3, 2, 6, 1]
  reversePart(1, 4)      swap 4 and 6    [5, 6, 3, 2, 4, 1]
    reversePart(2, 3)    swap 3 and 2    [5, 6, 2, 3, 4, 1]
      reversePart(3, 2)  left >= right, so return
```

Compare it with the loop. The parameters are the two pointers, one call is one pass of the loop, and the base case is the moment the loop stops.

**Time:** O(n), for about n / 2 calls with one swap each. **Space:** O(n), even though there's no second array. Every call waits on the call stack until the one it made has finished, so up to n / 2 calls are waiting at once. That's too many for a large array: Python stops at 1,000 calls by default, and Java and JavaScript run out of stack after roughly 10,000.

### Pitfalls

> [!WARNING]
> Stop in the middle. If you swap `arr[i]` with `arr[n - 1 - i]` for **every** `i` from 0 to n − 1, each pair is swapped twice, and the array ends up exactly as it started.

- **Losing an item in the swap:** after `arr[left] = arr[right]`, the old value of `arr[left]` is gone. Copying `arr[left]` back to `arr[right]` then gives you the same number twice. Save it in a variable first.
- **Assigning a new array to `arr`:** in Java, Python and JavaScript, that only makes your own variable point to another array. The one the judge looks at doesn't change. In C++ `arr` is a reference, so assigning to it works, but you still needed a second array.
- **An empty array:** `right` starts at −1, so the loop doesn't run and the recursion returns at once. No special case is needed.

### Interview follow-ups

- **How do you reverse only the part from index i to index j?** Start with `left = i` and `right = j`. The rest stays the same, and `reversePart` already does it.
- **How do you rotate an array to the left by d places, using only reversals?** Reverse the first d items, reverse the rest, then reverse the whole array. For `[1, 2, 3, 4, 5]` and d = 2: `[2, 1, 3, 4, 5]`, then `[2, 1, 5, 4, 3]`, then `[3, 4, 5, 1, 2]`. It's O(n) time and O(1) space, and it's a common way to solve "Left rotate an array by D places" later in this sheet.
- **Can you write the recursion with a single index?** Yes. The partner of index `i` is always `n - 1 - i`, so `reverse(i)` swaps those two and calls `reverse(i + 1)`. The base case is `i >= n / 2`.
- **Which version would you use in real code?** The loop. It does the same swaps, needs no call stack, and can't fail on a large array.
- **Does the recursion always need O(n) stack space?** Not if the compiler turns it into a loop. The recursive call is the last thing the function does (a tail call), so nothing has to be remembered. C++ compilers usually do this when optimisation is on. Java, Python and JavaScript in Node don't.
- **How would you reverse a string?** With the same swaps, if you can change the string. In Java, Python and JavaScript you can't, so turn it into an array of characters first.

## Approach (C++)

- `reverse(arr.begin(), arr.end())` does the whole job in place, but in an interview you'd be asked to write it yourself.
- Pass the array to the helper by reference, `vector<int> &arr`. Without the `&`, every call swaps the items of its own copy, and the original never changes.

## Approach (Java)

- There's no library call for an `int[]`. `Collections.reverse(Arrays.asList(arr))` compiles but changes nothing: `Arrays.asList` turns an `int[]` into a list with a single item, the array itself.

## Approach (Python)

- `arr[left], arr[right] = arr[right], arr[left]` swaps without a temporary variable, because the right-hand side is worked out first.
- `arr.reverse()` and `arr[:] = arr[::-1]` both change the given list. `arr = arr[::-1]` doesn't: it makes a new list and leaves the given one alone.
- The recursive version raises Python's recursion limit first. Without that, it fails on lists of about 2,000 items or more.

## Approach (JavaScript)

- `[arr[left], arr[right]] = [arr[right], arr[left]]` swaps without a temporary variable.
- `arr.reverse()` changes the given array in place. `toReversed()` and `[...arr].reverse()` make a new one instead.

## Complexity

| Approach     | Time | Space | When to use                                        |
| ------------ | ---- | ----- | -------------------------------------------------- |
| Two Pointers | O(n) | O(1)  | Always, unless you're asked for recursion          |
| Recursion    | O(n) | O(n)  | To practise recursion, on arrays that aren't large |

## Solution: Two Pointers

Time: O(n)
Space: O(1)

```cpp
class Solution {
  public:
    void reverseArray(vector<int> &arr) {
        int left = 0, right = (int)arr.size() - 1;
        while (left < right) {
            swap(arr[left], arr[right]);  // both items are now in their final places
            left++;
            right--;
        }
    }
};
```

```java
class Solution {
    public void reverseArray(int arr[]) {
        int left = 0, right = arr.length - 1;
        while (left < right) {
            int temp = arr[left]; // swap: both items are now in their final places
            arr[left] = arr[right];
            arr[right] = temp;
            left++;
            right--;
        }
    }
}
```

```python
class Solution:
    def reverseArray(self, arr):
        left, right = 0, len(arr) - 1
        while left < right:
            arr[left], arr[right] = arr[right], arr[left]  # both are now in their final places
            left += 1
            right -= 1
```

```javascript
class Solution {
  reverseArray(arr) {
    let left = 0;
    let right = arr.length - 1;
    while (left < right) {
      [arr[left], arr[right]] = [arr[right], arr[left]]; // both are now in their final places
      left++;
      right--;
    }
  }
}
```

## Solution: Recursion

Time: O(n)
Space: O(n)

```cpp
class Solution {
  public:
    void reverseArray(vector<int> &arr) {
        reversePart(arr, 0, (int)arr.size() - 1);
    }

  private:
    // reverses the items from index left to index right
    void reversePart(vector<int> &arr, int left, int right) {
        if (left >= right) return;  // one item or none: nothing left to do
        swap(arr[left], arr[right]);
        reversePart(arr, left + 1, right - 1);  // the same problem, one step smaller
    }
};
```

```java
class Solution {
    public void reverseArray(int arr[]) {
        reversePart(arr, 0, arr.length - 1);
    }

    // reverses the items from index left to index right
    private void reversePart(int[] arr, int left, int right) {
        if (left >= right) return; // one item or none: nothing left to do
        int temp = arr[left];
        arr[left] = arr[right];
        arr[right] = temp;
        reversePart(arr, left + 1, right - 1); // the same problem, one step smaller
    }
}
```

```python
import sys

sys.setrecursionlimit(10**6)  # the default limit of 1,000 calls is too low for long lists


class Solution:
    def reverseArray(self, arr):
        self.reverse_part(arr, 0, len(arr) - 1)

    def reverse_part(self, arr, left, right):
        """Reverses the items from index left to index right."""
        if left >= right:  # one item or none: nothing left to do
            return
        arr[left], arr[right] = arr[right], arr[left]
        self.reverse_part(arr, left + 1, right - 1)  # the same problem, one step smaller
```

```javascript
class Solution {
  reverseArray(arr) {
    this.reversePart(arr, 0, arr.length - 1);
  }

  // reverses the items from index left to index right
  reversePart(arr, left, right) {
    if (left >= right) return; // one item or none: nothing left to do
    [arr[left], arr[right]] = [arr[right], arr[left]];
    this.reversePart(arr, left + 1, right - 1); // the same problem, one step smaller
  }
}
```
