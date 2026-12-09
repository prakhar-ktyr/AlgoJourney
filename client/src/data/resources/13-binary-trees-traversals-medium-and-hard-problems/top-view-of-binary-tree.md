---
tutorials:
  - dsa/dsa-binary-tree-traversals
  - dsa/dsa-queues
  - dsa/dsa-hash-maps-sets
---

## Overview

Picture standing above the tree and looking straight down. Every node sits in a column: the root is in column 0, a left child is one column to the left of its parent, and a right child is one column to the right. From above, each column shows only its highest node, the one closest to the root, and hides everything below it. Return the visible nodes from the leftmost column to the rightmost.

Take Example 2, `root = [10, 20, 30, 40, 60, 90, 100]`, and place every node on a grid. The visible nodes are in bold:

|           | col −2 | col −1 | col 0  | col 1  | col 2   |
| --------- | ------ | ------ | ------ | ------ | ------- |
| **row 0** |        |        | **10** |        |         |
| **row 1** |        | **20** |        | **30** |         |
| **row 2** | **40** |        | 60, 90 |        | **100** |

Each column shows its top node, so the answer is `[40, 20, 10, 30, 100]`. Nodes 60 and 90 both land in column 0, under 10, so they're hidden.

Trees are written level by level, with `N` for a missing child, the way GFG's input lists them. The tree can have up to $10^5$ nodes, so aim for O(n) or O(n log n). A tree that's one long chain is $10^5$ levels deep, which matters for recursive solutions.

## Concepts

- **Columns (horizontal distance):** the root is in column 0, a left child is in its parent's column − 1, and a right child in its parent's column + 1. These are the same columns as in [Vertical Order Traversal](/dsa-sheet/problem/vertical-order-traversal-of-binary-tree).
- **Level-order traversal (BFS):** a queue visits the tree one level at a time, from the top down, and from left to right within a level. That order is what makes this problem easy.
- **Hash map:** stores one answer per column with O(1) average lookups. Columns can be negative, so a map is easier than an array.

## Approach

:::details Hint 1
Give every node a column number: 0 for the root, −1 for its left child, and so on. Looking down from above, which node of each column can you see?
:::

:::details Hint 2
Which traversal is sure to reach the highest node of a column before any node below it?
:::

:::details Hint 3
Run a BFS that carries each node's column, and keep only the first node it meets in each column. How will you list the columns from left to right?
:::

"Highest" means smallest depth, the number of steps down from the root. So the top view is, for every column, the node with the smallest depth, listed from the leftmost column to the rightmost.

A tempting shortcut is to walk down the left edge of the tree (keep going left from the root), then take the root, then walk down the right edge. That misses nodes that stick out from inside the tree. In `[1, 2, N, N, 4, N, 5, N, 6]`, nodes 5 and 6 hang off the left subtree but reach columns 1 and 2, where nothing else is:

```
      1          column 0
     /
    2            column -1
     \
      4          column 0, hidden under 1
       \
        5        column 1
         \
          6      column 2
```

The top view is `[2, 1, 5, 6]`, while the edges give only `[2, 1]`. Any node can be visible, so you have to visit every node, work out its column, and keep the highest node in each column.

Which traversal makes "highest" easy? BFS visits the tree level by level, so the first node it meets in any column is that column's highest node. Every later node in that column is lower down and hidden.

### BFS with a Column Map

1. Start a queue with `(root, 0)`: each entry is a node and its column. Keep a map `top` from column to value, and the smallest and largest column seen so far.
2. Pop `(node, col)`. If `col` isn't in `top` yet, this is the first, and so the highest, node in that column: store its value and update the smallest and largest column. Otherwise skip it, because a higher node already covers this column.
3. Push the left child with `col - 1` and the right child with `col + 1`.
4. When the queue is empty, read `top` from the smallest column to the largest. Every column in between has a node: a node's column changes by exactly 1 at each step down from the root, so the path to the leftmost node passes through every column between it and 0, and the same goes on the right.

Dry run on Example 2:

| Popped | Column | First in its column?    |
| ------ | ------ | ----------------------- |
| 10     | 0      | yes: `top[0] = 10`      |
| 20     | −1     | yes: `top[-1] = 20`     |
| 30     | 1      | yes: `top[1] = 30`      |
| 40     | −2     | yes: `top[-2] = 40`     |
| 60     | 0      | no, 10 is already there |
| 90     | 0      | no, 10 is already there |
| 100    | 2      | yes: `top[2] = 100`     |

