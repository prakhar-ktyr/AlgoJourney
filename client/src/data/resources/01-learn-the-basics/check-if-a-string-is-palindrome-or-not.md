---
tutorials:
  - dsa/dsa-two-pointers
  - dsa/dsa-recursion-basics
  - cpp/cpp-strings
  - java/java-strings
  - python/python-strings
  - javascript/javascript-strings
  - dsa/dsa-time-complexity
---

## Overview

A palindrome reads the same forwards and backwards. Return `true` if `s` is one, with two rules about what counts:

- Only letters and digits count. Skip spaces, commas and all other characters.
- Upper and lower case are the same, so `A` matches `a`.

`"A man, a plan, a canal: Panama"` becomes `amanaplanacanalpanama`, which is the same in both directions, so the answer is `true`. `"race a car"` becomes `raceacar`. Backwards that's `racaecar`, so the answer is `false`.

A string without any letters or digits, such as `" "`, is empty after skipping. An empty string reads the same both ways, so that counts as `true`.

The string can have 200,000 characters, so go through it a fixed number of times. Comparing every character with every other one would take up to 40 billion steps.

## Concepts

- **Alphanumeric characters:** the letters A to Z and a to z, and the digits 0 to 9. Every language has a way to test for them and to turn a letter into lower case.
- **Two pointers:** one index at each end of the string, moving towards the middle, as in [Reverse an array](/dsa-sheet/problem/reverse-an-array).
- **Recursion with a base case:** a function that checks the two ends and then calls itself on what's between them. The sheet lists this problem as recursion practice.

## Approach

:::details Hint 1
Forget capital letters and punctuation for a moment. How would you check a plain word such as `level` without building its reverse?
:::

:::details Hint 2
Compare the first character with the last one, then move both inwards. What should you do when one of the two is a comma or a space?
:::

The definition already gives you a first solution: remove what doesn't count, turn the rest into lower case, reverse it, and compare. That's a good answer to start with in an interview, and it's fast enough. Its weak point is memory, because it builds up to two extra strings.

You don't need the reversed string, though. "The same backwards" means that the first character equals the last, the second equals the second to last, and so on. So compare the characters in pairs, from the outside in. The first pair that doesn't match settles the answer: `false`.

And you don't need the cleaned string either. If a pointer lands on a character that doesn't count, just move it one step further.

### Clean and Reverse

1. Go through `s` and collect every letter and digit in lower case.
2. Reverse the result.
3. Return whether the two are equal.

**Time:** O(n). Cleaning, reversing and comparing each go through the string once. **Space:** O(n) for the cleaned string and its reverse.

### Two Pointers

1. Put `left` on the first character and `right` on the last.
2. While `left < right`:
   - If `s[left]` isn't a letter or a digit, move `left` one step to the right.
   - Otherwise, if `s[right]` isn't one, move `right` one step to the left.
   - Otherwise compare the two in lower case. If they differ, return `false`. If they match, move both pointers inwards.
3. If the pointers meet, every pair matched, so return `true`.

Dry run on `"race a car"`:

| `left` | `right` | Characters    | What happens                |
| ------ | ------- | ------------- | --------------------------- |
| 0      | 9       | `r` and `r`   | match, move both            |
| 1      | 8       | `a` and `a`   | match, move both            |
| 2      | 7       | `c` and `c`   | match, move both            |
| 3      | 6       | `e` and space | skip the space on the right |
| 3      | 5       | `e` and `a`   | different, return `false`   |

**Time:** O(n). Every pass moves at least one pointer, and together they can't take more than n steps. **Space:** O(1), because nothing is copied.

### Recursion

The recursive version asks the same question about a smaller and smaller part of the string: is the part from `left` to `right` a palindrome?

1. **Base case:** if `left >= right`, at most one character is left, so return `true`.
2. If `s[left]` or `s[right]` doesn't count, call the function again without it, and return that answer.
3. If the two characters differ, return `false`.
4. Otherwise the answer depends on what's between them, so return what the function says about `left + 1` and `right - 1`.

For `"race a car"`, the calls get the same pairs of indexes as the rows of the table above. The last one returns `false`, and every waiting call passes that on until it reaches the first.

**Time:** O(n). **Space:** O(n), because each call waits on the call stack for the next one. The recursion can get 200,000 calls deep here, when every character is skipped one at a time. Java and JavaScript run out of stack after roughly 10,000 calls, so write this version for practice and submit one of the other two.

### Pitfalls

> [!WARNING]
> If you skip characters in an inner loop, that loop has to check `left < right` as well. In a string such as `".,"` there's nothing to stop on, so without the check the pointer runs off the end of the string.

