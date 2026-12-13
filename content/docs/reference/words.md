---
title: Words
weight: 140
---

# Scripting Words

In IF's scripting lines (`:` and `;`), everything is a **Word**—a number like `5`, a variable like `$gold`, a math operator like `+`, or an action like `goto` or `player_take`.

This page explains how script lines execute on the stack and provides a complete dictionary of every built-in word.

## Execution Model (Right-to-Left Stack)

IF evaluates tokens on a `:` or `;` line **from right to left** using a value stack:

1. Data literals and references (`10`, `"open"`, `$gold`, `@key`, `#kitchen`) are pushed onto the stack.
2. Words (commands and operators) pop the arguments they need from the top of the stack and push any result back onto the stack.

**Example:**
```text
: print + 1 2
```

Step by step (reading right to left):
1. `2` is pushed onto the stack.
2. `1` is pushed on top of `2`.
3. `+` pops `1` and `2`, adds them, and pushes `3`.
4. `print` pops `3` and displays `3`.

{{< alert type="tip" >}}
**Operand Order Cheat Sheet:**
Because tokens are pushed right-to-left, binary operations read almost like normal prefix functions:
* **Assignment (`set`):** Variable **first**, value **second** → `: set $gold 10`, `: set $gold + 5 $gold`
* **Subtraction (`-`):** Left-to-right (`first - second`) → `: print - 10 3` prints `7`; `: set $hp - $hp 1` subtracts `1` from `$hp`.
* **Division & Modulo (`/`, `mod`):** Left-to-right (`first / second`) → `: print / 10 2` prints `5`; `: print mod 10 3` prints `1`.
* **Comparisons (`>`, `<`, `>=`, `<=`):** Left-to-right (`first op second`) → `? >= $gold 5` checks `$gold >= 5`.
{{< /alert >}}

## Built-in Words Reference

### Game Control

| Word | Description | Stack / Argument Order |
| :--- | :--- | :--- |
| `goto` | Moves player to `#room`, running `_exit` / `_enter` hooks and room body. | `<#room>` → (void) |
| `look` | Re-runs the current room body without triggering `_enter` or `_exit`. | (void) → (void) |
| `save` | Saves current game state to the default file or an optional slot name. | `[<slot_name>]` → (void) |
| `load` | Loads saved game state from the specified slot name. | `<slot_name>` → (void) |
| `reset` | Resets the game back to its initial starting state. | (void) → (void) |
| `quit` | Exits the game loop. | (void) → (void) |
| `stack_clear` | Empties the value stack. | (all) → (empty) |
| `break` | Exits the innermost active loop (`%` or `%var`). | (void) → (void) |
| `continue` | Skips to the next iteration of the innermost active loop. | (void) → (void) |
| `return` | Exits the current command, lifecycle hook, or custom word early. | (void) → (void) |

### Stack Operations

| Word | Description | Stack Effect |
| :--- | :--- | :--- |
| `print` | Pops the top value and prints it to output. | `<value>` → (void) |
| `stack` | Prints the current contents of the stack (useful for debugging). | (void) → (void) |
| `stack_size` | Pushes the number of items currently on the stack. | (void) → `<count>` |
| `dup` | Duplicates the top item on the stack. | `<val>` → `<val> <val>` |
| `drop` | Discards the top item on the stack. | `<val>` → (void) |
| `swap` | Swaps the top two items on the stack. | `<a> <b>` → `<b> <a>` |
| `over` | Copies the second item on the stack onto the top. | `<a> <b>` → `<a> <b> <a>` |

### Logic & Math