The columns run from −2 to 2, so the answer is `top[-2], top[-1], …, top[2]` = `[40, 20, 10, 30, 100]`.

**Why it works:** BFS finishes every node at depth d before it visits any node at depth d + 1, so every later node in a column is at the same depth as the first one or deeper. A deeper one is hidden. One at the same depth is a tie, and since BFS goes left to right within a level, the first one is the left one. The statement doesn't say which node wins a tie, and keeping the left one is what the standard solution does.

**Time:** O(n). Each node goes into the queue once and comes out once, and each map lookup or insert is O(1) on average. **Space:** O(n). The map holds one entry per column, at most n, and the queue holds at most about one level of the tree.

Many tutorials store the columns in an ordered map instead (`map<int, int>` in C++, `TreeMap` in Java). It keeps the columns sorted, so you can read it out in order without tracking the smallest and largest column. Each insert then costs O(log n), so the whole solution is O(n log n), which is also accepted.

### DFS with Depth Tracking

Interviewers often ask for a recursive version. A DFS goes deep before it goes wide, so the first node it meets in a column isn't always the highest. The fix is to remember each column's depth too, and replace the stored node whenever a higher one turns up.

1. `dfs(node, col, depth)` starts at `(root, 0, 0)`. Keep a map `top` from column to `(depth, value)`.
2. If `col` isn't in `top`, or `depth` is smaller than the stored depth, store `(depth, node's value)` for `col`.
3. Recurse into the left child with `(col - 1, depth + 1)`, then the right child with `(col + 1, depth + 1)`.
4. Read `top` from the smallest column to the largest, as in the BFS version.

Dry run on `[1, 2, 3, N, 4, N, N, N, 5]`: 2 is the left child of 1, 4 is the right child of 2, 5 is the right child of 4, and 3 is the right child of 1. The DFS visits 1, 2, 4, 5, then 3:

| Visit | Column | Depth | Stored for the column | Action                      |
| ----- | ------ | ----- | --------------------- | --------------------------- |
| 1     | 0      | 0     | nothing               | store (0, 1)                |
| 2     | −1     | 1     | nothing               | store (1, 2)                |
| 4     | 0      | 2     | (0, 1)                | deeper, keep (0, 1)         |
| 5     | 1      | 3     | nothing               | store (3, 5)                |
| 3     | 1      | 1     | (3, 5)                | higher, replace with (1, 3) |

The answer is `[2, 1, 3]`. Without the depth check, column 1 would keep 5, the first node the DFS happened to meet there.

Replace only when the new depth is **strictly** smaller. A DFS that goes left first meets nodes of the same depth from left to right, so with `<` the left one of a tie stays, matching the BFS.

**Time:** O(n), one visit per node with O(1) average map work. **Space:** O(n) for the map, plus the recursion stack, which is as deep as the tree: up to n calls for a chain.

### Pitfalls

> [!WARNING]
> Don't keep the first node a DFS meets in each column. DFS can reach a low node of a column before the high one, as the dry run above shows for node 5. Use BFS, or track depth and replace when a higher node turns up.

- **Ties at the same column and depth:** in `[1, 2, 3, N, 4, 7, N, N, 5, N, 8, N, 6, N, 9]`, nodes 6 and 9 are both at column 2 and depth 4. Keeping the left one gives `[2, 1, 3, 6]`. A DFS that replaces on `<=` gives `[2, 1, 3, 9]`.
- **Negative columns:** columns left of the root are negative, so you can't use them as array indexes directly. Use a map, or shift every column by n − 1 (columns range from −(n − 1) to n − 1).
- **Deep trees:** a chain of $10^5$ nodes makes the recursive DFS $10^5$ calls deep, more than Java, Python or JavaScript allow by default (see the language sections). The BFS has no recursion, so it's the safer one to submit.

### Interview follow-ups

- **How would you get the bottom view?** Same BFS, but let every node overwrite its column's value instead of skipping columns already seen. Each column then ends with the last node BFS meets there, which is the lowest one. Bottom View of Binary Tree is the next problem in this sheet.
- **What about the left or right view?** Group by depth instead of by column: the left view is the first node of each BFS level, and the right view is the last. Right/Left View of Binary Tree comes right after Bottom View.
- **How is this different from Vertical Order Traversal?** That problem returns every node of each column, sorted by row and then by value. The top view keeps only the highest node of each column, so it never needs to sort.
- **Can you avoid the hash map?** Yes. Columns range from −(n − 1) to n − 1, so an array of size 2n − 1, indexed by `col + n - 1`, works the same way. It's still O(n) space, but it skips hashing.

## Approach (C++)

- `top.count(col)` checks whether a column is stored without changing the map. `top[col]` on a missing column inserts a default 0 first, so testing `top[col] == 0` adds entries as a side effect, and it would break if 0 were a valid value.
- `auto [node, col] = q.front();` copies the front entry, so calling `q.pop()` right after it is safe. With `auto&`, the names would refer to the entry you just removed.

## Approach (Java)

- GFG compiles your `Solution` together with its hidden driver, which already declares top-level classes named `Node`, `NodeHd` and `Main`. A top-level class with one of those names in your code fails with a duplicate class error, so nest helpers inside `Solution`, like the `record Item` in the BFS version.
- Java's default call stack overflows after a few thousand nested calls, far short of $10^5$, so the recursive DFS throws `StackOverflowError` on a long chain.

## Approach (Python)

- `min(top)` and `max(top)` read the smallest and largest column from the dict's keys, so the Python versions don't track them during the traversal.
- Use a `deque` for the queue: `popleft()` is O(1), while `list.pop(0)` shifts every element and costs O(n).
- Python stops recursion at 1,000 nested calls by default, so the recursive DFS raises `RecursionError` on a long chain.

## Approach (JavaScript)

- `queue.shift()` can move every remaining element, which makes it O(n) on large queues, so the BFS version walks the array with an index instead.
- Keep columns in a `Map`, not a plain object. An object turns the keys into strings and lists non-negative integer keys before all others, so reading its keys in order won't give the columns from left to right.
- Node's default call stack also runs out after a few thousand nested calls, so the recursive DFS throws `RangeError: Maximum call stack size exceeded` on a long chain.

## Complexity

| Approach                | Time | Space | When to use                                                              |
| ----------------------- | ---- | ----- | ------------------------------------------------------------------------ |
| BFS with a Column Map   | O(n) | O(n)  | The default: no recursion, and the first node per column is the highest  |
| DFS with Depth Tracking | O(n) | O(n)  | When asked for a recursive solution, on trees that aren't extremely deep |

## Solution: BFS with a Column Map

Time: O(n)
Space: O(n)

```cpp
class Solution {
  public:
    vector<int> topView(Node *root) {
        if (!root) return {};
        unordered_map<int, int> top;  // column -> value of its highest node
        int minCol = 0, maxCol = 0;
        queue<pair<Node*, int>> q;  // (node, column)
        q.push({root, 0});
        while (!q.empty()) {
            auto [node, col] = q.front();
            q.pop();
            if (!top.count(col)) {  // BFS reaches the highest node of a column first
                top[col] = node->data;
                minCol = min(minCol, col);
                maxCol = max(maxCol, col);
            }
            if (node->left) q.push({node->left, col - 1});
            if (node->right) q.push({node->right, col + 1});
        }

        vector<int> result;
        for (int col = minCol; col <= maxCol; col++) result.push_back(top[col]);
        return result;
    }
};
```

```java
class Solution {
    private record Item(Node node, int col) {}

