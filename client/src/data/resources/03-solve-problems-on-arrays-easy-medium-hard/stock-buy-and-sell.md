---
tutorials:
  - dsa/dsa-arrays-introduction
  - dsa/dsa-array-problems
  - dsa/dsa-time-complexity
---

## Overview

`prices[i]` is the price of a stock on day `i`. You may buy it once, and sell it once on a **later** day. Return the largest profit you can make. If no trade makes a profit, don't trade at all and return 0.

- `[7, 1, 5, 3, 6, 4]`: buy at 1 and sell at 6, which makes a profit of 5. You can't sell at 7, because that day comes before the day with the price 1.
- `[7, 6, 4, 3, 1]`: the price only falls, so every trade loses money. Return 0.

There can be 100,000 days, which makes about 5 billion ways to choose two of them. That's too many to try them all.

## Concepts

- **Smallest value so far:** one variable is enough to know the smallest number you've seen up to now. Compare each new number with it, and never go back.

## Approach

:::details Hint 1
Suppose you have to sell today. On which day should you have bought?
:::

:::details Hint 2
You go through the days one by one. Do you have to look at all the earlier days again to answer that, or is there something you can remember?
:::

The brute force tries every pair of days, one to buy and one to sell. That's O(n²).

The two days make it look complicated, so fix one of them. Say you sell today. Then the other day is easy: you should have bought on the earlier day with the lowest price. And you don't have to search for that price every day. Remember the lowest price so far, and update it as you go.

### Lowest Price So Far

1. Start with `lowest = prices[0]` and `best = 0`.
2. For every later day, the best profit you can make by selling on this day is `price - lowest`. If that's larger than `best`, update `best`.
3. If today's price is smaller than `lowest`, update `lowest`.
4. At the end, return `best`.

Dry run on `[7, 1, 5, 3, 6, 4]`:

| Day | Price | Lowest price before | Profit if you sell today | `best` |
| --- | ----- | ------------------- | ------------------------ | ------ |
| 0   | 7     |                     |                          | 0      |
| 1   | 1     | 7                   | −6                       | 0      |
| 2   | 5     | 1                   | 4                        | 4      |
| 3   | 3     | 1                   | 2                        | 4      |
| 4   | 6     | 1                   | 5                        | 5      |
| 5   | 4     | 1                   | 3                        | 5      |

**Why it works:** the best trade sells on one of the days. When you get to that day, `lowest` is the best price at which you could have bought, so `price - lowest` is the profit of the best trade.

**Time:** O(n), one pass over the days. **Space:** O(1).

### Pitfalls

> [!WARNING]
> The answer isn't the largest price minus the smallest price. You have to buy before you sell, and the largest price may come first. For `[7, 1, 5, 3, 6, 4]`, that would give 6 instead of 5.

- **Starting with `lowest = 0`:** no price is lower than 0, so `lowest` never changes, and you return the largest price. Start with the first price instead.
- **Returning a loss:** not trading is allowed, so the answer is never below 0. That's why `best` starts at 0.

### Interview follow-ups

- **How do you return the two days as well?** Store the day of the lowest price, not only the price. Whenever you update `best`, save this day and today.
- **What does this have to do with [Kadane's algorithm](/dsa-sheet/problem/kadane-s-algorithm-maximum-subarray-sum)?** Look at how the price changes from day to day. For the example, the changes are −6, 4, −2, 3 and −2. If you buy on one day and sell on a later one, your profit is the sum of the changes in between. So you're looking for the subarray of changes with the largest sum: 4 − 2 + 3 = 5. The only difference is that the empty subarray is allowed, and it stands for not trading.
- **What if you may buy and sell as often as you like?** Then take every rise: add up all the positive changes. A rise over several days is the sum of its daily changes, so you don't miss anything that way. For the example, that's 4 + 3 = 7. It's LeetCode 122.
- **What if you may make at most two trades, or at most k?** Then it's a dynamic programming problem. For each day, you keep the best result for each number of trades, once with a stock in your hands and once without. This version, and others with a fee or a waiting day, are in the DP on Stocks part of the sheet.
- **What if the prices come in one at a time?** Nothing changes. For each new price, you only need the two variables.

## Approach (Python)

- `min(prices[:i])` for every day gives the right answer, but it copies the list and searches through it each time. That's O(n²).

## Solution

Time: O(n)
Space: O(1)

```cpp
class Solution {
public:
    int maxProfit(vector<int>& prices) {
        int lowest = prices[0], best = 0;
        for (int price : prices) {
            best = max(best, price - lowest);  // sell today, after buying at the lowest price
            lowest = min(lowest, price);
        }
        return best;
    }
};
```

```java
class Solution {
    public int maxProfit(int[] prices) {
        int lowest = prices[0], best = 0;
        for (int price : prices) {
            best = Math.max(best, price - lowest); // sell today, after buying at the lowest price
            lowest = Math.min(lowest, price);
        }
        return best;
    }
}
```

```python
class Solution:
    def maxProfit(self, prices: list[int]) -> int:
        lowest, best = prices[0], 0
        for price in prices:
            best = max(best, price - lowest)  # sell today, after buying at the lowest price
            lowest = min(lowest, price)
        return best
```

```javascript
var maxProfit = function (prices) {
  let lowest = prices[0];
  let best = 0;
  for (const price of prices) {
    best = Math.max(best, price - lowest); // sell today, after buying at the lowest price
    lowest = Math.min(lowest, price);
  }
  return best;
};
```
