---
title: Variables
weight: 90
keywords:
  - variables
  - variable
  - state
  - persistent variables
  - temporary variables
  - global variables
  - scope
  - set
  - get
  - interpolation
  - data types
  - display name
  - bubble-up
---

# Variables

A good story remembers what happened earlier. Did the player unlock the chest? How many coins are left in their pouch? Is the guard asleep or suspicious? To store and update changing facts like these, if-lang uses **Variables**. Think of a variable as a labeled box: you can put a value inside (such as `100` in a box called `gold`), read what is inside whenever you need it, or swap in a new value as the story unfolds. Persistent **`$`** variables travel with the player's savegame, while temporary **`&`** variables work as scratchpads for a single turn. Both can live globally, on a room, or on an individual object.

## Data Types

Variables can store three kinds of values:

* **Numbers** (integers or decimals): `42`, `-5`, `3.5`
* **Strings** (double-quoted text): `"Hello World"`, `"open"`
* **Booleans** (unquoted `true` or `false`): `true`, `false`

## Persistent Variables (`$`) vs. Temporary Variables (`&`)

if-lang gives you two kinds of variables:

| Prefix | Lifetime | Saved to Disk? | Typical Uses |
| :--- | :--- | :--- | :--- |
| `$var` | Persistent across turns and save/load (per-player in MUD) | **Yes** (`save/<game>/_current.if` or `<user>.if`) | Health, gold, personal quest flags |
| `$*` (decl) | Shared across all players in MUD mode (degrades to `$` in single-player) | **Yes** (`save/<game>/_world/...`) | Shared gates, switches, world day, shared stock counts |
| `&var` | Single interaction cycle (one turn) | **No** (in-memory only) | Temporary calculations, dice rolls, turn scratchpad |

### Shared World Variables (`$*`)

Prefix a declaration with `$*` (at top level of `data/variables.if`, a room, or an object) to make that variable **shared across all players in MUD mode**:

```text
' In data/rooms/courtyard.if
$* gate_open false
$* torch_stock 5

! pull lever
    : set $gate_open true
```

* **Reference normally:** Read, write, and interpolate shared variables with plain `$gate_open`, `$$world_day`, `#courtyard$gate_open`, `@chest$gold`, or `<word$winner>` — `$*` is only written at the declaration.
* **Single-player & compiled targets:** Outside MUD mode (`if-cli`, Web/WASM, C89, ES5 JS, Z-Machine, Glulx), `$*` behaves identically to `$` so one story runs unchanged everywhere.
* **Rules:** Reserved `$_*` system variables cannot be declared `$*`; `$*` cannot appear inside `!` command bodies; and `: unset $gate_open` removes the shared override for everyone. In MUD mode, unauthenticated sessions may read shared variables but cannot modify them.

### Defining Variables

Define a starting value with `$ name value` (persistent) or `& name value` (temporary):

```text
' In data/variables.if (global defaults)
$ gold 100
$ player_name "Alice"
$ has_torch false
```

You can also define variables inside a **room** or inside an **object**:

```text
' In data/rooms/chamber.if
$ visited false

? = $visited false
    This is printed only on your first visit.
    : set $visited true

@ button
    $ pushed 0

    ! push
        : set $pushed + 1 $pushed
        You pushed this button $pushed times.
```

## Reading and Changing Variables (`set` and `get`)

### Changing a Variable with `: set`

Use `: set` with the **variable first** and the **new value second** (because script lines evaluate right to left):

```text
: set $gold 50
: set $player_name "Bob"
: set $gold + 10 $gold
: set &roll random 1 6
```

Persistent variables (`$var`) must be declared with `$` (or inherited from a `< parent` / `_object` template) before calling `: set`; attempting to `: set` an undeclared persistent variable produces a runtime error. Temporary variables (`&temp`) may be created directly with `: set &temp <value>`.

### Printing Variables in Plain Text

To display a variable inside regular story text, write it as a space-separated word:

```text
You currently have $gold gold coins.
```

If punctuation immediately follows the variable, put `..` between the variable and the punctuation so the variable token stays intact:

```text
You pushed the button $pushed .. !
```

### Reading Variables onto the Stack (`: get` or direct reference)

On script lines (`:` or `;`), words like `=`, `+`, `print`, and `set` automatically resolve `$var` and `&var`. You can also push a variable's value explicitly with `get`:

```text
: print $gold
: print get $gold
```

*(If an undefined variable is looked up, the engine reports a missing variable error—so always declare variables before reading them.)*

## Display Names (`$ _name`)

Rooms and objects may declare an optional player-facing label with `$ _name "..."`:

```text
$ _name "Der Dorfplatz von Rabental"
```

When unset or empty, the humanized canonical identifier is used (`@silver_key` → `silver key`, `#dorfplatz` → `dorfplatz`). Object names inherit through `< parent` (and the implicit `_object` fallback when defined). Use `$_name`, `$_room_name`, `$_object_name`, or explicit `@obj$_name` / `#room$_name` in text; display-name metadata is never written to save state and does not affect matching or variable lookup. See [Objects]({{< ref "docs/reference/objects.md" >}}) and [System Variables]({{< ref "docs/reference/system-variables.md" >}}).

