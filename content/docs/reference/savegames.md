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

Players don't always finish an adventure in one sitting, and authors often want to inspect game state while debugging. **Savegames** let players bookmark their progress and resume later, with zero manual serialization code from you.

## How Persistence Works

All **persistent** state (`$` variables, current room `$_room`, object locations `$_location`, and inventory counts `$_amount`) is stored on disk inside `save/<game_dir>/_current.if` as plain, human-readable text.

*(In-memory **`&` temporary variables** exist only for a single interaction cycle and are **not** saved to disk.)*

### Directory Structure

```text
save/
└── data/                 ' Saves for the default 'data' game folder
    ├── _current.if       ' Active game state
    └── myslot/           ' Named save slot "myslot"
        └── _current.if
```

## Enabling Save, Load, and Reset Commands

Because IF lets you choose your own player vocabulary, you wire `save`, `load`, and `reset` in `data/commands.if` using the built-in Forth words (`save`, `load`, `reset`):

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

* **`: save` (no argument)** writes to the default active save file (`_current.if`).
* **`: save $slot`** copies `_current.if` into `save/<game_dir>/<slot>/_current.if`.
* **`: load $slot`** restores that slot's `_current.if` and re-renders the saved room.
* **`: reset`** clears active state and restarts from the starting room (`rooms/_main.if` or `$_start_room`).

*(Note: When compiling for Z-Machine or Glulx, `save` and `load` use the interpreter's native file save dialog and ignore slot name arguments. In WASM builds, saves are stored in browser `localStorage` under `if:<id>:...`, where `<id>` comes from `$ _id` in `config.if`.)*

## What Gets Saved

* **Current room** (`$_room`)
* **Object locations & inventory** (`@obj$_location`, `@obj$_amount`, `@obj$_taken`)
* **All persistent variables** (`$var`, `$$var`, `#room$var`, `@obj$var`)

## Debugging with Save Files

Because `_current.if` is plain text, you can open `save/<game_dir>/_current.if` in any text editor to inspect variable values, check which room an object moved to, or test late-game states directly.
