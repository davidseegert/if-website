---
title: Words
weight: 140
keywords:
  - words
  - scripting words
  - built-in words
  - stack
  - forth
  - operators
  - math
  - strings
  - functions
  - custom words
  - dynamic dispatch
  - reference
  - dictionary
  - execution model
---

# Scripting Words

Whenever a line in an `.if` script needs to do something behind the scenes (move the player to another room, roll a die, add gold, check inventory, or format text), you use a **`:`** scripting line. Every token on that line is a **Word**: a value like `5` or `$gold`, an operator like `+`, or a built-in action like `goto` or `player_take`. If you have never used a stack-based or Forth-like language before, that is fine: you only need a handful of words to write full puzzles, and you can group reusable steps into your own `^` custom words. This page explains how script lines execute and lists every built-in word.

## Execution Model (Right-to-Left Stack)

if-lang evaluates tokens on a `:` or `;` line **from right to left** using a value stack:

1. Data literals and references (`10`, `"open"`, `$gold`, `@key`, `#kitchen`) are pushed onto the stack.
2. Words (commands and operators) pop the arguments they need from the top of the stack and push any result back onto the stack.

Condition and loop expressions (`?`, `~ <condition>`, `%`, `%var`) use the same right-to-left rules, but **clear the stack before evaluating**: each condition/value expression starts fresh, then its boolean or iterator values are popped. Use `&`/`$` variables to carry values between lines; `:` lines also clear the stack, and `;` lines are the only script lines that preserve it.

### Own-Stack Blocks

Parentheses evaluate a sub-expression on its own fresh stack and splice its leftover results onto the parent stack:

```text
: print + (+ 1 1) (+ 7 4)
```

The right block runs first (`7 + 4 = 11`), then the left block (`1 + 1 = 2`), then `+` produces `13`.

* Blocks can be nested (`(+ (+ 1 2) (+ 3 4))`); `()` is an empty no-op.
* Multiple leftover values are all spliced onto the parent stack (`(dup 5)` leaves two copies of `5`).
* `stack_clear`, `stack_size`, `and_all`, `or_all`, etc. inside a block see only that block’s own frame.
* Parentheses inside quoted strings are literal: `("a(b)")` leaves the single string `"a(b)"`.
* Tokens still evaluate right-to-left (in execution order a source `)` opens the frame and source `(` closes it).
* Blocks are single-line and valid in script/condition expressions (`:`/`;`, `?`/`~`, `%`/`%var`, choice option conditions, `EXPECT`)—not in prose, raw `|` lines, or headers.
* Unmatched parentheses are reported as errors before the line runs. If `return`/`break`/`continue` exits while frames are open, those unfinished frames unwind and restore the enclosing frame (discarding inner values); compute a return value outside the block, e.g. `: return (+ 1 1)`.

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
| `ai` | Sets the runtime AI intent resolution mode (`"off"`, `"fallback"`, or `"always"`). No effect when no `if-ai` resolver is configured. | `<mode>` → (void) |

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
| `time_ms` | Monotonic timestamp in milliseconds (zero point unspecified); subtract two readings to measure elapsed time. Returns `-1` on targets without a clock (Z-machine, Glulx). | `time_ms` → `<number>` |
| `=` | Checks if two resolved values are equal. | `= <v1> <v2>` → `<bool>` |
| `!=` | Checks if two resolved values are not equal. | `!= <v1> <v2>` → `<bool>` |
| `>` | Checks `n1 > n2`. | `> <n1> <n2>` → `<bool>` |
| `<` | Checks `n1 < n2`. | `< <n1> <n2>` → `<bool>` |
| `>=` | Checks `n1 >= n2`. | `>= <n1> <n2>` → `<bool>` |
| `<=` | Checks `n1 <= n2`. | `<= <n1> <n2>` → `<bool>` |
| `random` | Random integer between `min` and `max` (inclusive). | `random <min> <max>` → `<int>` |
| `pick` | Pops `N`, then pops `N` values and pushes one at random. | `pick <N> <v1>...<vN>` → `<val>` |
| `to_number` | Converts a number or numeric string to a number. Invalid values push `ERROR`. Z-machine supports integers only. | `to_number <value>` → `<number\|ERROR>` |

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
| `str_trim` | Strips leading and trailing whitespace. | `str_trim <str>` → `<str>` |
| `str_starts_with` | Checks whether the string starts with the given prefix. | `str_starts_with <str> <prefix>` → `<bool>` |
| `str_ends_with` | Checks whether the string ends with the given suffix. | `str_ends_with <str> <suffix>` → `<bool>` |
| `str_split` | Splits the string on a separator and pushes the pieces, first piece on top, ready for `%part str_split $line ","`. Consecutive separators yield empty pieces; an empty separator pushes the whole string as one piece. | `str_split <str> <sep>` → `<piece1>...<pieceN>` |