    public ArrayList<Integer> topView(Node root) {
        ArrayList<Integer> result = new ArrayList<>();
        if (root == null) return result;
        Map<Integer, Integer> top = new HashMap<>(); // column -> value of its highest node
        int minCol = 0, maxCol = 0;
        Queue<Item> queue = new ArrayDeque<>();
        queue.add(new Item(root, 0));
        while (!queue.isEmpty()) {
            Item item = queue.poll();
            Node node = item.node();
            int col = item.col();
            if (!top.containsKey(col)) { // BFS reaches the highest node of a column first
                top.put(col, node.data);
                minCol = Math.min(minCol, col);
                maxCol = Math.max(maxCol, col);
            }
            if (node.left != null) queue.add(new Item(node.left, col - 1));
            if (node.right != null) queue.add(new Item(node.right, col + 1));
        }

        for (int col = minCol; col <= maxCol; col++) result.add(top.get(col));
        return result;
    }
}
```

```python
from collections import deque


class Solution:
    def topView(self, root):
        if not root:
            return []
        top = {}  # column -> value of its highest node
        queue = deque([(root, 0)])  # (node, column)
        while queue:
            node, col = queue.popleft()
            if col not in top:  # BFS reaches the highest node of a column first
                top[col] = node.data
            if node.left:
                queue.append((node.left, col - 1))
            if node.right:
                queue.append((node.right, col + 1))
        return [top[col] for col in range(min(top), max(top) + 1)]
