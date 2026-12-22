---
tutorials:
  - cpp/cpp-stl-vectors
  - cpp/cpp-stl-containers
  - cpp/cpp-stl-iterators
  - cpp/cpp-stl-algorithms
  - cpp/cpp-lambdas | C++ Lambdas (for your own sorting rule)
  - java/java-collections
  - python/python-lists
  - python/python-dictionaries
  - python/python-sets
  - javascript/javascript-arrays
  - javascript/javascript-map-set
  - dsa/dsa-time-complexity
---

## Overview

The STL (Standard Template Library) is the part of C++ that gives you ready-made data structures and algorithms. It has three parts that work together:

- **Containers** hold your data: `vector`, `stack`, `unordered_map` and others.
- **Algorithms** work on that data: `sort`, `reverse`, `lower_bound` and others.
- **Iterators** connect the two. They mark where a stretch of data starts and ends, so the same `sort` works on a whole `vector`, on part of one, or on a plain array.

From the sorting step on, almost every problem in this sheet uses at least one of them. A few problems ask you to build one yourself, such as a stack, a heap or a lower bound. After that, you use the ready-made version and save your time for the actual idea. You still need to know what each call costs, because your solution's time complexity depends on it.

If you're solving the sheet in another language, the ideas are the same. Pick your language above, and the end of the Approach lists what to use instead.

## Concepts

- **Cost of an operation:** O(1) takes the same time however much data there is. O(log n) takes about 20 steps for a million items, and O(n) has to go through all of them.
- **Template:** the type in angle brackets says what a container holds. `vector<int>` is a list of whole numbers, and `map<string, int>` stores a number for each string.
- **Hash table, search tree and heap:** the three structures behind most containers. A hash table works out from the key itself where to store it. A balanced search tree keeps its keys in sorted order. A heap keeps the largest (or the smallest) item on top and the rest only roughly ordered.

## Approach

### Choose a container by what you repeat

Most algorithms do one thing over and over. Find that operation, then pick the container that makes it cheap:

| What you keep doing                                        | Use              | Cost each time  | In this sheet                |
| ---------------------------------------------------------- | ---------------- | --------------- | ---------------------------- |
| Read or change the item at an index, or add one at the end | `vector`         | O(1)            | arrays, DP tables, graphs    |
| Take back the item you added last                          | `stack`          | O(1)            | Next Greater Element         |
| Take the item that has waited longest                      | `queue`          | O(1)            | BFS                          |
| Add or remove at both ends                                 | `deque`          | O(1)            | Sliding Window Maximum       |
| Take the largest or the smallest item                      | `priority_queue` | O(log n)        | Dijkstra's Algorithm         |
| Ask "have I seen this before?"                             | `unordered_set`  | O(1) on average | Longest Consecutive Sequence |
| Count things, or look something up by its key              | `unordered_map`  | O(1) on average | 2Sum                         |
| Either of those two, with the keys in sorted order         | `set`, `map`     | O(log n)        | Vertical Order Traversal     |
| Move or remove an item whose position you already hold     | `list`           | O(1)            | LRU Cache                    |

`set` and `map` keep each key once. `multiset` and `multimap` are the same trees with repeated keys allowed.

When the keys are small whole numbers, such as letters or values up to 10⁵, a plain `vector` with the key as the index beats both kinds of map. [Hashing Theory](/dsa-sheet/problem/hashing-theory) shows how.

### Why each one costs what it does

- **`vector`** keeps its items side by side in one block of memory, so it can jump straight to any index. Inserting in the middle is O(n), because everything after that place has to move over. When the block is full, `push_back` moves all the items to a bigger one, but that happens so rarely that adding at the end is still O(1) on average.
- **`deque`** (say "deck") uses many small blocks instead of one. It can add a block at either end without moving anything, and it still finds any index in O(1).
- **`stack` and `queue`** are a `deque` that hides everything except its ends. A stack adds and removes at the same end. A queue adds at the back and removes at the front. You can't loop over either of them.
- **`priority_queue`** is a heap stored in a `vector`. Looking at the top is O(1). Adding or removing moves one item up or down the heap, which is only about log n levels deep.
- **`set` and `map`** are balanced search trees. Each comparison rules out about half of the keys that are left, which gives O(log n). Walking through one gives the keys in sorted order.
- **`unordered_set` and `unordered_map`** are hash tables. They work out from the key which bucket to look in, and most buckets hold very few keys. If many keys land in the same bucket, an operation can take O(n).
- **`list`** is a doubly linked list. Each item knows its two neighbours, so unlinking one changes only a couple of links. But there are no indexes: reaching the k-th item takes k steps.