**Example:**
```text
? str_contains str_lower $secret "open"
    The password contains "open"!
%part str_split str_trim $line ","
    You entered: $part
```

### Variables

| Word | Description | Usage / Stack Effect |
| :--- | :--- | :--- |
| `set` | Stores a value in `$var`, `$$var`, `#room$var`, `@obj$var`, or `&temp`. | `set <$var> <value>` → (void) |
| `get` | Pushes a variable's value onto the stack. | `get <$var>` → `<value>` |
| `unset` | Removes a stored variable value so the authored default applies again. Runtime-created variables cease to exist (`exists` becomes false); temp variables are deleted immediately. System variables are read-only. | `unset <$var\|&temp>` → (void) |

{{< alert type="note" >}}
To increment or decrement a variable, compose `+` or `-` with `set`:
```text
: set $counter + 1 $counter
: set $counter - $counter 1
```
{{< /alert >}}

### Inventory & Objects

| Word | Description | Usage / Stack Effect |
| :--- | :--- | :--- |
| `player_take` | Adds 1 of `@item` to the active player's inventory and sets location to `$_player`. Rejects taking the active player. | `player_take <@item>` → (void) |
| `player_drop` | Removes 1 from inventory and places `@item` in the current room. Rejects dropping the active player. | `player_drop <@item>` → (void) |
| `player_use` | Consumes 1 of `@item` from inventory (decrements `$_amount`; moves to `#_hidden` when count reaches 0). Rejects using the active player. | `player_use <@item>` → (void) |
| `player_set` | Switches the active player character (`$_player`) to `@actor`, updating `$_room`, `$_player_name`, and inventory context (runs `_exit`/`_enter`/`look` if the room changed). Rejects hidden objects and shared `@*` NPCs controlled by another MUD player. | `player_set <@actor>` → (void) |
| `player_has` | Checks if item is directly inside `$_player` or anywhere inside a carried container (transitive). | `player_has <@item>` → `<bool>` |
| `exists` | True if the reference is defined: a room (`#room`), an object (`@obj`, defined anywhere), a variable (`$var`, `@obj$var`, `#room$var`, resolving by bubble-up), or a word reference (`~word`, `~@obj^word`, `~#room^word`). `&temp` holding a reference is resolved first. | `exists <ref>` → `<bool>` |
| `player_inventory_print` | Prints all carried items: bare name per item, `name (xN)` when amount > 1. Displayed names use the object's `$ _name` (including inherited `< parent`/`_object` names) when set, otherwise `_` is rendered as spaces (e.g. `@silver_key` shows as `silver key`). The header and empty-inventory texts come from `_message_inventory_header` / `_message_inventory_empty`; unset means silent (items still print). | (void) → (void) |
| `room_name` | Pushes the display name of a room reference: authored `$ _name` or humanized room id (no leading `#`). | `room_name <#room>` → `<string>` |
| `object_name` | Pushes the display name of an object reference: authored `$ _name` (including inherited `< parent`/`_object` names) or humanized canonical id. | `object_name <@obj>` → `<string>` |
| `current_room_name` | Pushes the current room's display name (same as `$_room_name`). | `current_room_name` → `<string>` |
| `current_object_name` | Pushes the active object's display name (same as `$_object_name`; empty outside object context). | `current_object_name` → `<string>` |
| `player_inventory` | Pushes refs to all direct inventory items (first on top) for `%var` loops — the default (stack) counterpart of `player_inventory_print`, e.g. `%item player_inventory` with `: player_drop $item` in the body drops everything. | (void) → `<item>...` |
| `ambiguous_objects` | Pushes refs to the objects tied for the most recent ambiguous command (first candidate on top) for `%var` loops; pushes nothing after an unambiguous match. Intended for `~on_ambiguous` hooks, e.g. `%key ambiguous_objects`. | (void) → `<obj>...` |
| `object_move` | Moves `@obj` to a `#room`, `#_hidden`, or inside another object (`@parent`, including `$_player`, nesting via the `$_location` parent pointer) and resets `$_amount` to `0`. Rejects cycles and hiding the active player. | `object_move <@obj> <#room\|@parent>` → (void) |
| `object_hide` | Moves `@obj` to `#_hidden` (inaccessible in all rooms). Rejects hiding the active player. | `object_hide <@obj>` → (void) |
| `object_show` | Moves `@obj` into the **current room**. | `object_show <@obj>` → (void) |
| `object_parent` | Pushes the object's direct parent: `@parent` (including `@_player`), `#room`, or `#_hidden`. State `$_location` wins over the authored `$ _location` default. | `object_parent <@obj>` → `<parent>` |
| `object_holder` | In MUD mode, pushes the canonical lowercase username (`$_mud_user`) holding a unique shared `@*` object (directly or inside a carried `@*` container), or `""` if unheld or outside MUD mode. | `object_holder <@obj>` → `<string>` |
| `object_inside` | Pushes `true` if the ancestor (object or room) appears anywhere in the object's parent chain. | `object_inside <@obj> <@ancestor\|#room>` → `<bool>` |
| `object_count` | Pushes the number of direct children of `@obj`. | `object_count <@obj>` → `<n>` |
| `object_children_print` | Prints `@obj`'s direct children, one per line (like `player_inventory_print` for containers), using display names (`$ _name` or humanized fallback). Prints the `_message_contents_empty` config text when empty; unset means silent. | `object_children_print <@obj>` → (void) |
| `object_children` | Pushes refs to all direct children (first child on top) for `%var` loops — `%var` pops the whole stack into its snapshot: `%item object_children @chest` with `: player_take $item` in the body takes everything. Pushes nothing when empty. Bare name = stack (default). | `object_children <@obj>` → `<child>...` |
| `objects_here` | Pushes refs to every direct occupant of the current room (state-placed, authored `$ _location` default, or room-local home), first on top, sorted by display name. Inventory items, hidden objects, and objects inside containers do not match. Pushes nothing when the room is empty. | `objects_here` → `<obj>...` |
| `object_moved` | Pushes `true` when the object's current direct parent differs from its authored initial location (`$ _location` default, else defining room, else `#_hidden`). Direct-parent only: moving a container does not mark its contents moved. Errors on undefined refs. | `object_moved <@obj>` → `<bool>` |
| `object_describe` | Prints the object's description using the same full section execution as typing the object's name alone, with no visibility/filtering logic of its own. Errors on undefined refs. | `object_describe <@obj>` → (void) |

