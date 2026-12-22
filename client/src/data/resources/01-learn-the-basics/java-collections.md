---
tutorials:
  - java/java-collections
  - java/java-arraylist
  - java/java-hashmap
  - java/java-hashset
  - java/java-iterators
  - java/java-generics
  - cpp/cpp-stl-containers
  - python/python-dictionaries
  - python/python-sets
  - javascript/javascript-map-set
  - dsa/dsa-hash-tables
---

## Overview

The Java Collections Framework is Java's set of ready-made data structures: lists, sets, maps, queues and heaps, all in the package `java.util`. It does for Java what the [C++ STL](/dsa-sheet/problem/c-stl) does for C++.

From the arrays step on, almost every problem in this sheet needs a plain array or one of these classes: an `ArrayDeque` for BFS, a `HashMap` for 2Sum, a `PriorityQueue` for Dijkstra's Algorithm. For a Java interview, you should also be able to explain how the main ones work inside, above all `HashMap`.

This note covers which class to pick and what it costs, how a `HashMap` works, and how to use your own keys and your own order. If you're solving the sheet in another language, pick it above. The end of the Approach then shows the closest match and what's different.

## Concepts

- **Interface and class:** an interface such as `List` says **what** you can do. A class such as `ArrayList` decides **how** it's done, and so what it costs. Write `List<Integer> list = new ArrayList<>();` with the interface on the left, and you can switch to another class by changing one word.
- **Wrapper types:** a collection holds objects, not primitive values, so `List<int>` doesn't compile. Use `List<Integer>`. Java converts between `int` and `Integer` by itself, which is called autoboxing.
- **Hash table, search tree and heap:** the three structures behind the fast collections. The C++ STL note introduces them.

## Approach

### The five interfaces

| Interface | What it promises                                         | Classes                               |
| --------- | -------------------------------------------------------- | ------------------------------------- |
| `List`    | items in order, each with an index                       | `ArrayList`, `LinkedList`             |
| `Set`     | no item twice                                            | `HashSet`, `LinkedHashSet`, `TreeSet` |
| `Queue`   | items leave one at a time, in an order the class decides | `PriorityQueue`                       |
| `Deque`   | add and remove at both ends: a stack and a queue in one  | `ArrayDeque`, `LinkedList`            |
| `Map`     | one value for every key                                  | `HashMap`, `LinkedHashMap`, `TreeMap` |

The class names explain themselves. The last word is the interface, and the word in front is how the data is stored: a `TreeMap` is a `Map` stored as a tree. Only `PriorityQueue` hides that it's a heap.

You can loop over the first four directly. A `Map` holds pairs, so loop over its `keySet()`, `values()` or `entrySet()` instead.

### Which class to pick

| What you need                            | Class                            | Cost                                        |
| ---------------------------------------- | -------------------------------- | ------------------------------------------- |
| A list that grows                        | `ArrayList`                      | O(1) by index or at the end, O(n) elsewhere |
| A stack, or a queue                      | `ArrayDeque`                     | O(1) at both ends                           |
| The smallest item first                  | `PriorityQueue`                  | O(1) to look, O(log n) to add or remove     |
| "Have I seen this before?"               | `HashSet`                        | O(1) on average                             |
| Counts, or a value for each key          | `HashMap`                        | O(1) on average                             |
| Keys in sorted order, or the nearest key | `TreeSet`, `TreeMap`             | O(log n)                                    |
| Keys in the order you added them         | `LinkedHashSet`, `LinkedHashMap` | O(1) on average                             |

When you know the number of items in advance, a plain `int[]` is faster than an `ArrayList`, because it needs no wrapper objects.

Two classes are missing from the table on purpose:

- **`LinkedList`:** `get(i)` has to walk there from one end, so a loop that calls it for every index is O(n²). As a stack or a queue it works, but `ArrayDeque` is faster.
- **`Stack`:** an old class that takes a lock on every call. Java's own documentation recommends a `Deque` instead.

### How a `HashMap` works

A `HashMap` is an array of **buckets**. `map.put(key, value)` takes three steps:

1. `key.hashCode()` turns the key into a whole number.
2. That number picks a bucket. With 16 buckets, it's roughly the remainder when you divide by 16.
3. `equals` compares the key with the keys already in that bucket. If one is equal, its value is replaced. Otherwise the new pair is added.

