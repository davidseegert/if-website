---
title: Commands
weight: 60
keywords:
  - commands
  - command
  - verb
  - action
  - parser
  - command patterns
  - placeholders
  - filler words
  - ignore.if
  - matching
  - priority
  - ambiguity
  - object references
  - commands.if
---

# Commands

Imagine you are directing a play and the player is the lead actor. You need to decide which actions the actor can take in each scene: can they `"open"` a locked door, `"talk"` to a suspicious merchant, or `"put"` a coin into a slot? In if-lang, those actions are **Commands**, defined with the **`!`** prefix. Commands connect what a player types in plain English to the logic you write, matching natural word order, ignoring filler words, and capturing nouns, numbers, or free text as placeholders. They can live on objects, inside a room, or globally. For hardcoded engine behaviors and standard starter verbs, see [Built-in Commands]({{< ref "docs/reference/built-in-commands.md" >}}).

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
    : player_inventory_print
```

*(You can stack multiple `!` lines above one indented body so all of them share the same action.)*

### Room-Specific Commands

Available only while the player is in that room:

```text
! north
    : goto #kitchen
```

When multiple commands match an input, the parser selects the **most specific** pattern (most tokens) first. Remaining ties are broken by small bonuses — an **exact** word match beats an alias match, and words appearing **in pattern order** beat the same words out of order — before falling back to earliest definition. The same scoring applies to object commands, room commands, and global commands in every runtime.

### Object-Specific Commands

Defined inside an `@` object block; available whenever the object is in the room or in the player's inventory:

```text
@ key
    ! take
        : player_take @key
        You pick up the key.
```

## Bag-of-Words Matching & Filler Words (`data/ignore.if`)

The command parser matches words in **any order**. Before matching, player input is sanitized: punctuation outside quotes (`,`, `!`, `?`, `;`, `:`, and `.` except inside decimal numbers like `3.14`) is treated as a separator, while apostrophes inside words (`captain's`) and text inside `"..."` quotes are preserved.

By default (when no `data/ignore.if` or `data/ignore/*.if` exists), extra unconsumed words are ignored so `! open` on `@ drawer` matches `open drawer`, `drawer open`, and `open the drawer`.

### Strict Matching with `ignore.if`

If **`data/ignore.if`** (or any `.if` file in **`data/ignore/`**) is present, the parser switches to **strict leftover checking**:

* Only words listed in `ignore.if` / `ignore/*.if` (plus `'` comments and blank lines) may be left unconsumed after matching a command, bare object, or the built-in `room` command.
* If any non-ignored word remains (such as `sea` in `look at sea` when only `! look` is defined), the match is rejected instead of triggering a false positive.
* Words listed in `ignore.if` can still be explicitly required by a pattern (for example, `! put <object$item> in <object$box>` still matches `in`).
* `<word$var>` skips ignored filler words, and `<text$var>` skips leading ignored words while keeping interior filler words intact.
* An empty `ignore.if` enables strict matching with zero allowed filler words.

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

## When Nothing Matches: Diagnostics & Ambiguity

If no command executes, the parser does not immediately give up. It first
classifies near-misses (ignoring words listed in `ignore.if`) and runs the
matching `_message_*` config handler — if that handler is configured. These
messages are executable `.if` text (or `~word` references); see
[System Variables]({{< ref "docs/reference/system-variables.md" >}}). Unset
messages fall through to the next case, ending at `_message_unknown_command`
(silent when unset), all wrapped in `_before_unknown_command` /
`_after_unknown_command`:

| Situation | Example | Message | Sets |
| :--- | :--- | :--- | :--- |
| Object in scope, but it has no such command | `kick duck` when `@duck` only defines `! talk` | `_message_cant_do_that` | `&_command` = leftover words (`kick`), `&_object` = object (`duck`) |
| Verb works on some object somewhere, but the named object is not in scope | `take dragon` when some object defines `! take` | `_message_object_not_found` | `&_command` = verb (`take`), `&_object` = remaining words (`dragon`) |
| Verb works on some object, but no object was named | `take` with no global `! take` | `_message_missing_object` | `&_command` = verb (`take`) |
| Anything else | `quit sea` when `quit` is never an object command | `_message_unknown_command` | — |

