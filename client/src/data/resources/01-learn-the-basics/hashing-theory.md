---
tutorials:
  - dsa/dsa-hash-tables
  - dsa/dsa-hash-maps-sets
  - dsa/dsa-hashing-problems
  - cpp/cpp-stl-containers
  - java/java-hashmap
  - python/python-dictionaries
  - javascript/javascript-map-set
---

## Overview

Hashing is a way to find something in one step instead of searching for it. You store every value under a **key**, and the key itself tells the computer where to look.

Say you have a list of n numbers and get q questions, each asking how often some number appears. Going through the whole list for every question takes n × q steps. With 100,000 numbers and 100,000 questions, that's 10 billion. With hashing, you count everything once and then answer each question with a single lookup. That's about n + q steps, or 200,000.

The next two problems in this sheet do exactly that. After them, hashing keeps coming back: to find two numbers with a given sum (2Sum), to remember which numbers you've already seen (Longest Consecutive Sequence), or to count the characters inside a window (Minimum Window Substring).

## Concepts

- **Key and value:** the key is what you look up, such as a number or a word. The value is what you stored for it, such as how often it appears.
- **Access by index:** an array gets to `count[5]` in one step, however long it is. All of hashing is built on that.
- **Remainder:** for any number `x` that isn't negative, `x % 10` is between 0 and 9. So it turns a key of any size into an index for an array with 10 places.

## Approach

### The simplest form: a count array

If the keys are small whole numbers, use them as indexes directly. For the numbers 5, 2, 5, 3 and 5, create an array `count` filled with zeros. Then go through the numbers once, and for each number `x` add 1 to `count[x]`:

| `x`        | 0   | 1   | 2   | 3   | 4   | 5   |
| ---------- | --- | --- | --- | --- | --- | --- |
| `count[x]` | 0   | 0   | 1   | 1   | 0   | 3   |

Now the question "how often does 5 appear?" has a one-step answer: `count[5]`, which is 3.

Other keys work as well, as long as a small calculation turns them into an index:

- **Letters:** `c - 'a'` turns the letters a to z into 0 to 25, so 26 places are enough.
- **Any ASCII character:** use its code as the index, with 128 places.
- **Negative numbers:** add an offset. For values from −100 to 100, use `x + 100` and 201 places.

### When the keys don't fit into an array

A count array needs a place for every **possible** key, not only for the ones that appear. For values up to 10⁹ that's a billion places, about 4 GB, even if the list holds only ten numbers. And how would you use a word as an index?

A **hash table** solves both problems. It combines a small array with a **hash function**, which turns any key into an index. For whole numbers, the remainder is the simplest hash function: with 10 places, the key 47 goes to place 47 % 10 = 7. For a word, the hash function first works out a number from its letters.

You rarely have to build one, because every language comes with one: `unordered_map` in C++, `HashMap` in Java, `dict` in Python and `Map` in JavaScript. Adding, finding and removing a key takes O(1) time on average.

### Collisions

A small array can't have a place for every possible key. Take 10 places and the keys 12, 25, 32 and 47: both 12 and 32 leave the remainder 2. Two keys that get the same place are called a **collision**. There are two common ways to handle one.

**Chaining** keeps a short list at every place. To find 32, go to place 2 and walk through its list:

```text
place 2:  12, 32
place 5:  25
place 7:  47
```

**Open addressing** keeps only one key at each place. When a place is taken, the key moves on to the next free one. So 12 gets place 2, and 32 moves on to place 3:

```text
place 2:  12
place 3:  32
place 5:  25
place 7:  47
```

To find 32, start at place 2 and keep going until you see it or reach an empty place. That's why a removed key can't just leave an empty place behind: without 12, the search for 32 would stop at place 2 and miss it. The table marks the place as deleted instead.

C++'s `unordered_map` and Java's `HashMap` use chaining. Python's `dict` uses open addressing.

### Why it's O(1) on average

A lookup only gets slow when many keys share a place, so the table prevents that by growing. The number of keys divided by the number of places is called the **load factor**. When it passes a limit, the table switches to a larger array, usually about twice the size, and works out a new place for every key. That's called rehashing. It takes O(n), but it happens so rarely that adding a key is still O(1) on average.

The words "on average" matter. If all n keys end up in the same place, the table is no better than a plain list, and a lookup takes O(n). With ordinary data that practically never happens. But if someone knows the hash function, they can pick such keys on purpose.

### Which one to use

