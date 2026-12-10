---
tutorials:
  - dsa/dsa-binary-tree-traversals
  - dsa/dsa-queues
  - dsa/dsa-hash-maps-sets
---

## Overview

Picture lying under the tree and looking straight up. Every node sits in a column: the root is in column 0, a left child is one column to the left of its parent, and a right child is one column to the right. From below, each column shows only its lowest node, the one farthest from the root, and hides everything above it. Return the visible nodes from the leftmost column to the rightmost.

Two nodes can share both a column and a depth. When they're the lowest in their column, the statement keeps the one that comes **later in level order**, the order you get by reading the tree level by level, each level from left to right.

Take Example 2, `root = [20, 8, 22, 5, 3, 4, 25, N, N, 10, 14, N, N, 28, N]`, and place every node on a grid. The visible nodes are in bold:

|           | col −2 | col −1 | col 0    | col 1      | col 2  |
| --------- | ------ | ------ | -------- | ---------- | ------ |
| **row 0** |        |        | 20       |            |        |
| **row 1** |        | 8      |          | 22         |        |
| **row 2** | **5**  |        | 3, **4** |            | **25** |
| **row 3** |        | **10** |          | 14, **28** |        |

Each column shows its lowest node, so the answer is `[5, 10, 4, 28, 25]`. Two columns have a tie at the bottom. In column 0, nodes 3 and 4 are both on row 2. Node 3 is a child of 8 and node 4 a child of 22, so level order reads row 2 as 5, 3, 4, 25, and 4 comes later. In column 1, 14 and 28 are both on row 3, which reads 10, 14, 28, so 28 is the one you see.

Trees are written level by level, with `N` for a missing child, the way GFG's input lists them.

## Concepts

- **Columns (horizontal distance):** the root is in column 0, a left child is in its parent's column − 1, and a right child in its parent's column + 1. These are the same columns as in [Top View of Binary Tree](/dsa-sheet/problem/top-view-of-binary-tree) and [Vertical Order Traversal](/dsa-sheet/problem/vertical-order-traversal-of-binary-tree).
- **Level-order traversal (BFS):** a queue visits the tree one level at a time, from the top down, and from left to right within a level. The statement's tie rule is written in this order, and following it does most of the work here.
- **Hash map:** stores one value per column with O(1) average lookups and writes. Columns can be negative, so a map is easier than an array.

## Approach

:::details Hint 1
Give every node a column number: 0 for the root, −1 for its left child, and so on. Looking up from below, which node of each column can you see?
:::

:::details Hint 2
Which traversal visits nodes in the order the tie rule talks about? In that order, where does each column's visible node come?
:::

:::details Hint 3
Run a BFS that carries each node's column, and let every node overwrite its column's entry. What's left in each column when the BFS ends, and how will you list the columns from left to right?
:::

"Lowest" means largest depth, the number of steps down from the root. So the bottom view is, for every column from left to right, the node with the largest depth, and on a tie, the later one in level order.

A tempting shortcut is to return the leaves. On Example 2 it goes wrong both ways. The leaves, from left to right, are 5, 10, 14, 4 and 28, but 14 is hidden: it ties with 28 at the bottom of column 1, and 28 comes later. And 25 isn't a leaf, yet it's visible: its only child, 28, is in column 1, so nothing in column 2 is below it. Any node can be visible, so you have to visit every node, work out its column, and keep the lowest node in each column. That also makes O(n) the best time possible.

Which traversal handles "lowest, and later on a tie" by itself? BFS, because it visits nodes in level order, so the last node it meets in a column is the one the statement wants. If every node simply overwrites its column's entry, the entry left at the end is the answer, with no depth comparisons at all.

### BFS with a Column Map

1. Start a queue with `(root, 0)`: each entry is a node and its column. Keep a map `bottom` from column to value, and the smallest and largest column seen so far.
2. Pop `(node, col)`, set `bottom[col]` to the node's value, replacing whatever was there, and update the smallest and largest column.
3. Push the left child with `col - 1` and the right child with `col + 1`.
4. When the queue is empty, read `bottom` from the smallest column to the largest. Every column in between has a node: a node's column changes by exactly 1 at each step down from the root, so the path to the leftmost node passes through every column between it and 0, and the same goes on the right.

Dry run on Example 2:

