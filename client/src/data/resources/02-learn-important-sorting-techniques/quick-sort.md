---
tutorials:
  - dsa/dsa-quick-sort
  - dsa/dsa-recursion-basics
  - dsa/dsa-two-pointers
  - dsa/dsa-sorting-comparison
---

## Overview

Sort the part of `arr` from index `low` to index `high` in increasing order, using **quick sort**. Both ends belong to the part, so for a whole array of n numbers, `low` is 0 and `high` is n − 1. You write two methods: `partition` puts a single number in its final place and returns the index of that place, and `quickSort` uses it to sort everything. The array is sorted in place, so nothing is returned at the end.

For `[2, 1, 6, 10, 4, 1, 3, 9, 7]`, the result is `[1, 1, 2, 3, 4, 6, 7, 9, 10]`. Numbers can appear more than once, and `[5, 5, 5, 5]` is one of the examples. That looks harmless, but arrays with many equal numbers are exactly what makes a careless quick sort slow.

## Concepts

- **Pivot:** the number that `partition` puts in its final place. All the others are compared with it.
- **Partitioning:** moving the numbers around until the smaller ones are to the left of the pivot and the larger ones to its right.
- **Two pointers:** two indexes that start at the two ends and move towards each other.
- **Recursion:** a function that calls itself on a smaller piece of the same problem. It needs a **base case**, a piece so small that there's nothing left to do. Here that's a part with a single number, because one number is always sorted.

## Approach

:::details Hint 1
Pick any number of the array. When is it in its final place? What has to be on its left, and what on its right?
:::

:::details Hint 2
Once that one number is in its place, what's left to do?
:::

:::details Hint 3
How can you get the smaller numbers to the left and the larger ones to the right in one pass, without a second array? Start with one index at each end.
:::

Merge sort splits the array without looking at the numbers, and does the work afterwards, when it merges. Quick sort turns that around: it does the work first, so that nothing is left to do afterwards.

Pick one number, the **pivot**. In the sorted array, everything to its left is smaller and everything to its right is larger. (Numbers equal to the pivot can be on either side.) So move the numbers around until that's true. The two sides aren't sorted yet, but the pivot is already where it belongs and never has to move again.

What's more, no number ever has to change sides again. So the two sides are separate problems, smaller than the one you started with. Sort each of them in the same way, and the whole array is sorted, without any merging.

### Quick Sort

`quickSort(arr, low, high)` does this:

1. If `low >= high`, the part has one number or none, so return. That's the base case.
2. Call `partition(arr, low, high)`. It returns `p`, the index where the pivot ended up.
3. Call `quickSort(arr, low, p - 1)` for the left side and `quickSort(arr, p + 1, high)` for the right side. The pivot itself is finished, so it's in neither of them.

And `partition(arr, low, high)` does this:

1. Pick a random number of the part as the pivot, and swap it to index `low`, where it's out of the way.
2. Put `i` on `low + 1` and `j` on `high`.
3. Move `i` to the right as long as it hasn't passed `j` and `arr[i]` is less than the pivot. It stops at a number that shouldn't be on the left.
4. Move `j` to the left as long as it hasn't passed `i` and `arr[j]` is larger than the pivot. It stops at a number that shouldn't be on the right.
5. If `i` is still to the left of `j`, swap the two numbers, move both indexes one step further, and go back to step 3.
6. Otherwise everything is on its side, and `j` is at the last number of the left side. Swap that number with the pivot at `low`, and return `j`.

Here's the first partition of `[2, 1, 6, 10, 4, 1, 3, 9, 7]`, if the 4 is picked as the pivot:

| What happens                                   | `i` | `j` | Array                          |
| ---------------------------------------------- | --- | --- | ------------------------------ |
| The pivot 4 is swapped to the front            | 1   | 8   | `[4, 1, 6, 10, 2, 1, 3, 9, 7]` |
| `i` stops at 6, `j` stops at 3: swap them      | 2   | 6   | `[4, 1, 3, 10, 2, 1, 6, 9, 7]` |
| `i` stops at 10, `j` stops at 1: swap them     | 3   | 5   | `[4, 1, 3, 1, 2, 10, 6, 9, 7]` |
| `i` stops at 10, `j` is at 2: they've crossed  | 5   | 4   | `[4, 1, 3, 1, 2, 10, 6, 9, 7]` |
| The pivot is swapped with `arr[j]`, which is 2 | 5   | 4   | `[2, 1, 3, 1, 4, 10, 6, 9, 7]` |

