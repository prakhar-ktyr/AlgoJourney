---
tutorials:
  - dsa/dsa-two-pointers
  - dsa/dsa-merge-sort
  - dsa/dsa-hash-maps-sets
---

## Overview

`a` and `b` are two sorted arrays. Return their **union**: all the numbers that are in at least one of them, each number once, sorted from small to large.

For `a = [2, 2, 3, 4, 5]` and `b = [1, 1, 2, 3, 4]`, the union is `[1, 2, 3, 4, 5]`. The 1 is only in `b`, and the 5 is only in `a`. The 2 is in both arrays, and even twice in `a`, but it's in the result only once.

So duplicates can come from two sides: from the same array, or from the other one.

## Concepts

- **Union:** what you get when you put two collections together and keep each value once.
- **Merging two sorted arrays:** compare the first number that's left in each array, and take the smaller one. That's the main step of [Merge Sort](/dsa-sheet/problem/merge-sort).
- **Sorted means grouped:** in sorted order, all copies of a number come right after each other. So a number is new exactly when it's different from the one before it. You know this from [Remove duplicates](/dsa-sheet/problem/remove-duplicates-from-sorted-array).

## Approach

:::details Hint 1
Which data structure keeps every value only once? What would it cost here, and what about the order of the result?
:::

:::details Hint 2
Both arrays are sorted. What's the smallest number of the union? Which two numbers do you have to compare to find it?
:::

:::details Hint 3
Suppose you add the numbers to the result from small to large. How can you see with a single comparison that a number is already there?
:::

The first idea may be a set. Put all the numbers of both arrays into it, and it keeps each one once. Then sort what's in it. With n numbers in `a` and m in `b`, that takes O((n + m) log(n + m)) time and O(n + m) extra space. It's correct, but it would work just as well for arrays that aren't sorted. The order you've been given isn't used at all.

So how does the order help? The smallest number of the union must be the first one of `a` or the first one of `b`. Take the smaller of the two. After that, the same is true for what's left, so you compare the two front numbers again, and so on. That's how merge sort puts two sorted halves together, and it gives you all n + m numbers from small to large.

Now you only have to leave out the duplicates. The numbers come in sorted order, so equal ones come right after each other. Compare each number with the **last one in the result**. If they're equal, skip it. It doesn't matter which array the copy comes from.

### Two Pointers

1. Let `i` be the position in `a` and `j` the position in `b`. Both start at 0. The result `res` is empty.
2. As long as at least one array has numbers left, take the smaller one of `a[i]` and `b[j]`, and move that pointer on. If one array is used up, take the number from the other one.
3. If `res` is empty, or if its last number is different from the one you've taken, add the number. Otherwise it's a duplicate, so skip it.

Dry run on `a = [2, 2, 3, 4, 5]` and `b = [1, 1, 2, 3, 4]`. When both numbers are equal, this version takes the one from `a` first:

| Taken from | Number | What to do | `res`             |
| ---------- | ------ | ---------- | ----------------- |
| `b`        | 1      | add it     | `[1]`             |
| `b`        | 1      | skip it    | `[1]`             |
| `a`        | 2      | add it     | `[1, 2]`          |
| `a`        | 2      | skip it    | `[1, 2]`          |
| `b`        | 2      | skip it    | `[1, 2]`          |
| `a`        | 3      | add it     | `[1, 2, 3]`       |
| `b`        | 3      | skip it    | `[1, 2, 3]`       |
| `a`        | 4      | add it     | `[1, 2, 3, 4]`    |
| `b`        | 4      | skip it    | `[1, 2, 3, 4]`    |
| `a`        | 5      | add it     | `[1, 2, 3, 4, 5]` |

**Why it works:** you always take the smallest number that's left, because it's at the front of one of the two arrays. So the numbers come out in sorted order, and all copies of a number come out right after each other. That's why the comparison with the last number in `res` finds every duplicate.

**Time:** O(n + m), because every step uses up one number. **Space:** O(1) besides the result, which can hold up to n + m numbers.

### Pitfalls

> [!WARNING]
> Comparing `a[i]` with `b[j]` isn't enough to find the duplicates, because a number can also repeat inside one array. If you only skip the numbers that are equal in both, the example gives `[1, 1, 2, 2, 3, 4, 5]`. Compare with the last number in the result.