| Popped | Column | Write                          |
| ------ | ------ | ------------------------------ |
| 20     | 0      | `bottom[0] = 20`               |
| 8      | −1     | `bottom[-1] = 8`               |
| 22     | 1      | `bottom[1] = 22`               |
| 5      | −2     | `bottom[-2] = 5`               |
| 3      | 0      | `bottom[0] = 3`, replacing 20  |
| 4      | 0      | `bottom[0] = 4`, replacing 3   |
| 25     | 2      | `bottom[2] = 25`               |
| 10     | −1     | `bottom[-1] = 10`, replacing 8 |
| 14     | 1      | `bottom[1] = 14`, replacing 22 |
| 28     | 1      | `bottom[1] = 28`, replacing 14 |

The columns run from −2 to 2, so the answer is `bottom[-2], bottom[-1], …, bottom[2]` = `[5, 10, 4, 28, 25]`.

**Why it works:** BFS finishes every node at depth d before it visits any node at depth d + 1, so the last node it meets in a column has the largest depth there. If several nodes share that depth, BFS meets them from left to right, in level order, so the last of them is the later one in level order: exactly the tie rule.

**Time:** O(n). Each node goes into the queue once and comes out once, and each map write is O(1) on average. **Space:** O(n). The map holds one entry per column, at most n, and the queue holds at most about one level of the tree.

Many tutorials store the columns in an ordered map instead (`map<int, int>` in C++, `TreeMap` in Java). It keeps the columns sorted, so you can read it out in order without tracking the smallest and largest column. Each write then costs O(log n), so that version is O(n log n).

### DFS with Depth Tracking

Interviewers often ask for a recursive version. A DFS doesn't visit nodes in level order: it finishes a node's whole left subtree before it starts the right one. So the last node it meets in a column isn't always the lowest, and plain overwriting breaks. The fix is to remember each column's depth too, and replace the stored node only when the new one is at least as deep.