Now 4 is at index 4, its final place. The two recursive calls sort `[2, 1, 3, 1]` on its left and `[10, 6, 9, 7]` on its right.

**Why `i` and `j` stop at numbers equal to the pivot:** for `[5, 5, 5, 5]`, this swaps equal numbers, which looks pointless. But it makes `i` and `j` meet in the middle, so both sides are about the same size. If `i` skipped equal numbers, it would run through to the end, and all the numbers would be on one side.

**Time:** O(n log n) on average, O(n²) in the worst case. A partition looks at each number of its part once. If the pivot ends up somewhere around the middle, the sides are about half as long, so there are about log₂ n levels with O(n) steps each. In the worst case, the pivot is the smallest or the largest number every time. Then each partition only takes away one number, and there are n levels. With a random pivot, that practically never happens to a long array. **Space:** O(log n) on average for the calls that wait on the call stack, O(n) in the worst case.

### Pitfalls

> [!WARNING]
> Don't always take the first or the last number as the pivot. If the array is already sorted, that's the smallest or the largest number every time, which is the worst case: O(n²) steps, and calls that go n deep and can overflow the call stack. Pick the pivot at random.

- **Skipping numbers that equal the pivot:** compare with `<` and `>`, not with `<=` and `>=`. For 2,000 equal numbers, `arr[i] <= pivot` takes about 2 million comparisons instead of about 18,000.
- **Running past the end:** if the pivot is the largest number, nothing on the way stops `i`. So check `i <= j` before you read `arr[i]`.
- **Not moving `i` and `j` on after a swap:** if both stopped at numbers equal to the pivot, they stop there again, and the loop never ends.
- **Sorting the pivot again:** the calls are for `low … p - 1` and `p + 1 … high`. If you write `low … p` and the pivot ended up at `high`, the call has the same `low` and `high` as before, and the recursion can go on forever.

### Interview follow-ups

- **What's the difference between Hoare's and Lomuto's partition?** The one above follows Hoare's idea, with two pointers that move towards each other. Lomuto's makes a single pass from left to right and is shorter to write:

  ```text
  pivot = arr[high], i = low
  for j from low to high - 1:
      if arr[j] < pivot: swap arr[i] and arr[j], then add 1 to i
  swap arr[i] and arr[high], return i
  ```

  Everything before `i` is smaller than the pivot. It makes more swaps, though, two to three times as many on random numbers. And if all numbers are equal, they all end up on one side, so it takes O(n²) even with a random pivot.

- **What if many numbers are equal?** Split the part into three: smaller than the pivot, equal to it, and larger (**three-way partitioning**). The equal ones are finished after one pass, and only the other two need recursive calls. An array of equal numbers then takes only O(n). "Sort an array of 0's 1's and 2's", later in this sheet, uses the same idea.
- **Is it stable?** No. A sort is stable if equal items keep their order, but these swaps carry items past equal ones. Even two equal items `[1a, 1b]` become `[1b, 1a]` if 1a is the pivot.
- **How can you guarantee O(n log n)?** Watch how deep the calls go, and switch to heap sort when it's much more than log₂ n. That's called **introsort**, and it's how `std::sort` works in GCC.
- **How do you keep the call stack small even in the worst case?** Use a recursive call only for the shorter side, and a loop for the longer one. The shorter side has at most half of the numbers, so the calls never go deeper than about log₂ n.
- **How do you find the k-th smallest number without sorting everything?** With **quickselect**: partition the array, then go on only with the side that contains index k − 1. The other side doesn't matter. That's O(n) on average and O(n²) in the worst case.
- **Quick sort or merge sort?** Quick sort needs no second array and is often faster in practice. Merge sort guarantees O(n log n), is stable, and is the better choice for linked lists and for data on disk.

## Approach (C++)

- `low + rand() % (high - low + 1)` gives a random index from `low` to `high`, both included.

## Approach (Java)

- `low + (int) (Math.random() * (high - low + 1))` gives a random index from `low` to `high`, both included. The brackets matter: `(int) Math.random()` is always 0, because the cast then happens before the multiplication.

