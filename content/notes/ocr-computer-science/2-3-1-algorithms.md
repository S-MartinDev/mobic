<!-- written: Claude (an AI), from the OCR H446 specification -->

# Algorithms

## Analysing and designing algorithms
Write algorithms using **flowcharts, pseudocode or code**, and follow them with trace tables. There are usually several ways to solve a task. They differ in **execution time** and **memory** used, and you should be able to compare them for a given task and data set, and say which is better and why.

## Big O notation
Describes how the **time (or space)** needed grows with the size of the input n, in the **worst case**, ignoring constants.
| Notation | Name | Example |
|---|---|---|
| O(1) | Constant | Reading an array element by index |
| O(log n) | Logarithmic | Binary search |
| O(n) | Linear | Linear search |
| O(n log n) | Linearithmic | Merge sort (all cases), quick sort (average) |
| O(n^2) | Polynomial | Bubble sort, insertion sort (worst case) |
| O(2^n) | Exponential | Trying every subset, naive recursive Fibonacci |
Algorithms also have **best, average and worst cases** (for example, a bubble sort with a flag is O(n) on sorted data but O(n^2) in the worst case). You should be able to recognise the shape of each on a graph.

## Searching
- **Linear search:** check each item in turn. Works on **unsorted** data, O(n).
- **Binary search:** needs **sorted** data (a precondition). Compare with the middle item, discard the half that cannot contain the target, repeat. O(log n).

## Sorting
| Sort | How it works | Time (worst) | Notes |
|---|---|---|---|
| **Bubble** | Compare neighbouring pairs and swap, repeating passes until no swaps | O(n^2) | Simple, slow, in place. Stop early using a swap flag |
| **Insertion** | Take each item and insert it into its place in the sorted part | O(n^2) | Good on small or nearly sorted data |
| **Merge** | **Divide** the list into halves until single items, then **merge** them in order | O(n log n) | Needs extra memory, predictable |
| **Quick** | Choose a **pivot**, partition into smaller and larger items, sort each part recursively | O(n^2) worst, O(n log n) average | Fast in practice, in place |

## Data structure algorithms
- **Stack and queue:** push/pop and enqueue/dequeue, with checks for empty and full.
- **Linked list:** add, remove and search by following and updating pointers.
- **Binary tree:** add and remove nodes; traversals:
  - **Depth-first, post-order:** left subtree, right subtree, then the node (used to delete a tree or evaluate an expression).
  - **Depth-first, pre-order** (node, left, right) and **in-order** (left, node, right; this gives a BST in sorted order).
  - **Breadth-first:** visit level by level using a **queue**.

## Shortest path
- **Dijkstra's algorithm:** finds the shortest path from a start node to all others in a weighted graph. Keep a table of the shortest known distance to each node. Repeatedly **choose the unvisited node with the smallest distance**, update the distances of its neighbours, and mark it visited. Cannot use negative weights.
- **A\* algorithm:** like Dijkstra but chooses the node with the lowest **f = g + h**, where **g** is the cost so far and **h** is a **heuristic** estimate of the cost to the goal. It reaches the goal faster by heading towards it, and is used in games and route finding. The heuristic must never overestimate for the answer to be optimal.

> **Exam tip:** in a "perform the algorithm" question, show **every step** (each pass of a sort, each node processed in Dijkstra) so method marks can be given even if you slip.
