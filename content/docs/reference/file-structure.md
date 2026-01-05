---
title: File Structure
---

# File Structure

Just like a well-organized library makes it easy to find books, a well-organized project makes it easy to build a game. The IF engine expects to find your files in specific places so it knows what is a room, what is a customized command, and what is a save file.

This structure is your blueprint. By following this layout, you ensure that the engine can find everything it needs to bring your world to life.

Below is the map of a standard project. Use this as a checklist to make sure everything is in its right home.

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
│   ├── commands/            # Global command files
│   │   └── logout.if
│   ├── aliases.if           # Word aliases
│   └── variables.if         # Initial variable values
├── save/                    # Save game data
│   ├── current/             # Current game state
│   │   ├── state.if
│   │   └── inventory/
│   └── slot_1/              # Save slot
│       ├── state.if
│       └── inventory/
├── layouts/                 # Custom web interface layouts
│   └── index.html
├── users/                   # User accounts (MUD)
│   └── game_data/           # Per-game user data
│       └── player1          # User hash file
├── i18n/                    # Translations
│   ├── en.json
│   └── de.json
└── interactive-fiction      # Single-player executable
└── if-mud-server            # MUD Server executable
└── if-mud-client            # MUD Client executable
```

## Core Directories

### `data/`

The `data/` directory contains all game content and logic.


{{< alert type="note" >}}
In a **Release Build**, this directory is embedded directly into the executable (as a virtual filesystem). You do not need to distribute the `data/` folder separately.
{{< /alert >}}


#### `data/main.if`

The entry point of your game. This file is executed when the game starts or resets. Typically contains:

```
Welcome to my game!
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
    ! look
    : examine room
```

#### `data/commands/`

Contains additional global command files. Commands defined here are available everywhere.

**Example:** `data/commands/logout.if`

#### `data/aliases.if`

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

### `layouts/`
The `layouts/` directory allows you to override the default web interface for the server. Files placed here (like `index.html`) will be served instead of the embedded defaults.

### `users/`

Contains user account information for MUD mode.
- Users are stored as simple files where the filename is the username.
- The content of the file is the SHA512 hash of the password (salted).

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