## Variable Scopes & Resolution

Persistent variables can live in three places: **Object**, **Room**, or **Global** (`data/variables.if` / `data/config.if`).

### 1. Bubble-Up Lookup (`$variable`)

When you read a plain `$variable`, the engine checks from innermost scope outward, walking any `< parent` inheritance chain on an object (ending with the implicit `_object` fallback if `@ _object` is defined) before falling back to the room or global scope:

1. Active command placeholder (`<word$var>`, etc.) or `%var` loop variable (reads only)
2. Current **local object** (`#room@obj$var`), then its `< parent` template chain (`@Parent$var` → `@GrandParent$var` → ... → `@_object$var`)
3. Current **room** (`#room$var`)
4. Current **global object** (`@obj$var`), then its `< parent` template chain (ending with `_object`)
5. **Global scope** (`data/variables.if` or `data/config.if`)

When updating with `: set $var <value>`:

* If `$var` is already defined on the active object, that object's copy is updated.
* If `$var` is inherited from a `< parent` template or the implicit `_object` fallback (and not yet overridden on the child), `: set` performs **copy-on-write** onto the child object—never mutating the shared parent template or sibling instances.
* Otherwise, `: set` bubbles up to update the room or global variable if defined there.
* If `$var` is not declared (or inherited) in any enclosing scope, `: set` reports an error and does not create it. (Temporary `&var` variables can still be created on the fly with `: set &var <value>`.)

```text
' data/variables.if
$ label "GLOBAL"

' data/rooms/kitchen.if
$ label "ROOM"
Room says: $label

@ box
    $ label "OBJECT"
    ! examine
        Box says: $label
```

* Outside `@ box`, `$label` prints `"ROOM"` (room shadows global).
* Inside `@ box`, `$label` prints `"OBJECT"` (object shadows room).

### 2. Explicit Global (`$$variable`)

When a room or object declares its own local variable with the same name as a global variable, use `$$variable` to bypass the local shadow and read or write the global variable directly:

```text
' Inside a room that also has its own $ score
Show room score: $score
Show global score: $$score
: set $$score + 10 $$score
```

### 3. Explicit Room (`#room$variable`)

Read or change a variable belonging to a specific room from anywhere in the game:

```text
Kitchen temperature: #kitchen$temperature
: set #kitchen$temperature "warm"
```

### 4. Explicit Object (`@obj$variable`, `@@obj$variable`, `#room@obj$variable`)

* **`@obj$var`**: Accesses `$var` on an object (checks current room's `obj` and its `< parent` chain first, then `data/objects/` and its `< parent` chain; both end with the implicit `_object` fallback when defined). Writes target the local object if present in the current room, otherwise the global object (copy-on-write for inherited variables).
* **`@@obj$var`**: Explicitly accesses `$var` on a global object in `data/objects/` (walking its `< parent` chain on reads, ending at `_object`). Writing to a parent template via `@@parent$var` is immediately visible to unmodified children.
* **`#room@obj$var`**: Explicitly accesses `$var` on an object in a specific room (walking its `< parent` chain on reads, ending at `_object`).

```text
? = @drawer$status "open"
    The drawer is open!
```

## Temporary Variables (`&var`) Lifecycle

Temporary variables reset automatically every turn:

1. The player submits input.
2. Room-level and object-level `&` definitions are seeded with their starting values.
3. Commands and scripts read or modify `&` variables in memory.
4. At the end of the turn, all `&` variables are cleared.

{{< alert type="note" >}}
Temporary variables defined at **room or object level** reset to their initial value at the start of every turn. Temporary variables defined **inside a command** exist only during that command's execution.
{{< /alert >}}

## Loop Variables (`%var`)

Iterator loops create a loop variable accessed with `$`:

```text
%i 1..3
    Step $i
```

{{< alert type="note" >}}
A loop variable **shadows** any regular `$var` with the same name for the duration of the loop.
{{< /alert >}}

## Summary Table

| Syntax | Scope | Resolution Order | Persisted? |
| :--- | :--- | :--- | :--- |
| `$var` | Bubble-up | Placeholder/Loop → Object (+ parents) → Room → Global (+ parents) | Yes |
| `$$var` | Global only | `variables.if` / `config.if` | Yes |
| `#room$var` | Specific room | Room `room` | Yes |
| `@obj$var` | Specific object | Current room's `obj` (+ parents) → `objects/obj.if` (+ parents) | Yes |
| `@@obj$var` | Global object | `data/objects/` (+ parents on read) | Yes |
| `#room@obj$var` | Object in room | Object `obj` inside room `room` (+ parents on read) | Yes |
| `&var` | Temporary | In-memory (resets each turn) | No |
