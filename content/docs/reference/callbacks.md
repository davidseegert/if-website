---
title: Callbacks
weight: 150
---

# Callbacks

Sometimes you want something to happen *automatically* without the player typing a special command—perhaps poison ticks down every turn, a lantern loses oil, or a global turn counter increments after each move.

**Callbacks** are optional `.if` scripts stored in `data/callbacks/` that run automatically at fixed moments in the game loop.

---

## How Callbacks Work

Whenever the engine reaches one of the hook points below, it checks if `data/callbacks/<callback_name>.if` exists. If it does, that script runs automatically; if not, nothing happens.

---

## Game-Loop Execution Order

Each turn follows this exact sequence:

1. **`beforeInput.if`** — Runs right before the engine waits for player input.
2. *(Player types a command and presses Enter)*
3. **`afterInput.if`** — Runs immediately after input arrives, before any output or command matching.
4. **`beforeOutput.if`** — Runs before the room description is reprinted and before command matching.
5. *(Room prints and engine matches the player's command)*
6. **`beforeKnownCommand.if`** / **`beforeUnknownCommand.if`** — Runs right before the matched command runs (or right before the unknown-command message).
7. *(Matched command executes, or unknown-command message prints)*
8. **`afterKnownCommand.if`** / **`afterUnknownCommand.if`** — Runs immediately after the command or unknown-command message finishes.
9. **`afterOutput.if`** — Runs at the very end of the turn, right before temporary `&` variables are cleared.

---

## Startup Callback (`onLoad.if`)

* **`onLoad.if`**: Runs once when a new game starts, after `reset`, or when loading a saved game. Useful for initializing or refreshing global setup logic.

```text
' data/callbacks/onLoad.if
' Runs in global scope when the game starts or loads
: set $session_started true
```

---

## Examples

*(Remember to declare persistent global variables like `$turn_count` and `$has_poison` in `data/variables.if` first!)*

### Turn Counter (`data/callbacks/afterInput.if`)

```text
: set $turn_count + 1 $turn_count
```

### Poison Status Effect (`data/callbacks/afterOutput.if`)

```text
? = $has_poison true
    : set $health - 1 $health
    You take 1 damage from poison!
```
