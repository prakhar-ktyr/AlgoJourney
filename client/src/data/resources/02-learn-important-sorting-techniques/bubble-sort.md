---
tutorials:
  - dsa/dsa-bubble-sort
  - dsa/dsa-sorting-introduction
  - dsa/dsa-sorting-comparison
  - dsa/dsa-time-complexity
---

## Overview

Sort the array `arr` in increasing order, using **bubble sort**. `bubbleSort` returns nothing, so the array you were given has to end up sorted. In other words, sort it in place.

For `[4, 1, 3, 9, 7]`, the result is `[1, 3, 4, 7, 9]`. An array that's already sorted, such as `[1, 2, 3, 4, 5]`, stays as it is.

There are at most 1,000 numbers. Bubble sort takes about n² steps, so that's a million at most, which is no problem.

## Concepts

- **Neighbours in order:** an array is sorted exactly when no number is larger than the one right after it. So to check a whole array, it's enough to compare neighbours.
- **In place:** change the array itself and use only a few extra variables, no second array.
- **Swap:** let two numbers change places. Writing to the first place destroys the number that was there, so save it in a variable first, or use your language's shortcut.

## Approach

:::details Hint 1
Go through the array once from left to right, and swap every pair of neighbours that's in the wrong order. Which number is certainly in its final place afterwards?
:::

:::details Hint 2
What's left to sort after that? How far does the next pass have to go?
:::

:::details Hint 3
What do you know about the array when a whole pass swaps nothing?
:::

If an array isn't sorted, some number is larger than its right neighbour. Swapping these two brings the array a little closer to being sorted. Bubble sort does nothing else: it goes through the array again and again and swaps neighbours that are in the wrong order.

The interesting part is what a single pass from left to right achieves. When it reaches the largest number, that number is larger than its right neighbour, so they swap. Now it's compared with the next neighbour, and they swap too. The largest number is carried all the way to the end, like a bubble that rises to the surface.

After one pass, the largest number is in its final place. After two passes, the second largest is too, and so on. That tells you two things:

- **Each pass can be one step shorter than the one before.** The end of the array is already sorted.
- **A pass that swaps nothing means you're done.** Every number was compared with its right neighbour, and all of them were in order.

### Bubble Sort

1. Let `end` go from n − 1 down to 1. It's the index that the pass fills with its final number. At the start of each pass, set `swapped = false`.
2. Let `j` go from 0 to `end - 1`. If `arr[j]` is larger than `arr[j + 1]`, swap them and set `swapped = true`.
3. If `swapped` is still false after the pass, the array is sorted, so stop.

Dry run on `[4, 1, 3, 9, 7]`:

| Pass | `end` | `j` | Compare | Swap? | Array             |
| ---- | ----- | --- | ------- | ----- | ----------------- |
| 1    | 4     | 0   | 4 and 1 | yes   | `[1, 4, 3, 9, 7]` |
| 1    | 4     | 1   | 4 and 3 | yes   | `[1, 3, 4, 9, 7]` |
| 1    | 4     | 2   | 4 and 9 | no    | `[1, 3, 4, 9, 7]` |
| 1    | 4     | 3   | 9 and 7 | yes   | `[1, 3, 4, 7, 9]` |
| 2    | 3     | 0   | 1 and 3 | no    | `[1, 3, 4, 7, 9]` |
| 2    | 3     | 1   | 3 and 4 | no    | `[1, 3, 4, 7, 9]` |
| 2    | 3     | 2   | 4 and 7 | no    | `[1, 3, 4, 7, 9]` |

The first pass brings 9 to the end. The second one swaps nothing, so the sort stops after two passes instead of four.

**Time:** O(n²) on average and in the worst case, an array in reverse order. The passes then make (n − 1) + (n − 2) + … + 1 = n(n − 1) / 2 comparisons. The best case is O(n): in a sorted array, the first pass swaps nothing and is the only one. **Space:** O(1).

### Pitfalls

> [!WARNING]
> `j` must stop at `end - 1`, because the pass also reads `arr[j + 1]`. If `j` runs up to the last index, `arr[j + 1]` is past the end of the array.

- **Swapping equal numbers:** use `>`, not `>=`. With `>=`, a pass over equal numbers always swaps something, so it never stops early, and equal items lose their order.
- **Setting `swapped = false` only once:** it has to happen at the start of **every** pass. Otherwise it stays true after the first swap, and the sort can't stop early any more. The result is still right, so you won't notice it in the output.

### Interview follow-ups

