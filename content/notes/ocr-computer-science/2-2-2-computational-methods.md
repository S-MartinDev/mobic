<!-- written: Claude (an AI), from the OCR H446 specification -->

# Computational methods

## Is a problem suitable for a computer?
A problem is solvable computationally if it can be defined clearly, broken into steps (an algorithm), and involves calculation, storage of data, or repetition. Problems needing judgement, creativity or unclear rules are harder. Use **decomposition**, **abstraction** and calculation to decide.

## Problem recognition and decomposition
**Recognise** the problem from a description (what are the inputs, outputs and constraints?), then **decompose** it into smaller parts that can be solved separately, and use **abstraction** to leave out what is unimportant.

## Divide and conquer
Repeatedly **divide** a problem into smaller sub-problems (usually halves), **solve** each (often recursively), and **combine** the results. Examples: **binary search**, **merge sort**, quick sort. It is efficient for large data, and sub-problems can be solved at the same time.

## Techniques to know
- **Backtracking:** build a solution step by step. When a step leads to a dead end, **go back** and try another option. Used in maze solving, puzzles (Sudoku), and traversing trees (depth-first).
- **Data mining:** searching **large data sets** for patterns, trends and relationships (for example supermarket baskets, fraud detection). It needs a lot of storage and processing and raises privacy issues.
- **Heuristics:** a rule of thumb that gives a **good-enough answer quickly** when the perfect solution would take too long (the **A\*** algorithm uses a heuristic estimate of the distance to the goal, as do game AI and virus scanners). It may not give the optimal answer.
- **Performance modelling:** using a simulation or mathematical model to **test how a system will perform** (for example under load) *before* building it, saving cost and risk.
- **Pipelining:** the output of one process becomes the input of the next, so stages can work at the same time (instruction pipelines in CPUs, graphics pipelines, command pipelines).
- **Visualisation:** drawing diagrams, flowcharts or graphs to build a **mental model** of what a program will do, so you can plan ahead and spot problems.