### Interactive Input

Interactive prompts (`text`, `word`, `number`, `float`, `password`, `object`) use `> <type$var[:min..max]> [prompt]` statements rather than Forth stack words so `:` scripts stay purely synchronous and turn boundaries stay clean. See [Multiple Choice & Input]({{< ref "docs/reference/choices.md" >}}).

**Example:**
```text
> <number&guess:1..10> Enter a number from 1 to 10:
You guessed &guess .. !
```

## Custom Words, References, and Dynamic Dispatch

Define reusable Forth words with `^ name` in:
* **Global scope:** `data/words.if` and `data/words/*.if` (filenames are purely organizational).
* **Room scope:** directly inside a `rooms/<room>.if` file (including `^ _enter` and `^ _exit`).
* **Object scope:** indented inside an `@ object` block (including `objects/*.if` templates, inherited via `< parent` and the implicit `_object` fallback, and overridable by child objects).

Overriding a built-in word or defining duplicate `^ name` entries in the same scope is an error. Room/object words may shadow global `^` words.

### Defining Inputs, Variadic Arguments, and Isolated Word Stack

Declare stack inputs directly on the `^` header using `&var` (any value) or `<type&var>` (`number`, `integer`/`int`, `float`, `string`/`text`, `boolean`/`bool`, `room`, `object`, `word`), optionally followed by a trailing `...` to capture the rest of the caller's stack frame:

