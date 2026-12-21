<!-- written: Claude (an AI), from the OCR H446 specification -->

# Thinking ahead

Planning before you code.

## Inputs and outputs
Identify what a program **needs as input** (from the keyboard, sensors, files, networks) and what it must **output** (to the screen, printer, file, speaker), in digital or hard-copy form. Look at the scenario for the data and decide on its type and format.

## Preconditions
Conditions that must be **true before** a solution can run correctly. Examples: the list must be **sorted** before a binary search, the user must be logged in, a file must exist, a number must not be zero before dividing. Identify the extra information or assumptions you need, and how they would change the solution.

## Caching
Storing data that is likely to be needed again in a faster place, so it does not have to be fetched or calculated again. Examples: browser cache, CPU cache, DNS cache, saving the result of a calculation (memoisation), pre-loading the next level of a game.
- **Benefits:** faster response, less network traffic and server load.
- **Drawbacks:** uses memory, the data can become **out of date**, and managing the cache adds complexity. Deciding what to keep and when to discard it (cache invalidation) is difficult.

## Reusable components
Writing code as **functions, procedures, modules, classes or libraries** that can be used again. *Benefits:* saves development time, fewer errors because the code is already tested, consistent, easier to maintain and share between programmers. *Drawbacks:* needs to be designed generally, and may need documentation and adaptation.