| Word | Description | Usage / Stack Effect |
| :--- | :--- | :--- |
| `not` | Inverts a boolean (`true` ↔ `false`). | `not <bool>` → `<bool>` |
| `and` | Logical AND of two booleans. | `and <b1> <b2>` → `<bool>` |
| `or` | Logical OR of two booleans. | `or <b1> <b2>` → `<bool>` |
| `and_all` | Logical AND of all booleans currently on the stack. | `and_all <b1>...<bN>` → `<bool>` |
| `or_all` | Logical OR of all booleans currently on the stack. | `or_all <b1>...<bN>` → `<bool>` |
| `and_n` | Pops count `N`, then computes AND of `N` booleans. | `and_n <N> <b1>...<bN>` → `<bool>` |
| `or_n` | Pops count `N`, then computes OR of `N` booleans. | `or_n <N> <b1>...<bN>` → `<bool>` |
| `+` | Adds two numbers. | `+ <n1> <n2>` → `<sum>` |
| `-` | Subtracts second number from first (`n1 - n2`). | `- <minuend> <subtrahend>` → `<diff>` |
| `*` | Multiplies two numbers. | `* <n1> <n2>` → `<product>` |
| `/` | Divides first number by second (`n1 / n2`). | `/ <n1> <n2>` → `<quotient>` |
| `mod` | Remainder (`n1 % n2`). | `mod <n1> <n2>` → `<rem>` |
| `min` | Smaller of two numbers. | `min <n1> <n2>` → `<min>` |
| `max` | Larger of two numbers. | `max <n1> <n2>` → `<max>` |
| `floor` | Largest integer `<= num` (integer no-op on Z-Machine). | `floor <num>` → `<int>` |
| `abs` | Absolute value. | `abs <num>` → `<num>` |
| `=` | Checks if two resolved values are equal. | `= <v1> <v2>` → `<bool>` |
| `!=` | Checks if two resolved values are not equal. | `!= <v1> <v2>` → `<bool>` |
| `>` | Checks `n1 > n2`. | `> <n1> <n2>` → `<bool>` |
| `<` | Checks `n1 < n2`. | `< <n1> <n2>` → `<bool>` |
| `>=` | Checks `n1 >= n2`. | `>= <n1> <n2>` → `<bool>` |
| `<=` | Checks `n1 <= n2`. | `<= <n1> <n2>` → `<bool>` |
| `random` | Random integer between `min` and `max` (inclusive). | `random <min> <max>` → `<int>` |
| `pick` | Pops `N`, then pops `N` values and pushes one at random. | `pick <N> <v1>...<vN>` → `<val>` |

**Examples:**
```text
: set $damage random 1 6
: set $taunt pick 3 "Missed!" "Too slow!" "Nice try!"
: set $counter + 1 $counter
: set $health - $health 5
```

### Strings

| Word | Description | Usage / Stack Effect |
| :--- | :--- | :--- |
| `str_concat` | Joins two values into one string (`s1 + s2`). | `str_concat <s1> <s2>` → `<str>` |
| `str_contains` | Checks whether `haystack` contains `needle`. | `str_contains <haystack> <needle>` → `<bool>` |
| `str_len` | Character (Unicode rune) length of a string. | `str_len <str>` → `<int>` |
| `str_lower` | Converts string to lowercase (ASCII + `ÄÖÜ`). | `str_lower <str>` → `<str>` |
| `str_upper` | Converts string to uppercase (ASCII + `äöü`). | `str_upper <str>` → `<str>` |

**Example:**
```text
? str_contains str_lower $secret "open"
    The password contains "open"!
```

### Variables

| Word | Description | Usage / Stack Effect |
| :--- | :--- | :--- |
| `set` | Stores a value in `$var`, `$$var`, `#room$var`, `@obj$var`, or `&temp`. | `set <$var> <value>` → (void) |
| `get` | Pushes a variable's value onto the stack. | `get <$var>` → `<value>` |

{{< alert type="note" >}}
To increment or decrement a variable, compose `+` or `-` with `set`:
```text
: set $counter + 1 $counter
: set $counter - 1 $counter
```
{{< /alert >}}

### Inventory & Objects

