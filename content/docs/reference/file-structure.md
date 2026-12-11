---
title: File Structure
weight: 20
---

# File Structure

Just like a well-organized library makes it easy to find books, a clean folder layout lets the IF engine automatically discover your rooms, objects, commands, and saved progress—without needing a central manifest file.

---

## Minimal vs. Full Projects

You do **not** need every folder listed below to start a game. A minimal playable project only needs `rooms/_main.if`! When you run `./if --new mygame`, the engine creates a small starter layout (`rooms/_main.if`, `commands.if`, `aliases.if`, `variables.if`, and `config.if`), and you can add optional folders like `objects/`, `words/`, or `callbacks/` whenever your story grows.

---

## Complete Project Layout

```text
project/
├── data/                    # Game content directory (customizable with -game)
│   ├── rooms/               # Room definitions (one .if file per location)
│   │   ├── _main.if         # Default starting room (#_main)
│   │   ├── kitchen.if       # Example room (#kitchen)
│   │   └── _login.if        # Login room used in multiplayer MUD mode (#_login)
│   ├── objects/             # Global objects and reusable parent templates
│   │   └── furniture.if
│   ├── words/               # Custom scripting words (used via : word_name)
│   │   └── heal.if
│   ├── callbacks/           # Automatic game-loop hook scripts
│   │   ├── onLoad.if
│   │   ├── beforeInput.if
│   │   ├── afterInput.if
│   │   ├── beforeOutput.if
│   │   └── afterOutput.if
│   ├── commands.if          # Global player commands
│   ├── commands/            # Optional extra global command files
│   │   └── logout.if
│   ├── aliases.if           # Word synonyms (blank-line-separated groups)
│   ├── aliases/             # Optional modular alias files
│   ├── config.if            # Engine settings (_start_room, _prompt, messages)
│   ├── config/              # Optional modular config files
│   ├── variables.if         # Initial global persistent variables
│   └── server/              # Optional custom web UI (index.html, CSS, images, audio)
├── save/                    # Saved game state (created automatically)
│   └── data/                # Saves for the 'data' game folder
│       ├── _current.if      # Active session state
│       └── slot_1/          # Named save slot created by : save "slot_1"
│           └── _current.if
├── users/                   # User accounts (MUD multiplayer mode only)
│   └── data/                # Accounts for the 'data' game folder
│       └── player1          # Salted SHA-512 password hash
├── i18n/                    # System message translations
│   ├── en.json
│   └── de.json
└── if                       # Unified dev executable (CLI, server, MUD, compilers, LSP)
```

*(Note: Running `./build.sh` also builds standalone production binaries such as `if-cli`, `if-server`, `if-mud-server`, `if-mud-client`, `if-encrypt`, `if-lsp`, `if-zcode`, `if-glulx`, and `if-c`.)*

---

## Core Files & Directories Explained

### `data/` (Your Game Folder)

By default, the engine reads your game from `data/`. Pass `-game=mygame` to load a different folder.

{{< alert type="note" >}}
In an **Embedded Release Build** (`-tags embedded`), the game folder is encrypted and baked directly into the executable, so you do not need to distribute `data/` separately. See [CLI & Encryption]({{< ref "docs/deployment/cli.md" >}}).
{{< /alert >}}

#### `data/rooms/` and `data/rooms/_main.if`

Every `.if` file in `data/rooms/` defines one location (`#room_name`).

When a new single-player game starts or resets, the engine begins in **`data/rooms/_main.if`** (`#_main`). You can choose a different starting room in `data/config.if`:

```text
$ _start_room "#intro"
```

#### `data/objects/` (and `data/objects.if`)

Stores global objects and parent templates that room objects can inherit from (for example, `@ chair < furniture`). See [Objects]({{< ref "docs/reference/objects.md" >}}).

#### `data/commands.if` and `data/commands/`

Defines global commands available in every room—such as `look`, `inventory`, `save`, `load`, or `quit`:

```text
! look
    : look

! inventory
! i
    : player_inventory
```

#### `data/aliases.if` and `data/aliases/`

Groups synonymous words into **paragraphs separated by blank lines**, one word per line. The first word in each group is the canonical word:

```text
look
l

north
n
```

See [Aliases]({{< ref "docs/reference/aliases.md" >}}) for details.

#### `data/variables.if`

Declares starting values for global persistent variables:

```text
$ player_health 100
$ game_started false
```

#### `data/config.if` and `data/config/`

Configures built-in engine settings (`_start_room`, `_language`, `_prompt`, default system messages, etc.):

```text
$ _prompt "> "
$ _message_unknown_command "No command recognized."
$ _message_empty_input ""
$ _message_inventory_empty "Inventory is empty."
$ _choice_control_codes false
```

#### `data/words/`

Contains custom reusable scripting words. The filename becomes the word name (for instance, `data/words/heal.if` lets scripts call `: heal`).

#### `data/callbacks/`

Contains optional hook scripts (`onLoad.if`, `beforeInput.if`, `afterInput.if`, `beforeOutput.if`, `afterOutput.if`, and command hooks) that run automatically during the game loop. See [Callbacks]({{< ref "docs/reference/callbacks.md" >}}).

#### `data/server/`

Overrides the built-in web server frontend (`index.html`, `style.css`, images, and audio files). See [Custom Layouts]({{< ref "docs/reference/layouts.md" >}}) and [Web Customization]({{< ref "docs/deployment/server-customization.md" >}}).

---

### `save/`

Created and managed automatically by the engine—you never need to create it by hand:

* `save/<game_dir>/_current.if` holds the active game state (`$_room`, object locations, inventory counts, and modified variables).
* `save/<game_dir>/<slot_name>/_current.if` stores named save slots created with `save`.

---

### `i18n/`

Contains JSON translation files for engine messages (`en.json`, `de.json`, etc.). Select a language at runtime with `-lang`:

```bash
./if -lang=DE
```

---

## Best Practices

* Keep each room file focused on one location and its local objects.
* Put shared object templates in `data/objects/` and shared player commands in `data/commands.if`.
* Use `data/callbacks/` for turn-based world logic (like timers or poison effects).
* Put reusable script subroutines in `data/words/`.