`get` takes the same path. It goes straight to one bucket and looks only at the few keys in it, so it takes O(1) time on average, however large the map is.

Two different keys can end up in the same bucket. Put the keys 1, 5 and 17 into a new map: 1 and 17 both leave remainder 1.

```text
bucket 1:  1, 17
bucket 5:  5
```

That's called a collision, and it's harmless. `get(17)` goes to bucket 1, sees that 1 isn't equal to 17, and moves on to the next key. Only long buckets would be slow, so the map does two things about them:

- **It grows.** Once there are more keys than 75% of the number of buckets, the map doubles its buckets and spreads the keys out again. A new map gets 16 buckets, so that first happens at the 13th key. The 75% is called the load factor.
- **It turns a long bucket into a tree.** If a bucket still collects more than 8 keys, Java stores that bucket as a balanced search tree (once the map has at least 64 buckets). For keys that can be compared, such as numbers and strings, that makes the worst case O(log n) instead of O(n).

[Hashing Theory](/dsa-sheet/problem/hashing-theory) explains hash tables in general.

### Your own keys

A map has to know when two keys are the same. By default, Java treats two separate objects as different even when their contents match. A class that you want to use as a key therefore needs two methods:

- `equals` says whether two keys are the same.
- `hashCode` returns the number that picks the bucket. Equal keys must return equal numbers. Otherwise they go to different buckets, and `equals` never gets to compare them.

For a pair or a cell in a grid, there are easier ways:

- a `record` (Java 16 or later), which gets both methods for free: `record Point(int x, int y) {}`
- a list, `List.of(x, y)`
- a single number, `row * cols + col`, for a cell in a grid with `cols` columns. This is the fastest.

An `int[]` doesn't work as a key, because arrays are never compared by their contents.

### Your own order

A `Comparator` puts two items in order. It returns a negative number if `a` comes first, a positive one if `b` does, and 0 for a tie. The same rule works for sorting a list, for a `PriorityQueue` and for a `TreeMap`:

- **Smallest first:** `(a, b) -> Integer.compare(a, b)`. For numbers this is the default, so you can leave it out.
- **Largest first:** swap the two, `(a, b) -> Integer.compare(b, a)`, or use `Collections.reverseOrder()`.
- **More than one rule:** `Comparator.comparing(String::length).thenComparing(Comparator.naturalOrder())` puts shorter words first, and words of the same length in alphabetical order.

### A quick tour

The program in the Solution works on six words: plum, fig, apple, kiwi, pear and fig again. In every language it prints:

```output
each word once: plum fig apple kiwi pear
4 letters: plum kiwi pear
largest length up to 10: 5
shortest first: fig fig kiwi pear plum apple
different points: 2
without fig: plum apple kiwi pear
```

### Common mistakes

> [!WARNING]
> Compare `Integer` objects with `equals`, never with `==`. `==` asks whether they're the same object. Java reuses the objects from −128 to 127, so `map.get(a) == map.get(b)` works in small tests and fails as soon as the counts pass 127.

- **`list.remove(1)` removes the item at index 1,** not the value 1. For the value, write `list.remove(Integer.valueOf(1))`.
- **`map.get(key)` returns `null` for a missing key,** and storing that in an `int` throws a `NullPointerException`. Use `map.getOrDefault(key, 0)`.
- **Changing a collection inside a for-each loop** throws a `ConcurrentModificationException`. Use `removeIf`, or collect the changes and make them after the loop.
- **Changing a key that's already in a map** loses it. The pair stays in the bucket of the old hash code, and the map looks for it in another one.
- **`a - b` as a comparator overflows** when the numbers are far apart, and then the order is wrong. `Integer.compare(a, b)` is always right.
- **`List.of(…)` and `Arrays.asList(…)` can't grow.** To get a normal list, wrap them: `new ArrayList<>(List.of(1, 2))`.
- **Looping over a `PriorityQueue` doesn't give sorted order.** Only the first item is certain to be the smallest. Call `poll()` repeatedly to get them in order.
- **`ArrayDeque` doesn't accept `null`.** If you want missing children in the queue when you go through a tree level by level, use a `LinkedList`.

### Interview questions

