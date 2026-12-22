---
tutorials:
  - dsa/dsa-insertion-sort
  - dsa/dsa-sorting-introduction
  - dsa/dsa-sorting-comparison
  - dsa/dsa-time-complexity
---

## Overview

Sort the array `arr` in increasing order, using **insertion sort**. `insertionSort` returns nothing, so the array you were given has to end up sorted. In other words, sort it in place.

For `[4, 1, 3, 9, 7]`, the result is `[1, 3, 4, 7, 9]`.

Of the three simple sorts, this is the one that real libraries use, for short arrays. It's also the one that gains the most when the numbers are almost in order already.

## Concepts

- **In place:** change the array itself and use only a few extra variables, no second array.
- **Inserting into a sorted list:** to put a 3 into `[1, 4]`, the 4 has to move one place to the right to make room. In an array, every larger number has to move.
- **Shifting:** copy a number to the place on its right. The value that was there gets overwritten, so save it first if you still need it.

## Approach

:::details Hint 1
How do you sort playing cards in your hand when you pick them up one at a time?
:::

:::details Hint 2
Suppose the first few numbers of the array are already in order. How do you bring the next number into them, so that they stay in order?
:::

:::details Hint 3
Which part of the array is in order right at the start, before you've done anything?
:::

You pick up playing cards one at a time, and the cards in your hand are always in order. For a new card, you go from right to left past all the cards that are larger, and put it down there.

Do the same with the array. The left part is your hand, and it's always sorted. At the start, it holds just the first number, and a single number is always in order. The right part is the pile of cards you haven't picked up yet. Each round takes the next number from the pile and inserts it into the left part.

The only difference is that an array has no gaps. To make room for the new number, move the larger ones one place to the right.

### Insertion Sort

1. Let `i` go from 1 to n − 1. Save `arr[i]`, the next number to insert, in `current`.
2. Start with `j = i - 1`, the last index of the sorted part. While `j >= 0` and `arr[j]` is larger than `current`, copy `arr[j]` to `arr[j + 1]` and lower `j` by one.
3. Now everything to the right of `j` in the sorted part is larger than `current`, and the place `j + 1` is free. Set `arr[j + 1] = current`.

Dry run on `[4, 1, 3, 9, 7]`:

| `i` | `current` | Moves to the right | Goes to index | Array             |
| --- | --------- | ------------------ | ------------- | ----------------- |
| 1   | 1         | 4                  | 0             | `[1, 4, 3, 9, 7]` |
| 2   | 3         | 4                  | 1             | `[1, 3, 4, 9, 7]` |
| 3   | 9         | nothing            | 3             | `[1, 3, 4, 9, 7]` |
| 4   | 7         | 9                  | 3             | `[1, 3, 4, 7, 9]` |

Here's the round for `i = 2` in slow motion:

```text
[1, 4, 3, 9, 7]   current = 3, saved
[1, 4, 4, 9, 7]   4 is larger, so it moves to the right and overwrites the 3
[1, 3, 4, 9, 7]   1 isn't larger, so 3 goes right behind it
```

**Why it works:** before each round, the left part is sorted. The round moves the numbers larger than `current` without changing their order, and puts `current` between the smaller and the larger ones. So the left part is sorted again, with one more number in it. After the last round, it's the whole array.

These numbers aren't necessarily in their final places, though. A smaller number that comes later can still push them to the right.

**Time:** O(n²) on average and in the worst case, an array in reverse order. Every number then moves past all the ones before it: 1 + 2 + … + (n − 1) = n(n − 1) / 2 moves. The best case is O(n): in a sorted array, each number is compared once and stays where it is. **Space:** O(1).

### Pitfalls

> [!WARNING]
> Check `j >= 0` **before** you read `arr[j]`. When `current` is the smallest number so far, `j` goes down to −1. With `while (arr[j] > current && j >= 0)`, Java reads `arr[-1]` and throws an exception. In C++, the program reads memory that isn't part of the array.

- **Not saving `arr[i]`:** the first number that moves overwrites it. Without `current`, it's lost, and `[4, 1, 3, 9, 7]` ends up as `[4, 4, 4, 9, 9]`.
- **Writing to `arr[j]` instead of `arr[j + 1]`:** the loop stops at the first number that is **not** larger. That one has to stay, and the free place is to its right.
- **Moving equal numbers too:** with `>=`, the array still gets sorted, but equal items lose their order, and there's more to move.

