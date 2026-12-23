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

Sometimes time should pass in your game without the player typing a special command. Maybe poison ticks down each turn, a lantern burns through its oil, a patrolling guard moves closer, or a counter tracks how many turns the player has taken. **Callbacks** let you run those automatic events at fixed points in the game loop. They are optional `^` lifecycle hooks placed in `data/words.if` or `data/words/*.if` that run on their own when a game starts, before or after player input, around room descriptions, and when drawing a status line, so you do not have to repeat the same code in every room.

## How Callbacks Work

Define any of the leading-underscore hook names below using `^ _<hook_name>` in `data/words.if` or any `.if` file inside `data/words/`. Filenames inside `data/words/` are purely organizational (for example, `data/words/_load.if` or `data/words/_hooks.if`).

Like room lifecycle hooks (`^ _enter` and `^ _exit`), global callbacks are **engine-only** and cannot be called directly from scripts (`: _load` or `~_load`). Put reusable logic in a normal `^` word and call it from the hook if you also need to run it manually.

## Game-Loop Execution Order

Each turn follows this exact sequence:

1. **`^ _before_input`** — Runs right before the engine waits for player input. Immediately after it, `^ _status` (when enabled/available for the target; C/Go only when `$ _status true`) produces the status line right before the prompt.
2. *(Player types a command and presses Enter)*
3. **`^ _after_input`** — Runs immediately after input arrives, before any output or command matching.
4. **`^ _before_output`** — Runs before the room description is reprinted and before command matching.
5. *(Room prints and engine matches the player's command)*
6. **`^ _before_known_command`** / **`^ _before_unknown_command`** — Runs right before the matched command runs (or right before the unknown-command message).
7. *(Matched command executes, or unknown-command message prints)*
8. **`^ _after_known_command`** / **`^ _after_unknown_command`** — Runs immediately after the command or unknown-command message finishes.
9. **`^ _after_output`** — Runs at the very end of the turn, right before temporary `&` variables are cleared.

## Room Look Callbacks (`^ _before_look` / `^ _after_look`)

These global callbacks wrap every room render ("look" pipeline): initial game start/reset, `goto`, and explicit `look`:

1. `^ _before_look`
2. room body
3. auto-descriptions (`_describe_room_objects` / `_describe_dropped_objects`)
4. `^ _after_look`

If a room body triggers `goto`, the old room's auto-descriptions and `^ _after_look` run before leaving, so `_before_look` / `_after_look` stay paired.

Example: list only objects that were moved/dropped into the current room, using the primitive words:

```text
' data/words/_look.if
^ _after_look
    %item objects_here
        ? object_moved $item
            : object_describe $item
```

## Status Line Callback (`^ _status`)

* **`^ _status`**: Optional hook that produces the game's status line. It runs before each input prompt (after `^ _before_input`), and after `_load`/restore/reset flows via the next prompt. Its text goes to the target's status destination instead of the main transcript:
  * **Z-Machine (`.z5`/`.z8`)** — drawn in a 1-line native upper window.
  * **Glulx (`.ulx`)** — drawn in a 1-row Glk `TextGrid` window above the main window.
  * **ES5 JavaScript** — delivered to the host `onStatus(text)` callback (the bundled web shell renders it in a separate status bar). No config flag is required.
  * **C89 and Go runtime (CLI/Web/WASM/MUD)** — plain-text fallback: only when `config.if` sets `$ _status true`, the callback runs and its output is printed as a regular line before the prompt. If unset or set to anything other than `true`, `^ _status` is skipped entirely and not executed.

```text
' data/config.if
$ _status true

' data/words/_status.if
^ _status
    ROOM: $_room_name .. .  Score: $score
```

Presentation tags such as `<# bold #>` work in `^ _status` like anywhere else. Keep the callback to a single readable line that fits the screen, and do not prompt for input, present choices, or call `save`/`load`/`reset`/`quit` inside it — output length and multi-line behavior are left to the author and target (the engine does not truncate or reject them).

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
        : set $health - $health 1
        You take 1 damage from poison!
```
