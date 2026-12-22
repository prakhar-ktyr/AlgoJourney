---
tutorials:
  - dsa/dsa-recursion-basics
  - dsa/dsa-memoization
  - dsa/dsa-dp-introduction
  - dsa/dsa-time-complexity
---

## Overview

The Fibonacci sequence starts with 0 and 1, and every later number is the sum of the two before it. Given `n`, return the number F(n), counting from F(0):

| n    | 0   | 1   | 2   | 3   | 4   | 5   | 6   | 7   |
| ---- | --- | --- | --- | --- | --- | --- | --- | --- |
| F(n) | 0   | 1   | 1   | 2   | 3   | 5   | 8   | 13  |

For `n = 4`, the answer is F(3) + F(2) = 2 + 1 = 3.

n is at most 30, so any correct solution passes, even a slow one. The point of the problem is what comes after that: the definition gives you a recursive function that's correct but does the same work over and over. Fixing that is the first step into dynamic programming, and the four versions below are the same four steps you'll take for most DP problems later in this sheet.

## Concepts

- **Recursion with two base cases:** F(n) needs two earlier numbers, so two of them have to be given: F(0) = 0 and F(1) = 1.
- **Memoization:** save each answer the first time you work it out, and look it up the next time.
- **Dynamic programming (DP):** split a problem into smaller ones that overlap, and solve each of them only once. Memoization does that from the top down. Tabulation does it from the bottom up, by filling in a table.

## Approach

:::details Hint 1
The definition is almost a function already. Which two values of n can't be broken down any further?
:::

:::details Hint 2
Draw all the calls that `fib(5)` makes. Which ones appear more than once?
:::

:::details Hint 3
Work upwards from F(0) and F(1) instead. How many of the earlier numbers do you need to find the next one?
:::

Turn the definition into code, and you get a recursive function: `fib(n)` returns `fib(n - 1) + fib(n - 2)`. Here are all the calls it makes for n = 5:

```text
fib(5)
  fib(4)
    fib(3)
      fib(2)
        fib(1)
        fib(0)
      fib(1)
    fib(2)
      fib(1)
      fib(0)
  fib(3)
    fib(2)
      fib(1)
      fib(0)
    fib(1)
```

It makes 15 calls, but there are only six different ones. `fib(3)` is worked out twice, `fib(2)` three times and `fib(1)` five times. This gets worse quickly: every time n grows by one, the number of calls grows by a factor of about 1.6. For n = 30 it's 2.7 million calls, which is still fine. For n = 50 it would be 40 billion.

The remedy is to work out each number only once. You can do that from the top, by remembering the answers, or from the bottom, by starting with 0 and 1 and working up.

### Recursion

1. If n is 0 or 1, return n. Both base cases happen to equal their own n.
2. Otherwise return `fib(n - 1) + fib(n - 2)`.

**Time:** O(2ⁿ). Each call makes two more, and the calls go up to n levels deep. The exact growth is a little slower, about 1.6ⁿ. **Space:** O(n). Although there are so many calls, only one path through the tree is waiting at any moment, and it's at most n calls long.

### Memoization

Keep the recursion, and add a memo: an array with a place for every number up to n.

1. If n is 0 or 1, return n.
2. If the memo already has the answer for n, return it.
3. Otherwise work it out as before, save it in the memo, and return it.

Dry run for n = 5:

```text
fib(5)
  fib(4)
    fib(3)
      fib(2)
        fib(1) = 1
        fib(0) = 0
      fib(2) = 1, saved
      fib(1) = 1
    fib(3) = 2, saved
    fib(2) = 1, from the memo
  fib(4) = 3, saved
  fib(3) = 2, from the memo
fib(5) = 5
```

The large branches under the second `fib(3)` and the second `fib(2)` are gone. Nine calls are left instead of 15.

**Time:** O(n). Each number is worked out once, and every other call is a lookup. **Space:** O(n) for the memo and the call stack.

### Tabulation

The memo gets filled from the small numbers upwards: F(2) first, then F(3), and so on. So you can leave out the recursion and fill it with a loop.

1. If n is 0 or 1, return n.
2. Create an array `dp` where `dp[i]` will hold F(i). Set `dp[0] = 0` and `dp[1] = 1`.
3. For `i` from 2 to n, set `dp[i] = dp[i - 1] + dp[i - 2]`.
4. Return `dp[n]`.

For n = 5, the array fills up as 0, 1, 1, 2, 3, 5.

**Time:** O(n), for one addition per number. **Space:** O(n) for the array, but there's no call stack any more.

### Two Variables

The loop only ever looks at the last two entries of the array. So keep just those two.

