---
tutorials:
  - dsa/dsa-merge-sort
  - dsa/dsa-recursion-basics
  - dsa/dsa-sorting-comparison
  - dsa/dsa-time-complexity
---

## Overview

Sort the part of `arr` from index `l` to index `r` in increasing order, using **merge sort**. Both ends belong to the part, so for a whole array of n numbers, `l` is 0 and `r` is n − 1. `mergeSort` returns nothing, so the array you were given has to end up sorted.

For `[4, 1, 3, 9, 7]` with `l = 0` and `r = 4`, the result is `[1, 3, 4, 7, 9]`.

Selection, bubble and insertion sort need O(n²) time. Merge sort needs O(n log n), whatever the array looks like. For a million numbers, that's about 20 million steps instead of up to 10¹².

## Concepts

- **Divide and conquer:** split a problem into smaller ones of the same kind, solve those, then combine the results.
- **Recursion:** a function that calls itself on a smaller piece. It needs a **base case**, a piece so small that there's nothing left to do. Here that's a part with a single number, because one number is always sorted.
- **Merging:** two sorted lists can be combined into one sorted list in a single pass. The smallest number that's left is always at the front of one of the two.

## Approach

:::details Hint 1
Suppose the left half and the right half of the array are already sorted. Which numbers could come first in the result?
:::

:::details Hint 2
How do you get the two halves sorted? You're writing a function that sorts a part of an array.
:::

:::details Hint 3
Which part needs no sorting at all?
:::

Suppose someone hands you the two halves of the array, and each half is already sorted. Then the rest is easy. The smallest number of all must be at the front of one of the halves, so compare the two front numbers and take the smaller one. Then ask the same question again. Each comparison puts one number in place, so the whole merge takes only O(n) steps.

But who sorts the halves? You do, in the same way: split each half again, sort the pieces, and merge them. The pieces get smaller and smaller, until they hold a single number. That's the point where nobody has to sort anything, because one number is always in order. From there on, it's all merging.

### Merge Sort

`mergeSort(arr, l, r)` does this:

1. If `l >= r`, the part has one number or none, so return. That's the base case.
2. Find the middle: `mid = l + (r - l) / 2`, rounded down.
3. Call `mergeSort(arr, l, mid)` for the left half and `mergeSort(arr, mid + 1, r)` for the right half.
4. Merge the two sorted halves.

And this is how you merge:

1. Put `i` on the first number of the left half and `j` on the first number of the right half. Start with an empty list `merged`.
2. While both halves have numbers left, append the smaller of `arr[i]` and `arr[j]` to `merged`, and move that index one step on. If the two are equal, take the left one.
3. Now one half is used up. Append everything that's left of the other one.
4. Copy `merged` back into `arr`, starting at index `l`.

Here are all the calls for `[4, 1, 3, 9, 7]`:

```text
mergeSort(0, 4)                 [4, 1, 3, 9, 7]
  mergeSort(0, 2)               [4, 1, 3]
    mergeSort(0, 1)             [4, 1]
      mergeSort(0, 0)           [4], base case
      mergeSort(1, 1)           [1], base case
      merge [4] and [1]         -> [1, 4]
    mergeSort(2, 2)             [3], base case
    merge [1, 4] and [3]        -> [1, 3, 4]
  mergeSort(3, 4)               [9, 7]
    mergeSort(3, 3)             [9], base case
    mergeSort(4, 4)             [7], base case
    merge [9] and [7]           -> [7, 9]
  merge [1, 3, 4] and [7, 9]    -> [1, 3, 4, 7, 9]
```

And here's one merge, number by number:

| Left half | Right half | Take                                 | `merged`    |
| --------- | ---------- | ------------------------------------ | ----------- |
| `[1, 4]`  | `[3]`      | 1, because 1 is less than 3          | `[1]`       |
| `[4]`     | `[3]`      | 3, because 3 is less than 4          | `[1, 3]`    |
| `[4]`     | `[]`       | 4, because the right half is used up | `[1, 3, 4]` |

