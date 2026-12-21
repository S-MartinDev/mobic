<!-- written: Claude (an AI), from the OCR H446 specification -->

# Thinking logically

Programs make **decisions**, and the decisions control the route through the program.

## Identifying decisions
Look for the points where the program must choose between paths: `IF ... THEN ... ELSE`, `CASE/switch` statements, and the **conditions of loops** (continue or stop).

## Logical conditions
Work out the **conditions** that determine the outcome of each decision. These are Boolean expressions (`age >= 18 AND hasID`, `NOT found`), using comparison operators (`<`, `=`, `>=`) combined with **AND, OR and NOT**. Think about boundary values (is it `>` or `>=`?).

## How decisions affect flow
There can be **many different routes** through a program. Each decision sends control down one path. The path taken changes the **outputs**, which loops run and how many times, and which subroutines are called. A **flowchart** (diamonds for decisions) or a **trace table** helps show the routes. In testing, you try inputs that cause **every route** to run (normal, boundary and erroneous data).

> **Exam tip:** when asked what a decision does, state the condition, the outcome if true, the outcome if false and the impact on the rest of the program.
