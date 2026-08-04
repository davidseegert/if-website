---
title: Multiple Choice Input
---

# Multiple Choice Input (`>`)

The `>` operator allows you to present a multiple-choice menu to the player and loop continuously until a valid selection is made.

## Basic Syntax

```if
> What do you want to do?
  1 Nothing
    . You stand still.
  2 Run
    : goto hallway
  3 Hide
    . You hide behind the curtain.
```

## How It Works

1. **Prompt Line (`> [Prompt]`)**: Displays the optional prompt message to the user.
2. **Options**: Defined as indented lines directly under the `>` line.
3. **Action Blocks**: Indented script lines under each option define the actions taken when that option is selected.
4. **Validation Loop**: If the player enters an invalid input (anything other than `1`, `2`, `3`, or matching option labels), the menu re-prompts automatically until valid input is given.

## Matching Options

Players can select an option by:
* Option index/number (e.g. `1`, `2`, `3`).
* Full option text (e.g. `1 Nothing`).
* Option description label (e.g. `Nothing`, `Run`, `Hide`).

## Web Client Integration

In web deployments (Single-Player Web Server, MUD Web Client, and WASM), the engine wraps choice option lines in `[[CHOICE_START]]` and `[[CHOICE_END]]` control codes. Web clients automatically detect these tags and render clickable option buttons above the command prompt, allowing players to click options directly or type standard command inputs.