1. `dfs(node, col, depth)` starts at `(root, 0, 0)`. Keep a map `bottom` from column to `(depth, value)`.
2. If `col` isn't in `bottom`, or `depth` is at least the stored depth, store `(depth, node's value)` for `col`.
3. Recurse into the left child with `(col - 1, depth + 1)`, then the right child with `(col + 1, depth + 1)`.
4. Read `bottom` from the smallest column to the largest, as in the BFS version.

Dry run on `[1, 2, 3, N, 4, N, N, N, 5]`: 2 is the left child of 1, 4 is the right child of 2, 5 is the right child of 4, and 3 is the right child of 1. The DFS visits 1, 2, 4, 5, then 3:

| Visit | Column | Depth | Stored for the column | Action                      |
| ----- | ------ | ----- | --------------------- | --------------------------- |
| 1     | 0      | 0     | nothing               | store (0, 1)                |
| 2     | −1     | 1     | nothing               | store (1, 2)                |
| 4     | 0      | 2     | (0, 1)                | deeper, replace with (2, 4) |
| 5     | 1      | 3     | nothing               | store (3, 5)                |
| 3     | 1      | 1     | (3, 5)                | higher, keep (3, 5)         |

The answer is `[2, 4, 5]`. With plain overwriting, 3 would replace 5 because the DFS meets it last, giving `[2, 4, 3]`.

Replace when the new depth is **greater than or equal to** the stored one, not only when it's greater. Because a DFS that goes left first finishes each left subtree before the right one, it meets nodes of the same depth from left to right, the same order as level order. So with `>=` the later node of a tie wins, as the statement asks.

**Time:** O(n), one visit per node with O(1) average map work. **Space:** O(n) for the map, plus the recursion stack, which is as deep as the tree: up to n calls for a chain.

### Pitfalls

> [!WARNING]
> Don't let a DFS overwrite columns without comparing depths. Overwriting works in the BFS only because BFS meets nodes in level order. A DFS can meet a column's lowest node before a higher one, like 5 before 3 in the dry run above, and the higher node then replaces it.

- **Ties at the bottom of a column:** the later node in level order wins, so 4 beats 3 and 28 beats 14 in Example 2. A DFS that replaces only on a strictly greater depth keeps the earlier ones and returns `[5, 10, 3, 14, 25]`.
- **Ties broken by value:** if you reuse Vertical Order Traversal and take the last node of each column, ties are broken by value, because that problem sorts them. Both examples happen to pass, but in `[1, 2, 3, N, 9, 4, N]`, 9 and 4 tie at the bottom of column 0. Level order keeps 4, the later one, so the answer is `[2, 4, 3]`, while sorting by value keeps 9.
- **Deep trees:** the recursive DFS goes as deep as the tree. On a tree shaped like a long chain, Java, Python and JavaScript run out of stack after a few thousand levels (see the language sections). The BFS has no recursion, so it's the safer one to submit.

### Interview follow-ups

- **How would you get the top view?** Same BFS, but write a column only the first time BFS reaches it, since the first node BFS meets in a column is the highest. See [Top View of Binary Tree](/dsa-sheet/problem/top-view-of-binary-tree).
- **What if a tie should go to the earlier node instead?** Overwriting can't do that, because it always keeps the last node. Store each column's depth with its value and replace only when the new node is strictly deeper. In the DFS, that means `>` instead of `>=`.
- **What about the left or right view?** Group by depth instead of by column: the left view is the first node of each BFS level, and the right view is the last. Right/Left View of Binary Tree is the next problem in this sheet.
- **What if you need every node of each column?** That's [Vertical Order Traversal](/dsa-sheet/problem/vertical-order-traversal-of-binary-tree): keep every node of each column instead of one, then sort each column by row and value.
- **Can you avoid the hash map?** Yes, with one extra pass: find the smallest and largest column first, then use an array of size `maxCol - minCol + 1`, indexed by `col - minCol`. It's still O(n) time and space, but it skips hashing.

## Approach (C++)

- `bottom[col] = node->data` adds the column if it's new and replaces its value if not, so the BFS needs no check before writing.
- `auto [node, col] = q.front();` copies the front entry, so calling `q.pop()` right after it is safe. With `auto&`, the names would refer to the entry you just removed.

## Approach (Java)

- Java's default call stack overflows after a few thousand nested calls, so the recursive DFS throws `StackOverflowError` on a long chain.

## Approach (Python)

- `min(bottom)` and `max(bottom)` read the smallest and largest column from the dict's keys, so the Python versions don't track them during the traversal.
- Use a `deque` for the queue: `popleft()` is O(1), while `list.pop(0)` shifts every element and costs O(n).
- Python stops recursion at 1,000 nested calls by default, so the recursive DFS raises `RecursionError` on a long chain.

## Approach (JavaScript)

- `queue.shift()` can move every remaining element, which makes it O(n) on large queues, so the BFS version walks the array with an index instead.
- Keep columns in a `Map`, not a plain object. An object turns the keys into strings and lists non-negative integer keys before all others, so reading its keys in order won't give the columns from left to right.
- Node's default call stack also runs out after a few thousand nested calls, so the recursive DFS throws `RangeError: Maximum call stack size exceeded` on a long chain.

## Complexity

| Approach                | Time | Space | When to use                                                              |
| ----------------------- | ---- | ----- | ------------------------------------------------------------------------ |
| BFS with a Column Map   | O(n) | O(n)  | The default: no recursion, and overwriting handles ties for free         |
| DFS with Depth Tracking | O(n) | O(n)  | When asked for a recursive solution, on trees that aren't extremely deep |

## Solution: BFS with a Column Map

Time: O(n)
Space: O(n)

```cpp
class Solution {
  public:
    vector<int> bottomView(Node *root) {
        if (!root) return {};
        unordered_map<int, int> bottom;  // column -> value of the last node BFS met there
        int minCol = 0, maxCol = 0;
        queue<pair<Node*, int>> q;  // (node, column)
        q.push({root, 0});
        while (!q.empty()) {
            auto [node, col] = q.front();
            q.pop();
            // Overwrite: the node to keep is the last one BFS meets in this column.
            bottom[col] = node->data;
            minCol = min(minCol, col);
            maxCol = max(maxCol, col);
            if (node->left) q.push({node->left, col - 1});
            if (node->right) q.push({node->right, col + 1});
        }

        vector<int> result;
        for (int col = minCol; col <= maxCol; col++) result.push_back(bottom[col]);
        return result;
    }
};
```

```java
class Solution {
    private record Item(Node node, int col) {}

    public ArrayList<Integer> bottomView(Node root) {
        ArrayList<Integer> result = new ArrayList<>();
        if (root == null) return result;
        Map<Integer, Integer> bottom = new HashMap<>(); // column -> value of the last node BFS met there
        int minCol = 0, maxCol = 0;
        Queue<Item> queue = new ArrayDeque<>();
        queue.add(new Item(root, 0));
        while (!queue.isEmpty()) {
            Item item = queue.poll();
            Node node = item.node();
            int col = item.col();
            // Overwrite: the node to keep is the last one BFS meets in this column.
            bottom.put(col, node.data);
            minCol = Math.min(minCol, col);
            maxCol = Math.max(maxCol, col);
            if (node.left != null) queue.add(new Item(node.left, col - 1));
            if (node.right != null) queue.add(new Item(node.right, col + 1));
        }

        for (int col = minCol; col <= maxCol; col++) result.add(bottom.get(col));
        return result;
    }
}
```

```python
from collections import deque


