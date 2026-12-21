<!-- written: Claude (an AI), from the OCR H446 specification -->

# Boolean algebra

## Logic gates and truth tables
| Gate | Output is 1 when | Symbol in expressions |
|---|---|---|
| **AND** | both inputs are 1 | A AND B (A.B) |
| **OR** | at least one input is 1 | A OR B (A+B) |
| **NOT** | the input is 0 (it inverts) | NOT A |
| **XOR** | the inputs are **different** | A XOR B |
Be able to draw a logic circuit from an expression, write an expression from a circuit, and complete a truth table (with n inputs there are 2^n rows).

## Rules for simplifying
- **De Morgan's laws:** NOT (A AND B) = (NOT A) OR (NOT B) and NOT (A OR B) = (NOT A) AND (NOT B).
- **Double negation:** NOT NOT A = A.
- **Commutation:** A AND B = B AND A (same for OR).
- **Association:** (A AND B) AND C = A AND (B AND C).
- **Distribution:** A AND (B OR C) = (A AND B) OR (A AND C).
- Useful identities: A AND A = A, A AND 0 = 0, A AND 1 = A, A OR A = A, A OR 1 = 1, A OR 0 = A, A OR NOT A = 1, A AND NOT A = 0.

Show each step of working and name the rule you apply.

## Karnaugh maps
A Karnaugh map is a grid that lays out a truth table so that **only one variable changes between neighbouring cells** (Gray code order: 00, 01, 11, 10). To simplify:
1. Fill in the 1s from the truth table.
2. Group adjacent 1s into rectangles of size 1, 2, 4, 8... (**powers of 2**, as big as possible). Groups may wrap around the edges and may overlap.
3. Each group gives one term, made of the variables that **do not change** inside the group.
4. OR the terms together.
Fewer, larger groups give a simpler expression.

## D-type flip-flop
A flip-flop stores **one bit**. A D-type copies its **D input to the Q output on a clock pulse** (rising edge) and holds it until the next pulse. Flip-flops are used to build registers and memory (such as cache and SRAM), and in counters. You need to recognise how it is triggered by a clock pulse; you do not need to memorise the gates inside.

## Half and full adders
- **Half adder:** adds **two bits**, giving a **sum** (S = A XOR B) and a **carry** (C = A AND B). It cannot take a carry in.
- **Full adder:** adds **two bits plus a carry-in**, giving a sum and a carry-out. It is built from two half adders and an OR gate.
Chaining full adders gives a **ripple-carry adder** that adds multi-bit numbers. Be able to draw the gates and complete the truth tables.

| A | B | Sum | Carry (half adder) |
|---|---|---|---|
| 0 | 0 | 0 | 0 |
| 0 | 1 | 1 | 0 |
| 1 | 0 | 1 | 0 |
| 1 | 1 | 0 | 1 |