**Time:** O(n log n), for every array. Each level of the recursion halves the parts, so there are about log₂ n levels: 17 for 100,000 numbers. On each level, the merges handle every number once, which is O(n) steps per level. **Space:** O(n) for `merged`, plus O(log n) for the calls that wait on the call stack.

### Pitfalls

> [!WARNING]
> Copy `merged` back to `arr[l + k]`, not to `arr[k]`. The list starts at index 0, but the part of the array starts at `l`. With `arr[k]`, every merge in a right half overwrites numbers at the start of the array: `[4, 1, 3, 9, 7]` ends up as `[7, 9, 4, 9, 7]`.

- **Forgetting the rest:** when one half is used up, the other one still has numbers. If you don't append them, they're missing from the result.
- **Splitting in the wrong place:** the halves are `l … mid` and `mid + 1 … r`. With `l … mid - 1` and `mid … r`, a part of two numbers calls itself again with the same `l` and `r`, and the recursion never ends.
- **Taking the right number when both are equal:** compare with `<=`, so that the left one goes first. With `<`, the array still gets sorted, but equal items lose their order.

### Interview follow-ups

- **Is it stable?** Yes. A sort is stable if equal items keep their order. The merge takes the left one of two equal items, and that's the one that came first.
- **Merge sort or quick sort?** Merge sort guarantees O(n log n) and is stable, but it needs O(n) extra memory. Quick sort needs no second array and is often faster in practice, but it isn't stable, and its worst case is O(n²).
- **Can you write it without recursion?** Yes, from the bottom up. Merge neighbouring parts of length 1, then of length 2, then 4, and so on, until a single part covers the whole array. That's O(n log n) as well, and it needs no call stack.
- **Can it be faster when the array is already sorted?** Yes. If `arr[mid] <= arr[mid + 1]`, the two halves are already in the right order, so skip the merge. A sorted array then takes only O(n).
- **How do you count the pairs that are in the wrong order?** Such a pair is called an **inversion**, and the merge can count them along the way. When it takes a number from the right half, that number is smaller than everything still left in the left half, so add `mid - i + 1` to a counter. That takes O(n log n) instead of O(n²), and it's how you solve "Count Inversions" later in this sheet.
- **How do you sort a linked list?** Merge sort is a good fit. Find the middle with a slow and a fast pointer, and merge by changing the links instead of copying. Then no second list is needed, only O(log n) space for the recursion.
- **What if the data doesn't fit into memory?** Sort pieces that do fit, and write each one to disk. Then merge all of them at the same time, reading only a small block of each. A heap finds the smallest of the front numbers. This is called external merge sort.
- **Do you need a new list for every merge?** No. You can create one helper array of size n at the start and use it for all merges. It's still O(n) space, but it saves creating many short lists.

## Approach (C++)

- `l + (r - l) / 2` gives the same result as `(l + r) / 2`, but it can't overflow. That only matters with more than a billion numbers, but it's a good habit, and binary search uses the same line.
- `stable_sort` from the library keeps the order of equal items, while `sort` doesn't.

## Approach (Java)

- `l + (r - l) / 2` gives the same result as `(l + r) / 2`, but it can't overflow. That only matters with more than a billion numbers, but it's a good habit, and binary search uses the same line.
- `Arrays.sort` on objects and `Collections.sort` are stable, and they're based on merge sort. For an `int[]`, Java uses a kind of quick sort, because nobody can tell two equal numbers apart.

## Approach (Python)

- Use `//` for the middle. `/` gives a `float`, and a `float` can't be an index.
- `arr[l : r + 1] = merged` copies the whole list back in one line.
- The recursion is only about log₂ n calls deep, so Python's limit of 1,000 calls is no problem.
- `sort()` and `sorted()` are stable, and they're based on merge sort too.

## Approach (JavaScript)

- Use `Math.floor` for the middle. `/` gives a fraction such as 1.5, and `arr[1.5]` is `undefined`.
- Inside a class, call the methods with `this.`: `this.mergeSort(…)` and `this.merge(…)`.