|                      | Count array         | Hash map                       | Ordered map                   |
| -------------------- | ------------------- | ------------------------------ | ----------------------------- |
| Keys                 | small whole numbers | anything that can be hashed    | anything that can be compared |
| Add, find or remove  | O(1)                | O(1) on average, O(n) at worst | O(log n)                      |
| Space                | O(largest key)      | O(number of keys)              | O(number of keys)             |
| Keys in sorted order | yes                 | no                             | yes                           |

Use a count array whenever the keys allow it. It has no hash function to work out and no collisions, so it's the fastest of the three. In a C++ test with 2 million small numbers, it was more than ten times as fast as `unordered_map`.

### A quick tour

The program in the Solution counts three kinds of keys: small numbers and letters with an array, and large or negative numbers with a hash map. It counts `5, 2, 5, 3, 5`, the letters of `banana`, and `1000000000, -4, 1000000000`. Then it answers two questions about each. In every language it prints:

```output
5 -> 3
4 -> 0
a -> 3
z -> 0
1000000000 -> 2
8 -> 0
```

### Common mistakes

> [!WARNING]
> The size of a count array depends on the largest value, not on how many numbers there are. The five numbers 5, 2, 5, 3 and 5 need 6 places, for the indexes 0 to 5. With only 5 places, `count[5]` is outside the array.

- **A negative number as an index:** C++ writes outside the array, Java throws an exception, and Python quietly changes a place at the end of the list. Add an offset, or use a hash map.
- **Looking up a missing key:** C++'s `m[key]` adds it with the value 0, Java returns `null`, Python raises a `KeyError`, and JavaScript gives `undefined`. Decide what a missing key should give, usually 0, and write that into your code.
- **Decimal numbers as keys:** 0.1 + 0.2 isn't exactly 0.3 inside a computer, so the two are different keys. Use whole numbers, such as cents instead of euros.
- **Counting on an order:** a hash map in C++ or Java returns its keys in no useful order. If the answer has to be sorted, sort the keys or use an ordered map.

### Interview questions

- **How can a hash map become slow, and what can you do about it?** It gets slow when the keys all land in the same place. In C++, the hash of a whole number is usually the number itself, so someone can choose multiples of the table's size. In a test, 40,000 such keys took over 4 seconds instead of a few milliseconds. Mixing a random number into your own hash function prevents that, and an ordered map doesn't have the problem at all. Java limits the damage by turning a long list into a search tree.
- **What makes a good hash function?** It always returns the same number for the same key, it spreads the keys evenly over all places, and it's quick to work out.
- **Why do many tables have a prime number of places?** Because real keys have patterns. With 10 places, the keys 10, 20, 30 and so on all go to place 0. With 11 places, they spread over all of them. Other tables use a power of two, which is faster to work with, and mix the bits of the hash first.
- **What can be a key?** Anything that can be compared for equality and doesn't change while it's in the table. If a key changes, it belongs in a different place, and the table can't find it any more.
- **Is hashing always better than sorting?** No. Sorting takes O(n log n) time, but it needs little extra memory, and it puts equal items next to each other, so one more pass counts them. Hashing takes O(n) time and up to O(n) extra memory.
- **How would you build a hash map yourself?** Use an array of lists, a hash function that picks the list, and a check that doubles the array when the load factor gets too high. The Hash Tables lesson, linked at the top of this page, builds one step by step.

## Approach (C++)

```cpp
vector<int> count(largest + 1, 0);  // one place for every value from 0 to largest
int letters[26] = {};               // {} sets every place to 0
unordered_map<int, int> freq;       // freq[x]++ also works for a key that isn't there yet
```

- An array inside a function isn't filled with zeros by itself. Without the `{}`, the counts start with whatever was in memory before.
- Don't put a very large array inside a function. `int count[10000000];` needs 40 MB, but the stack often has only 8 MB or less, so the program crashes. A `vector` keeps its items outside the stack.
- To look up a key without adding it, check `freq.count(x)` first.

## Approach (Java)

- `new int[largest + 1]` starts out filled with zeros. `count[c - 'a']++` works because a `char` is a number in Java.
- `freq.merge(x, 1, Integer::sum)` counts `x`, whether it's in the map or not. `freq.getOrDefault(x, 0)` reads a count without the risk of `null`.

## Approach (Python)

- `Counter(numbers)` counts a whole list in one call. For a missing key it returns 0 and doesn't add the key.
- With a plain `dict`, use `freq[x] = freq.get(x, 0) + 1` to count and `freq.get(x, 0)` to read.
- `ord(c) - ord("a")` turns a letter into an index.

