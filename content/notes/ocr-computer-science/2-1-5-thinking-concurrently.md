<!-- written: Claude (an AI), from the OCR H446 specification -->

# Thinking concurrently

**Concurrent processing** means processing more than one task at a time (on multiple cores or processors, or by switching quickly between tasks).

## Deciding what can run at the same time
Look for parts of a problem that are **independent**, with no need for the result of another, so they can run together. Parts that **depend** on another's output must wait. Example: in a game, the sound, graphics and AI of the opponents can be processed at the same time, but the final score has to wait for each of them.

## Benefits
- The task finishes **sooner**, using all the processing power.
- Better use of resources, and a more **responsive** program (the user interface does not freeze while work happens in the background).
- Useful for large calculations and simulations.

## Trade-offs and problems
- Harder to design, write and **debug**.
- The parts must **communicate and be synchronised**, which adds overhead.
- **Race conditions:** the result depends on the order in which tasks happen to run.
- **Deadlock:** two tasks each wait for something held by the other, so neither moves.
- Shared data can be corrupted without locks.
- It does not help if the task is mostly sequential, and extra processors bring costs.

> **Exam tip:** in a scenario, say *which* parts can be run at once, *why* (they are independent), the benefit, and *one* problem that might arise.
