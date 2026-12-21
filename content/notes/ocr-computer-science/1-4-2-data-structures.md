<!-- written: Claude (an AI), from the OCR H446 specification -->

# Data structures

## Basic structures
- **Array:** a fixed-size, indexed collection of items of the same type. Up to **three dimensions** (1D list, 2D table, 3D). `grid[row][col]`
- **Record:** a collection of related fields, which can be of different types (name, age, mark).
- **List:** an ordered collection that can change in size.
- **Tuple:** an ordered collection that is **immutable** (it cannot be changed after creation).

## Stack (LIFO)
Last in, first out. Operations: **push** (add to top), **pop** (remove from top), **peek** (look at top), **isEmpty**, **isFull**. Uses: undo, call stack and return addresses, expression evaluation, backtracking. A static array implementation needs a **pointer** to the top, and overflow (full) and underflow (empty) must be checked.

## Queue (FIFO)
First in, first out. Operations: **enqueue**, **dequeue**, **isEmpty**, **isFull**. Uses: printer jobs, buffers, scheduling. A **circular queue** reuses space in an array by wrapping the front and rear pointers around.

## Linked list
Nodes hold data plus a **pointer to the next node** (the last points to null). A dynamic structure that grows and shrinks.
- Insert/delete by changing pointers, with no shifting of elements.
- Searching is linear (no direct access by index), and extra memory is used for pointers.

## Graph
**Vertices (nodes)** joined by **edges (arcs)**. **Directed** edges have a direction (one-way), **undirected** do not. Edges may be **weighted** (distance, cost). Stored as an **adjacency matrix** (grid, fast edge check, wasteful for sparse graphs) or **adjacency list** (less memory for sparse graphs). Uses: maps, networks, social links.

## Tree and binary search tree
A **tree** is a connected graph with no cycles: a **root**, **parents**, **children** and **leaf** nodes. A **binary tree** has at most two children per node.
A **binary search tree (BST)** keeps smaller values in the left subtree and larger in the right.
- **Search/insert:** compare with the node and go left or right. This takes about log n steps if balanced, but n steps if it degenerates into a line.
- **Delete:** a leaf is just removed, a node with one child is replaced by it, and a node with two children is replaced by its in-order successor.

## Hash table
Stores items at a position calculated by a **hash function** applied to the key, so lookup is very quick (close to constant time). A **collision** happens when two keys give the same position, and it is handled by, for example, **linear probing** (next free slot) or **chaining** (a list at each position).

## Implementing them
You should know how to create, traverse, add and remove data in each structure, using arrays and procedural code or an object-oriented approach. Learn the principle, not memorised code, and practise implementing them.
