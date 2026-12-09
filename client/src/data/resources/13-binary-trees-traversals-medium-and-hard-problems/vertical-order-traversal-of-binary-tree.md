---
tutorials:
  - dsa/dsa-binary-tree-traversals
  - dsa/dsa-sorting-comparison
  - dsa/dsa-balanced-bsts
---

## Overview

Put the root at row 0, column 0. A node at (row, col) has its left child at (row + 1, col − 1) and its right child at (row + 1, col + 1). Return the values column by column, from the leftmost column to the rightmost. Inside a column, list them from top to bottom, and when nodes share both the row **and** the column, list them by value, smallest first.

Take `[1,2,3,4,6,5,7]` (Example 3) and place every node on a grid:

|           | col −2 | col −1 | col 0 | col 1 | col 2 |
| --------- | ------ | ------ | ----- | ----- | ----- |
| **row 0** |        |        | 1     |       |       |
| **row 1** |        | 2      |       | 3     |       |
| **row 2** | 4      |        | 6, 5  |       | 7     |

Reading each column from top to bottom gives `[[4], [2], [1, 5, 6], [3], [7]]`. Nodes 6 and 5 share the spot (2, 0), so they're ordered by value: 5 comes first, even though 6 is further left in the tree.

The tree has at most 1,000 nodes, and values can repeat. Speed isn't the hard part; getting the order exactly right is.

## Concepts

- **Tree traversal:** a DFS or BFS visits every node once and can hand each child its row and column. BFS (level order) uses a queue and visits the tree row by row.
- **Sorting by several keys:** compare by column, then by row, then by value. Tuples, or arrays with a comparator, sort this way in one call.
- **Ordered maps:** C++ `map` and `multiset` and Java's `TreeMap` keep their contents sorted as you insert, at O(log n) per operation, because they're balanced search trees. The second solution uses them.

## Approach

:::details Hint 1
Give every node its (row, col) while you traverse. Which three numbers decide where a node lands in the answer?
:::

:::details Hint 2
Record (col, row, value) for every node and sort the records. How do you cut the sorted list into columns?
:::

A node's place in the answer depends only on three numbers: its column picks the list, its row orders the list from top to bottom, and its value breaks ties. The order in which you visit nodes plays no part. So don't try to visit nodes in answer order. Record the three numbers for every node and let sorting put them in order: either one sort at the end, or containers that stay sorted as you insert.

### Collect and Sort

1. Run a DFS from the root at `(0, 0)`, passing `(row + 1, col - 1)` to the left child and `(row + 1, col + 1)` to the right child.
2. For every node, store `(col, row, value)`.
3. Sort the records. Tuples compare element by element, so this is exactly the required order: column, then row, then value.
4. Walk the sorted list and start a new group each time the column changes.

Dry run on Example 3:

```
visited: (0,0,1) (-1,1,2) (-2,2,4) (0,2,6) (1,1,3) (0,2,5) (2,2,7)
sorted:  (-2,2,4) (-1,1,2) (0,0,1) (0,2,5) (0,2,6) (1,1,3) (2,2,7)
groups:  [4] [2] [1,5,6] [3] [7]
```

The DFS is O(n) and the sort is O(n log n), so the total time is O(n log n). The records take O(n) space, and the recursion stack is as deep as the tree.

### BFS with Ordered Maps

Instead of sorting at the end, group the nodes as you visit them: column → row → values, in containers that keep each level sorted. This is the version many tutorials teach.

1. Run a BFS with a queue of `(node, row, col)`, starting from `(root, 0, 0)` and giving children their row and column by the same rules.
2. Add each value to `nodes[col][row]`: an ordered map from column to an ordered map from row to the values at that spot. The values go in a container that hands them back smallest first (`multiset` in C++, `PriorityQueue` in Java).
3. Read the columns in key order. For each column, read its rows in key order and each row's values smallest first.

Dry run on Example 3. The BFS visits 1, 2, 3, 4, 6, 5, 7 and fills:

```
col -2: row 2 → {4}
col -1: row 1 → {2}
col  0: row 0 → {1}   row 2 → {5, 6}
col  1: row 1 → {3}
col  2: row 2 → {7}
```

6 arrives before 5, but the sorted container hands 5 back first, so reading in key order gives `[4] [2] [1,5,6] [3] [7]`.

Each of the n inserts costs O(log n), so the time is O(n log n). The maps hold every node, O(n) space, and the queue holds at most about one level of the tree at a time.

Python and JavaScript have no built-in ordered map, so their versions group values in plain maps and sort the keys and values when reading them out. The time is the same O(n log n).

### Pitfalls

> [!WARNING]
> Appending values to their column in the order you visit nodes gives a wrong answer. A DFS can reach a deeper node first: in `[1,2,3,null,4,null,null,null,5]` it visits 5 before 3, though 3 sits higher in the same column. A BFS gets the rows right but not the ties: in Example 3 it reaches 6 before 5, which is why the BFS solution keeps each spot's values sorted.

- Equal values can share a spot (`[1,2,3,4,5,5,7]` gives `[1, 5, 5]` for column 0), so never collect values in a set.
- Columns left of the root are negative, so you can't index an array by column without shifting it. Sorting the records, or keying a map by column, avoids the issue.

### Interview follow-ups

- **BFS or DFS?** Either one, because the order comes from sorting, not from the traversal: the two solutions above could swap traversals. On a very deep tree, BFS avoids running out of stack.
- **What if nodes in the same spot should keep their left-to-right order instead of being sorted?** That's LeetCode 314, Binary Tree Vertical Order Traversal (premium). BFS already visits top to bottom and left to right, so append each value to a hash map keyed by column, track the smallest and largest column, and read the columns in order: O(n), with no sort.
- **Top View and Bottom View**, next in this sheet, use the same columns. For each column, keep the first node a BFS reaches for the top view, and the last one for the bottom view.

## Approach (C++)

- `sort` on a `vector<tuple<int, int, int>>` uses `tuple`'s built-in `<`, which compares element by element, so it needs no comparator.
- `map<int, map<int, multiset<int>>>` keeps columns, rows and values sorted. Use `multiset`, not `set`, or equal values in the same spot collapse into one.
- `auto [node, row, col] = q.front();` copies the front entry, so calling `q.pop()` right after is safe. With `auto&`, the names would refer to the entry you just removed.

## Approach (Java)

- A `List<int[]>` has no natural order, so `sort` needs a comparator: column, then row, then value.
- `computeIfAbsent` creates the inner `TreeMap` or `PriorityQueue` the first time a column or row shows up.
- Take values out of each `PriorityQueue` with `poll()`, because iterating over it (or printing it) doesn't give sorted order.
- `record Item(TreeNode node, int row, int col)` (Java 16+) declares a small class for the queue entries in one line.

## Approach (Python)

- `nodes.sort()` needs no key, because tuples compare element by element.
- Python has no built-in sorted map, so the BFS version groups values in `defaultdict`s and sorts the keys and values when reading them out.
- Use a `deque` for the queue: `popleft()` is O(1), while `list.pop(0)` shifts every element and costs O(n).
- A 1,000-node chain recurses deeper than Python's default limit of 1,000 frames, so running the DFS version on one locally raises `RecursionError`. Call `sys.setrecursionlimit(10_000)` first, or use the BFS version.

## Approach (JavaScript)

- `sort()` with no comparator compares values as strings (`[10, 9, 1].sort()` gives `[1, 10, 9]`), so always pass one. In `a[0] - b[0] || a[1] - b[1] || a[2] - b[2]`, each `||` moves on to the next key only when the difference before it is 0.
- A `Map` keeps keys in insertion order, not sorted order, so the BFS version sorts the column keys, row keys and values when reading them out.
- `queue.shift()` can move every remaining element, which makes it O(n) on large queues, so the BFS version walks the array with an index instead.

## Complexity

| Approach              | Time       | Space | When to use                                                        |
| --------------------- | ---------- | ----- | ------------------------------------------------------------------ |
| Collect and Sort      | O(n log n) | O(n)  | The default: short, and the same in every language                 |
| BFS with Ordered Maps | O(n log n) | O(n)  | When the interviewer asks for BFS, or a `map` or `TreeMap` version |