```

```javascript
class Solution {
  topView(root) {
    if (!root) return [];
    const top = new Map(); // column -> value of its highest node
    let minCol = 0;
    let maxCol = 0;
    const queue = [[root, 0]]; // [node, column]
    for (let i = 0; i < queue.length; i++) {
      const [node, col] = queue[i];
      // BFS reaches the highest node of a column first.
      if (!top.has(col)) {
        top.set(col, node.data);
        minCol = Math.min(minCol, col);
        maxCol = Math.max(maxCol, col);
      }
      if (node.left) queue.push([node.left, col - 1]);
      if (node.right) queue.push([node.right, col + 1]);
    }

    const result = [];
    for (let col = minCol; col <= maxCol; col++) result.push(top.get(col));
    return result;
  }
}
```

## Solution: DFS with Depth Tracking

Time: O(n)
Space: O(n)

```cpp
class Solution {
    unordered_map<int, pair<int, int>> top;  // column -> (depth, value) of its highest node so far
    int minCol = 0, maxCol = 0;

    void dfs(Node* node, int col, int depth) {
        if (!node) return;
        auto it = top.find(col);
        // Replace only when strictly higher, so on a tie the left node (met first) stays.
        if (it == top.end() || depth < it->second.first) top[col] = {depth, node->data};
        minCol = min(minCol, col);
        maxCol = max(maxCol, col);
        dfs(node->left, col - 1, depth + 1);
        dfs(node->right, col + 1, depth + 1);
    }

  public:
    vector<int> topView(Node *root) {
        if (!root) return {};
        top.clear();
        minCol = maxCol = 0;
        dfs(root, 0, 0);

        vector<int> result;
        for (int col = minCol; col <= maxCol; col++) result.push_back(top[col].second);
        return result;
    }
};
```

```java
class Solution {
    private final Map<Integer, int[]> top = new HashMap<>(); // column -> {depth, value}
    private int minCol, maxCol;

    public ArrayList<Integer> topView(Node root) {
        ArrayList<Integer> result = new ArrayList<>();
        if (root == null) return result;
        top.clear();
        minCol = maxCol = 0;
        dfs(root, 0, 0);
        for (int col = minCol; col <= maxCol; col++) result.add(top.get(col)[1]);
        return result;
    }

    private void dfs(Node node, int col, int depth) {
        if (node == null) return;
        int[] best = top.get(col);
        // Replace only when strictly higher, so on a tie the left node (met first) stays.
        if (best == null || depth < best[0]) top.put(col, new int[] {depth, node.data});
        minCol = Math.min(minCol, col);
        maxCol = Math.max(maxCol, col);
        dfs(node.left, col - 1, depth + 1);
        dfs(node.right, col + 1, depth + 1);
    }
}
```

```python
class Solution:
    def topView(self, root):
        if not root:
            return []
        top = {}  # column -> (depth, value) of its highest node so far

        def dfs(node, col, depth):
            if not node:
                return
            # Replace only when strictly higher, so on a tie the left node (met first) stays.
            if col not in top or depth < top[col][0]:
                top[col] = (depth, node.data)
            dfs(node.left, col - 1, depth + 1)
            dfs(node.right, col + 1, depth + 1)

        dfs(root, 0, 0)
        return [top[col][1] for col in range(min(top), max(top) + 1)]
```

```javascript
class Solution {
  topView(root) {
    if (!root) return [];
    const top = new Map(); // column -> [depth, value] of its highest node so far
    let minCol = 0;
    let maxCol = 0;
    const dfs = (node, col, depth) => {
      if (!node) return;
      const best = top.get(col);
      // Replace only when strictly higher, so on a tie the left node (met first) stays.
      if (best === undefined || depth < best[0]) top.set(col, [depth, node.data]);
      minCol = Math.min(minCol, col);
      maxCol = Math.max(maxCol, col);
      dfs(node.left, col - 1, depth + 1);
      dfs(node.right, col + 1, depth + 1);
    };
    dfs(root, 0, 0);

    const result = [];
    for (let col = minCol; col <= maxCol; col++) result.push(top.get(col)[1]);
    return result;
  }
}
```