### Iterators and ranges

An iterator points at one item of a container. `*it` is that item, and `++it` moves on to the next one.

An algorithm takes two iterators: where to start and where to stop. The start is included and the stop isn't. So a whole `vector` goes from `v.begin()`, the first item, to `v.end()`, which is **one past the last item**:

```text
index      0    1    2    3    4
value     10   20   30   40
           ^                   ^
        begin()              end()
```

Most of what looks odd in STL code follows from this:

- `v.end() - v.begin()` is the number of items, and `it - v.begin()` turns an iterator into an index.
- `sort(v.begin(), v.begin() + 3)` sorts only the first three items.
- A search that finds nothing returns the stop iterator. Compare the result with `v.end()` before you read `*it`, because there's no item there.

### Algorithms worth knowing

Each call takes the range first. To save space, `…` stands for `v.begin(), v.end()`:

| Task                                            | Call                                             | Cost            |
| ----------------------------------------------- | ------------------------------------------------ | --------------- |
| Sort in increasing order                        | `sort(…)`                                        | O(n log n)      |
| Reverse the order                               | `reverse(…)`                                     | O(n)            |
| Find the largest or the smallest item           | `max_element(…)`, `min_element(…)`               | O(n)            |
| Find a value in unsorted data                   | `find(…, x)`                                     | O(n)            |
| Find the first item that is x or more           | `lower_bound(…, x)`, on sorted data              | O(log n)        |
| Find the first item that is more than x         | `upper_bound(…, x)`, on sorted data              | O(log n)        |
| Add everything up                               | `accumulate(…, 0LL)`                             | O(n)            |
| Move to the next permutation                    | `next_permutation(…)`                            | O(n)            |
| Find the item that sorting would put at index k | `nth_element(v.begin(), v.begin() + k, v.end())` | O(n) on average |
| Drop repeats that are next to each other        | `v.erase(unique(…), v.end())`                    | O(n)            |

The two bounds are the ones to practise, because several problems in the Binary Search step are built on them. In `1 3 3 5 8`:

- The lower bound of 3 is index 1, the first 3. The upper bound of 3 is index 3, the first item after the 3s. So the value 3 appears 3 − 1 = 2 times.
- There's no 4, so both bounds of 4 are index 3. That's where a 4 would have to go to keep the array sorted.

### Sorting by your own rule

`sort` takes an optional third argument: a function that gets two items and answers one question, **must `a` come before `b`?**

Say you have scores with how often each one appears, and you want the most frequent first and the smaller score first when two are equally frequent. Put the most important rule first, and move on to the next one only on a tie:

1. If the counts differ, `a` comes first when its count is **larger**.
2. Otherwise `a` comes first when its score is **smaller**.

Often you don't need a rule at all. Two `pair`s are compared by `first`, and by `second` only when their `first`s are equal, so sorting a `vector` of pairs already sorts by the first value and then by the second.

### A quick tour

The program in the Solution uses these tools on five scores: 70, 85, 60, 85 and 90. In every language it prints:

```output
80 or more: 3
85 appears 2 times
each score once: 60 70 85 90
two highest: 90 85
most frequent first: 85 60 70 90
stack gives 90, queue gives 60
```

### Common mistakes

> [!WARNING]
> A sorting rule must answer "no" for two equal items, because neither has to come before the other. So compare with `<` or `>`, never with `<=` or `>=`. With `<=`, `sort` can run past the end of the array when many items are equal, and your program crashes.

- **Searching a `vector` inside a loop:** `find` is O(n), so calling it for each of n items makes the whole solution O(n²). Put the items in an `unordered_set` first, and each question takes O(1) on average.
- **Expecting the wrong end of a heap:** `priority_queue` keeps the **largest** item on top. Java's and Python's heaps keep the smallest on top.
- **Taking from an empty container:** `top`, `front` and `pop` on an empty stack, queue or heap have no item to work with. Check that it isn't empty first. C++ doesn't warn you: the program may crash, or carry on with garbage.
- **Changing a container while a loop walks through it:** adding to a `vector` may move all its items to a new block, and the loop carries on in the old one. Collect the changes and make them after the loop.
- **Binary search on unsorted data:** `lower_bound` doesn't check the order. It just returns a wrong position.

### Interview questions

