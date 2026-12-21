<!-- written: Claude (an AI), from the OCR H446 specification -->

# Applications generation

## Applications and utilities
- **Applications** are programs that let users do tasks (word processor, database, browser, graphics editor). Know how to recommend a type of application for a scenario and justify it. *Generic* software suits many users; *specific* (bespoke) software is built for one organisation's needs.
- **Utility software** maintains and protects the system: disk defragmentation, file management, system clean-up, security (anti-virus, firewall), backup and compression.

## Open source and closed source
| | Open source | Closed source |
|---|---|---|
| Source code | Available to view, change and share | Kept secret by the owner |
| Cost | Often free | Usually paid for a licence |
| Support | Community, may be limited | Official support |
| Security | Many reviewers can spot flaws, but attackers can read the code too | Fewer eyes on the code, but not exposed to attackers |
| Customising | Users can modify | Not allowed |
| Examples | Linux, Firefox | Microsoft Windows, Adobe Photoshop |

Think about the benefits for the **creator** (contributions, reputation, versus lost sales) and the **user** (cost, flexibility, support) when you recommend one.

## Translators
Source code must be converted to machine code.
- **Assembler:** translates assembly language to machine code, usually one instruction to one machine instruction.
- **Compiler:** translates the *whole* program to an executable in one go. The result runs fast and can be shared without the source, but compiling takes time and errors are reported after the whole file has been checked.
- **Interpreter:** translates and runs the code *line by line*. Easier to test and debug, and good for development, but it runs slower and the source (and an interpreter) is needed every time.

## Stages of compilation
1. **Lexical analysis:** removes comments and white space and turns the code into **tokens** (keywords, identifiers, operators). It also builds a symbol table.
2. **Syntax analysis:** checks the tokens follow the rules of the language and builds an **abstract syntax tree**. **Syntax errors are reported** here.
3. **Code generation:** produces the object code from the syntax tree.
4. **Optimisation:** improves the code so it runs faster or uses less memory (for example by removing redundant instructions).

## Libraries, linkers and loaders
A **library** is a collection of pre-written, tested routines that you can reuse (maths, graphics, file handling). Benefits: saves time, reliable, standard. Drawbacks: may add unneeded code, depends on the library's quality and licence.
- **Linker:** combines the compiled program with the library code (and other object files) into one executable.
- **Loader:** part of the operating system that copies the executable into memory and starts it, adjusting addresses if needed.