### Interview follow-ups

- **How does it compare with the other two simple sorts?**

  |                          | Selection sort      | Bubble sort              | Insertion sort           |
  | ------------------------ | ------------------- | ------------------------ | ------------------------ |
  | Best case                | O(n²)               | O(n)                     | O(n)                     |
  | Average and worst case   | O(n²)               | O(n²)                    | O(n²)                    |
  | Writes in the worst case | at most n − 1 swaps | up to n(n − 1) / 2 swaps | up to n(n − 1) / 2 moves |
  | Stable                   | no                  | yes                      | yes                      |

- **Is it stable?** Yes. A sort is stable if equal items keep their order. `current` stops right behind an equal item, so it never passes it.
- **When is it a good choice?** For short arrays, and for arrays that are almost sorted. If every number is at most k places away from its final place, it takes only O(n · k) steps. That's why fast sorts hand short pieces over to insertion sort: C++'s `std::sort` in GCC, Java's `Arrays.sort` and Python's `sort` all do it.
- **How many moves does it make?** One for every pair of numbers that's in the wrong order, also called an **inversion**. Bubble sort makes just as many swaps. A swap writes two numbers, though, and a move only one.
- **Can you speed it up with binary search?** Only partly. The left part is sorted, so binary search finds the right place with O(log n) comparisons. But the larger numbers still have to move one by one, so it stays O(n²). It pays off when comparing is expensive, as with long strings.
- **Can it sort numbers that arrive one at a time?** Yes. The numbers you have so far are always in order, and a new one takes O(n) steps at most. Selection sort can't do that, because it has to know all the numbers before it can pick the smallest.
- **Can you write it recursively?** Yes: sort the first n − 1 numbers, then insert the last one. That's [Recursive Insertion Sort](/dsa-sheet/problem/recursive-insertion-sort), a little later in this sheet.

## Approach (C++)

- Reading `arr[-1]` doesn't raise an error. The program may crash, or it may just give a wrong result from time to time. That makes the mistake hard to find.

## Approach (Java)

- `int arr[]` in the starter code means the same as `int[] arr`. It's an older way to write it.

## Approach (Python)

- −1 is a valid index in Python: `arr[-1]` is the last item. If you forget `j >= 0`, the loop carries on from the end of the list. Most of the time that ends in an `IndexError`, but sometimes it gives a wrong result without any error: `[15, 4, 4, 19]` becomes `[4, 4, 19, 15]`.
- `bisect.insort(numbers, x)` inserts `x` into a sorted list for you. It finds the place with binary search, then moves the larger items.

## Approach (JavaScript)

- `arr[-1]` is `undefined`, and comparing with it is always false. So the loop happens to stop even without `j >= 0`. Write the check anyway, because the other languages need it.

## Solution

Time: O(n²), or O(n) if the array is already sorted
Space: O(1)

```cpp
class Solution {
  public:
    void insertionSort(vector<int>& arr) {
        for (int i = 1; i < (int)arr.size(); i++) {
            int current = arr[i];  // the next number to insert
            int j = i - 1;
            while (j >= 0 && arr[j] > current) {
                arr[j + 1] = arr[j];  // a larger number moves one place to the right
                j--;
            }
            arr[j + 1] = current;
        }
    }
};
```

```java
class Solution {
    // Please change the array in-place
    public void insertionSort(int arr[]) {
        for (int i = 1; i < arr.length; i++) {
            int current = arr[i]; // the next number to insert
            int j = i - 1;
            while (j >= 0 && arr[j] > current) {
                arr[j + 1] = arr[j]; // a larger number moves one place to the right
                j--;
            }
            arr[j + 1] = current;
        }
    }
}
```

```python
class Solution:
    def insertionSort(self, arr):
        for i in range(1, len(arr)):
            current = arr[i]  # the next number to insert
            j = i - 1
            while j >= 0 and arr[j] > current:
                arr[j + 1] = arr[j]  # a larger number moves one place to the right
                j -= 1
            arr[j + 1] = current
```

```javascript
class Solution {
  insertionSort(arr) {
    for (let i = 1; i < arr.length; i++) {
      const current = arr[i]; // the next number to insert
      let j = i - 1;
      while (j >= 0 && arr[j] > current) {
        arr[j + 1] = arr[j]; // a larger number moves one place to the right
        j--;
      }
      arr[j + 1] = current;
    }
  }
}
```
