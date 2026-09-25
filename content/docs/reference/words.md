---
title: Words
---

# Scripting Words

In the IF engine, everything boils down to **Words**. A command is a word. A number is a word. An operator like `+` is a word.

Understanding how the engine reads these words—from right to left, using a stack—is the key to mastering advanced scripting. It's a bit like learning the grammar of a foreign language (like Yoda speak!).

This section dives into the low-level mechanics of how the engine reads and understands your scripts, and provides a reference for all available words.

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
3.  `+` pops `1` and `2`, adds them (`3`), and pushes `3`.
4.  `print` pops `3` and prints it.

## Built-in Words Refrence

Here is the dictionary of magic spells. These are the raw verbs you use to manipulate reality behind the scenes.

### Game Control

| Word | Description | Stack Effect |
| :--- | :--- | :--- |
| **goto** | Moves the player to the specified room. The room script is executed immediately. | `<room_name>` → (void) |
| **look** | Re-runs the script of the current room (prints description, items, etc.). | (void) → (void) |
| **save** | Saves current game state to an optional slot name. | `[<slot_name>]` → (void) |
| **load** | Loads game state from a specified slot name. | `<slot_name>` → (void) |
| **reset** | Resets the game to its initial state. | (void) → (void) |
| **quit** | Exits the game. | (void) → (void) |
| **cls** | Clears the entire stack. | (all) → (empty) |

### Stack Operations

| Word | Description | Stack Effect |
| :--- | :--- | :--- |
| **print** | Prints the value on top of the stack to the output. | `<value>` → (void) |
| **stack** | Prints the entire contents of the stack for debugging. | (void) → (void) |
| **stack_size** | Pushes the number of items currently on the stack. | (void) → `<count>` |

### Logic & Math

| Word | Description | Stack Effect |
| :--- | :--- | :--- |
| **not** | Inverts a boolean value (1 becomes 0, 0 becomes 1). | `<bool>` → `<bool>` |
| **+** | Adds the top two numbers. | `<num1> <num2>` → `<sum>` |
| **-** | Subtracts the first number from the second (`num2 - num1`). | `<num1> <num2>` → `<result>` |
| ***** | Multiplies the top two numbers. | `<num1> <num2>` → `<result>` |
| **/** | Divides the second number by the first (`num2 / num1`). | `<num1> <num2>` → `<result>` |
| **=** | Checks if two values are equal. Pushes 1 (true) or 0 (false). | `<val1> <val2>` → `<bool>` |
| **!=** | Checks if two values are not equal. Pushes 1 (true) or 0 (false). | `<val1> <val2>` → `<bool>` |
| **>** | Checks if first number is greater than second (`num1 > num2`). | `<num1> <num2>` → `<bool>` |
| **<** | Checks if first number is less than second (`num1 < num2`). | `<num1> <num2>` → `<bool>` |
| **>=** | Checks if first number is greater or equal (`num1 >= num2`). | `<num1> <num2>` → `<bool>` |
| **<=** | Checks if first number is less or equal (`num1 <= num2`). | `<num1> <num2>` → `<bool>` |
| **random** | Generates a random integer between min and max (inclusive). | `<min> <max>` → `<random_int>` |

### Variables

| Word | Description | Stack Effect |
| :--- | :--- | :--- |
| **set** | Sets a variable (`$var` or `&temp`) to a value. | `<value> <key>` → (void) |
| **get** | Gets the value of a variable. Pushes 0 if not found. | `<key>` → `<value>` |

> [!NOTE]
> To increment or decrement a variable, compose `+` or `-` with `set`. For example, to add 1 to `$counter`:
> ```if
> : set + 1 $counter $counter
> ```

### Inventory

| Word | Description | Stack Effect |
| :--- | :--- | :--- |
| **take** | Adds an item to the inventory (or increments count). | `<item>` → (void) |
| **drop** | Removes an item from inventory and drops it in the current room. | `<item>` → (void) |
| **use** | Consumes an item (removes 1 from inventory). | `<item>` → (void) |
| **has** | Checks if player has the item. Pushes 1 (true) or 0 (false). | `<item>` → `<bool>` |
| **display_inventory** | Prints the player's inventory. | (void) → (void) |

### Input 

| Word | Description | Stack Effect |
| :--- | :--- | :--- |
| **input** | Pauses and waits for user input. Pushes the full line entered. | (void) → `<string>` |
| **input_word** | Waits for user input. Keeps prompting until a single word is entered. | (void) → `<word>` |
| **input_number** | Waits for a number between min and max. Keeps prompting until valid. | `<min> <max>` → `<number>` |
| **input_float** | Waits for a float between min and max. Keeps prompting until valid. | `<min> <max>` → `<float>` |
| **input_password** | Waits for input and pushes the hashed version (masked input). | (void) → `<hash>` |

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