- **Stopping when the first array is used up:** the rest of the other one is missing then. In the example, that's the 5. The rest can still hold duplicates, so it needs the same check as everything else.
- **Reading past the end of an array:** before you compare `a[i]` with `b[j]`, make sure that both arrays still have numbers left.
- **Looking at the last number of an empty result:** check first whether there is one.

### Interview follow-ups

- **How do you find the intersection, the numbers that are in both arrays?** Use the same two pointers. If the two numbers are different, move past the smaller one, because it can't appear in the other array any more. If they're equal, add the number, unless it's the last one you've added, and move both pointers. The example gives `[2, 3, 4]`.
- **What if the arrays aren't sorted?** Then use a hash set, which takes O(n + m) time on average. If the result has to be sorted, sort it at the end.
- **What if there are k sorted arrays?** Keep the front number of every array in a min-heap. Take out the smallest one, and put in the next number from the same array. The check against the last number in the result stays the same. For N numbers in total, that's O(N log k).
- **What if the arrays are too large for memory?** Two pointers still work, because they only need the current number of each array. You can read both from files and write the result as you go. A set would have to hold everything at once.
- **What if the duplicates should stay in the result?** Then leave out the check, and you have the merge step of merge sort.

## Approach (C++)

- The library's `set_union` merges two sorted ranges too, but it keeps the duplicates from inside one array. For the example, it gives 1, 1, 2, 2, 3, 4, 5. You'd have to remove them afterwards with `res.erase(unique(res.begin(), res.end()), res.end());`.
- `res.back()` is only allowed if `res` isn't empty. That's why the solution checks `res.empty()` first.

## Approach (Java)

- `res.get(res.size() - 1) != smallest` compares two numbers here, because `smallest` is an `int`. If both sides are `Integer` objects, `!=` compares the objects instead. For numbers outside −128 to 127, it may then call two equal numbers different.
- A `TreeSet` keeps its numbers sorted and without duplicates, so it's the short version of the first idea.

## Approach (Python)

- `sorted(set(a) | set(b))` is the first idea in one line, because `|` is the union of two sets.
- `res[-1]` raises an `IndexError` if the list is empty. `not res or …` checks that first.

## Approach (JavaScript)

- `[...new Set([...a, ...b])].sort((x, y) => x - y)` is the first idea in one line. Don't leave out the comparison function: without it, `sort` compares numbers as text and puts 10 and 100 before 2.

## Solution

Time: O(n + m)
Space: O(1) besides the result

```cpp
class Solution {
  public:
    vector<int> findUnion(vector<int> &a, vector<int> &b) {
        int n = a.size(), m = b.size(), i = 0, j = 0;
        vector<int> res;
        while (i < n || j < m) {
            int smallest;  // the smallest number that's left
            if (j == m || (i < n && a[i] <= b[j])) {
                smallest = a[i++];
            } else {
                smallest = b[j++];
            }
            if (res.empty() || res.back() != smallest) res.push_back(smallest);  // it's new
        }
        return res;
    }
};
```

```java
class Solution {
    public static ArrayList<Integer> findUnion(int a[], int b[]) {
        int n = a.length, m = b.length, i = 0, j = 0;
        ArrayList<Integer> res = new ArrayList<>();
        while (i < n || j < m) {
            int smallest; // the smallest number that's left
            if (j == m || (i < n && a[i] <= b[j])) {
                smallest = a[i++];
            } else {
                smallest = b[j++];
            }
            if (res.isEmpty() || res.get(res.size() - 1) != smallest) res.add(smallest); // it's new
        }
        return res;
    }
}
```

```python
class Solution:
    def findUnion(self, a: list[int], b: list[int]) -> list[int]:
        n, m = len(a), len(b)
        i = j = 0
        res = []
        while i < n or j < m:
            if j == m or (i < n and a[i] <= b[j]):  # find the smallest number that's left
                smallest = a[i]
                i += 1
            else:
                smallest = b[j]
                j += 1
            if not res or res[-1] != smallest:  # it's new
                res.append(smallest)
        return res
```

```javascript
class Solution {
  findUnion(a, b) {
    let i = 0;
    let j = 0;
    const res = [];
    while (i < a.length || j < b.length) {
      let smallest; // the smallest number that's left
      if (j === b.length || (i < a.length && a[i] <= b[j])) {
        smallest = a[i++];
      } else {
        smallest = b[j++];
      }
      if (res.length === 0 || res[res.length - 1] !== smallest) res.push(smallest); // it's new
    }
    return res;
  }
}
```