## Approach (Python)

- `random.randint(low, high)` includes both ends.
- With a random pivot, the calls go only about 40 deep for 100,000 numbers, so there's no need to raise the recursion limit.

## Approach (JavaScript)

- `low + Math.floor(Math.random() * (high - low + 1))` gives a random index from `low` to `high`, both included.
- Inside a class, call the methods with `this.`: `this.partition(…)` and `this.quickSort(…)`.

## Solution

Time: O(n log n) on average, O(n²) in the worst case
Space: O(log n) on average

```cpp
class Solution {
  public:
    void quickSort(vector<int>& arr, int low, int high) {
        if (low >= high) return;  // one number is always sorted
        int p = partition(arr, low, high);
        quickSort(arr, low, p - 1);  // the pivot at p is already in its place
        quickSort(arr, p + 1, high);
    }

    int partition(vector<int>& arr, int low, int high) {
        swap(arr[low], arr[low + rand() % (high - low + 1)]);  // random pivot
        int pivot = arr[low];
        int i = low + 1, j = high;
        while (true) {
            while (i <= j && arr[i] < pivot) i++;  // stops at a number for the right side
            while (i <= j && arr[j] > pivot) j--;  // stops at a number for the left side
            if (i >= j) break;
            swap(arr[i++], arr[j--]);
        }
        swap(arr[low], arr[j]);  // j is the last index of the left side
        return j;
    }
};
```

```java
class Solution {
    public void quickSort(int[] arr, int low, int high) {
        if (low >= high) return; // one number is always sorted
        int p = partition(arr, low, high);
        quickSort(arr, low, p - 1); // the pivot at p is already in its place
        quickSort(arr, p + 1, high);
    }

    private int partition(int[] arr, int low, int high) {
        swap(arr, low, low + (int) (Math.random() * (high - low + 1))); // random pivot
        int pivot = arr[low];
        int i = low + 1, j = high;
        while (true) {
            while (i <= j && arr[i] < pivot) i++; // stops at a number for the right side
            while (i <= j && arr[j] > pivot) j--; // stops at a number for the left side
            if (i >= j) break;
            swap(arr, i++, j--);
        }
        swap(arr, low, j); // j is the last index of the left side
        return j;
    }

    private void swap(int[] arr, int a, int b) {
        int temp = arr[a];
        arr[a] = arr[b];
        arr[b] = temp;
    }
}
```

```python
import random


class Solution:
    def quickSort(self, arr, low, high):
        if low >= high:
            return  # one number is always sorted
        p = self.partition(arr, low, high)
        self.quickSort(arr, low, p - 1)  # the pivot at p is already in its place
        self.quickSort(arr, p + 1, high)

    def partition(self, arr, low, high):
        r = random.randint(low, high)  # random pivot
        arr[low], arr[r] = arr[r], arr[low]
        pivot = arr[low]
        i, j = low + 1, high
        while True:
            while i <= j and arr[i] < pivot:  # stops at a number for the right side
                i += 1
            while i <= j and arr[j] > pivot:  # stops at a number for the left side
                j -= 1
            if i >= j:
                break
            arr[i], arr[j] = arr[j], arr[i]
            i += 1
            j -= 1
        arr[low], arr[j] = arr[j], arr[low]  # j is the last index of the left side
        return j
```

```javascript
class Solution {
  partition(arr, low, high) {
    const r = low + Math.floor(Math.random() * (high - low + 1)); // random pivot
    [arr[low], arr[r]] = [arr[r], arr[low]];
    const pivot = arr[low];
    let i = low + 1;
    let j = high;
    while (true) {
      while (i <= j && arr[i] < pivot) i++; // stops at a number for the right side
      while (i <= j && arr[j] > pivot) j--; // stops at a number for the left side
      if (i >= j) break;
      [arr[i], arr[j]] = [arr[j], arr[i]];
      i++;
      j--;
    }
    [arr[low], arr[j]] = [arr[j], arr[low]]; // j is the last index of the left side
    return j;
  }

  quickSort(arr, low, high) {
    if (low >= high) return; // one number is always sorted
    const p = this.partition(arr, low, high);
    this.quickSort(arr, low, p - 1); // the pivot at p is already in its place
    this.quickSort(arr, p + 1, high);
  }
}
```
