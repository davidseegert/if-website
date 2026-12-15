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
  - on_load
  - startup
  - turn loop
  - game loop
  - automatic
  - timers
  - callbacks.if
---

# Callbacks

Sometimes you want something to happen *automatically* without the player typing a special command—perhaps poison ticks down every turn, a lantern loses oil, or a global turn counter increments after each move.

**Callbacks** are optional `^` hook definitions placed in `data/callbacks.if` and/or `data/callbacks/*.if` that run automatically at fixed moments in the game loop.

## How Callbacks Work

Define any of the `snake_case` hook names below using `^ <hook_name>` in `data/callbacks.if` or any `.if` file inside `data/callbacks/`. Filenames inside `data/callbacks/` are purely organizational.

## Game-Loop Execution Order

Each turn follows this exact sequence:

1. **`^ before_input`** — Runs right before the engine waits for player input.
2. *(Player types a command and presses Enter)*
3. **`^ after_input`** — Runs immediately after input arrives, before any output or command matching.
4. **`^ before_output`** — Runs before the room description is reprinted and before command matching.
5. *(Room prints and engine matches the player's command)*
6. **`^ before_known_command`** / **`^ before_unknown_command`** — Runs right before the matched command runs (or right before the unknown-command message).
7. *(Matched command executes, or unknown-command message prints)*
8. **`^ after_known_command`** / **`^ after_unknown_command`** — Runs immediately after the command or unknown-command message finishes.
9. **`^ after_output`** — Runs at the very end of the turn, right before temporary `&` variables are cleared.

## Startup Callback (`^ on_load`)

* **`^ on_load`**: Runs once when a new game starts, after `reset`, or when loading a saved game. Useful for initializing or refreshing global setup logic.

```text
' data/callbacks.if
^ on_load
    ' Runs in global scope when the game starts or loads
    : set $session_started true
```

## Examples

*(Remember to declare persistent global variables like `$turn_count` and `$has_poison` in `data/variables.if` first!)*

```text
' data/callbacks.if
^ after_input
    : set $turn_count + 1 $turn_count

^ after_output
    ? = $has_poison true
        : set $health - 1 $health
        You take 1 damage from poison!
```
