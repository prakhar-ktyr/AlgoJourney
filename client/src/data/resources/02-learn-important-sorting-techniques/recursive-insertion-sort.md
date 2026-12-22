---
tutorials:
  - dsa/dsa-insertion-sort
  - dsa/dsa-recursion-basics
  - dsa/dsa-time-complexity
---

## Overview

Sort the array `arr` in increasing order with insertion sort again, but this time write it with **recursion**. It's the same GeeksforGeeks problem as [Insertion Sort](/dsa-sheet/problem/insertion-sort), so `insertionSort` still sorts the array in place and returns nothing. The sheet lists it a second time as practice in turning a loop into recursion.

For `[4, 1, 3, 9, 7]`, the result is `[1, 3, 4, 7, 9]`.

If you've done [Recursive Bubble Sort](/dsa-sheet/problem/recursive-bubble-sort), look out for the difference: there, the work comes before the recursive call. Here it comes after.

## Concepts

- **Inserting into a sorted part:** move every larger number one place to the right, then put the new number into the free place.
- **Recursion:** a function that calls itself on a smaller piece of the same problem. It needs a **base case**, a piece so small that there's nothing left to do.
- **Trusting the recursive call:** when you write the function, assume that the call on the smaller piece does its job. You only have to work out what's left to do afterwards.
- **Call stack:** every call waits in memory until the call it made has finished. If n calls are waiting at once, that takes O(n) space.

## Approach

:::details Hint 1
Suppose someone has already sorted everything except the last number. What's left to do?
:::

:::details Hint 2
Who sorts everything except the last number? You're writing a function that sorts the first few numbers of an array.
:::

Insertion sort always has a sorted part on the left, and each round inserts the next number into it. Look at the very last round: the first n − 1 numbers are sorted, and only the last one still has to go to its place.

Read that backwards, and it's a recursion: to sort the first `size` numbers, first sort the first `size - 1` numbers, then insert the last one. The first half of that sentence is the same problem with one number less, so a recursive call does it.

`insertionSort(arr)` has no parameter for the size, so write a helper that has one.

### Recursion

`sortFirst(arr, size)` sorts the first `size` numbers:

1. If `size <= 1`, return. One number is always sorted.
2. Call `sortFirst(arr, size - 1)`. When it returns, everything before index `size - 1` is in order.
3. Save the last number, `arr[size - 1]`, in `current`. Move every larger number before it one place to the right, and put `current` into the free place. This step is the same as in the loop version.

`insertionSort(arr)` only makes the first call, with the size of the whole array. Here are the calls for `[4, 1, 3, 9, 7]`:

```text
sortFirst(5)
  sortFirst(4)
    sortFirst(3)
      sortFirst(2)
        sortFirst(1)   one number, so return
        insert 1       -> [1, 4, 3, 9, 7]
      insert 3         -> [1, 3, 4, 9, 7]
    insert 9           -> [1, 3, 4, 9, 7]
  insert 7             -> [1, 3, 4, 7, 9]
```

On the way down, nothing happens to the array: the calls only get smaller. All the work is done on the way back up, and it's done in the same order as in the loop version: first 1, then 3, 9 and 7.

**Time:** O(n²) on average and in the worst case, an array in reverse order. Then every insertion moves all the numbers before it: 1 + 2 + … + (n − 1) = n(n − 1) / 2 moves. For a sorted array, it's O(n), with one comparison per number. **Space:** O(n) for the call stack, because all n calls are waiting before the first number is inserted. The loop version needs only O(1).

### Pitfalls

> [!WARNING]
> Make the recursive call **before** you insert. Inserting only works if the numbers on the left are already sorted. If you insert first and make the call afterwards, `[4, 1, 3, 9, 7]` ends up as `[1, 4, 3, 7, 9]`.

- **Reading `arr[j]` before checking `j >= 0`:** when `current` is the smallest number so far, `j` goes down to −1. Check the index first.
- **Relying on it for long arrays:** the calls always go n deep, even if the array is already sorted. Python stops at 1,000 calls by default, and Java and JavaScript run out of stack after roughly 10,000.

### Interview follow-ups

