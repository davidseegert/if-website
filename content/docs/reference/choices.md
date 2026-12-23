---
title: Multiple Choice Input
weight: 130
keywords:
  - multiple choice
  - choices
  - menu
  - prompt
  - options
  - selection
  - numbered choices
  - input
  - dialog
  - conversation
  - choice buttons
  - typed input
  - range
---

# Multiple Choice Input (`>`)

Parser adventures work well when players explore freely, yet typing commands sometimes gets in the way. During a conversation with a suspect, a tough story choice, or a keypad puzzle, giving players a short list of options keeps things moving instead of making them guess exact phrasing. The **`>`** prefix puts numbered menus straight into any `.if` script and waits until the player picks a valid option (or enters a typed value like a number or character name). Menus work both in the terminal and as clickable buttons in the web player.

## Basic Syntax

```text
> What do you want to do?
    1 Nothing
        You stand completely still.
    2 Run
        : goto #hallway
    3 Hide
        You duck behind the heavy velvet curtain.
```

### How It Works

1. **Prompt line (`> [Prompt]`):** Prints the optional question (`What do you want to do?`).
2. **Option lines:** Indented directly under `>`. Each option starts with a key (`1`, `2`, `3`, any single-word key such as `a` or `open_door`, `0` for auto-numbering, or `0.<id>` for auto-numbering with a hidden stable value) followed by its label (`Nothing`, `Run`, `Hide`).
3. **Action blocks:** Indented under each option; only the chosen option's block runs.
4. **Validation loop:** If the player enters anything that does not match a visible option, the menu asks again until a valid choice is made.

## Ways Players Can Pick an Option

Players can select an option by typing any of:

* The option number/key (`1`, `2`, `3`, or a custom single-word key like `a`)
* The hidden value ID (`open_door`, `bribe` — case-insensitive, when authored with `0.<id>`)
* The full option text (`1 Nothing`)
* The option label (`Nothing`, `Run`, `Hide`—case-insensitive)

## Conditional Options, Auto-Numbering (`0`), & Stable Values (`0.<id>`)

You can hide options dynamically by putting `? <condition>` at the end of the option line. Use key **`0`** instead of `1`, `2`, `3` so the engine numbers only the visible options sequentially (`1, 2, ...`).

To attach a hidden, stable identifier alongside dynamic numbering—useful for `/api/choices` frontends, automation, and walkthroughs where option numbers shift—write **`0.<id>`** (where `<id>` starts with a letter or `_` and uses letters, digits, `_`, or `-`):

```text
@ guard
    A sleepy guard leans on his halberd.

    ! talk
        > What do you ask the guard?
            0.ask_key Ask about the brass key ? player_has @brass_key
                He squints at the key. "Try the old cellar door."
            0.bribe Bribe him (5 gold) ? >= $gold 5
                : set $gold - $gold 5
                He pockets the coins and looks the other way.
            0 Leave
                You step back quietly.
```

* When printed, `0.ask_key Ask about the brass key` displays as `1 Ask about the brass key` (`ask_key` is hidden).
* Players, tests, and web clients can answer with the visible number (`1`), the hidden value (`ask_key`), the full line (`1 Ask about the brass key`), or the label (`Ask about the brass key`).
* In `/api/choices` and JS/WASM `onChoices` callbacks, each option carries both `key` (the displayed key, e.g. `"1"`) and `value` (`"ask_key"` if authored with `0.<id>`, otherwise the effective `key` such as `"2"`).
* Purely numeric decimal keys like `0.5` stay literal fixed keys and are not treated as auto-numbered `0.<id>` options.
* If all options in a `>` block evaluate to `false` (zero visible options), the entire choice block is skipped cleanly.
* Option conditions are evaluated on a fresh stack (like `?` lines), so keep state in `&`/`$` variables.
* Running `: break`, `: continue`, or `: return` inside a chosen option propagates out to the enclosing loop, command, or custom word.

## Typed Input Prompts (`> <type$var[:min..max]>`)

`>` also handles direct typed input into a variable using the same `<type$var>` / `<type&var>` placeholder syntax as `!` commands — pausing cleanly between turns with plain-text `$_wait` state in the save file:

```text
> <text$name> What is your name?
> <word&cmd> Enter a keyword:
> <number&n> Enter any integer:
> <number&n:10..20> Pick a number from 10 to 20:
> <float&bet:0.5..$gold> How much do you bet?
> <password&pw> Password:
> <object&target> Choose an item:
```

* **Variable scoping:** Use `$var` / `$$var` to store persistently or `&var` for a temporary variable.
* **Optional ranges (`:min..max`):** For `<number>` and `<float>`, bounds are optional (and can be one-sided like `:1..` or `:..100`, or reference `$var`/`&var`). Invalid input keeps waiting until a valid value is entered.
* **Passwords (`<password>`):** Input is masked in MUD/web clients (`<# password_mode #>`), never written to session logs, and pre-hashed with SHA-512. MUD account words then store it using PBKDF2-HMAC-SHA256 with a unique random salt per player (`_salt`/`_hash` in the user's account file).
* **Inline prompt:** Any text after `<...>` is printed as the prompt; omit it if you don't need prompt text.

## Web & Choice Button Integration

In web deployments (Web Server, MUD Web Client, and WASM), the engine automatically exposes active choices over `/api/choices` and wraps choice lines in `<# choice #>` / `<# /choice #>` engine tags while `_tags` is enabled (`$ _tags true`, the default), so the browser renders **clickable choice buttons** in addition to keyboard input. Set `$ _tags false` (or `--tags=false`) to suppress all output tags.