## Approach (JavaScript)

- Fill the array: `new Array(largest + 1).fill(0)`. Without `fill`, `count[x]++` turns `undefined` into `NaN`.
- `c.charCodeAt(0) - 97` turns a letter into an index, because 97 is the code of `a`.
- `freq.set(x, (freq.get(x) ?? 0) + 1)` counts `x` in a `Map`. Prefer a `Map` to a plain object, which turns every key into a string.

## Solution

Time: O(n + q)
Space: O(k), for k places or different keys

```cpp
#include <bits/stdc++.h>
using namespace std;

int main() {
    // small whole numbers: the number itself is the index
    vector<int> numbers = {5, 2, 5, 3, 5};
    int largest = *max_element(numbers.begin(), numbers.end());
    vector<int> count(largest + 1, 0);
    for (int x : numbers) count[x]++;
    for (int question : {5, 4}) cout << question << " -> " << count[question] << '\n';

    // letters: a to z become the indexes 0 to 25
    string word = "banana";
    vector<int> letters(26, 0);
    for (char c : word) letters[c - 'a']++;
    for (char question : {'a', 'z'}) {
        cout << question << " -> " << letters[question - 'a'] << '\n';
    }

    // large or negative numbers: a hash map finds a place for any key
    vector<int> large = {1000000000, -4, 1000000000};
    unordered_map<int, int> freq;
    for (int x : large) freq[x]++;
    for (int question : {1000000000, 8}) {
        int times = freq.count(question) ? freq[question] : 0;  // doesn't add a missing key
        cout << question << " -> " << times << '\n';
    }
}
```

```java
import java.util.*;

public class Main {
    public static void main(String[] args) {
        // small whole numbers: the number itself is the index
        int[] numbers = {5, 2, 5, 3, 5};
        int largest = Arrays.stream(numbers).max().getAsInt();
        int[] count = new int[largest + 1];
        for (int x : numbers) count[x]++;
        for (int question : new int[] {5, 4}) {
            System.out.println(question + " -> " + count[question]);
        }

        // letters: a to z become the indexes 0 to 25
        String word = "banana";
        int[] letters = new int[26];
        for (char c : word.toCharArray()) letters[c - 'a']++;
        for (char question : new char[] {'a', 'z'}) {
            System.out.println(question + " -> " + letters[question - 'a']);
        }

        // large or negative numbers: a hash map finds a place for any key
        int[] large = {1000000000, -4, 1000000000};
        Map<Integer, Integer> freq = new HashMap<>();
        for (int x : large) freq.merge(x, 1, Integer::sum);
        for (int question : new int[] {1000000000, 8}) {
            System.out.println(question + " -> " + freq.getOrDefault(question, 0));
        }
    }
}
```

```python
from collections import Counter

# small whole numbers: the number itself is the index
numbers = [5, 2, 5, 3, 5]
count = [0] * (max(numbers) + 1)
for x in numbers:
    count[x] += 1
for question in [5, 4]:
    print(question, "->", count[question])

# letters: a to z become the indexes 0 to 25
word = "banana"
letters = [0] * 26
for c in word:
    letters[ord(c) - ord("a")] += 1
for question in "az":
    print(question, "->", letters[ord(question) - ord("a")])

# large or negative numbers: a hash map finds a place for any key
large = [1000000000, -4, 1000000000]
freq = Counter(large)
for question in [1000000000, 8]:
    print(question, "->", freq[question])  # 0 for a missing key
```

```javascript
// small whole numbers: the number itself is the index
const numbers = [5, 2, 5, 3, 5];
const count = new Array(Math.max(...numbers) + 1).fill(0);
for (const x of numbers) count[x]++;
for (const question of [5, 4]) console.log(`${question} -> ${count[question]}`);

// letters: a to z become the indexes 0 to 25
const word = "banana";
const index = (letter) => letter.charCodeAt(0) - 97; // 97 is the code of a
const letters = new Array(26).fill(0);
for (const c of word) letters[index(c)]++;
for (const question of "az") console.log(`${question} -> ${letters[index(question)]}`);

// large or negative numbers: a hash map finds a place for any key
const large = [1000000000, -4, 1000000000];
const freq = new Map();
for (const x of large) freq.set(x, (freq.get(x) ?? 0) + 1);
for (const question of [1000000000, 8]) console.log(`${question} -> ${freq.get(question) ?? 0}`);
```
