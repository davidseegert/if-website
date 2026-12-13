---
title: Commands
weight: 60
---

# Commands

Imagine you are directing a play and the player is the lead actor. You need to decide which actions the actor can perform in each scene—can they `"open"` a door, `"talk"` to a merchant, or `"buy"` a potion? In IF, those actions are defined as **Commands**.

Commands are defined using the **`!`** prefix. For hardcoded engine commands and standard starter commands, see [Built-in Commands]({{< ref "docs/reference/built-in-commands.md" >}}).

## Where Commands Live (Priority Order)

When the player enters a command, the engine searches for a match in this order:

1. **Objects in the current room** (including objects dynamically moved in via `object_move`)
2. **Objects in the player's inventory**
3. **Room-specific commands** (top level of the current room `.if` file)
4. **Global commands** (`data/commands.if` and `data/commands/*.if`)

### Global Commands (`data/commands.if` / `data/commands/`)

Available everywhere in the game:

```text
! look
    : look

! inventory
! i
    : player_inventory
```

*(You can stack multiple `!` lines above one indented body so all of them share the same action.)*

### Room-Specific Commands

Available only while the player is in that room:

```text
! north
    : goto #kitchen
```

### Object-Specific Commands

Defined inside an `@` object block; available whenever the object is in the room or in the player's inventory:

```text
@ key
    ! take
        : player_take @key
        You pick up the key.
```

## Bag-of-Words Matching

The command parser matches words in **any order** and ignores extra filler words unless a placeholder captures them. For example, `! open` on `@ drawer` matches:

* `open drawer`
* `drawer open`
* `open the drawer`

Each input word can be spent **only once** across the whole match. The words
that matched the object (its mandatory and optional names) are consumed first;
the command pattern then matches against the remaining words. So with a
`Polly` object that has both `! ask polly` and `! ask banana` handlers,
`ask polly about banana` fires the banana handler — the typed `polly` was
already spent identifying the object. The polly-topic handler only fires when
the player genuinely types the word twice: `ask polly about polly`. The same
rule applies inside a single pattern: `! double double` does not match the
input `double`. This pooling is implemented identically in the Go engine and
in every compiled runtime (C, JS, Z-machine, Glulx) — see conformance case
`14_parrot_word_once`.

## Object References in Patterns

A command pattern can name a specific object with `@name` or `#room@name`. The token expands to every stacked `@` name of that object, so one command covers all of its aliases:

```text
@ regenschirm
@ brolly, black
    A sturdy umbrella.

! take @regenschirm
    : player_take @regenschirm
    You take the umbrella.
```

Both `take regenschirm` and `take brolly` fire the same handler.

* `@name` uses the first definition found: the current room, then `objects/`, then other rooms.
* `#room@name` looks only in that room (`#attic@chest`).
* This is **name expansion**, not object binding. The referenced object does not need to be present, and optional words (`@ brolly, black`) stay ordinary optional names. Use `<object$var>` when you want whichever accessible object the player names.
* Use these references from room/global commands, or to a different object. A command already inside `@ name` covers all of that object's names without a reference (its name is already spent identifying it).

Works identically in the Go engine and all compiled runtimes (conformance case `21_object_ref_commands`).

## Command Placeholders

Commands can capture dynamic values from what the player typed into temporary variables that exist for that command's execution:

* `<number$varname>` — Captures a numeric value.
* `<word$varname>` — Captures a single non-numeric word.
* `<object$varname>` — Matches an accessible object (in the room or inventory, picking the highest match score) and binds `@obj`.
* `<text$varname>` — Captures all remaining unused input words joined with spaces (requires at least 1 word).

### Example

```text
! buy <number$amount> <word$item>
    You bought $amount $item .. .

! tell <object$target> <text$msg>
    You tell $target .. : "$msg"
```

When the player types `buy 3 potions`:

1. The engine matches `! buy <number$amount> <word$item>`.
2. `$amount` is temporarily set to `3`.
3. `$item` is temporarily set to `potions`.
4. The body prints: `You bought 3 potions.`

*(Notice `..` before `:` and `.` so punctuation attaches cleanly right next to `$item` and `$target` without an extra space!)*

### Placeholder Rules

* Placeholders work alongside the bag-of-words parser (order-independent for `<number$...>`, `<word$...>`, and `<object$...>`).
* `<text$...>` consumes all remaining unmatched words after the other elements and fails to match if nothing is left.
* Captured variables are temporary and live only for the duration of that command.

## Internal Hooks (`! _...`)

Commands whose name starts with an underscore `_`—such as `! _enter` and `! _exit`—are internal lifecycle hooks and can **never** be triggered directly by player input. See [Rooms]({{< ref "docs/reference/rooms.md" >}}).

## See Also

* [Built-in Commands]({{< ref "docs/reference/built-in-commands.md" >}}) — Hardcoded commands, starter `commands.if` setup, and `--debug` shortcuts.
* [Aliases]({{< ref "docs/reference/aliases.md" >}}) — Define word synonyms across your whole game.
* [Scripting Words]({{< ref "docs/reference/words.md" >}}) — Built-in words like `player_take`, `player_drop`, `player_has`, and `goto`.
