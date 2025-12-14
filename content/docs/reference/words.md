---
title: Words
---

# Scripting Words

In the Interactive Fiction Engine, "words" are the fundamental units of execution within the scripting language (`.if` files). Every command, operator, or value in a script line is considered a word.

## Execution Model

The scripting engine uses a **stack-based** approach.
*   **Right-to-Left Execution**: Words on a line are executed from **right to left**.
*   **Stack**: Values are pushed onto a stack, and commands pop values from the stack to perform operations.

**Example:**
```
: print + 1 2
```
Execution order:
1.  `2` is pushed to stack.
2.  `1` is pushed to stack.
3.  `+` pops `1` and `2`, adds them, and pushes `3`.
4.  `print` pops `3` and prints it.

## Built-in Words

The engine comes with a set of hardcoded words defined in `scripting.go`:

### Game Control
*   `goto`: Moves the player to a specified room.
    *   Usage: `: goto "roomName"`
    *   Note: The room name is automatically expanded to `rooms/roomName.if` if it's a short name.

### Output
*   `print`: Prints the top value on the stack.
*   `stack`: Prints the current contents of the stack (for debugging).

### Logic & Math
*   `+`: Adds the top two values.
*   `-`: Subtracts the top value from the second-to-top value.
*   `eq`: Checks if top two values are equal (pushes "1" if true, "0" if false).
*   `not`: Inverts the boolean value of the top item ("0" <-> "1").

### Inventory
*   `take`: Adds an item to the inventory.
*   `has`: Checks if the player has an item (pushes "1" or "0").

### Variables
*   `set`: Sets a variable value.
    *   Usage: `: set "$var" "value"`
*   `get`: Gets a variable value.
    *   Usage: `: get "$var"`
*   `add`: Adds a value to a variable.
*   `sub`: Subtracts a value from a variable.
*   `cls`: Clears the stack.

## Custom Words

You can define your own words by creating `.if` files in the `data/words/` directory.
The filename (without extension) becomes the word name.

### Creating a Custom Word

1.  Create a file in `data/words/`. For example, `hello.if`.
2.  Add script content to the file.

**Example (`data/words/hello.if`):**
```
: print "Hello World!"
```

### Usage

You can now use `hello` in any script:
```
: hello
```

### Execution Details

*   When the engine encounters a word that is not a built-in command, it checks `data/words/<word>.if`.
*   If the file exists, its content is interpreted immediately.
*   **Important**: Custom words are interpreted in the current context. They share the same stack as the calling script.

**Example with Arguments:**
If you define `square.if`:
```
: * dup
```
(Assuming `*` and `dup` existed, which they don't yet, but conceptually):
Usage: `: square 5` -> pushes 5, calls square.

**Current Custom Word Example (`data/words/custom_add.if`):**
```
; +
```
Usage: `: custom_add 1 2` -> equivalent to `: + 1 2`.

### Note on Stack Clearing
*   Lines starting with `:` clear the stack before execution.
*   Lines starting with `;` (in custom words) do **not** clear the stack, allowing them to operate on values pushed by the caller.