```text
' data/words.if
^ heal &amount
    : set $hp + $hp &amount

^ sub_pair <number&a> <number&b>
    : - &a &b

^ double &n
    : * 2 &n

^ count_args ...
    & cnt 0
    ; set &cnt stack_size
    : &cnt

^ boost &x ...
    ; + &x
```

* **Right-to-left binding:** Calling `: sub_pair 10 3` pushes `3`, then `10`; `sub_pair` pops `10` into `&a` and `3` into `&b`, returning `7`.
* **Variadic `...` (consume remaining frame):** Ending a `^` header with `...` moves all remaining items (0 or more) from the caller's current stack frame onto the word's stack after popping any fixed leading inputs (`^ count_args 7 8 9` leaves `7`, `8`, `9` on `count_args`'s stack). Variable references in the `...` slice are resolved in the caller's context before binding `&` inputs. Start lines that operate on those items with `;` (not `:`). Note that `?`, `~`, `%`, and `%var` clear the stack before evaluating their expressions, so they cannot inspect received `...` items; use `;` lines for direct stack operations (such as `; set &cnt stack_size` or `; + &x`) and keep any state you need across lines in `&` variables.
* **Temp-variable safety:** Declared `&` input variables save and restore any outer `&` variable of the same name across calls (including recursion and early `return`).
* **Isolated stack:** Fixed-arity custom words start with an empty stack after popping their declared inputs. Inside any word, `:` clears only that word's own stack (never an outer caller's stack), while `;` keeps values across lines inside the word (for multi-value returns or forwarding `...` items). `?`, `~`, `%`, and `%var` also clear the current word stack before evaluating their expressions. Any values left on the word's stack on exit are returned to the caller's stack.

Calling `: print * double 5 3` prints `30` because `double` runs on its own stack and leaves `10` on top of the caller's `3`.

### Calling Custom Words

* Bare `name` or `^name` resolves **Object → `< parent` chain → implicit `_object` → Room → Global**.
* `^^name` explicitly calls a **global** word (bypassing local shadowing).
* `@obj^name`, `#room^name`, `#room@obj^name`, `@@obj^name` call a scoped word directly (temporarily switching context to that object/room).
* On top-level/command lines, **`:`** clears the stack before running while **`;`** preserves it. Condition and loop lines (`?`, `~`, `%`, `%var`) also clear the stack before evaluating their expression. Inside a custom word, `:` clears only the word's own stack frame and `;` accumulates multiple return values.

### Word References and Dynamic Calls

| Word | Description | Usage / Stack Effect |
| :--- | :--- | :--- |
| `call` | Pops a word reference (`~word`, `~@obj^word`, `~#room^word`, or a variable holding one) and executes it, preserving remaining stack items as arguments/returns. | `call <~word>` → `(...)` |
| `word_of` | Resolves `^ name` dynamically on a runtime `@object` (walking `< parent` templates, then the implicit `_object` fallback) or `#room`. Pushes the scoped word reference, or `""` if not defined. | `word_of <@obj\|#room> <~name>` → `<~ref\|"">` |

Prefixing a word with `~` pushes a **Word reference** onto the stack without executing it (`~heal`, `~^^heal`, `~@wirt^on_ask`, `~#krypta^on_tick`):

```text
' Dynamic dispatch to per-NPC ^ on_ask words
! ask <object$person> <text$topic>
    : set &fn word_of $person ~on_ask
    ? exists &fn
        : call &fn $topic
    ~
        No answer.
```