- **How does an `ArrayList` grow?** It keeps its items in an array. When the array is full, it moves them to a new one that's 50% larger: 10, 15, 22, 33 and so on. Each move is O(n), but moves get rarer as the list grows, so adding at the end is O(1) on average (amortised).
- **What's the difference between `Comparable` and `Comparator`?** `Comparable` is the order a class gives itself, in its own `compareTo` method, so there's only one. A `Comparator` is a separate rule that you pass in, so there can be as many as you like, even for classes you didn't write.
- **Why does Java sort `int[]` and objects with different algorithms?** For `int[]` it uses a quick sort with two pivots, which is fast and works in place. It isn't stable, but nobody can tell two equal `int`s apart. Two objects can be equal by your rule and still be different, so for objects Java uses TimSort, a stable kind of merge sort that needs up to O(n) extra memory.
- **Can several threads share a `HashMap`?** Not safely if any of them changes it. Use a `ConcurrentHashMap`, which locks only a small part of the map for each change. The old `Hashtable` locks the whole map on every call.
- **What does fail-fast mean?** An iterator notices when the collection was changed behind its back and throws a `ConcurrentModificationException`, so you don't get wrong results without knowing. It's a safety net for finding bugs, not a guarantee: some changes slip through.
- **How would you build an LRU cache from these classes?** With a `LinkedHashMap` in access order: `new LinkedHashMap<>(16, 0.75f, true)`. Every `get` and `put` moves its entry to the end, so the first entry is the least recently used. Override `removeEldestEntry` to drop it when the map is too big. Be ready to build the same thing by hand, with a hash map and a doubly linked list.

## Approach (Java)

Calls that shorten most solutions:

```java
map.merge(x, 1, Integer::sum);                                  // count x
map.computeIfAbsent(key, k -> new ArrayList<>()).add(item);     // add to the list for this key
for (Map.Entry<String, Integer> e : map.entrySet()) { }         // e.getKey() and e.getValue()
Arrays.sort(rows, (a, b) -> Integer.compare(a[0], b[0]));       // an int[][] by its first column
int[] array = list.stream().mapToInt(Integer::intValue).toArray();
```

An `ArrayDeque` has a set of methods for each job. On an empty deque, `pop` throws an exception, while `poll` and `peek` return `null`:

| Used as   | Add                       | Remove                  | Look                    |
| --------- | ------------------------- | ----------------------- | ----------------------- |
| a stack   | `push`                    | `pop`                   | `peek`                  |
| a queue   | `offer`                   | `poll`                  | `peek`                  |
| both ends | `offerFirst`, `offerLast` | `pollFirst`, `pollLast` | `peekFirst`, `peekLast` |

A `TreeMap` finds the key nearest to x. Each method returns `null` when there's no such key. In a `TreeSet` they're called `floor`, `lower`, `ceiling` and `higher`:

| Method          | Finds                      |
| --------------- | -------------------------- |
| `floorKey(x)`   | the largest key up to x    |
| `lowerKey(x)`   | the largest key below x    |
| `ceilingKey(x)` | the smallest key from x up |
| `higherKey(x)`  | the smallest key above x   |

A comparator doesn't work on an `int[]`. To sort one from largest to smallest, sort it normally and read it from the end, or use an `Integer[]`.

## Approach (C++)

| Java                 | C++                              | What's different                                                   |
| -------------------- | -------------------------------- | ------------------------------------------------------------------ |
| `ArrayList`          | `vector`                         | GCC doubles it when it's full, instead of adding 50%               |
| `ArrayDeque`         | `stack`, `queue`, `deque`        | reading from an empty one is an error that nothing reports         |
| `PriorityQueue`      | `priority_queue`                 | the **largest** item is on top                                     |
| `HashMap`, `HashSet` | `unordered_map`, `unordered_set` | long buckets stay lists, so the worst case is O(n)                 |
| `TreeMap`, `TreeSet` | `map`, `set`                     | `ceilingKey` is `lower_bound`, `higherKey` is `upper_bound`        |
| `LinkedHashMap`      | none                             | combine an `unordered_map` with a `list` or a `vector`             |
| `Comparator`         | a function that returns `bool`   | it answers "must `a` come before `b`?" instead of returning a sign |

- For `floorKey(x)`, take the entry just before `m.upper_bound(x)`, unless that's already `m.begin()`: then there's no such key.
- A `pair` or a `vector` works as a key in a `map` or `set` as it is. An `unordered_map` needs a hash function for them.
- A `priority_queue` puts the item that its rule calls **last** on top. For the shortest word on top, the rule has to put longer words first.

