---
title: CLI
---

# Command Line Interface

The **Command Line Interface** (CLI) is the primary developer tool and runner for your Interactive Fiction games.

The unified executable is called **`if`**. In development builds, it contains all engine modes (single-player CLI, web server, multiplayer MUD server & client, asset encryption, and project scaffolding).

---

## Synopsis

```bash
# Single-player CLI (default)
./if [options]

# Single-player Web Server
./if --server [options]

# Multiplayer MUD Server
./if --mud-server [options]

# Terminal MUD Client
./if --mud-client [options]

# Asset Encryption
./if --encrypt -input <dir> -output <blob>

# Project Scaffolding
./if --new [project_name]

# Static Story Linter & Validator
./if --check [dir]

# Language Server Protocol (LSP) over stdio
./if --lsp [options]

# Z-Machine Compiler (.z5 / .z8)
./if --zcode -game <dir> -out <story.z5|story.z8>

# Glulx 3.1.2 Compiler (.ulx)
./if --glulx -game <dir> -out <story.ulx>

# ANSI C89 Transpiler (.c)
./if --c -game <dir> -out <story.c>
```

---

## Building the Dev Engine

To build the all-in-one developer binary from source:

```bash
go build -C if -tags dev -o if ./cmd/if
```

This generates the unified executable `./if` (inside the `if/` directory, or built into your workspace root).

---

## Project Scaffolding (`--new`)

To scaffold a clean, minimal starting adventure:

```bash
# Create a new project in directory 'my_story'
./if --new my_story

# Scaffold into default directory 'data'
./if --new
```

*Note: If the target directory already exists, the engine safely aborts with an error.*

---

## Static Story Linter (`--check`)

To validate your `.if` story files for broken room links, missing objects, unknown Forth words, stack underflows, or invalid placeholders without launching the game:

```bash
# Check default 'data' directory
./if --check

# Check a specific game directory
./if --check my_story
```

`--check` exits with code `0` if no errors are found, or `1` if errors are detected.

---

## Language Server (`--lsp`)

The unified `if` binary and the lightweight standalone `if-lsp` binary provide a Language Server Protocol (LSP) server over `stdio` for editor integration (see [VS Code Extension & Language Server](../vscode-lsp/)):

```bash
./if --lsp --game=data
# or using the standalone binary:
./if-lsp --game=data
```

---

## Z-Machine Compiler (`--zcode`)

Compile a single-player CLI `.if` project directly to a standard Z-machine v5 (`.z5`) or v8 (`.z8`) story file playable in interpreters like Frotz (`frotz`, `dfrotz`) or Gargoyle:

```bash
# Auto-select v5 (or v8 if story exceeds 256 KB)
./if --zcode -game data -out story.z5

# Force Z-machine v8 target
./if --zcode -game data -out story.z8 -version 8

# Standalone binary
./if-zcode -game data -out story.z5
```

CLI-mode features are targeted; MUD/multiplayer words and floating-point literals emit warnings (floats truncate to 16-bit signed integers).

---

## Developer Debug Mode (`--debug`)

In dev builds, passing the `--debug` (or `--dev`) flag unlocks real-time inspection and testing capabilities:

```bash
./if --debug
./if --server --debug
./if --mud-server --debug
```

### Features Enabled by `--debug`

1. **Live Variable Mutation & Inspection**:
   - **Inspect**: Type any variable name directly at the input prompt to view its raw value:
     ```
     > $health
     100
     > $$score
     25
     > &temp_counter
     3
     ```
   - **Mutate**: Type a variable name followed by a value to alter state mid-play:
     ```
     > $health 50
     50
     > &temp_counter 10
     10
     ```
2. **Room Teleportation**:
   Type `#room_name` directly to immediately transition to any room without editing scripts:
   ```
   > #cell
   You are standing in the prison cell.
   ```
3. **Variable Scope Dump (`$` / `$$`)**:
   - Type `$` to dump all active variables in the current room, state, and cycle:
     ```
     > $
     $health: 50
     $_room: #cell
     &temp_counter: 10
     ```
   - Type `$$` to dump global variables (`variables.if` and `$$` values).
4. **Interactive Stack Inspection**:
   Type `_stack` to print the current Forth stack contents without needing script commands:
   ```
   > _stack
   STACK: [item1 item2].
   ```
5. **Developer Shortcuts**:
   - `_save [slot]` – saves current game state to a named slot.
   - `_load <slot>` – loads game state from a slot.
   - `_reset` – restores game to its initial starting state.
   - `_inventory` – displays inventory state.
6. **Room Dumps & Verbose Logs**:
   Prints the parsed room JSON structure on each turn and streams logs to the console.

---

## Common Command-Line Options

Both single and double dashes are accepted across all options (e.g. `--game` or `-game`).

### Custom Game Directory
```bash
./if -game=<directory_name>
./if --server -game=my_adventure
```
Specifies the directory containing your story files (default: `data`).

### Language Selection
```bash
./if -lang=<language_code>
```
Sets the language for system messages and error output (e.g., `-lang=EN`, `-lang=DE`).

### Input Logging
```bash
./if -log
```
Logs all player inputs to `log.txt` in the current directory.

### Server Port
```bash
./if --server -port=8080
./if --mud-server -port=9090
```
Specifies the HTTP port for the web server or MUD server.

---

## Production Standalone Binaries

For production distribution, standalone binaries can be compiled without the `dev` tag, which strips `--debug` and all developer commands:

```bash
./build.sh
```
This produces:
* `if-cli` – standalone player CLI (excludes LSP and dev tools)
* `if-server` – standalone web server
* `if-mud-server` – standalone MUD server
* `if-mud-client` – standalone MUD client
* `if-encrypt` – asset encryption tool
* `if-lsp` – lightweight standalone Language Server binary (also copied to `if-vscode/bin/if-lsp`)
* `if-zcode` – standalone Z-machine (`.z5`/`.z8`) story compiler
* `if-glulx` – standalone Glulx 3.1.2 (`.ulx`) story compiler
* `if-c` – standalone ANSI C89 (`.c`) transpiler
