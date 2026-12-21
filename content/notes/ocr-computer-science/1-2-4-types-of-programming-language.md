<!-- written: Claude (an AI), from the OCR H446 specification -->

# Types of programming language

## Paradigms
A programming paradigm is a style of programming. Each has strengths and weaknesses, so the choice depends on the task.
- **Procedural:** a program is a sequence of instructions organised into procedures/functions (for example Python, VB.NET, Pascal). Good for step-by-step tasks.
- **Object-oriented:** a program is a set of interacting objects (see below).
- **Low-level:** close to the hardware (assembly and machine code). Fast and compact, can control hardware directly, but hard to write, specific to one processor and not portable.
- **High-level:** closer to human language. Easier to write and maintain, portable, but needs translating and gives less control of the hardware.

## Procedural features to use
Variables, constants, sequence, selection, iteration, subroutines, string handling, file handling, and Boolean and arithmetic operators. You should be able to read, trace, amend and write procedural code.

## Assembly language and the Little Man Computer (LMC)
Assembly uses mnemonics instead of binary. It is needed for device drivers, embedded systems and any task where speed, size or direct hardware access matters. The LMC is a simple model with these instructions:
| Mnemonic | Action |
|---|---|
| **LDA** | Load a value from memory into the accumulator |
| **STA** | Store the accumulator in memory |
| **ADD / SUB** | Add or subtract a memory value from the accumulator |
| **INP / OUT** | Input to / output from the accumulator |
| **BRA** | Branch always |
| **BRZ** | Branch if the accumulator is zero |
| **BRP** | Branch if the accumulator is zero or positive |
| **HLT** | Stop |
| **DAT** | Reserve a memory location, optionally with a value |

## Addressing modes
- **Immediate:** the operand *is* the data (`LDA #5` loads the value 5).
- **Direct:** the operand is the *address* of the data.
- **Indirect:** the operand is the address of a location that holds the *address* of the data.
- **Indexed:** the operand address is added to the value in an index register. Ideal for working through arrays.

## Object-oriented languages
- **Class:** the blueprint, defining attributes (data) and methods (behaviour). **Object:** an instance of a class.
- **Encapsulation:** data is hidden (`private`) and accessed only through **get and set methods**, protecting it from misuse. `public` members can be accessed from outside.
- **Inheritance:** a **sub-class** takes the attributes and methods of a **super-class** (parent) and may add or change them. This reduces repeated code.
- **Polymorphism:** the same method name can behave differently for different classes (for example `speak()` for a Dog and a Cat), so code can treat objects of related classes in a common way.

You should be able to read, trace, amend and write simple object-oriented code.
