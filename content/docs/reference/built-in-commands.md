---
title: Built-in Commands
weight: 70
---

# Built-in Commands

While most commands in your adventure are ones you define yourself (like `! open`, `! talk`, or `! north`), the IF engine handles a few behaviors out of the box and provides one-line Forth words so you can wire up standard meta-commands (`look`, `inventory`, `save`, `load`, `reset`, `quit`) in seconds.

Think of these as two categories: **hardcoded engine behaviors** that always work, and **standard player commands** that you enable in `data/commands.if`.

---

## 1. Hardcoded Player Behaviors

These work automatically without adding anything to `data/commands.if`:

| Input | Behavior |
| :--- | :--- |
| `<object>` (single word) | Typing the name of an object in the room or inventory prints its top-level description (unless overridden by a command). |
| `room` | Prints the current room reference (for example, `Current room is: #kitchen`). |

*(In multiplayer MUD mode, `say`, `'` / `do`, `whisper` / `@player`, `give`, and `online` are also registered automatically—see [MUD Commands]({{< ref "docs/deployment/mud-commands.md" >}}).)*

---

## 2. Standard Commands (`data/commands.if`)

Commands like `look`, `inventory`, `save`, `load`, `reset`, and `quit` are **not** forced onto your game automatically—that way you stay in complete control of the exact wording, language, or whether saving is allowed.

When you run `./if --new`, the starter `commands.if` defines `! look`. To give players the full standard set, add these lines to `data/commands.if`:

```text
! look
    : look

! inventory
! i
! inv
    : player_inventory

! save <word$slot>
    : save $slot
    Game saved to slot: $slot

! save
    : save
    Game saved.

! load <word$slot>
    : load $slot

! reset
    : reset

! quit
    : quit
```

*(Need `examine <object>` to work on every object without writing `! examine` everywhere? You can use `aliases.if` or define `! examine` on your objects or templates in `data/objects/`.)*

---

## 3. Developer `--debug` Commands

When you compile with `-tags dev` and launch with `--debug` (such as `./if --debug`), the engine also enables private testing commands prefixed with `_`:

| Command | Description |
| :--- | :--- |
| `_save [slot]` | Saves the current state to a named slot (or default). |
| `_load <slot>` | Loads a saved slot. |
| `_reset` | Resets the game back to the initial state. |
| `_inventory` | Displays the player's inventory. |
| `_stack` | Prints the current Forth stack contents. |

These `_` developer commands are completely stripped from production builds (when `-tags dev` is omitted). See [Build Flags & Release Modes]({{< ref "docs/deployment/build-flags.md" >}}).