1. If n is 0, return 0.
2. Start with `prev = 0` and `curr = 1`, which are F(0) and F(1).
3. For `i` from 2 to n, move both one step along the sequence: the new `curr` is `prev + curr`, and the new `prev` is the old `curr`.
4. Return `curr`.

Dry run for n = 5:

| `i`   | `prev` | `curr` |
| ----- | ------ | ------ |
| start | 0      | 1      |
| 2     | 1      | 1      |
| 3     | 1      | 2      |
| 4     | 2      | 3      |
| 5     | 3      | 5      |

After the pass for `i`, `curr` is F(i) and `prev` is F(i − 1). So at the end `curr` is F(n).

**Time:** O(n). **Space:** O(1).

### Pitfalls

> [!WARNING]
> Handle both base cases, and check them first. If you stop only at n = 0, then `fib(1)` asks for `fib(0)` and `fib(-1)`, and the calls go on to −2, −3 and so on until the call stack is full.

- **Starting the count at the wrong place:** F(0) is 0, not 1. If your answers are one step ahead, such as 2 for n = 2, you started with 1 and 1.
- **Forgetting n = 0 in the loop versions:** the loop doesn't run for n = 0, and `curr` is still F(1). `dp[1]` doesn't exist either when the array has only one place.
- **Overwriting `prev` too early:** after `prev = curr`, the old value is gone and `prev + curr` adds the same number twice. Work out the sum first.

### Interview follow-ups

- **What if n is much larger?** The loop is still fast, but the numbers get too big. F(46) is the last one that fits in a 32-bit `int`, and F(92) the last one in a signed 64-bit integer. That's why larger versions ask for the answer modulo 10⁹ + 7. Take the remainder after every addition.
- **Can you do better than O(n)?** Yes, with fast doubling. If you know F(k) and F(k + 1), you can jump straight to the numbers around 2k: F(2k) = F(k) × (2F(k + 1) − F(k)), and F(2k + 1) = F(k)² + F(k + 1)². Halving n at every step gives O(log n) steps.
- **Isn't there a direct formula?** Yes: F(n) is the golden ratio, about 1.618, to the power of n, divided by √5 and rounded. With ordinary decimal numbers, though, rounding errors make it wrong from about n = 70, so it isn't a safe solution.
- **What if you get many different values of n?** Fill the `dp` array once, up to the largest n, and answer each question in O(1).
- **Which other problems have this shape?** Climbing Stairs, for one. You reach step n from step n − 1 or from step n − 2, so the number of ways is the sum of the two, just like here. House Robber also needs only the last two results.
- **Memoization or tabulation?** Memoization is easier to write once you have the recursion, and it only solves the parts it needs. Tabulation has no call stack to overflow, and it lets you see when a few variables can replace the array.

## Approach (C++)

- Pass the memo to the helper by reference, `vector<int>& memo`. If you pass a copy, nothing that a call saves is seen by the others, and the recursion is as slow as before.
- `return memo[n] = …;` saves the value and returns it in one step.

## Approach (Java)

- A new `int[]` is filled with 0, so use `Arrays.fill(memo, -1)` to mark what hasn't been worked out yet. In this problem 0 would do as well, because F(0) is a base case. In other DP problems, 0 can be a real answer.

## Approach (Python)

- `@cache` from `functools` (Python 3.9 or later) adds a memo to any function: write it above the plain recursive function, and you're done. In an interview, be ready to write the memo yourself.
- `prev, curr = curr, prev + curr` works out both values on the right before it assigns them, so nothing is overwritten too early.
- Python's integers have no size limit, so large values of n don't overflow.

## Approach (JavaScript)

- `[prev, curr] = [curr, prev + curr]` works out both values on the right before it assigns them, so nothing is overwritten too early.
- JavaScript's numbers are exact only up to 2⁵³ − 1. F(78) still fits, but F(79) doesn't. Beyond that, use `BigInt`.

## Complexity

| Approach      | Time  | Space | When to use                                              |
| ------------- | ----- | ----- | -------------------------------------------------------- |
| Recursion     | O(2ⁿ) | O(n)  | Only for small n, or as the starting point to improve on |
| Memoization   | O(n)  | O(n)  | When you already have the recursion                      |
| Tabulation    | O(n)  | O(n)  | When you need all the numbers up to n                    |
| Two Variables | O(n)  | O(1)  | The best answer for a single n                           |

## Solution: Recursion

Time: O(2ⁿ)
Space: O(n)

```cpp
class Solution {
public:
    int fib(int n) {
        if (n < 2) return n;  // F(0) = 0 and F(1) = 1
        return fib(n - 1) + fib(n - 2);
    }
};
```