- **Comparing letters by the distance between their codes:** `A` and `a` are 32 apart, so it's tempting to accept any two characters that are 32 apart. But `0` and `P` are as well, and `"0P"` isn't a palindrome. Convert both to lower case instead.
- **Removing only the spaces:** commas, colons, quotes and underscores have to go too. `"ab_a"` becomes `aba`, so the answer is `true`.
- **Leaving out the digits:** they count. `"0P"` is the usual test for this.
- **Returning `false` for an empty result:** `" "` and `".,"` have nothing left to compare, and the answer for them is `true`.

### Interview follow-ups

- **What if every character counts, spaces and capitals included?** Then it's even simpler. Leave out the skipping and the lower case, and compare `s[left]` with `s[right]` as they are.
- **What if you may delete one character to make it a palindrome?** That's LeetCode 680. Use the same two pointers. At the first pair that differs, try both options: skip the left character or skip the right one, and check whether the rest is a palindrome. Only one deletion is allowed, so it stays O(n).
- **How do you find the longest palindrome inside a string?** Start from the middle instead of the ends. Try each of the 2n − 1 possible centres and move outwards while the characters match. That's O(n²) time and O(1) space, and it's a problem of its own in this sheet's Strings step.
- **How do you check whether a number is a palindrome?** Turn it into a string and use this solution, or reverse its digits with `% 10` and `/ 10`, as in [Check Palindrome](/dsa-sheet/problem/check-palindrome).
- **Which of the three would you write in an interview?** Two pointers. Say the clean-and-reverse version first, name its O(n) space, and use that as the reason to improve it.

## Approach (C++)

- `isalnum(c)` tests for a letter or a digit, and `tolower(c)` gives the lower case. Neither accepts a negative value. The characters here never are, but for text with accents or emoji, a `char` can be, so convert it first: `isalnum((unsigned char)c)`.
- Pass the string to the recursive helper as `const string& s`. Without the `&`, every call copies the whole string, and the solution becomes O(n²).

## Approach (Java)

- `Character.isLetterOrDigit(c)` and `Character.toLowerCase(c)` do the two jobs.
- Collect the characters in a `StringBuilder`. Strings can't be changed, so `clean += c` copies everything collected so far each time. For 200,000 characters that takes seconds instead of milliseconds.
- Compare strings with `equals`. `==` asks whether they're the same object. A `StringBuilder` has no useful `equals` either, so call `toString()` first.

## Approach (Python)

- `c.isalnum()` tests for a letter or a digit, and `c.lower()` gives the lower case.
- `clean[::-1]` is a reversed copy, so the first solution comes down to `clean == clean[::-1]`.

## Approach (JavaScript)

- JavaScript has no function that tests for a letter or a digit, so use a regular expression: `/[a-z0-9]/i` matches one, and the `i` ignores case.
- Don't use `\W` to clean the string. It keeps the underscore, so `"ab_a"` would give the wrong answer.
- Strings have no `reverse`. Turn the string into an array, reverse that, and join it again: `[...clean].reverse().join("")`.

## Complexity

| Approach          | Time | Space | When to use                                        |
| ----------------- | ---- | ----- | -------------------------------------------------- |
| Clean and Reverse | O(n) | O(n)  | The quickest to write, and a good first answer     |
| Two Pointers      | O(n) | O(1)  | The best one to submit and to show in an interview |
| Recursion         | O(n) | O(n)  | To practise recursion on short strings             |

## Solution: Clean and Reverse

Time: O(n)
Space: O(n)

```cpp
class Solution {
public:
    bool isPalindrome(string s) {
        string clean;  // only the letters and digits, in lower case
        for (char c : s) {
            if (isalnum(c)) clean += tolower(c);
        }
        string reversed(clean.rbegin(), clean.rend());
        return clean == reversed;
    }
};
```

```java
class Solution {
    public boolean isPalindrome(String s) {
        StringBuilder builder = new StringBuilder();
        for (char c : s.toCharArray()) {
            if (Character.isLetterOrDigit(c)) builder.append(Character.toLowerCase(c));
        }
        String clean = builder.toString(); // only the letters and digits, in lower case
        String reversed = builder.reverse().toString();
        return clean.equals(reversed);
    }
}
```

```python
class Solution:
    def isPalindrome(self, s: str) -> bool:
        clean = [c.lower() for c in s if c.isalnum()]  # only the letters and digits
        return clean == clean[::-1]
```

