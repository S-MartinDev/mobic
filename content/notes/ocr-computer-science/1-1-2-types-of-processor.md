<!-- written: Claude (an AI), from the OCR H446 specification -->

# Types of processor

## CISC and RISC
| | CISC (complex instruction set) | RISC (reduced instruction set) |
|---|---|---|
| Instructions | Many, some doing several steps in one | Few, simple, each takes about one cycle |
| Program size | Fewer instructions needed, so smaller programs | More instructions needed, so larger programs |
| Hardware | More complex circuitry, more power | Simpler circuitry, cooler, cheaper to make |
| Pipelining | Harder (instructions vary in length) | Easier (uniform instructions) |
| Typical use | Desktop and laptop PCs | Phones, tablets, embedded devices |

RISC leaves more of the work to the compiler, and needs more RAM for the larger programs.

## GPUs
A graphics processing unit has hundreds or thousands of simple cores that do the *same* operation on lots of data at once (SIMD: single instruction, multiple data). Good for:
- rendering graphics
- non-graphics work that splits into many identical calculations: machine learning, scientific modelling, cryptocurrency mining, password cracking, video encoding, data mining.

They are poor at tasks that need complex decisions in sequence, which a CPU handles better.

## Multicore and parallel systems
- **Multicore**: several processing cores on one chip, each able to run its own instructions.
- **Parallel processing**: splitting a task into parts that run at the same time. It can use several cores in one CPU, several processors in one computer, or computers spread over a network (distributed).

**Benefits:** faster on suitable tasks, and several programs can run at the same time smoothly.
**Limits:** not every task can be split, the parts may depend on each other, the cores must be coordinated, and extra cores do not give a proportional speed-up. Programs need to be written to use them.

> **Exam tip:** a scenario question wants *a type chosen and justified* (for example, a phone uses RISC for battery life and low heat).