```java
class Solution {
    public int fib(int n) {
        if (n < 2) return n; // F(0) = 0 and F(1) = 1
        return fib(n - 1) + fib(n - 2);
    }
}
```

```python
class Solution:
    def fib(self, n: int) -> int:
        if n < 2:  # F(0) = 0 and F(1) = 1
            return n
        return self.fib(n - 1) + self.fib(n - 2)
```

```javascript
var fib = function (n) {
  if (n < 2) return n; // F(0) = 0 and F(1) = 1
  return fib(n - 1) + fib(n - 2);
};
```

## Solution: Memoization

Time: O(n)
Space: O(n)

```cpp
class Solution {
public:
    int fib(int n) {
        vector<int> memo(n + 1, -1);  // -1 means "not worked out yet"
        return solve(n, memo);
    }

private:
    int solve(int n, vector<int>& memo) {
        if (n < 2) return n;
        if (memo[n] != -1) return memo[n];  // we've been here before
        return memo[n] = solve(n - 1, memo) + solve(n - 2, memo);
    }
};
```

```java
class Solution {
    public int fib(int n) {
        int[] memo = new int[n + 1];
        Arrays.fill(memo, -1); // -1 means "not worked out yet"
        return solve(n, memo);
    }

    private int solve(int n, int[] memo) {
        if (n < 2) return n;
        if (memo[n] != -1) return memo[n]; // we've been here before
        return memo[n] = solve(n - 1, memo) + solve(n - 2, memo);
    }
}
```

```python
class Solution:
    def fib(self, n: int) -> int:
        memo = {}  # the numbers worked out so far

        def solve(k: int) -> int:
            if k < 2:
                return k
            if k not in memo:
                memo[k] = solve(k - 1) + solve(k - 2)
            return memo[k]

        return solve(n)
```

```javascript
var fib = function (n) {
  const memo = new Array(n + 1).fill(-1); // -1 means "not worked out yet"

  const solve = (k) => {
    if (k < 2) return k;
    if (memo[k] === -1) memo[k] = solve(k - 1) + solve(k - 2);
    return memo[k];
  };

  return solve(n);
};
```

## Solution: Tabulation

Time: O(n)
Space: O(n)

```cpp
class Solution {
public:
    int fib(int n) {
        if (n < 2) return n;
        vector<int> dp(n + 1, 0);  // dp[i] will hold F(i)
        dp[1] = 1;
        for (int i = 2; i <= n; i++) dp[i] = dp[i - 1] + dp[i - 2];
        return dp[n];
    }
};
```

```java
class Solution {
    public int fib(int n) {
        if (n < 2) return n;
        int[] dp = new int[n + 1]; // dp[i] will hold F(i)
        dp[1] = 1;
        for (int i = 2; i <= n; i++) dp[i] = dp[i - 1] + dp[i - 2];
        return dp[n];
    }
}
```

```python
class Solution:
    def fib(self, n: int) -> int:
        if n < 2:
            return n
        dp = [0] * (n + 1)  # dp[i] will hold F(i)
        dp[1] = 1
        for i in range(2, n + 1):
            dp[i] = dp[i - 1] + dp[i - 2]
        return dp[n]
```

```javascript
var fib = function (n) {
  if (n < 2) return n;
  const dp = new Array(n + 1).fill(0); // dp[i] will hold F(i)
  dp[1] = 1;
  for (let i = 2; i <= n; i++) dp[i] = dp[i - 1] + dp[i - 2];
  return dp[n];
};
```

## Solution: Two Variables

Time: O(n)
Space: O(1)

```cpp
class Solution {
public:
    int fib(int n) {
        if (n == 0) return 0;
        int prev = 0, curr = 1;  // F(0) and F(1)
        for (int i = 2; i <= n; i++) {
            int next = prev + curr;
            prev = curr;
            curr = next;  // curr is now F(i)
        }
        return curr;
    }
};
```

```java
class Solution {
    public int fib(int n) {
        if (n == 0) return 0;
        int prev = 0, curr = 1; // F(0) and F(1)
        for (int i = 2; i <= n; i++) {
            int next = prev + curr;
            prev = curr;
            curr = next; // curr is now F(i)
        }
        return curr;
    }
}
```

```python
class Solution:
    def fib(self, n: int) -> int:
        if n == 0:
            return 0
        prev, curr = 0, 1  # F(0) and F(1)
        for _ in range(2, n + 1):
            prev, curr = curr, prev + curr
        return curr
```

```javascript
var fib = function (n) {
  if (n === 0) return 0;
  let prev = 0; // F(0)
  let curr = 1; // F(1)
  for (let i = 2; i <= n; i++) {
    [prev, curr] = [curr, prev + curr]; // curr is now F(i)
  }
  return curr;
};
```