```javascript
var isPalindrome = function (s) {
  const clean = s.toLowerCase().replace(/[^a-z0-9]/g, ""); // only the letters and digits
  const reversed = [...clean].reverse().join("");
  return clean === reversed;
};
```

## Solution: Two Pointers

Time: O(n)
Space: O(1)

```cpp
class Solution {
public:
    bool isPalindrome(string s) {
        int left = 0, right = (int)s.size() - 1;
        while (left < right) {
            if (!isalnum(s[left])) {
                left++;  // doesn't count
            } else if (!isalnum(s[right])) {
                right--;  // doesn't count
            } else {
                if (tolower(s[left]) != tolower(s[right])) return false;
                left++;
                right--;
            }
        }
        return true;  // every pair matched
    }
};
```

```java
class Solution {
    public boolean isPalindrome(String s) {
        int left = 0, right = s.length() - 1;
        while (left < right) {
            char a = s.charAt(left), b = s.charAt(right);
            if (!Character.isLetterOrDigit(a)) {
                left++; // doesn't count
            } else if (!Character.isLetterOrDigit(b)) {
                right--; // doesn't count
            } else {
                if (Character.toLowerCase(a) != Character.toLowerCase(b)) return false;
                left++;
                right--;
            }
        }
        return true; // every pair matched
    }
}
```

```python
class Solution:
    def isPalindrome(self, s: str) -> bool:
        left, right = 0, len(s) - 1
        while left < right:
            if not s[left].isalnum():
                left += 1  # doesn't count
            elif not s[right].isalnum():
                right -= 1  # doesn't count
            else:
                if s[left].lower() != s[right].lower():
                    return False
                left += 1
                right -= 1
        return True  # every pair matched
```

```javascript
var isPalindrome = function (s) {
  const counts = (c) => /[a-z0-9]/i.test(c); // is c a letter or a digit?
  let left = 0;
  let right = s.length - 1;
  while (left < right) {
    if (!counts(s[left])) {
      left++;
    } else if (!counts(s[right])) {
      right--;
    } else {
      if (s[left].toLowerCase() !== s[right].toLowerCase()) return false;
      left++;
      right--;
    }
  }
  return true; // every pair matched
};
```

## Solution: Recursion

Time: O(n)
Space: O(n)

```cpp
class Solution {
public:
    bool isPalindrome(string s) { return check(s, 0, (int)s.size() - 1); }

private:
    // is the part from index left to index right a palindrome?
    bool check(const string& s, int left, int right) {
        if (left >= right) return true;  // one character or none
        if (!isalnum(s[left])) return check(s, left + 1, right);
        if (!isalnum(s[right])) return check(s, left, right - 1);
        if (tolower(s[left]) != tolower(s[right])) return false;
        return check(s, left + 1, right - 1);  // the ends match, so check what's between them
    }
};
```

```java
class Solution {
    public boolean isPalindrome(String s) {
        return check(s, 0, s.length() - 1);
    }

    // is the part from index left to index right a palindrome?
    private boolean check(String s, int left, int right) {
        if (left >= right) return true; // one character or none
        char a = s.charAt(left), b = s.charAt(right);
        if (!Character.isLetterOrDigit(a)) return check(s, left + 1, right);
        if (!Character.isLetterOrDigit(b)) return check(s, left, right - 1);
        if (Character.toLowerCase(a) != Character.toLowerCase(b)) return false;
        return check(s, left + 1, right - 1); // the ends match, so check what's between them
    }
}
```

```python
import sys

sys.setrecursionlimit(10**6)  # the default limit is 1,000 calls


class Solution:
    def isPalindrome(self, s: str) -> bool:
        def check(left: int, right: int) -> bool:
            """Is the part from index left to index right a palindrome?"""
            if left >= right:  # one character or none
                return True
            if not s[left].isalnum():
                return check(left + 1, right)
            if not s[right].isalnum():
                return check(left, right - 1)
            if s[left].lower() != s[right].lower():
                return False
            return check(left + 1, right - 1)  # the ends match, so check what's between them

        return check(0, len(s) - 1)
```

```javascript
var isPalindrome = function (s) {
  const counts = (c) => /[a-z0-9]/i.test(c); // is c a letter or a digit?

  // is the part from index left to index right a palindrome?
  const check = (left, right) => {
    if (left >= right) return true; // one character or none
    if (!counts(s[left])) return check(left + 1, right);
    if (!counts(s[right])) return check(left, right - 1);
    if (s[left].toLowerCase() !== s[right].toLowerCase()) return false;
    return check(left + 1, right - 1); // the ends match, so check what's between them
  };

  return check(0, s.length - 1);
};
```
