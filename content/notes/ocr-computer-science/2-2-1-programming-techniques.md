<!-- written: Claude (an AI), from the OCR H446 specification -->

# Programming techniques

## Programming constructs
- **Sequence:** instructions run in order.
- **Selection (branching):** `IF / ELSEIF / ELSE` and `SWITCH / CASE`.
- **Iteration:** **count-controlled** (`FOR`), **condition-controlled** (`WHILE` tests *before* each loop and may never run; `REPEAT ... UNTIL` tests *after* so it runs at least once).
Be able to read, create and trace code using these, alone and combined, using a trace table.

## Recursion
A subroutine that **calls itself** on a smaller version of the problem. It needs:
- a **base case (stopping condition)** that does not recurse, or it never ends (stack overflow);
- a **general case** that moves towards the base case.
```
function factorial(n)
    if n <= 1 then
        return 1
    else
        return n * factorial(n - 1)
    endif
endfunction
```
Each call is put on the **call stack**. *Recursion:* shorter, clearer for things like trees and divide and conquer, but uses more memory and can overflow the stack. *Iteration:* uses less memory and is usually faster, but can be longer to write for recursive structures. Be able to trace recursive functions, and to convert between recursive and iterative versions.

## Global and local variables
- **Local:** declared inside a subroutine, exists only while it runs, and is not visible elsewhere. Uses memory only when needed, prevents accidental changes, and makes code easier to reuse and test.
- **Global:** declared outside, available everywhere and lasts for the whole program. Convenient, but any part can change it, causing hard-to-find bugs, and it takes memory all the time. Prefer local variables, and pass values in as parameters.

## Modularity: functions and procedures
Splitting a program into **modules**. A **procedure** does a job, a **function** does a job and **returns a value**. **Parameters** pass data in.
- **By value:** a *copy* is passed, so the original is not changed. Safer.
- **By reference:** the *address* is passed, so the subroutine changes the original. Allows several values to be changed and avoids copying large data, but risks unintended changes.

## IDE
An integrated development environment gives an **editor** (syntax highlighting, auto-complete), **translator**, **debugger** (breakpoints, stepping, variable watch), **run-time environment**, error diagnostics and often a project manager and version control.

## Object-oriented techniques
Classes, objects, attributes (properties), methods, **public** and **private** members, **encapsulation** with get and set methods, **inheritance** (sub-class from super-class), and **polymorphism**. Be able to interpret **class diagrams**, write class definitions, and decide where an object-oriented approach fits a scenario.
```
class Animal
    private name
    public procedure new(n)
        name = n
    endprocedure
    public function getName()
        return name
    endfunction
endclass
class Dog inherits Animal
    public function speak()
        return "Woof"
    endfunction
endclass
```
