---
title: File Structure
weight: 20
keywords:
  - file structure
  - project layout
  - folders
  - directories
  - files
  - data folder
  - rooms
  - objects
  - commands
  - aliases
  - ignore
  - variables
  - config
  - minimal project
  - scaffold
---

# File Structure

Just like a well-organized library makes it easy to find the book you want, a clear folder layout lets the if-lang engine find your rooms, objects, commands, custom words, and saved progress automatically, with no central manifest file or build config to maintain. Every part of your game lives in plain `.if` text files that you can read, search, and edit in any editor. That lets you start small with a single room file, then grow neatly into a larger mystery or adventure by adding extra folders only when you actually need them.

## Minimal vs. Full Projects

You do **not** need every folder listed below to start a game. A minimal playable project only needs `rooms/_main.if`! When you run `./if --new mygame`, the engine creates a small starter layout (`rooms/_main.if`, `commands.if`, `aliases.if`, `variables.if`, and `config.if`), and you can add optional folders like `objects/` or `words/` whenever your story grows.

## Complete Project Layout

```text
project/
├── data/                    # Game content directory (customizable with -game)
│   ├── rooms/               # Room definitions (one .if file per location)
│   │   ├── _main.if         # Default starting room (#_main)
│   │   ├── kitchen.if       # Example room (#kitchen)
│   │   └── _login.if        # Login room used in multiplayer MUD mode (#_login)
│   ├── objects/             # Global objects, @_player overrides, and parent templates
│   │   ├── _player.if       # Optional player object customization ($ _location, $ _name)
│   │   └── furniture.if
│   ├── words.if             # Global custom ^ words & ^ _... lifecycle hooks
│   ├── words/               # Optional extra ^ word and lifecycle hook files
│   │   ├── _load.if
│   │   └── combat.if
│   ├── commands.if          # Global player commands
│   ├── commands/            # Optional extra global command files
│   │   └── logout.if
│   ├── aliases.if           # Word synonyms (blank-line-separated groups)
│   ├── aliases/             # Optional modular alias files
│   ├── ignore.if            # Optional filler words for strict command matching
│   ├── ignore/              # Optional modular ignore word files
│   ├── config.if            # Engine settings (_prompt, _tags, messages)
│   ├── config/              # Optional modular config files
│   ├── variables.if         # Initial global persistent variables
│   └── server/              # Optional custom web UI (index.html, CSS, images, audio)
├── save/                    # Saved game state (created automatically)
│   └── data/                # Saves for the 'data' game folder
│       ├── _current.if      # Active session state (--debug / --cmd / --session)
│       └── slot_1.if        # Named save slot created by : save slot_1
├── users/                   # User accounts (MUD multiplayer mode only)
│   └── data/                # Accounts for the 'data' game folder
│       └── player1          # Lowercase account record (_name, _salt, _hash, _created, _last_login)
├── i18n/                    # System message translations
│   ├── en.json
│   └── de.json
└── if                       # Unified dev executable (CLI, server, MUD, compilers, LSP)
```

*(Note: Running `./build.sh` also builds standalone production binaries such as `if-cli`, `if-server`, `if-mud-server`, `if-mud-client`, `if-encrypt`, `if-lsp`, `if-zcode`, `if-glulx`, and `if-c`.)*

## Core Files & Directories Explained

### Your Game Data Folder

By default, the engine reads your game from `data/`. Pass `-game=mygame` to load a different folder.

{{< alert type="note" >}}
In an **Embedded Release Build** (`-tags embedded`), the game folder is encrypted and baked directly into the executable, so you do not need to distribute `data/` separately. See [CLI & Encryption]({{< ref "docs/deployment/cli.md" >}}).
{{< /alert >}}

#### Rooms Folder and Starting Room

Every `.if` file in `data/rooms/` defines one location (`#room_name`).

When a new single-player game starts or resets, the engine begins in **`data/rooms/_main.if`** (`#_main`) — or `#_login` in MUD mode when `data/rooms/_login.if` exists. To choose a different starting room, set `$ _location` on `@ _player` in `data/objects/_player.if`:

```text
@ _player
    $ _location #intro
```

If `data/rooms/_main.if` is missing, the engine handles it as an empty file: the game boots into a blank `#_main` room while global commands, callbacks, and script words remain available.

#### Objects Folder and File

Stores global objects and parent templates that room objects can inherit from (for example, `@ chair < furniture`). Define `@ _object` in `objects/_object.if` or `objects.if` to give every object an implicit fallback template after its explicit `< parent` chain. See [Objects]({{< ref "docs/reference/objects.md" >}}).

#### Global Commands

Defines global commands available in every room—such as `look`, `inventory`, `save`, `load`, or `quit`:

```text
! look
    : look

! inventory
! i
    : player_inventory_print
```

#### Word Aliases

Groups synonymous words into **paragraphs separated by blank lines**, one word per line. The first word in each group is the canonical word:

```text
look
l

north
n
```

See [Aliases]({{< ref "docs/reference/aliases.md" >}}) for details.

#### Ignored Filler Words

Optional lists of filler words (articles, prepositions, polite words) separated by whitespace or newlines (`'` comments allowed). When present, commands reject unconsumed words that are not listed here. See [Commands]({{< ref "docs/reference/commands.md" >}}).

#### Global Variables

Declares starting values for global persistent variables:

```text
$ player_health 100
$ game_started false
```

#### Engine Configuration

Configures built-in engine settings (`_language`, `_prompt`, `_status`, default system messages, etc.):

```text
$ _prompt "> "
$ _message_unknown_command "No command recognized."
$ _message_empty_input ""
$ _message_inventory_empty "Inventory is empty."
$ _tags true
$ _describe_room_objects true
$ _describe_dropped_objects true
$ _status true
```

#### Custom Words and Callbacks

Contains custom reusable scripting words defined with `^ name` (for instance, `^ heal` lets scripts call `: heal`), as well as optional leading-underscore lifecycle hooks (`^ _load`, `^ _status`, `^ _before_input`, `^ _after_input`, `^ _before_output`, `^ _after_output`, `^ _before_look`, `^ _after_look`, and command hooks) that the engine invokes automatically during the game loop. Filenames inside `data/words/` are purely organizational; normal `^` words can also be scoped locally inside rooms and `@ objects`. See [Callbacks]({{< ref "docs/reference/callbacks.md" >}}).

#### Custom Web Server Assets

Overrides the built-in web server frontend (`index.html`, `style.css`, images, and audio files). See [Custom Layouts]({{< ref "docs/reference/layouts.md" >}}) and [Web Customization]({{< ref "docs/deployment/server-customization.md" >}}).

This folder is host-facing only. It is not included in the encrypted story archive created by `if-encrypt`; the web server reads it from disk, and WASM/static builds copy it next to the player files for the browser to load by URL.

### Save Files Folder

Created and managed automatically by the engine—you never need to create it by hand:

* `save/<game_dir>/_current.if` holds the active game state (`$_room`, object locations, inventory counts, and modified variables) when written on disk in dev/debug mode (`--debug`) or persistent session modes (`--cmd`, `--session`, `--reset`). Normal production CLI play keeps active state in RAM instead.
* `save/<game_dir>/<slot_name>.if` stores named save slots created with `save`; these always persist to disk (or browser `localStorage` in WASM builds).

### Translations Folder

Contains JSON translation files for engine messages (`en.json`, `de.json`, etc.). Select a language at runtime with `-lang`:

```bash
./if -lang=DE
```

See **[Internationalization (i18n)]({{< ref "docs/reference/i18n.md" >}})** for the JSON structure, fallback order, and full list of keys.

## Best Practices

* Keep each room file focused on one location and its local objects.
* Put shared object templates in `data/objects/` and shared player commands in `data/commands.if`.
* Put reusable script subroutines and `^ _...` lifecycle hooks (like `^ _after_input` for timers or poison effects) in `data/words/`.