- **Is it stable?** Yes. A sort is stable if equal items keep their order. Bubble sort only swaps neighbours, and only when the left one is strictly larger, so equal items never pass each other.
- **How many swaps does it make?** One for every pair of numbers that's in the wrong order, also called an **inversion**. A swap of two neighbours puts exactly that pair right and doesn't affect any other. An array in reverse order has the most, n(n − 1) / 2, which is 45 for ten numbers.
- **Can you make it faster?** Remember where the last swap of a pass happened. Everything behind it is already in its final place, so the next pass can stop there. That helps when the end of the array is sorted: `[3, 2, 1, 4, 5, 6, 7, 8]` needs 8 comparisons instead of 18. The worst case stays O(n²).
- **Which arrays are bad for it, even though they're almost sorted?** The ones with a small number near the end, such as `[2, 3, 4, 5, 6, 7, 8, 9, 10, 1]`. A pass moves a small number only one place to the left, so the 1 needs nine passes. Cocktail sort goes from left to right and back again, and needs only three passes here.
- **When would you use it?** Hardly ever in real code. Insertion sort is just as simple, also stable and also O(n) on a sorted array. On random numbers, it makes about half as many comparisons, and it moves numbers one place at a time instead of swapping them. For large arrays, use an O(n log n) sort.
- **Can you write it recursively?** Yes, one pass and then the same thing on one number less. That's [Recursive Bubble Sort](/dsa-sheet/problem/recursive-bubble-sort), a little later in this sheet.

## Approach (C++)

- Reading past the end doesn't raise an error. The program uses whatever is in memory there, and it may crash or give a wrong result. While you're looking for such a mistake, use `arr.at(j + 1)`, which checks the index.

## Approach (Java)

- A helper such as `swap(int a, int b)` can't work: Java passes copies of the two numbers, and the array never changes. Swap inside the method, or pass the array and the two indexes.

## Approach (Python)

- `arr[j], arr[j + 1] = arr[j + 1], arr[j]` swaps without a temporary variable.
- `range(end)` stops at `end - 1`, which is exactly where `j` has to stop.

## Approach (JavaScript)

- `[arr[j], arr[j + 1]] = [arr[j + 1], arr[j]]` swaps without a temporary variable. Put a semicolon at the end of the line before it. Without one, JavaScript reads the `[` as an index that belongs to the previous line, and the swap can fail to happen without any error.
- Past the end, `arr[j + 1]` is `undefined`, and comparing with it is always false. So a loop that runs one step too far goes unnoticed here, while Java and Python raise an error.

## Solution

Time: O(n²), or O(n) if the array is already sorted
Space: O(1)

```cpp
class Solution {
  public:
    void bubbleSort(vector<int>& arr) {
        // after each pass, arr[end] holds its final number
        for (int end = (int)arr.size() - 1; end > 0; end--) {
            bool swapped = false;
            for (int j = 0; j < end; j++) {
                if (arr[j] > arr[j + 1]) {
                    swap(arr[j], arr[j + 1]);
                    swapped = true;
                }
            }
            if (!swapped) break;  // no pair in the wrong order, so the array is sorted
        }
    }
};
```

```java
class Solution {
    public void bubbleSort(int[] arr) {
        // after each pass, arr[end] holds its final number
        for (int end = arr.length - 1; end > 0; end--) {
            boolean swapped = false;
            for (int j = 0; j < end; j++) {
                if (arr[j] > arr[j + 1]) {
                    int temp = arr[j];
                    arr[j] = arr[j + 1];
                    arr[j + 1] = temp;
                    swapped = true;
                }
            }
            if (!swapped) break; // no pair in the wrong order, so the array is sorted
        }
    }
}
```

```python
class Solution:
    def bubbleSort(self, arr):
        # after each pass, arr[end] holds its final number
        for end in range(len(arr) - 1, 0, -1):
            swapped = False
            for j in range(end):
                if arr[j] > arr[j + 1]:
                    arr[j], arr[j + 1] = arr[j + 1], arr[j]
                    swapped = True
            if not swapped:
                break  # no pair in the wrong order, so the array is sorted
```

```javascript
class Solution {
  bubbleSort(arr) {
    // after each pass, arr[end] holds its final number
    for (let end = arr.length - 1; end > 0; end--) {
      let swapped = false;
      for (let j = 0; j < end; j++) {
        if (arr[j] > arr[j + 1]) {
          [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
          swapped = true;
        }
      }
      if (!swapped) break; // no pair in the wrong order, so the array is sorted
    }
  }
}
```