Verbs that are never used on any `@` object do **not** trigger the
`_message_object_not_found` / `_message_missing_object` messages.

### Ambiguous Objects

When two **distinct** objects (stacked `@` aliases of one object do not
count) tie for the best score — for an object command or a bare object name —
the parser runs `_message_ambiguous` instead of silently picking the first
match. `&_objects` holds the tied display names (`red key, blue key`) and
`&_command` the matched verb (empty for a bare name). Inside a
`~on_ambiguous` word hook, the `ambiguous_objects` word pushes the tied refs:

```text
' data/config.if
$ _message_ambiguous ~on_ambiguous

' data/words.if
^ on_ambiguous
    Which do you mean: &_objects .. ?
    %key ambiguous_objects
        $key .. ?
```

Exact-match and word-order bonuses run before ambiguity detection, so a
genuinely better match resolves the tie cleanly; only true ties are
ambiguous. See conformance case `25_parser_diagnostics_ambiguity`.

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

## Optional Command Words

A comma in a command header introduces **optional literal words**, using the same comma syntax as object optional adjectives (`@ key, small brass`):

```text
! hang <object$item>, up
    You hang $item.
```

This single handler matches `hang cloak`, `hang cloak up`, and `hang up cloak` (matching is bag-of-words). Each word after the comma is independently optional, so `! greet <word$who>, politely now` also accepts either word alone or both. At most 8 optional words may follow one comma (they expand to at most 256 pattern variants sharing the same body).

Optional words work together with stacked `!` headers, `<...>` placeholders, and `@obj` / `#room@obj` references. A matched optional word counts toward pattern specificity, so `! hang @cloak, up` still beats `! hang <object$item>, up` for `hang cloak up`. When strict matching via `ignore.if` is enabled, an optional word is consumed as part of the match when present; commands without the optional part still match when the player omits it.

For separable verbs that accept a particle in any position, aliases also support split aliases (`hang _ up` — see [Aliases]({{< ref "docs/reference/aliases.md" >}})).

## Command Placeholders

Commands can capture dynamic values from what the player typed into command-scoped (`$var`) or temporary (`&var`) variables:

* `<number$var[:min..max]>` — Captures a numeric value, optionally bounded by an inclusive range (e.g. `<number$amount:1..100>`, `<number&n:1..>`, `<number$bet:1..$gold>`).
* `<float$var[:min..max]>` — Captures a floating-point number with optional `:min..max` range.
* `<word$var>` — Captures a single word.
* `<object$var>` — Matches an accessible object (in the room or inventory, picking the highest match score) and binds `@obj`.
* `<text$var>` — Captures all remaining unused input words joined with spaces (requires at least 1 word).
* `<text>` or `_` — Anonymous remainder placeholder: same matching as `<text$var>`, but discards the captured value (no variable is bound). `_` is shorthand for `<text>` in command headers. Other anonymous placeholders are `<object>`, `<word>`, `<number>`, and `<float>`. Works in optional sections too (e.g. `! hang <object$item>, _` makes the trailing remainder optional).

Use `$var` (command-local) or `&var` (temporary variable) interchangeably in `<...>`. The same `<type$var[:min..max]>` syntax is also used for interactive `>` input prompts (see [Multiple Choice & Input]({{< ref "docs/reference/choices.md" >}})).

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

## Lifecycle Hooks (`^ _...`)

Room lifecycle hooks (`^ _enter` and `^ _exit`) and global game-loop hooks (`^ _load`, `^ _before_input`, etc. in `words.if` / `words/*.if`) are defined with `^` rather than `!`, keeping `!` strictly for player-facing commands. Leading-underscore lifecycle hooks are invoked by the engine and cannot be called directly from scripts. See [Rooms]({{< ref "docs/reference/rooms.md" >}}) and [Callbacks]({{< ref "docs/reference/callbacks.md" >}}).

## See Also

* [Built-in Commands]({{< ref "docs/reference/built-in-commands.md" >}}) — Hardcoded commands, starter `commands.if` setup, and `--debug` shortcuts.
* [Aliases]({{< ref "docs/reference/aliases.md" >}}) — Define word synonyms across your whole game.
* [Scripting Words]({{< ref "docs/reference/words.md" >}}) — Built-in words like `player_take`, `player_drop`, `player_has`, and `goto`.