## Approach (Python)

| Java                       | Python              | What's different                                                        |
| -------------------------- | ------------------- | ----------------------------------------------------------------------- |
| `ArrayList`                | `list`              | also does the job of a stack                                            |
| `ArrayDeque`               | `collections.deque` | `append`, `popleft`, and the same for the other end                     |
| `PriorityQueue`            | `heapq`             | functions that work on a plain list, smallest item first                |
| `HashMap`, `LinkedHashMap` | `dict`              | always keeps the order in which keys were added                         |
| `HashSet`                  | `set`               | no useful order                                                         |
| `TreeMap`, `TreeSet`       | none                | sort the keys and use `bisect`, or `SortedDict` from `sortedcontainers` |
| a `record` as a key        | a tuple             | works as it is, but a list can't be a key                               |
| `Comparator`               | a `key` function    | returns what to compare, such as `(len(word), word)`                    |
| `merge` and `sum`          | `Counter`           | counts a whole list in one call                                         |
| `computeIfAbsent`          | `defaultdict(list)` | even reading a missing key adds it                                      |

- `heapq` has no comparator. Push tuples such as `(priority, item)`: they're compared by the first part, and by the next one on a tie.
- To use your own class as a key, give it `__eq__` and `__hash__`, the counterparts of `equals` and `hashCode`.
- For an LRU cache, an `OrderedDict` can move a key to the end with `move_to_end`.

## Approach (JavaScript)

| Java                       | JavaScript                | What's different                                          |
| -------------------------- | ------------------------- | --------------------------------------------------------- |
| `ArrayList`                | `Array`                   | also does the job of a stack                              |
| `ArrayDeque`               | `Array` and a front index | `shift()` works too, but it's O(n)                        |
| `PriorityQueue`            | none                      | write a small heap                                        |
| `HashMap`, `LinkedHashMap` | `Map`                     | always keeps the order in which keys were added           |
| `HashSet`, `LinkedHashSet` | `Set`                     | the same                                                  |
| `TreeMap`, `TreeSet`       | none                      | sort the keys and search them                             |
| a `record` as a key        | a string                  | such as `"1,2"`, because objects are compared by identity |
| `Comparator`               | `(a, b) => a - b`         | the same sign rule, and large numbers don't overflow      |
| `getOrDefault(key, 0)`     | `map.get(key) ?? 0`       | a missing key gives `undefined`                           |

- Prefer a `Map` to a plain object for counting. An object turns its keys into strings and starts out with inherited ones such as `constructor`.
- There's no way to give a class its own `equals` or `hashCode`, so build a string or a number from its contents and use that as the key.

## Solution

Time: O(n log n)
Space: O(n)

```cpp
#include <bits/stdc++.h>
using namespace std;

void print(const string& label, const vector<string>& items) {
    cout << label;
    for (const string& item : items) cout << ' ' << item;
    cout << '\n';
}

int main() {
    vector<string> words = {"plum", "fig", "apple", "kiwi", "pear", "fig"};

    // no LinkedHashSet in C++: a set remembers what we've seen, and a vector keeps the order
    unordered_set<string> seen;
    vector<string> once;
    for (const string& word : words) {
        if (seen.insert(word).second) once.push_back(word);  // true when the word is new
    }
    print("each word once:", once);

    // map, like TreeMap: a group of words for each length, with the lengths in sorted order
    map<int, vector<string>> byLength;
    for (const string& word : words) byLength[word.size()].push_back(word);
    print("4 letters:", byLength[4]);
    cout << "largest length up to 10: " << prev(byLength.upper_bound(10))->first << '\n';

    // priority_queue with our own order: the item that comes last by the rule is on top
    auto comesLater = [](const string& a, const string& b) {
        if (a.size() != b.size()) return a.size() > b.size();
        return a > b;
    };
    priority_queue<string, vector<string>, decltype(comesLater)> heap(comesLater);
    for (const string& word : words) heap.push(word);
    vector<string> ordered;
    while (!heap.empty()) {
        ordered.push_back(heap.top());
        heap.pop();
    }
    print("shortest first:", ordered);

    // a set of pairs: equal points are stored once
    set<pair<int, int>> visited = {{1, 2}, {2, 1}, {1, 2}};
    cout << "different points: " << visited.size() << '\n';

    // remove moves the words to keep to the front, and erase cuts off the rest
    words.erase(remove(words.begin(), words.end(), "fig"), words.end());
    print("without fig:", words);
}
```

