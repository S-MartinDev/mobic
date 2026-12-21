<!-- written: Claude (an AI), from the OCR H446 specification -->

# Structure and function of the processor

## What the CPU does
The CPU repeatedly fetches an instruction from memory, decodes it and executes it. Every program, however big, is run this way.

## Components and registers
| Part | Purpose |
|---|---|
| **ALU** (arithmetic logic unit) | Does arithmetic (add, subtract) and logic (AND, OR, NOT) and comparisons |
| **Control unit** | Decodes instructions and sends control signals that coordinate the rest of the CPU |
| **Program counter (PC)** | Holds the address of the *next* instruction |
| **Memory address register (MAR)** | Holds the address being read from or written to |
| **Memory data register (MDR)** | Holds the data just read from, or about to be written to, memory |
| **Current instruction register (CIR)** | Holds the instruction being decoded and executed |
| **Accumulator (ACC)** | Holds the result of ALU calculations |

## Buses
- **Address bus**: carries addresses, one way (CPU to memory). Its width sets how much memory can be addressed.
- **Data bus**: carries data and instructions, both ways.
- **Control bus**: carries control signals such as read, write and clock.

## The fetch-decode-execute cycle
1. The PC's address is copied to the MAR.
2. The instruction at that address is fetched into the MDR (the address bus selects it, the data bus carries it).
3. The PC is incremented, and the instruction is copied to the CIR.
4. The control unit decodes the instruction.
5. The instruction is executed. A branch or jump overwrites the PC.

## What affects CPU performance
- **Clock speed**: more cycles per second, so more instructions per second (until heat and power limit it).
- **Number of cores**: more instructions can run at once, but only if the software can be split up.
- **Cache**: small, very fast memory close to the CPU. A bigger, faster cache means fewer slow trips to RAM.

## Pipelining
While one instruction is executed, the next is decoded and the one after is fetched. This keeps every stage busy, so more instructions finish per second. A branch can force the pipeline to be emptied and refilled, which wastes time.

## Von Neumann and Harvard
- **Von Neumann**: instructions and data share one memory and one set of buses. Simple and flexible, but instructions and data compete for the bus (the "bottleneck").
- **Harvard**: separate memories and buses for instructions and data, so both can be fetched at the same time. More complex and costly. Common in embedded systems.
- Modern CPUs mix the two: for example, separate instruction and data caches with one main memory.

> **Exam tip:** say *what each register holds* and *what changes* at each step of the cycle. "It stores things" earns nothing.
