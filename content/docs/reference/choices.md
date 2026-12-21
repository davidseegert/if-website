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

Sometimes you want to pause the story and offer the player a numbered menu of options—for example, during an NPC conversation, a branching dilemma, or a keypad puzzle—rather than making them guess a verb.

The **`>`** prefix displays a multiple-choice prompt and keeps prompting until the player picks a valid option.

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
2. **Option lines:** Indented directly under `>`. Each option starts with a key (`1`, `2`, `3`, or `0` for auto-numbering) followed by its label (`Nothing`, `Run`, `Hide`).
3. **Action blocks:** Indented under each option; only the chosen option's block runs.
4. **Validation loop:** If the player enters anything that does not match a visible option, the menu asks again until a valid choice is made.

## Ways Players Can Pick an Option

Players can select an option by typing any of:

* The option number/key (`1`, `2`, `3`)
* The full option text (`1 Nothing`)
* The option label (`Nothing`, `Run`, `Hide`—case-insensitive)

## Conditional Options & Auto-Numbering (`0`)

You can hide options dynamically by putting `? <condition>` at the end of the option line. Use key **`0`** instead of `1`, `2`, `3` so the engine numbers only the visible options sequentially (`1, 2, ...`):

```text
@ guard
    A sleepy guard leans on his halberd.

    ! talk
        > What do you ask the guard?
            0 Ask about the brass key ? player_has @brass_key
                He squints at the key. "Try the old cellar door."
            0 Bribe him (5 gold) ? >= $gold 5
                : set $gold - 5 $gold
                He pockets the coins and looks the other way.
            0 Leave
                You step back quietly.
```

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