- **When do you pick `unordered_map`, and when `map`?** Use `unordered_map` by default, because it's O(1) on average instead of O(log n). Pick `map` when you need the keys in order, when you need the nearest key above or below a value, or when you can't risk the O(n) worst case of a hash table.
- **`push_back` sometimes copies the whole vector. How can it be O(1)?** The block grows by a fixed factor each time (GCC doubles it). The copies for n additions then add up to 1 + 2 + 4 + …, which is less than 2n, so one addition costs O(1) on average. That's called amortised O(1). If you know the final size, `reserve(n)` avoids the copies.
- **How does `sort` work inside, and is it stable?** It's usually an introsort: quick sort that switches to heap sort when the recursion gets too deep, and to insertion sort for small pieces. That guarantees O(n log n). It isn't stable, so equal items may swap places. `stable_sort` keeps them in their original order, at the price of O(n) extra memory.
- **`vector` or `list`?** Nearly always `vector`. Its items sit side by side, so the processor's cache loads several at once, while a `list` jumps around in memory. A `list` pays off when you keep moving or removing items in the middle and already hold their iterators, as an LRU cache does.
- **What is iterator invalidation?** Some operations leave older iterators pointing at memory that no longer holds the item. `push_back` on a `vector` can do that to all of its iterators. Erasing from a `set`, `map` or `list` only affects iterators to the erased item.
- **How do you find the k largest of n numbers?** Keep a heap of the best k so far, with the smallest of them on top, and replace the top whenever a larger number comes along. That's O(n log k) time and O(k) space. If all the numbers are already in memory, `nth_element` does it in O(n) on average.

## Approach (C++)

The declarations that are hardest to remember:

```cpp
vector<int> a(n, 0);                                      // n zeros
vector<vector<int>> grid(rows, vector<int>(cols, 0));     // a grid of zeros
priority_queue<int, vector<int>, greater<int>> smallest;  // the smallest item on top
```

- **Reading `m[key]` adds the key.** If it isn't in the map yet, `m[key]` stores it with the value 0. That's handy for `m[key]++`, but use `m.count(key)` to check whether a key is there.
- **`pop()` returns nothing.** Read `top()` or `front()` first, then call `pop()`.
- **`v.size() - 1` on an empty vector is a huge number, not −1,** because `size()` is unsigned. Write `(int)v.size() - 1`.
- **`accumulate` adds up in the type of its last argument.** With `0` the sum is an `int` and can overflow. `0LL` makes it a `long long`.
- **`s.erase(x)` on a `multiset` removes every copy of x.** To remove a single one, write `s.erase(s.find(x))`.
- **`lower_bound(s.begin(), s.end(), x)` on a `set` takes O(n),** because a set's iterators can only move one step at a time. Use the set's own `s.lower_bound(x)`, which is O(log n).
- **An `unordered_map` can't use a `pair` or a `vector` as its key** unless you write a hash function for it. A `map` can.
- **`#include <bits/stdc++.h>`** brings in the whole standard library. It works with GCC, which most online judges use, but it isn't standard C++. In a real project, include the headers you need.

## Approach (Java)

| C++                              | Java                                                             |
| -------------------------------- | ---------------------------------------------------------------- |
| `vector<int>`                    | `int[]`, or `ArrayList<Integer>` when it has to grow             |
| `stack`, `queue`, `deque`        | `ArrayDeque`                                                     |
| `priority_queue`                 | `PriorityQueue`, with the **smallest** item on top               |
| `unordered_set`, `unordered_map` | `HashSet`, `HashMap`                                             |
| `set`, `map`                     | `TreeSet`, `TreeMap`                                             |
| `multiset`                       | a `TreeMap` from each value to its count                         |
| `list`                           | `LinkedHashMap` for an LRU cache, otherwise your own nodes       |
| `pair<int, int>`                 | `int[]` with two items, or a small `record`                      |
| `sort`                           | `Arrays.sort` for arrays, `Collections.sort` for lists           |
| `lower_bound`, `upper_bound`     | your own binary search, or `ceiling` and `higher` on a `TreeSet` |

- [Java Collections](/dsa-sheet/problem/java-collections) covers these classes in detail, including their most common mistakes.
- `Collections.binarySearch` finds **some** position of the value, not the first one, when the value is repeated. That's why the Solution has its own `lowerBound`.

## Approach (Python)

| C++                              | Python                                                                   |
| -------------------------------- | ------------------------------------------------------------------------ |
| `vector`, `stack`                | `list`, with `append` and `pop`                                          |
| `queue`, `deque`                 | `collections.deque`, with `append`, `appendleft`, `pop` and `popleft`    |
| `priority_queue`                 | `heapq` on a list, with the **smallest** item first                      |
| `unordered_set`, `unordered_map` | `set`, `dict`, or `collections.Counter` for counting                     |
| `set`, `map`, `multiset`         | nothing built in: sort once, or use `SortedList` from `sortedcontainers` |
| `list`                           | `OrderedDict` for an LRU cache, otherwise your own nodes                 |
| `pair`                           | a tuple                                                                  |
| `sort` with a rule               | `sort(key=…)`, where the key is what to compare                          |
| `lower_bound`, `upper_bound`     | `bisect_left`, `bisect_right`                                            |
| `accumulate`                     | `sum`                                                                    |