class Solution:
    def bottomView(self, root):
        if not root:
            return []
        bottom = {}  # column -> value of the last node BFS met there
        queue = deque([(root, 0)])  # (node, column)
        while queue:
            node, col = queue.popleft()
            # Overwrite: the node to keep is the last one BFS meets in this column.
            bottom[col] = node.data
            if node.left:
                queue.append((node.left, col - 1))
            if node.right:
                queue.append((node.right, col + 1))
        return [bottom[col] for col in range(min(bottom), max(bottom) + 1)]
```

```javascript
class Solution {
  bottomView(root) {
    if (!root) return [];
    const bottom = new Map(); // column -> value of the last node BFS met there
    let minCol = 0;
    let maxCol = 0;
    const queue = [[root, 0]]; // [node, column]
    for (let i = 0; i < queue.length; i++) {
      const [node, col] = queue[i];
      // Overwrite: the node to keep is the last one BFS meets in this column.
      bottom.set(col, node.data);
      minCol = Math.min(minCol, col);
      maxCol = Math.max(maxCol, col);
      if (node.left) queue.push([node.left, col - 1]);
      if (node.right) queue.push([node.right, col + 1]);
    }

    const result = [];
    for (let col = minCol; col <= maxCol; col++) result.push(bottom.get(col));
    return result;
  }
}
```

## Solution: DFS with Depth Tracking

Time: O(n)
Space: O(n)

```cpp
class Solution {
    unordered_map<int, pair<int, int>> bottom;  // column -> (depth, value) of its lowest node so far
    int minCol = 0, maxCol = 0;

    void dfs(Node* node, int col, int depth) {
        if (!node) return;
        auto it = bottom.find(col);
        // Replace when at least as deep, so on a tie the later node in level order wins.
        if (it == bottom.end() || depth >= it->second.first) bottom[col] = {depth, node->data};
        minCol = min(minCol, col);
        maxCol = max(maxCol, col);
        dfs(node->left, col - 1, depth + 1);
        dfs(node->right, col + 1, depth + 1);
    }

  public:
    vector<int> bottomView(Node *root) {
        if (!root) return {};
        bottom.clear();
        minCol = maxCol = 0;
        dfs(root, 0, 0);

        vector<int> result;
        for (int col = minCol; col <= maxCol; col++) result.push_back(bottom[col].second);
        return result;
    }
};
```

```java
class Solution {
    private final Map<Integer, int[]> bottom = new HashMap<>(); // column -> {depth, value}
    private int minCol, maxCol;

    public ArrayList<Integer> bottomView(Node root) {
        ArrayList<Integer> result = new ArrayList<>();
        if (root == null) return result;
        bottom.clear();
        minCol = maxCol = 0;
        dfs(root, 0, 0);
        for (int col = minCol; col <= maxCol; col++) result.add(bottom.get(col)[1]);
        return result;
    }

    private void dfs(Node node, int col, int depth) {
        if (node == null) return;
        int[] best = bottom.get(col);
        // Replace when at least as deep, so on a tie the later node in level order wins.
        if (best == null || depth >= best[0]) bottom.put(col, new int[] {depth, node.data});
        minCol = Math.min(minCol, col);
        maxCol = Math.max(maxCol, col);
        dfs(node.left, col - 1, depth + 1);
        dfs(node.right, col + 1, depth + 1);
    }
}
```

```python
class Solution:
    def bottomView(self, root):
        if not root:
            return []
        bottom = {}  # column -> (depth, value) of its lowest node so far

        def dfs(node, col, depth):
            if not node:
                return
            # Replace when at least as deep, so on a tie the later node in level order wins.
            if col not in bottom or depth >= bottom[col][0]:
                bottom[col] = (depth, node.data)
            dfs(node.left, col - 1, depth + 1)
            dfs(node.right, col + 1, depth + 1)

        dfs(root, 0, 0)
        return [bottom[col][1] for col in range(min(bottom), max(bottom) + 1)]
```

```javascript
class Solution {
  bottomView(root) {
    if (!root) return [];
    const bottom = new Map(); // column -> [depth, value] of its lowest node so far
    let minCol = 0;
    let maxCol = 0;
    const dfs = (node, col, depth) => {
      if (!node) return;
      const best = bottom.get(col);
      // Replace when at least as deep, so on a tie the later node in level order wins.
      if (best === undefined || depth >= best[0]) bottom.set(col, [depth, node.data]);
      minCol = Math.min(minCol, col);
      maxCol = Math.max(maxCol, col);
      dfs(node.left, col - 1, depth + 1);
      dfs(node.right, col + 1, depth + 1);
    };
    dfs(root, 0, 0);

    const result = [];
    for (let col = minCol; col <= maxCol; col++) result.push(bottom.get(col)[1]);
    return result;
  }
}
```