## Solution: Collect and Sort

Time: O(n log n)
Space: O(n)

```cpp
class Solution {
public:
    vector<vector<int>> verticalTraversal(TreeNode* root) {
        vector<tuple<int, int, int>> nodes;  // (col, row, value) for every node
        dfs(root, 0, 0, nodes);
        // Tuples compare element by element: column, then row, then value.
        sort(nodes.begin(), nodes.end());

        vector<vector<int>> result;
        int prevCol = INT_MIN;
        for (auto& [col, row, value] : nodes) {
            if (col != prevCol) {  // a new column starts here
                result.push_back({});
                prevCol = col;
            }
            result.back().push_back(value);
        }
        return result;
    }

private:
    void dfs(TreeNode* node, int row, int col, vector<tuple<int, int, int>>& nodes) {
        if (!node) return;
        nodes.emplace_back(col, row, node->val);
        dfs(node->left, row + 1, col - 1, nodes);
        dfs(node->right, row + 1, col + 1, nodes);
    }
};
```

```java
class Solution {
    public List<List<Integer>> verticalTraversal(TreeNode root) {
        List<int[]> nodes = new ArrayList<>(); // {col, row, value} for every node
        dfs(root, 0, 0, nodes);
        // Column first, then row, then value.
        nodes.sort((a, b) -> {
            if (a[0] != b[0]) return Integer.compare(a[0], b[0]);
            if (a[1] != b[1]) return Integer.compare(a[1], b[1]);
            return Integer.compare(a[2], b[2]);
        });

        List<List<Integer>> result = new ArrayList<>();
        int prevCol = Integer.MIN_VALUE;
        for (int[] node : nodes) {
            if (node[0] != prevCol) { // a new column starts here
                result.add(new ArrayList<>());
                prevCol = node[0];
            }
            result.get(result.size() - 1).add(node[2]);
        }
        return result;
    }

    private void dfs(TreeNode node, int row, int col, List<int[]> nodes) {
        if (node == null) return;
        nodes.add(new int[] {col, row, node.val});
        dfs(node.left, row + 1, col - 1, nodes);
        dfs(node.right, row + 1, col + 1, nodes);
    }
}
```

```python
class Solution:
    def verticalTraversal(self, root: TreeNode | None) -> list[list[int]]:
        nodes = []  # (col, row, value) for every node

        def dfs(node, row, col):
            if not node:
                return
            nodes.append((col, row, node.val))
            dfs(node.left, row + 1, col - 1)
            dfs(node.right, row + 1, col + 1)

        dfs(root, 0, 0)
        nodes.sort()  # tuples compare column, then row, then value

        result = []
        prev_col = None
        for col, _, value in nodes:
            if col != prev_col:  # a new column starts here
                result.append([])
                prev_col = col
            result[-1].append(value)
        return result
```

```javascript
var verticalTraversal = function (root) {
  const nodes = []; // [col, row, value] for every node
  const dfs = (node, row, col) => {
    if (!node) return;
    nodes.push([col, row, node.val]);
    dfs(node.left, row + 1, col - 1);
    dfs(node.right, row + 1, col + 1);
  };
  dfs(root, 0, 0);
  // Column first, then row, then value. The default sort would compare strings.
  nodes.sort((a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2]);

  const result = [];
  let prevCol = null;
  for (const [col, , value] of nodes) {
    if (col !== prevCol) {
      result.push([]); // a new column starts here
      prevCol = col;
    }
    result[result.length - 1].push(value);
  }
  return result;
};
```

## Solution: BFS with Ordered Maps

Time: O(n log n)
Space: O(n)