- **A list is a poor queue.** `pop(0)` moves all the other items, so it's O(n). `popleft` on a `deque` is O(1).
- **For the largest item on top,** push negated numbers onto the heap and negate them again when you take them off.
- **A sorting key replaces the "must a come before b" rule.** For the most frequent first and then the smaller score, the key is `(-count, score)`: tuples are compared item by item, and the minus sign reverses the first part.
- **`sortedcontainers` isn't part of Python itself.** LeetCode has it, but other judges may not.
- **`[[0] * cols] * rows` repeats the same row object,** so changing one row changes all of them. Write `[[0] * cols for _ in range(rows)]`.
- **Lists can't be dictionary keys or set items.** Use a tuple.

## Approach (JavaScript)

| C++                              | JavaScript                                                  |
| -------------------------------- | ----------------------------------------------------------- |
| `vector`, `stack`                | `Array`, with `push` and `pop`                              |
| `queue`                          | an `Array` and the index of its front item                  |
| `priority_queue`                 | nothing built in: write a small heap                        |
| `unordered_set`, `unordered_map` | `Set`, `Map`                                                |
| `set`, `map`                     | nothing built in: sort the keys when you need them in order |
| `list`                           | a `Map` for an LRU cache, otherwise your own nodes          |
| `pair`                           | an array with two items                                     |
| `sort`                           | `sort((a, b) => a - b)`                                     |
| `lower_bound`, `upper_bound`     | your own binary search                                      |
| `accumulate`                     | `reduce`                                                    |

- **`sort()` without a rule compares items as text,** so `[10, 9, 1]` becomes `[1, 10, 9]`. Always pass `(a, b) => a - b` for numbers. A rule returns a negative number when `a` comes first, a positive one when `b` does, and 0 for a tie.
- **`shift()` is O(n),** because it moves all the other items. For a queue, keep the index of the front item and move that instead.
- **There's no heap, but LeetCode loads a library** with `MinPriorityQueue` and `MaxPriorityQueue`. In an interview, be ready to write your own. The sheet's Heaps step covers that.
- **A `Set` or a `Map` remembers the order in which you added the keys.** It isn't sorted order, but it's enough for an LRU cache.
- **Arrays and objects are compared by identity, not by content.** A `Set` that holds `[1, 2]` doesn't find another `[1, 2]`. Turn the pair into a string such as `"1,2"` and use that as the key.

## Solution

Time: O(n log n)
Space: O(n)

```cpp
#include <bits/stdc++.h>
using namespace std;

int main() {
    vector<int> scores = {70, 85, 60, 85, 90};

    // vector: sort it, then use binary search to count the scores of 80 or more
    sort(scores.begin(), scores.end());  // 60 70 85 85 90
    auto first80 = lower_bound(scores.begin(), scores.end(), 80);
    cout << "80 or more: " << scores.end() - first80 << '\n';

    // unordered_map: how often does each score appear?
    unordered_map<int, int> freq;
    for (int score : scores) freq[score]++;
    cout << "85 appears " << freq[85] << " times\n";

    // set: every score once, in sorted order
    set<int> unique(scores.begin(), scores.end());
    cout << "each score once:";
    for (int score : unique) cout << ' ' << score;
    cout << '\n';

    // priority_queue: the largest item is always on top
    priority_queue<int> heap(scores.begin(), scores.end());
    cout << "two highest: " << heap.top();
    heap.pop();
    cout << ' ' << heap.top() << '\n';

    // our own sorting rule: the higher count first, then the smaller score
    vector<pair<int, int>> pairs(freq.begin(), freq.end());  // (score, count)
    sort(pairs.begin(), pairs.end(), [](const auto& a, const auto& b) {
        if (a.second != b.second) return a.second > b.second;
        return a.first < b.first;
    });
    cout << "most frequent first:";
    for (const auto& [score, count] : pairs) cout << ' ' << score;
    cout << '\n';

    // stack: last in, first out. queue: first in, first out
    stack<int> last;
    queue<int> first;
    for (int score : scores) {
        last.push(score);
        first.push(score);
    }
    cout << "stack gives " << last.top() << ", queue gives " << first.front() << '\n';
}
```

