---
tutorials:
  - dsa/dsa-selection-sort
  - dsa/dsa-sorting-introduction
  - dsa/dsa-sorting-comparison
  - dsa/dsa-time-complexity
---

## Overview

Sort the array `arr` in increasing order, using **selection sort**. `selectionSort` returns nothing in the C++ and Java starter code, so the array you were given has to end up sorted. In other words, sort it in place.

For `[4, 1, 3, 9, 7]`, the result is `[1, 3, 4, 7, 9]`.

A call to your language's own sort would give the same result. The point of this problem is to build the algorithm yourself and to be able to explain it. It's the first of the simple sorts, together with bubble sort and insertion sort.

## Concepts

- **In place:** change the array itself and use only a few extra variables, no second array.
- **Finding the smallest number:** go through the numbers once and remember the index of the smallest one seen so far.
- **Swap:** let two numbers change places. Writing to the first place destroys the number that was there, so save it in a variable first, or use your language's shortcut.

## Approach

:::details Hint 1
Which number belongs at index 0 of the sorted array? How do you find it?
:::

:::details Hint 2
The smallest number is now at index 0 and never has to move again. What's left to do?
:::

Think of how you'd sort a handful of numbered cards on a table. You look for the smallest card and put it first. Then you look for the smallest of the remaining cards and put it second, and so on, until no cards are left.

In the array, there's one difference: the place where the smallest number belongs is already taken by another number. That number isn't sorted yet, so it doesn't matter where it goes. Let the two swap places.

That splits the array into two parts. On the left are the numbers that are finished, on the right the ones that are still unsorted. Every round **selects** the smallest unsorted number, which gives the algorithm its name, and the left part grows by one.

### Selection Sort

1. Let `i` go from 0 to n − 2. It's the next index to fill, and everything before it is finished.
2. Start with `smallest = i`, the first unsorted index.
3. Let `j` go from `i + 1` to n − 1. Whenever `arr[j]` is less than `arr[smallest]`, set `smallest = j`.
4. Swap `arr[i]` and `arr[smallest]`.

Dry run on `[4, 1, 3, 9, 7]`:

| `i` | Unsorted part     | Smallest      | Swap              | Array after the round |
| --- | ----------------- | ------------- | ----------------- | --------------------- |
| 0   | `[4, 1, 3, 9, 7]` | 1, at index 1 | 4 and 1           | `[1, 4, 3, 9, 7]`     |
| 1   | `[4, 3, 9, 7]`    | 3, at index 2 | 4 and 3           | `[1, 3, 4, 9, 7]`     |
| 2   | `[4, 9, 7]`       | 4, at index 2 | 4 is in its place | `[1, 3, 4, 9, 7]`     |
| 3   | `[9, 7]`          | 7, at index 4 | 9 and 7           | `[1, 3, 4, 7, 9]`     |

The last number needs no round of its own. When all the others are in their places, it can only be the largest one, and it's already at the end.

**Why it works:** after each round, the left part holds the smallest numbers of the whole array, in the right order. The next number it gets is the smallest of the rest, so it's at least as large as everything before it. Nothing in the left part ever has to move again.

**Time:** O(n²), whatever the array looks like. The rounds make (n − 1) + (n − 2) + … + 1 = n(n − 1) / 2 comparisons. Even a sorted array doesn't save any, because a round can't know that it has seen the smallest number before it has looked at all of them. **Space:** O(1).

### Pitfalls

> [!WARNING]
> Compare with `arr[smallest]`, not with `arr[i]`. The condition `arr[j] < arr[i]` finds the **last** number that's smaller than `arr[i]`, not the smallest one. `[4, 1, 3]` then ends up as `[3, 1, 4]`.

- **Starting each round with `smallest = 0`:** index 0 is part of the finished numbers, so a finished number gets swapped away again. Start with `smallest = i`.
- **Swapping inside the inner loop:** if you swap every time `arr[j]` is less than `arr[i]`, the array does get sorted, but with far more swaps: 45 instead of 5 for `[10, 9, 8, …, 1]`. Few swaps are the one advantage of selection sort, so only remember the index and swap once per round.
- **Swapping without a temporary variable:** the tricks with XOR or with plus and minus turn a number into 0 when both indexes are the same. That happens here whenever the smallest number is already in its place.