```cpp
class Solution {
public:
    vector<vector<int>> verticalTraversal(TreeNode* root) {
        // col -> row -> values. map keeps the keys sorted, and multiset keeps
        // the values sorted without dropping duplicates.
        map<int, map<int, multiset<int>>> nodes;
        queue<tuple<TreeNode*, int, int>> q;  // (node, row, col)
        q.push({root, 0, 0});
        while (!q.empty()) {
            auto [node, row, col] = q.front();  // a copy, so popping next is safe
            q.pop();
            nodes[col][row].insert(node->val);
            if (node->left) q.push({node->left, row + 1, col - 1});
            if (node->right) q.push({node->right, row + 1, col + 1});
        }

        vector<vector<int>> result;
        for (auto& [col, rows] : nodes) {  // columns from left to right
            vector<int> column;
            for (auto& [row, values] : rows) {  // rows from top to bottom
                column.insert(column.end(), values.begin(), values.end());
            }
            result.push_back(column);
        }
        return result;
    }
};
```

```java
class Solution {
    private record Item(TreeNode node, int row, int col) {}

    public List<List<Integer>> verticalTraversal(TreeNode root) {
        // col -> row -> values. TreeMap keeps the keys sorted, and the heap
        // hands the values back smallest first.
        TreeMap<Integer, TreeMap<Integer, PriorityQueue<Integer>>> nodes = new TreeMap<>();
        Queue<Item> queue = new ArrayDeque<>();
        queue.add(new Item(root, 0, 0));
        while (!queue.isEmpty()) {
            Item item = queue.poll();
            TreeNode node = item.node();
            nodes.computeIfAbsent(item.col(), k -> new TreeMap<>())
                    .computeIfAbsent(item.row(), k -> new PriorityQueue<>())
                    .add(node.val);
            if (node.left != null) queue.add(new Item(node.left, item.row() + 1, item.col() - 1));
            if (node.right != null) queue.add(new Item(node.right, item.row() + 1, item.col() + 1));
        }

        List<List<Integer>> result = new ArrayList<>();
        for (TreeMap<Integer, PriorityQueue<Integer>> rows : nodes.values()) { // left to right
            List<Integer> column = new ArrayList<>();
            for (PriorityQueue<Integer> values : rows.values()) { // top to bottom
                while (!values.isEmpty()) column.add(values.poll()); // smallest first
            }
            result.add(column);
        }
        return result;
    }
}
```

```python
from collections import defaultdict, deque


class Solution:
    def verticalTraversal(self, root: TreeNode | None) -> list[list[int]]:
        # col -> row -> values. Python has no sorted map, so the keys and
        # values are sorted when they're read out.
        nodes = defaultdict(lambda: defaultdict(list))
        queue = deque([(root, 0, 0)])  # (node, row, col)
        while queue:
            node, row, col = queue.popleft()
            nodes[col][row].append(node.val)
            if node.left:
                queue.append((node.left, row + 1, col - 1))
            if node.right:
                queue.append((node.right, row + 1, col + 1))

        result = []
        for col in sorted(nodes):  # columns from left to right
            column = []
            for row in sorted(nodes[col]):  # rows from top to bottom
                column.extend(sorted(nodes[col][row]))
            result.append(column)
        return result
```

```javascript
var verticalTraversal = function (root) {
  // col -> row -> values. A Map keeps insertion order, so the keys and
  // values are sorted when they're read out.
  const nodes = new Map();
  const queue = [[root, 0, 0]]; // [node, row, col]
  for (let i = 0; i < queue.length; i++) {
    const [node, row, col] = queue[i];
    if (!nodes.has(col)) nodes.set(col, new Map());
    const rows = nodes.get(col);
    if (!rows.has(row)) rows.set(row, []);
    rows.get(row).push(node.val);
    if (node.left) queue.push([node.left, row + 1, col - 1]);
    if (node.right) queue.push([node.right, row + 1, col + 1]);
  }

  const byNumber = (a, b) => a - b;
  const result = [];
  for (const col of [...nodes.keys()].sort(byNumber)) {
    // columns from left to right
    const rows = nodes.get(col);
    const column = [];
    for (const row of [...rows.keys()].sort(byNumber)) {
      // rows from top to bottom
      column.push(...rows.get(row).sort(byNumber));
    }
    result.push(column);
  }
  return result;
};
```