| Word | Description | Usage / Stack Effect |
| :--- | :--- | :--- |
| `player_take` | Adds 1 of `@item` to inventory and sets location to `_inventory`. | `player_take <@item>` → (void) |
| `player_drop` | Removes 1 from inventory and places `@item` in the current room. | `player_drop <@item>` → (void) |
| `player_use` | Consumes 1 of `@item` from inventory (decrements `$_amount`). | `player_use <@item>` → (void) |
| `player_has` | Checks if item is in `_inventory` with `$_amount > 0`, or anywhere inside a carried container (transitive). | `player_has <@item>` → `<bool>` |
| `exists` | True if the reference is defined: a room (`#room`), an object (`@obj`, defined anywhere), or a variable (`$var`, `@obj$var`, `#room$var`, resolving by bubble-up). `&temp` holding a constructed reference string (e.g. `"@pia$price_bread"`) is resolved first — the dynamic-key membership test. | `exists <ref>` → `<bool>` |
| `player_inventory_print` | Prints all carried items: bare name per item, `name (xN)` when amount > 1. Displayed names render `_` as spaces (e.g. `@silver_key` shows as `silver key`). | (void) → (void) |
| `player_inventory` | Pushes refs to all direct inventory items (first on top) for `%var` loops — the default (stack) counterpart of `player_inventory_print`, e.g. `%item player_inventory` with `: player_drop $item` in the body drops everything. | (void) → `<item>...` |
| `object_move` | Moves `@obj` to a `#room`, `#_hidden`, `_inventory`, or inside another object (`@parent`, nesting via the `$_location` parent pointer) and resets `$_amount` to `0`. Moves that would create a cycle are rejected. | `object_move <@obj> <#room\|@parent\|_inventory>` → (void) |
| `object_hide` | Moves `@obj` to `#_hidden` (inaccessible in all rooms). | `object_hide <@obj>` → (void) |
| `object_show` | Moves `@obj` into the **current room**. | `object_show <@obj>` → (void) |
| `object_parent` | Pushes the object's direct parent: `@parent`, `#room`, `_inventory`, or `#_hidden`. State `$_location` wins over the authored `$ _location` default. | `object_parent <@obj>` → `<parent>` |
| `object_inside` | Pushes `true` if the ancestor (object or room) appears anywhere in the object's parent chain. | `object_inside <@obj> <@ancestor\|#room>` → `<bool>` |
| `object_count` | Pushes the number of direct children of `@obj`. | `object_count <@obj>` → `<n>` |
| `object_children_print` | Prints `@obj`'s direct children, one per line (like `player_inventory_print` for containers). Prints the `_message_contents_empty` config text when empty. | `object_children_print <@obj>` → (void) |
| `object_children` | Pushes refs to all direct children (first child on top) for `%var` loops — `%var` pops the whole stack into its snapshot: `%item object_children @chest` with `: player_take $item` in the body takes everything. Pushes nothing when empty. Bare name = stack (default). | `object_children <@obj>` → `<child>...` |

### Interactive Input

| Word | Description | Usage / Stack Effect |
| :--- | :--- | :--- |
| `input` | Waits for a line of text and pushes it as a quoted string. | (void) → `<string>` |
| `input_word` | Keeps prompting until a single word (no spaces) is entered. | (void) → `<word>` |
| `input_number` | Keeps prompting until an integer between `min` and `max` is entered. | `input_number <min> <max>` → `<int>` |
| `input_float` | Keeps prompting until a number between `min` and `max` is entered. | `input_float <min> <max>` → `<float>` |
| `input_password` | Masks input and pushes the salted SHA-512 hash string. | (void) → `<hash>` |

**Example:**
```text
Enter a number from 1 to 10:
: set &guess input_number 1 10
You guessed &guess .. !
```

## Custom Words (`data/words/`)

You can create your own reusable scripting words by adding `.if` files to `data/words/`. The filename (without `.if`) becomes the new word name.

### Simple Custom Word (`data/words/hello.if`)

```text
: print "Hello World!"
```

Call it anywhere with:

```text
: hello
```

### Custom Word with Arguments (`:` vs `;`)

* Lines starting with **`:`** clear the stack before running.
* Lines starting with **`;`** **preserve** the caller's stack so your custom word can consume arguments pushed by the caller!

**Example (`data/words/square.if`):**
```text
; * dup
```

Calling `: print square 5`:
1. `5` is pushed onto the stack.
2. `square` runs `; * dup`: `dup` duplicates `5` (`5 5`), and `*` multiplies them (`25`).
3. `print` pops `25` and displays `25`.
