---
tutorials:
  - dsa/dsa-bubble-sort
  - dsa/dsa-recursion-basics
  - dsa/dsa-time-complexity
---

## Overview

Sort the array `arr` in increasing order with bubble sort again, but this time write it with **recursion**. It's the same GeeksforGeeks problem as [Bubble Sort](/dsa-sheet/problem/bubble-sort), so `bubbleSort` still sorts the array in place and returns nothing. The sheet lists it a second time as practice in turning a loop into recursion.

For `[4, 1, 3, 9, 7]`, the result is `[1, 3, 4, 7, 9]`.

There are at most 1,000 numbers. That matters more here than in the loop version, because up to 1,000 calls can now be waiting for each other. C++, Java and JavaScript can handle that. Python can't without a small change, because it stops at 1,000 calls by default.

## Concepts

- **One pass of bubble sort:** go from left to right and swap every pair of neighbours that's in the wrong order. After that, the largest number is at the end.
- **Recursion:** a function that calls itself on a smaller piece of the same problem. It needs a **base case**, a piece so small that there's nothing left to do.
- **Call stack:** every call waits in memory until the call it made has finished. If n calls are waiting at once, that takes O(n) space.

## Approach

:::details Hint 1
After one pass of bubble sort, the largest number is at the end. What's left to do, and how is that like the problem you started with?
:::

:::details Hint 2
What has to change from one call to the next? And when is there nothing left to sort?
:::

The loop version makes a pass, then treats the array as one number shorter, and does the same thing again. "The same thing again, on something smaller" is exactly what recursion is.

So say it as one sentence: to sort the first `size` numbers, make one pass over them, which brings the largest one to the end, and then sort the first `size - 1` numbers.

`bubbleSort(arr)` has no parameter for the size, so write a helper that has one. The parameter takes over the work of the outer loop:

| In the loop version                | In the recursive version          |
| ---------------------------------- | --------------------------------- |
| the loop variable `end`            | the parameter `size`              |
| the loop ends when nothing is left | the base case, `size <= 1`        |
| `end--`                            | the next call, `size - 1`         |
| `break` when nothing was swapped   | `return` when nothing was swapped |

The inner loop, the pass itself, stays a loop.

### Recursion

`sortFirst(arr, size)` sorts the first `size` numbers:

1. If `size <= 1`, return. One number is always sorted.
2. Make one pass: let `j` go from 0 to `size - 2`, and swap `arr[j]` and `arr[j + 1]` if the left one is larger. Now the largest of the first `size` numbers is at index `size - 1`.
3. If the pass swapped nothing, the numbers are already in order, so return.
4. Call `sortFirst(arr, size - 1)` for the rest.

`bubbleSort(arr)` only makes the first call, with the size of the whole array. Here are the calls for `[4, 3, 2, 1]`:

```text
sortFirst(4)         pass over [4, 3, 2, 1]   -> [3, 2, 1, 4]
  sortFirst(3)       pass over [3, 2, 1]      -> [2, 1, 3, 4]
    sortFirst(2)     pass over [2, 1]         -> [1, 2, 3, 4]
      sortFirst(1)   one number, so return
```

For `[4, 1, 3, 9, 7]`, two calls are enough. The first pass gives `[1, 3, 4, 7, 9]`, and the second one swaps nothing.

**Time:** O(n²) on average and in the worst case, just like the loop version: the passes make (n − 1) + (n − 2) + … + 1 = n(n − 1) / 2 comparisons. For a sorted array, it's O(n), because the first pass swaps nothing. **Space:** O(n) in the worst case, because up to n calls wait on the call stack. The loop version needs only O(1).

### Pitfalls

> [!WARNING]
> Make the pass **before** the recursive call. If you make the call first and the pass afterwards, `[2, 3, 1]` ends up as `[2, 1, 3]`. A pass carries a large number all the way to the right, but moves a small one only one place to the left.

- **Leaving out the base case:** the calls go on forever, until the call stack is full. With `size <= 1` instead of `size == 1`, an empty array is covered too.
- **Letting `j` run too far:** the pass also reads `arr[j + 1]`, so `j` has to stop at `size - 2`.

