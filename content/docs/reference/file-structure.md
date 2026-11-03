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
│   ├── config.if            # System configuration & default outputs
│   ├── config/              # Modular configuration files
│   ├── variables.if         # Initial variable values
│   └── server/              # Custom web interface & media assets
│       ├── index.html
│       ├── style.css
│       └── logo.svg
├── save/                    # Save game data
│   └── data/                # Per-game save directory
│       ├── _current.if      # Active game state
│       └── slot_1/          # Named save slot
│           └── _current.if
├── users/                   # User accounts (MUD)
│   └── data/                # Per-game user accounts
│       └── player1          # Salted SHA-512 password hash
├── i18n/                    # Translations
│   ├── en.json
│   └── de.json
├── if                       # Unified dev binary (CLI, web server, MUD, encrypt, scaffold)
├── if-cli                   # Standalone single-player CLI interpreter (production)
├── if-server                # Standalone single-player web server (production)
├── if-mud-server            # Standalone multiplayer MUD server (production)
├── if-mud-client            # Standalone MUD terminal client (production)
└── if-encrypt               # Asset encryption tool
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

#### `data/config.if` & `data/config/`

Defines engine system variables and default output settings. Like aliases, configuration can be placed in a single `config.if` file or split across multiple `.if` files inside a `config/` directory.

**Example:**
```
$ _prompt "> "
$ _message_unknown_command "No command recognized."
$ _message_empty_input ""
$ _message_inventory_empty "Inventory is empty."
$ _choice_control_codes false
```

#### `data/variables.if`

Defines initial values for global variables.

**Example:**
```
$ player_health 100
$ game_started 0
```

### `save/`

The `save/` directory contains all persistent game state. The engine automatically manages this directory per game folder:

#### `save/<game_dir>/_current.if`

Contains the active game state:
- Current room (`$_room`)
- Object locations (`@object$_location`)
- Inventory quantities (`@item$_amount`, `@item$_taken`)
- All user and room variables

#### `save/<game_dir>/<slot_name>/_current.if`

Save slots created by the `save <slot_name>` command.

### `data/server/`
The `server/` directory inside your game folder allows you to override the default web interface for the server. Files placed here (like `index.html`, `style.css`, images, and audio files) are served directly at the web root instead of the embedded defaults.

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