## Solution

Time: O(n log n)
Space: O(n)

```cpp
class Solution {
  public:
    void mergeSort(vector<int>& arr, int l, int r) {
        if (l >= r) return;  // one number is always sorted
        int mid = l + (r - l) / 2;
        mergeSort(arr, l, mid);
        mergeSort(arr, mid + 1, r);
        merge(arr, l, mid, r);
    }

  private:
    // merges the sorted halves arr[l..mid] and arr[mid + 1..r]
    void merge(vector<int>& arr, int l, int mid, int r) {
        vector<int> merged;
        int i = l, j = mid + 1;
        while (i <= mid && j <= r) {
            if (arr[i] <= arr[j]) merged.push_back(arr[i++]);  // <= takes the left one on a tie
            else merged.push_back(arr[j++]);
        }
        // one half is used up, so only one of these two loops has work to do
        while (i <= mid) merged.push_back(arr[i++]);
        while (j <= r) merged.push_back(arr[j++]);
        for (int k = 0; k < (int)merged.size(); k++) arr[l + k] = merged[k];
    }
};
```

```java
class Solution {
    public void mergeSort(int arr[], int l, int r) {
        if (l >= r) return; // one number is always sorted
        int mid = l + (r - l) / 2;
        mergeSort(arr, l, mid);
        mergeSort(arr, mid + 1, r);
        merge(arr, l, mid, r);
    }

    // merges the sorted halves arr[l..mid] and arr[mid + 1..r]
    private void merge(int[] arr, int l, int mid, int r) {
        int[] merged = new int[r - l + 1];
        int i = l, j = mid + 1, k = 0;
        while (i <= mid && j <= r) {
            if (arr[i] <= arr[j]) merged[k++] = arr[i++]; // <= takes the left one on a tie
            else merged[k++] = arr[j++];
        }
        // one half is used up, so only one of these two loops has work to do
        while (i <= mid) merged[k++] = arr[i++];
        while (j <= r) merged[k++] = arr[j++];
        for (k = 0; k < merged.length; k++) arr[l + k] = merged[k];
    }
}
```

```python
class Solution:
    def mergeSort(self, arr, l, r):
        if l >= r:
            return  # one number is always sorted
        mid = (l + r) // 2
        self.mergeSort(arr, l, mid)
        self.mergeSort(arr, mid + 1, r)
        self.merge(arr, l, mid, r)

    # merges the sorted halves arr[l..mid] and arr[mid + 1..r]
    def merge(self, arr, l, mid, r):
        merged = []
        i, j = l, mid + 1
        while i <= mid and j <= r:
            if arr[i] <= arr[j]:  # <= takes the left one on a tie
                merged.append(arr[i])
                i += 1
            else:
                merged.append(arr[j])
                j += 1
        # one half is used up, so one of these two pieces is empty
        merged += arr[i : mid + 1]
        merged += arr[j : r + 1]
        arr[l : r + 1] = merged
```

```javascript
class Solution {
  mergeSort(arr, l, r) {
    if (l >= r) return; // one number is always sorted
    const mid = Math.floor((l + r) / 2);
    this.mergeSort(arr, l, mid);
    this.mergeSort(arr, mid + 1, r);
    this.merge(arr, l, mid, r);
  }

  // merges the sorted halves arr[l..mid] and arr[mid + 1..r]
  merge(arr, l, mid, r) {
    const merged = [];
    let i = l;
    let j = mid + 1;
    while (i <= mid && j <= r) {
      if (arr[i] <= arr[j])
        merged.push(arr[i++]); // <= takes the left one on a tie
      else merged.push(arr[j++]);
    }
    // one half is used up, so only one of these two loops has work to do
    while (i <= mid) merged.push(arr[i++]);
    while (j <= r) merged.push(arr[j++]);
    for (let k = 0; k < merged.length; k++) arr[l + k] = merged[k];
  }
}
```
