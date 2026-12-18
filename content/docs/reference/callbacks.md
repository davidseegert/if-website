---
title: Callbacks
weight: 150
keywords:
  - callbacks
  - callback
  - hooks
  - hook
  - events
  - lifecycle
  - _load
  - startup
  - turn loop
  - game loop
  - automatic
  - timers
  - words
---

# Callbacks

Sometimes you want something to happen *automatically* without the player typing a special command—perhaps poison ticks down every turn, a lantern loses oil, or a global turn counter increments after each move.

**Callbacks** are optional `^` lifecycle hook definitions placed in `data/words.if` and/or `data/words/*.if` that run automatically at fixed moments in the game loop.

## How Callbacks Work

Define any of the leading-underscore hook names below using `^ _<hook_name>` in `data/words.if` or any `.if` file inside `data/words/`. Filenames inside `data/words/` are purely organizational (for example, `data/words/_load.if` or `data/words/_hooks.if`).

Like room lifecycle hooks (`^ _enter` and `^ _exit`), global callbacks are **engine-only** and cannot be called directly from scripts (`: _load` or `~_load`). Put reusable logic in a normal `^` word and call it from the hook if you also need to run it manually.

## Game-Loop Execution Order

Each turn follows this exact sequence:

1. **`^ _before_input`** — Runs right before the engine waits for player input.
2. *(Player types a command and presses Enter)*
3. **`^ _after_input`** — Runs immediately after input arrives, before any output or command matching.
4. **`^ _before_output`** — Runs before the room description is reprinted and before command matching.
5. *(Room prints and engine matches the player's command)*
6. **`^ _before_known_command`** / **`^ _before_unknown_command`** — Runs right before the matched command runs (or right before the unknown-command message).
7. *(Matched command executes, or unknown-command message prints)*
8. **`^ _after_known_command`** / **`^ _after_unknown_command`** — Runs immediately after the command or unknown-command message finishes.
9. **`^ _after_output`** — Runs at the very end of the turn, right before temporary `&` variables are cleared.

## Startup Callback (`^ _load`)

* **`^ _load`**: Runs once when a new game starts, after `reset`, or when loading a saved game. Useful for initializing or refreshing global setup logic.

```text
' data/words/_load.if
^ _load
    ' Runs in global scope when the game starts or loads
    : set $session_started true
```

## Examples

*(Remember to declare persistent global variables like `$turn_count` and `$has_poison` in `data/variables.if` first!)*

```text
' data/words/_hooks.if
^ _after_input
    : set $turn_count + 1 $turn_count

^ _after_output
    ? = $has_poison true
        : set $health - 1 $health
        You take 1 damage from poison!
```
