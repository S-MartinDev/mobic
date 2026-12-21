<!-- written: Claude (an AI), from the OCR H446 specification -->

# Systems software

## Why an operating system is needed
The OS hides the hardware's complexity. It manages **resources** (CPU time, memory, devices), handles **files**, deals with **interrupts**, provides **security** (logins, permissions), gives programs a platform to run on, and provides a **user interface** and utilities.

## Memory management
- **Paging:** memory is divided into fixed-size **pages**. Programs are split into pages that can sit in any free frame, so memory is used efficiently and there is no need for one large free block.
- **Segmentation:** memory is divided into **variable-sized segments** that match the logical parts of a program (code, data, stack).
- **Virtual memory:** part of secondary storage is used as if it were RAM, so programs larger than RAM can run. Pages not currently needed are moved out to disk and brought back when required.
  - Benefit: run more or bigger programs.
  - Drawback: disk is far slower than RAM, and too much swapping causes **thrashing**, which slows the system badly.

## Interrupts
An interrupt is a signal that tells the CPU something needs attention at once (a key press, a finished disk transfer, a timer, an error, a hardware fault). At the end of the current fetch-decode-execute cycle the CPU checks for interrupts. If a higher-priority one is waiting, it saves the current state (register contents) to the stack, runs the **interrupt service routine (ISR)**, then restores the state and carries on.

## Scheduling
The scheduler decides which process gets the CPU next.
| Algorithm | How it works | Note |
|---|---|---|
| **Round robin** | Each process gets a fixed time slice in turn | Fair, good for multi-user systems, but context switching has a cost |
| **First come first served** | Run in the order they arrive | Simple, but a long job holds up short ones |
| **Shortest job first** | Run the shortest job next | Good average waiting time, but long jobs may starve |
| **Shortest remaining time** | Pre-emptive version: switch if a shorter job arrives | Needs estimates of remaining time |
| **Multi-level feedback queues** | Several queues with different priorities and time slices. Jobs move between them | Favours short and interactive jobs, more complex |

## Types of operating system
- **Distributed:** a job is shared across several computers on a network.
- **Embedded:** built into a device with fixed purposes (a microwave), small, little user interaction.
- **Multi-tasking:** several programs appear to run at once through fast switching.
- **Multi-user:** many users share one system, each with their own account and permissions.
- **Real-time:** guarantees a response within a strict time limit (flight control, airbags, medical monitors).

## BIOS, device drivers, virtual machines
- **BIOS:** firmware stored in ROM/flash. At power-on it runs the **POST** (a hardware check), finds a boot device and loads the bootloader, which loads the operating system.
- **Device driver:** software that lets the OS communicate with a particular piece of hardware, translating general OS requests into commands that device understands. Without one the device cannot be used properly.
- **Virtual machine:** software that takes on the function of a machine. It can run intermediate code (as the Java virtual machine runs bytecode, so the same program runs on any platform) or run a whole operating system inside another. Benefits: isolation, safe testing, running several systems on one computer. Drawbacks: slower than running directly, and it needs extra memory and CPU.
