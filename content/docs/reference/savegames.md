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

## What Gets Saved

The save system preserves:

- **Current room** - Where the player is located
- **All variables** - Global, room, and object variables
- **Inventory** - Items the player has collected
- **Game state** - All state changes made during gameplay

## Implementation Details

### Current State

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
