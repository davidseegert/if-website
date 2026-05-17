---
title: Savegames
---

# Savegames

Real life doesn't assume you can tackle everything in one sitting, and neither should your game. **Savegames** allow players to put a bookmark in their story and come back to it later.

For you as a developer, understanding how saves work is also crucial for debugging. It lets you peek into the "brain" of a running game to see exactly what is happening.

This section explains how the engine remembers the past, so your players don't have to start over every time they take a break.

The IF engine automatically manages game state persistence, making save and load functionality seamless.

## How It Works

All game state is stored on disk in the `save/` directory. There is no distinction between "runtime" and "saved" state - everything is always persisted.

### Directory Structure

```
save/
└── data/             # Saves for the 'data' game
    ├── _current.if   # Current game state
    └── test/         # Save slot 'test'
        └── _current.if

```

## Built-in Commands

### Save

```
save <slot_name>
```

Saves the current game state to a named slot.

**Example:**
```
> save mysave
Game saved to slot: mysave
```

### Load

```
load <slot_name>
```

Loads a previously saved game from a named slot.

**Example:**
```
> load mysave
Game loaded from slot: mysave
```

### Reset

```
reset
```

Resets the game to its initial state by clearing the `save/current/` directory and reloading `main.if`.

## Scripting Custom Save/Load

As a developer, you can implement custom save and load mechanics in your game scripts (e.g. within `data/commands/save.if`) using the built-in Forth-style interpreter words `save` and `load`.

### Custom Save
To support saving with an optional slot name:
```
! save <word$savename>
    : save get $savename
    Game saved!

! save
    : save
    Game saved!
```

### Custom Load
To support loading from a slot name:
```
! load <word$savename>
    : load get $savename
    Game loaded!

! load
    Please specify a save slot name to load.
```

> [!NOTE]
> Since the scripting language interprets words from right to left, you must place the operator `save`/`load` on the left and its resolved argument on the right (e.g., `: save get $savename`). This ensures `$savename` is pushed first, resolved by `get`, and then consumed as the slot name by the `save` word.

## What Gets Saved

The save system preserves:

- **Current room** - Where the player is located
- **All variables** - Global, room, and object variables
- **Inventory** - Items the player has collected
- **Game state** - All state changes made during gameplay

## Implementation Details

### Current State

The `save/<game_dir>/` directory contains the active game state in a file named `_current.if`. This file contains:

- **Current room** (`$_room` variable)
- **All variables** (state, inventory locations, amounts)

### Save Slots

When you save to a slot, the `_current.if` file is copied to a subdirectory named after the slot (e.g., `save/<game_dir>/<slot_name>/_current.if`).

When you load, the file is copied back.

## Variables and Persistence

All variables are automatically persisted to disk:

- Global variables are stored in `data/variables.if`
- Room variables are stored in the room files
- Object variables are stored with their objects
- The current state is always in `save/current/`

## Best Practices

- Use descriptive save slot names
- Save before risky actions
- Test your game's save/load functionality regularly
- Remember that all state is persistent - there's no "temporary" state

## Technical Notes

The save system uses file-based storage, making it easy to:

- Inspect game state with a text editor
- Debug issues by examining save files
- Manually edit save files if needed (for debugging)
- Share save files between players