### Interview follow-ups

- **Is the recursive version better than the loop?** No. It makes the same comparisons and swaps, but it needs O(n) memory for the calls, and it fails when the array is too long for the call stack. In real code, use the loop.
- **How do you work out the time from the recursion?** One call does a pass of n − 1 comparisons and then has the same problem with one number less: T(n) = T(n − 1) + O(n). That adds up to n + (n − 1) + … + 1, which is O(n²).
- **Does it always need the O(n) stack?** Not if the compiler turns the recursion into a loop. The recursive call is the last thing the function does (a **tail call**), so nothing has to be remembered. C++ compilers usually do this when optimisation is on. Java, Python and JavaScript in Node don't.
- **Can you get rid of the inner loop too?** Yes. Write the pass as a second recursive function: `pass(j)` compares `arr[j]` with `arr[j + 1]`, swaps them if needed, and calls `pass(j + 1)`. Each pass has finished before the next `sortFirst` starts, so at most about n calls are waiting at once. Don't put both loops into a single function that calls itself after every comparison: all the calls would wait for each other, about 500,000 of them for 1,000 numbers.

## Approach (C++)

- Pass the array to the helper by reference, `vector<int>& arr`. Without the `&`, every call sorts its own copy, and the array you were given stays as it was.

## Approach (Python)

- The solution raises the recursion limit first. Without that, 1,000 numbers in reverse order end in a `RecursionError`, because the calls that are already running count too.

## Approach (JavaScript)

- Inside a class, call the helper with `this.`: `this.sortFirst(…)`.

## Solution

Time: O(n²), or O(n) if the array is already sorted
Space: O(n)

```cpp
class Solution {
  public:
    void bubbleSort(vector<int>& arr) {
        sortFirst(arr, arr.size());
    }

  private:
    // sorts the first `size` numbers of arr
    void sortFirst(vector<int>& arr, int size) {
        if (size <= 1) return;  // one number is always sorted
        bool swapped = false;
        for (int j = 0; j < size - 1; j++) {
            if (arr[j] > arr[j + 1]) {
                swap(arr[j], arr[j + 1]);
                swapped = true;
            }
        }
        if (!swapped) return;  // already in order
        sortFirst(arr, size - 1);  // the largest number is at the end, sort the rest
    }
};
```

```java
class Solution {
    public void bubbleSort(int[] arr) {
        sortFirst(arr, arr.length);
    }

    // sorts the first `size` numbers of arr
    private void sortFirst(int[] arr, int size) {
        if (size <= 1) return; // one number is always sorted
        boolean swapped = false;
        for (int j = 0; j < size - 1; j++) {
            if (arr[j] > arr[j + 1]) {
                int temp = arr[j];
                arr[j] = arr[j + 1];
                arr[j + 1] = temp;
                swapped = true;
            }
        }
        if (!swapped) return; // already in order
        sortFirst(arr, size - 1); // the largest number is at the end, sort the rest
    }
}
```

```python
import sys

sys.setrecursionlimit(10**6)


class Solution:
    def bubbleSort(self, arr):
        self.sortFirst(arr, len(arr))

    # sorts the first `size` numbers of arr
    def sortFirst(self, arr, size):
        if size <= 1:
            return  # one number is always sorted
        swapped = False
        for j in range(size - 1):
            if arr[j] > arr[j + 1]:
                arr[j], arr[j + 1] = arr[j + 1], arr[j]
                swapped = True
        if not swapped:
            return  # already in order
        self.sortFirst(arr, size - 1)  # the largest number is at the end, sort the rest
```

```javascript
class Solution {
  bubbleSort(arr) {
    this.sortFirst(arr, arr.length);
  }

  // sorts the first `size` numbers of arr
  sortFirst(arr, size) {
    if (size <= 1) return; // one number is always sorted
    let swapped = false;
    for (let j = 0; j < size - 1; j++) {
      if (arr[j] > arr[j + 1]) {
        [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
        swapped = true;
      }
    }
    if (!swapped) return; // already in order
    this.sortFirst(arr, size - 1); // the largest number is at the end, sort the rest
  }
}
```
