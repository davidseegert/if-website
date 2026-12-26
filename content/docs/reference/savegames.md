---
title: Savegames
weight: 160
keywords:
  - savegames
  - save
  - load
  - save game
  - savegame
  - bookmark
  - resume
  - persistence
  - storage
  - reset
  - state file
  - current.if
  - debugging save files
---

# Savegames

Players do not always finish an adventure in one sitting, and as an author you will often want to inspect game state when a puzzle acts up. **Savegames** handle both without any manual serialization code. Once you wire up `save`, `load`, and `reset`, the engine automatically stores persistent data (your `$` variables, the player's current room, where moved objects are, and what is in inventory) as plain, readable `.if` text files. Players can bookmark their progress and pick up later, and you can open a save file in any text editor while debugging.

## How Persistence Works

All **persistent** state (`$` variables, current room `$_room`, object locations `$_location`, and inventory counts `$_amount`) is stored as plain, human-readable key-value `.if` text.

In normal production CLI play (including `if-cli` and `if-cli-embedded`), the **active** session state is kept in RAM while the game is running and is discarded when the process exits—it is not rewritten to disk each turn. The active state file `save/<game_dir>/_current.if` is written to disk in dev/debug mode (`if --debug`) and for persistent session commands (`--cmd`, `--session`, `--reset`). Named save slots created with `save` always persist to disk.

*(In-memory **`&` temporary variables** exist only for a single interaction cycle and are **not** saved to disk.)*

### Directory Structure

```text
save/
└── data/                 ' Saves for the default 'data' game folder
    ├── _current.if       ' Active game state (--debug / --cmd / --session)
    └── myslot.if         ' Named save slot written by : save myslot
```

## Enabling Save, Load, and Reset Commands

Because if-lang lets you choose your own player vocabulary, you wire `save`, `load`, and `reset` in `data/commands.if` using the built-in Forth words (`save`, `load`, `reset`):

```text
' In data/commands.if
! save <word$slot>
    : save $slot
    Game saved to slot: $slot

! save
    : save
    Game saved!

! load <word$slot>
    : load $slot

! reset
    : reset
```

*(When running in `--debug` mode during development, `_save`, `_load`, and `_reset` are also available automatically without adding them to `commands.if`.)*

## Example Usage

```text
> save before_boss
Game saved to slot: before_boss

> load before_boss
You stand before the iron gate...
```

* **`: save` (no argument)** writes a timestamped save slot (`save/<game_dir>/<timestamp>.if`) and reports its path.
* **`: save $slot`** copies the active state into `save/<game_dir>/<slot>.if`.
* **`: load $slot`** restores that slot's file as the active state and re-renders the saved room.
* **`: reset`** clears active state and restarts from the starting room (`@_player`'s `$ _location` in `objects/_player.if`, defaulting to `#_main`).

*(Note: When compiling for Z-Machine or Glulx, `save` and `load` use the interpreter's native file save dialog and ignore slot name arguments. In WASM builds, saves are stored in browser `localStorage` under `if:<id>:...`, where `<id>` comes from `$ _id` in `config.if`.)*

## What Gets Saved

* **Current room & active player** (`$_room`, `$_player`)
* **Object locations & inventory** (`@obj$_location`, `@obj$_amount`)
* **All persistent variables** (`$var`, `$$var`, `#room$var`, `@obj$var`)

## Debugging with Save Files

Because active and saved state files are plain text, you can open `save/<game_dir>/_current.if` (written in `--debug` mode or persistent session commands) or any named save slot in a text editor to inspect variable values, check which room an object moved to, or test late-game states directly. During normal production CLI play, run with `--debug` (dev build) when you want `_current.if` persisted for inspection.