```java
import java.util.*;

public class Main {
    public static void main(String[] args) {
        List<Integer> scores = new ArrayList<>(List.of(70, 85, 60, 85, 90));

        // ArrayList: sort it, then use binary search to count the scores of 80 or more
        Collections.sort(scores); // 60 70 85 85 90
        System.out.println("80 or more: " + (scores.size() - lowerBound(scores, 80)));

        // HashMap: how often does each score appear?
        Map<Integer, Integer> freq = new HashMap<>();
        for (int score : scores) freq.merge(score, 1, Integer::sum);
        System.out.println("85 appears " + freq.get(85) + " times");

        // TreeSet: every score once, in sorted order
        StringBuilder line = new StringBuilder("each score once:");
        for (int score : new TreeSet<>(scores)) line.append(' ').append(score);
        System.out.println(line);

        // PriorityQueue: the smallest item is on top, unless you reverse the order
        PriorityQueue<Integer> heap = new PriorityQueue<>(Collections.reverseOrder());
        heap.addAll(scores);
        System.out.println("two highest: " + heap.poll() + " " + heap.poll());

        // our own sorting rule: the higher count first, then the smaller score
        List<Integer> byCount = new ArrayList<>(freq.keySet());
        byCount.sort((a, b) -> {
            int byFrequency = Integer.compare(freq.get(b), freq.get(a));
            return byFrequency != 0 ? byFrequency : Integer.compare(a, b);
        });
        line = new StringBuilder("most frequent first:");
        for (int score : byCount) line.append(' ').append(score);
        System.out.println(line);

        // ArrayDeque as a stack (last in, first out) and as a queue (first in, first out)
        Deque<Integer> stack = new ArrayDeque<>();
        Deque<Integer> queue = new ArrayDeque<>();
        for (int score : scores) {
            stack.push(score);
            queue.offer(score);
        }
        System.out.println("stack gives " + stack.peek() + ", queue gives " + queue.peek());
    }

    // the index of the first item that is x or more
    static int lowerBound(List<Integer> sorted, int x) {
        int low = 0, high = sorted.size();
        while (low < high) {
            int mid = (low + high) / 2;
            if (sorted.get(mid) < x) low = mid + 1;
            else high = mid;
        }
        return low;
    }
}
```

```python
import heapq
from bisect import bisect_left
from collections import Counter, deque

scores = [70, 85, 60, 85, 90]

# list: sort it, then use binary search to count the scores of 80 or more
scores.sort()  # 60 70 85 85 90
print("80 or more:", len(scores) - bisect_left(scores, 80))

# Counter: how often does each score appear?
freq = Counter(scores)
print("85 appears", freq[85], "times")

# set: every score once, but in no useful order, so sort it
print("each score once:", *sorted(set(scores)))

# heapq: the smallest item is first, so store negatives to get the largest
heap = [-score for score in scores]
heapq.heapify(heap)
print("two highest:", -heapq.heappop(heap), -heapq.heappop(heap))

# our own sorting rule: the higher count first, then the smaller score
by_count = sorted(freq, key=lambda score: (-freq[score], score))
print("most frequent first:", *by_count)

# list as a stack (last in, first out), deque as a queue (first in, first out)
stack = []
queue = deque()
for score in scores:
    stack.append(score)
    queue.append(score)
print(f"stack gives {stack[-1]}, queue gives {queue[0]}")
```

```javascript
const scores = [70, 85, 60, 85, 90];

// the index of the first item that is x or more
function lowerBound(sorted, x) {
  let low = 0;
  let high = sorted.length;
  while (low < high) {
    const mid = Math.floor((low + high) / 2);
    if (sorted[mid] < x) low = mid + 1;
    else high = mid;
  }
  return low;
}

// Array: sort it, then use binary search to count the scores of 80 or more
scores.sort((a, b) => a - b); // 60 70 85 85 90
console.log("80 or more:", scores.length - lowerBound(scores, 80));

// Map: how often does each score appear?
const freq = new Map();
for (const score of scores) freq.set(score, (freq.get(score) ?? 0) + 1);
console.log("85 appears", freq.get(85), "times");

// Set: every score once, in the order they were added, which is sorted here
console.log("each score once:", ...new Set(scores));

// there's no built-in heap, but these scores are already sorted
console.log("two highest:", scores.at(-1), scores.at(-2));

// our own sorting rule: the higher count first, then the smaller score
const byCount = [...freq.keys()].sort((a, b) => freq.get(b) - freq.get(a) || a - b);
console.log("most frequent first:", ...byCount);

// Array as a stack (last in, first out) and as a queue with the index of its front item
const stack = [];
const queue = [];
let front = 0;
for (const score of scores) {
  stack.push(score);
  queue.push(score);
}
console.log(`stack gives ${stack.at(-1)}, queue gives ${queue[front]}`);
```
