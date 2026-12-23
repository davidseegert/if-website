---
title: Built-in Commands
weight: 70
keywords:
  - built-in commands
  - default commands
  - hardcoded
  - look
  - inventory
  - examine
  - save
  - load
  - reset
  - quit
  - meta commands
  - commands.if
  - debug commands
---

# Built-in Commands

Players expect certain everyday actions to work in any text adventure: looking around again, checking their inventory, saving progress, resetting, or quitting. Most actions in your story are custom commands you write yourself (like `! open`, `! talk`, or `! north`), and if-lang handles these common meta-commands without locking you into hardcoded English text. A couple of shortcuts work automatically out of the box, while standard verbs like `look`, `inventory`, `save`, `load`, `reset`, and `quit` are one-line script words you add to `data/commands.if` so you control the wording, language, and rules.

## 1. Hardcoded Player Behaviors

These work automatically without adding anything to `data/commands.if`:

| Input | Behavior |
| :--- | :--- |
| `<object>` (single word) | Typing the name of an object in the room or inventory prints its top-level description (unless overridden by a command). |
| `room` | Prints `_message_current_room` from `config.if` (for example `"ROOM: $_room .. ."` → `ROOM: #kitchen.`). Silent when that key is unset. |

*(In multiplayer MUD mode, the parser automatically handles `say`, `'` / `do`, and `@player` whispers. `give`, `online`, and account commands are script words (`mud_give`, `mud_online`, etc.) that your game exposes as normal `!` commands—see [MUD Commands]({{< ref "docs/deployment/mud-commands.md" >}}).)*

## 2. Standard Commands (`data/commands.if`)

Commands like `look`, `inventory`, `save`, `load`, `reset`, and `quit` are **not** forced onto your game automatically—that way you stay in complete control of the exact wording, language, or whether saving is allowed.

When you run `./if --new`, the starter `commands.if` defines `! look`. To give players the full standard set, add these lines to `data/commands.if`:

```text
! look
    : look

! inventory
! i
! inv
    : player_inventory_print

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

## 3. Developer `--debug` Commands

When you compile with `-tags dev` and launch with `--debug` (such as `./if --debug`), the engine also enables private testing commands prefixed with `_`:

| Command | Description |
| :--- | :--- |
| `_save [slot]` | Saves the current state to a named slot (or default). |
| `_load <slot>` | Loads a saved slot. |
| `_reset` | Resets the game back to the initial state. |
| `_inventory` | Displays the player's inventory. |
| `_stack` | Prints the current Forth stack contents. |
| `_log [full\|misses\|inputs\|off] [name]` | Shows logging status, starts/switches session logging in `log/`, or stops logging. |
| `_note <text>` | Appends a playtester note to the active session log. |

These `_` developer commands are completely stripped from production builds (when `-tags dev` is omitted). See [Build Flags & Release Modes]({{< ref "docs/deployment/build-flags.md" >}}).