### Interview follow-ups

- **What are the best, average and worst cases?** All three are O(n²), because the number of comparisons is always n(n − 1) / 2. The number of swaps is small, though: at most n − 1.
- **Is it stable?** No. A sort is stable if equal items keep their order, which matters when you sort records by one field, such as students by grade. A swap can carry an item past an equal one: in `[2a, 2b, 1]`, the first round swaps 2a with 1 and gives `[1, 2b, 2a]`. You could take the smallest item out and shift the others one place to the right instead. That's stable, but it costs O(n²) moves.
- **Can it stop early when the array is sorted?** Not the basic version. You can add a check, though: while you look for the smallest number, also see whether each unsorted number is at least as large as the one before it. If that's true for all of them, you're done. The best case becomes O(n), while the average and the worst case stay O(n²).
- **When would you use it?** When writing to memory is much more expensive than reading, because it needs so few swaps. Otherwise, insertion sort is usually the better choice for a small array, and an O(n log n) sort for a large one.
- **What if you only need the k smallest numbers?** Stop after k rounds. The first k places then hold them in the right order, after O(n · k) steps.
- **Can you find the smallest number faster?** That's the idea behind heap sort. A heap hands you the next number in O(log n) steps instead of O(n), so the whole sort takes O(n log n).
- **How do you sort in decreasing order?** Look for the largest number in each round: change `<` to `>`.

## Approach (C++)

- `arr.size()` is an unsigned number. For an empty array, `arr.size() - 1` isn't −1 but a huge number, so store the size in an `int` first.

## Approach (Java)

- A helper such as `swap(int a, int b)` can't work: Java passes copies of the two numbers, and the array never changes. Swap inside the method, or pass the array and the two indexes.

## Approach (Python)

- `arr[i], arr[smallest] = arr[smallest], arr[i]` swaps without a temporary variable.
- Don't look up the index with `arr.index(min(arr[i:]))`. `index` searches from the start of the list, so with duplicates it can find an equal number in the finished part. `[1, 2, 1]` then becomes `[2, 1, 1]`.

## Approach (JavaScript)

- The comment in the starter code says that the method returns an array. The solution sorts `arr` in place, as in the other languages, and also returns it.
- `[arr[i], arr[smallest]] = [arr[smallest], arr[i]]` swaps without a temporary variable.

## Solution

Time: O(n²)
Space: O(1)

```cpp
class Solution {
  public:
    void selectionSort(vector<int> &arr) {
        int n = arr.size();
        for (int i = 0; i < n - 1; i++) {
            int smallest = i;  // index of the smallest unsorted number so far
            for (int j = i + 1; j < n; j++) {
                if (arr[j] < arr[smallest]) smallest = j;
            }
            swap(arr[i], arr[smallest]);
        }
    }
};
```

```java
class Solution {
    void selectionSort(int[] arr) {
        int n = arr.length;
        for (int i = 0; i < n - 1; i++) {
            int smallest = i; // index of the smallest unsorted number so far
            for (int j = i + 1; j < n; j++) {
                if (arr[j] < arr[smallest]) smallest = j;
            }
            int temp = arr[i];
            arr[i] = arr[smallest];
            arr[smallest] = temp;
        }
    }
}
```

```python
class Solution:
    def selectionSort(self, arr):
        n = len(arr)
        for i in range(n - 1):
            smallest = i  # index of the smallest unsorted number so far
            for j in range(i + 1, n):
                if arr[j] < arr[smallest]:
                    smallest = j
            arr[i], arr[smallest] = arr[smallest], arr[i]
```

```javascript
class Solution {
  selectionSort(arr) {
    const n = arr.length;
    for (let i = 0; i < n - 1; i++) {
      let smallest = i; // index of the smallest unsorted number so far
      for (let j = i + 1; j < n; j++) {
        if (arr[j] < arr[smallest]) smallest = j;
      }
      [arr[i], arr[smallest]] = [arr[smallest], arr[i]];
    }
    return arr;
  }
}
```