- **How does it differ from the recursive bubble sort?** Bubble sort works first and calls afterwards: a pass brings the largest number to its final place, and the call sorts the rest. Insertion sort calls first and works afterwards. So bubble sort can stop early when a pass swaps nothing, while insertion sort always makes all n calls.
- **Can the recursive call come last here as well?** Yes, if you go through the array from the front. `insertFrom(i)` inserts `arr[i]` into the sorted part before it, then calls `insertFrom(i + 1)`, and stops when `i` reaches n. The first call is `insertFrom(1)`. That's the loop written as a **tail call**, which C++ compilers can usually turn back into a loop, so the stack doesn't grow.
- **How do you work out the time from the recursion?** One call has the same problem with one number less, plus an insertion of up to n − 1 moves: T(n) = T(n − 1) + O(n). That adds up to O(n²) in the worst case.
- **Can you get rid of the inner loop too?** Yes, with a second recursive function: `insert(j)` swaps `arr[j]` with `arr[j - 1]` if that one is larger, then calls `insert(j - 1)`.
- **Where else does this idea help?** "Sort a stack using recursion", later in this sheet, is the same algorithm. You take the top item off, sort the rest with a recursive call, and insert the item into the sorted rest.
- **Would you use it in real code?** No. The loop does the same work without a call stack, and it can't fail on a long array.

## Approach (C++)

- Pass the array to the helper by reference, `vector<int>& arr`. Without the `&`, every call sorts its own copy, and the array you were given stays as it was.

## Approach (Python)

- The solution raises the recursion limit first. Without that, a list of 1,000 numbers ends in a `RecursionError`, because the calls that are already running count too.

## Approach (JavaScript)

- Inside a class, call the helper with `this.`: `this.sortFirst(…)`.

## Solution

Time: O(n²), or O(n) if the array is already sorted
Space: O(n)

```cpp
class Solution {
  public:
    void insertionSort(vector<int>& arr) {
        sortFirst(arr, arr.size());
    }

  private:
    // sorts the first `size` numbers of arr
    void sortFirst(vector<int>& arr, int size) {
        if (size <= 1) return;  // one number is always sorted
        sortFirst(arr, size - 1);  // now everything except the last number is in order

        int current = arr[size - 1];  // insert the last number
        int j = size - 2;
        while (j >= 0 && arr[j] > current) {
            arr[j + 1] = arr[j];  // a larger number moves one place to the right
            j--;
        }
        arr[j + 1] = current;
    }
};
```

```java
class Solution {
    // Please change the array in-place
    public void insertionSort(int arr[]) {
        sortFirst(arr, arr.length);
    }

    // sorts the first `size` numbers of arr
    private void sortFirst(int[] arr, int size) {
        if (size <= 1) return; // one number is always sorted
        sortFirst(arr, size - 1); // now everything except the last number is in order

        int current = arr[size - 1]; // insert the last number
        int j = size - 2;
        while (j >= 0 && arr[j] > current) {
            arr[j + 1] = arr[j]; // a larger number moves one place to the right
            j--;
        }
        arr[j + 1] = current;
    }
}
```

```python
import sys

sys.setrecursionlimit(10**6)


class Solution:
    def insertionSort(self, arr):
        self.sortFirst(arr, len(arr))

    # sorts the first `size` numbers of arr
    def sortFirst(self, arr, size):
        if size <= 1:
            return  # one number is always sorted
        self.sortFirst(arr, size - 1)  # now everything except the last number is in order

        current = arr[size - 1]  # insert the last number
        j = size - 2
        while j >= 0 and arr[j] > current:
            arr[j + 1] = arr[j]  # a larger number moves one place to the right
            j -= 1
        arr[j + 1] = current
```

```javascript
class Solution {
  insertionSort(arr) {
    this.sortFirst(arr, arr.length);
  }

  // sorts the first `size` numbers of arr
  sortFirst(arr, size) {
    if (size <= 1) return; // one number is always sorted
    this.sortFirst(arr, size - 1); // now everything except the last number is in order

    const current = arr[size - 1]; // insert the last number
    let j = size - 2;
    while (j >= 0 && arr[j] > current) {
      arr[j + 1] = arr[j]; // a larger number moves one place to the right
      j--;
    }
    arr[j + 1] = current;
  }
}
```
