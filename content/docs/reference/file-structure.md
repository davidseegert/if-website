---
title: File Structure
---

# File Structure

A complete IF game project has the following directory structure:

```
project/
├── data/                    # Game content
│   ├── callbacks/           # Callback scripts
│   │   ├── beforeInput.if
│   │   ├── afterInput.if
│   │   ├── beforeOutput.if
│   │   └── afterOutput.if
│   ├── objects/             # Global object templates
│   │   └── furniture.if
│   ├── rooms/               # Room definitions
│   │   ├── kitchen.if
│   │   └── hallway.if
│   ├── words/               # Custom scripting commands
│   │   └── heal.if
│   ├── main.if              # Entry point
│   ├── commands.if          # Global commands
│   ├── alias.if             # Word aliases
│   └── variables.if         # Initial variable values
├── save/                    # Save game data
│   ├── current/             # Current game state
│   │   ├── state.if
│   │   └── inventory/
│   └── slot_1/              # Save slot
│       ├── state.if
│       └── inventory/
├── i18n/                    # Translations
│   ├── en.json
│   └── de.json
└── interactive-fiction      # Compiled executable
```

## Core Directories

### `data/`

The `data/` directory contains all game content and logic.

#### `data/main.if`

The entry point of your game. This file is executed when the game starts or resets. Typically contains:

```
\ Welcome to my game!
: goto starting_room
```

#### `data/rooms/`

Contains room definition files. Each `.if` file represents one room in your game.

**Example:** `data/rooms/kitchen.if`

#### `data/objects/`

Contains global object templates that can be inherited by objects in rooms.

**Example:** `data/objects/furniture.if`

#### `data/callbacks/`

Contains callback scripts executed at specific points in the game loop:

- `beforeInput.if` - Before waiting for player input
- `afterInput.if` - After receiving player input
- `beforeOutput.if` - Before processing and displaying output
- `afterOutput.if` - After displaying output

See [Callbacks](callbacks.md) for more details.

#### `data/words/`

Contains custom scripting commands. The filename becomes the command name.

**Example:** `data/words/heal.if` creates the `: heal` command.

#### `data/commands.if`

Defines global commands available everywhere in the game.

**Example:**
```
! look
    : examine room
```

#### `data/alias.if`

Defines word aliases for commands and objects.

**Example:**
```
l look
n north
s south
```

#### `data/variables.if`

Defines initial values for global variables.

**Example:**
```
$ player_health 100
$ game_started 0
```

### `save/`

The `save/` directory contains all game state. The engine automatically manages this directory.

#### `save/current/`

Contains the current game state:
- `state.if` - Current room and game variables
- `inventory/` - Player inventory items

#### `save/<slot_name>/`

Save slots created by the `save` command. Each slot is a copy of `save/current/`.

### `i18n/`

Contains translation files for system messages. Each file is named with a language code (e.g., `en.json`, `de.json`).

Use the `-lang` flag to select a language:
```bash
./interactive-fiction -lang=de
```

## Best Practices

- Keep room files focused on a single location
- Use global objects for reusable templates
- Define common commands in `commands.if`
- Use callbacks for game-wide logic (turn counters, status effects)
- Store custom scripting logic in `words/` for reusability