```java
import java.util.*;

public class Main {
    record Point(int x, int y) {} // gets equals and hashCode for free

    public static void main(String[] args) {
        List<String> words =
                new ArrayList<>(List.of("plum", "fig", "apple", "kiwi", "pear", "fig"));

        // LinkedHashSet: every word once, in the order they were added
        System.out.println("each word once: " + String.join(" ", new LinkedHashSet<>(words)));

        // TreeMap: a group of words for each length, with the lengths in sorted order
        TreeMap<Integer, List<String>> byLength = new TreeMap<>();
        for (String word : words) {
            byLength.computeIfAbsent(word.length(), length -> new ArrayList<>()).add(word);
        }
        System.out.println("4 letters: " + String.join(" ", byLength.get(4)));
        System.out.println("largest length up to 10: " + byLength.floorKey(10));

        // PriorityQueue with our own order: shorter words first, then alphabetical
        Comparator<String> order =
                Comparator.comparing(String::length).thenComparing(Comparator.naturalOrder());
        PriorityQueue<String> heap = new PriorityQueue<>(order);
        heap.addAll(words);
        List<String> ordered = new ArrayList<>();
        while (!heap.isEmpty()) ordered.add(heap.poll());
        System.out.println("shortest first: " + String.join(" ", ordered));

        // HashSet with our own key: equal points are stored once
        Set<Point> visited = new HashSet<>();
        visited.add(new Point(1, 2));
        visited.add(new Point(2, 1));
        visited.add(new Point(1, 2));
        System.out.println("different points: " + visited.size());

        // removeIf: the safe way to remove items while going through a list
        words.removeIf(word -> word.equals("fig"));
        System.out.println("without fig: " + String.join(" ", words));
    }
}
```

```python
import heapq
from bisect import bisect_right
from collections import defaultdict

words = ["plum", "fig", "apple", "kiwi", "pear", "fig"]

# a dict keeps its keys in the order they were added, like a LinkedHashSet
print("each word once:", *dict.fromkeys(words))

# defaultdict: a group of words for each length
by_length = defaultdict(list)
for word in words:
    by_length[len(word)].append(word)
print("4 letters:", *by_length[4])

# no TreeMap in Python: sort the keys, then find the last one up to 10 with binary search
lengths = sorted(by_length)
print("largest length up to 10:", lengths[bisect_right(lengths, 10) - 1])

# heapq compares tuples by the first part, then by the second: length, then alphabetical
heap = [(len(word), word) for word in words]
heapq.heapify(heap)
print("shortest first:", *[heapq.heappop(heap)[1] for _ in words])

# a set of tuples: equal points are stored once
visited = {(1, 2), (2, 1), (1, 2)}
print("different points:", len(visited))

# build a new list instead of removing items during a loop
words = [word for word in words if word != "fig"]
print("without fig:", *words)
```

```javascript
let words = ["plum", "fig", "apple", "kiwi", "pear", "fig"];

// a Set keeps its items in the order they were added, like a LinkedHashSet
console.log("each word once:", ...new Set(words));

// Map: a group of words for each length
const byLength = new Map();
for (const word of words) {
  if (!byLength.has(word.length)) byLength.set(word.length, []);
  byLength.get(word.length).push(word);
}
console.log("4 letters:", ...byLength.get(4));

// no TreeMap in JavaScript: sort the keys, then take the last one up to 10
const lengths = [...byLength.keys()].sort((a, b) => a - b);
console.log("largest length up to 10:", lengths.filter((length) => length <= 10).at(-1));

// no heap either: sort a copy by our own order, shorter words first, then alphabetical
const ordered = [...words].sort((a, b) => a.length - b.length || a.localeCompare(b));
console.log("shortest first:", ...ordered);

// two arrays are never the same key, so turn each point into a string
const visited = new Set();
for (const [x, y] of [
  [1, 2],
  [2, 1],
  [1, 2],
]) {
  visited.add(`${x},${y}`);
}
console.log("different points:", visited.size);

// build a new array instead of removing items during a loop
words = words.filter((word) => word !== "fig");
console.log("without fig:", ...words);
```
