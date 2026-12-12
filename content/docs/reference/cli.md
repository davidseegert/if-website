---
title: CLI
weight: 180
---

# Command Line Interface (`if`)

The **Command Line Interface** (`if`) is the Swiss-army knife for writing, checking, running, and compiling your Interactive Fiction games from the terminal.

In development builds, the single unified `if` binary includes every mode: terminal play, web server, multiplayer MUD, story linter, Language Server, and retro/native compilers.

## Synopsis

```bash
# Single-player CLI (default)
./if [options]

# Single-player Web Server
./if --server [options]

# Multiplayer MUD Server & Terminal Client
./if --mud-server [options]
./if --mud-client [options]

# Asset Encryption
./if --encrypt -input <dir> -output <blob>

# Project Scaffolding
./if --new [project_name]

# Static Story Linter & Validator
./if --check [dir]

# Story Tests (.iftest files in the test folder next to data/)
./if --test [-game <dir>] [--test-dir <dir>] [testFileOrDir]

# Language Server Protocol (LSP) over stdio
./if --lsp [options]

# Ahead-of-time Story Compilers
./if --zcode -game <dir> -out <story.z5|story.z8>
./if --glulx -game <dir> -out <story.ulx>
./if --c -game <dir> -out <story.c>
./if --js -game <dir> -out <game.js> [-html <index.html>] [-bundle]
```

## Building the Unified Dev Binary

To compile `if` from source:

```bash
go build -C if-lang -tags dev -o if ./cmd/if
```

This creates `if-lang/if` with all engine modes and `--debug` tooling enabled.

## Project Scaffolding (`--new`)

Create a clean starter project in one command:

```bash
# Create a new project in folder 'my_story'
./if --new my_story

# Scaffold into default folder 'data'
./if --new
```

*(If the target directory already exists, `--new` aborts safely without overwriting anything.)*

## Static Story Linter (`--check`)

Validate your `.if` files for broken `#room` links, missing `@object` references, unknown Forth words, stack underflows, read-only `$_` writes, or invalid placeholders without launching the game:

```bash
./if --check
./if --check my_story
```

Exits with code `0` if clean, or `1` if errors are detected.

## Story Tests (`--test`)

Run automated `.iftest` scenarios against your game (see [Testing]({{< ref "docs/reference/tests.md" >}})):

```bash
./if --test                 # all .iftest files in test/ next to data/, recursively
./if --test -game data --test-dir tests
./if --test -game data test/shop.iftest
```

Each `TEST` block arranges state with normal `:` script lines, feeds player turns with `INPUT` (or `>`), asserts output with `OUTPUT` (or `<`), and asserts game state with `EXPECT <condition>`. Tests run isolated (fresh engine, in-memory save) and the command exits `1` if any test fails.

## Language Server (`--lsp`)

Starts the Language Server Protocol server over `stdio` for editor integrations (see [VS Code Extension & Language Server]({{< ref "docs/reference/vscode-lsp.md" >}})):

```bash
./if --lsp --game=data
# or using the standalone binary:
./if-lsp --game=data
```

## Story Compilers (`--zcode`, `--glulx`, `--c`, `--js`)

Compile single-player CLI `.if` stories into portable, standalone targets using only the Go standard library:

* **Z-Machine (`.z5` / `.z8`)** — Playable in Frotz, Gargoyle, or web interpreters (see [Z-Machine Guide]({{< ref "docs/deployment/zcode.md" >}})):
  ```bash
  ./if --zcode -game data -out story.z5
  ./if --zcode -game data -out story.z8 -version 8
  ```
* **Glulx 3.1.2 (`.ulx`)** — 32-bit VM with full UTF-32 Unicode and `float32` math (see [Glulx Guide]({{< ref "docs/deployment/glulx.md" >}})):
  ```bash
  ./if --glulx -game data -out story.ulx
  ```
* **ANSI C89 (`.c`)** — Dependency-free C source you can compile natively with `cc` (see [ANSI C89 Guide]({{< ref "docs/deployment/c.md" >}})):
  ```bash
  ./if --c -game data -out story.c
  ```
* **ES5 JavaScript (`.js` / HTML)** — Standalone ES5 UMD module (with optional HTML player) for browsers, Node.js, and embedded JS engines (see [ES5 JavaScript Guide]({{< ref "docs/deployment/js.md" >}})):
  ```bash
  ./if --js -game data -out game.js
  ./if --js -game data -html story.html -bundle
  ```

## Developer Debug Mode (`--debug`)

In `-tags dev` builds, pass `--debug` (or `--dev`) to enable live inspection while playing:

```bash
./if --debug
./if --server --debug
./if --mud-server --debug
```

### Commands Enabled by `--debug`

1. **Inspect or mutate variables:**
   * Type `$health`, `$$score`, or `&counter` to print its value.
   * Type `$health 50` or `&counter 10` to change its value mid-play.
2. **Teleport to any room:** Type `#room_name` (for example, `#cell`) to jump directly there.
3. **Dump scope variables:** Type `$` to list active variables in scope, or `$$` to list global variables.
4. **Inspect the stack:** Type `_stack` to print the current Forth stack.
5. **Developer shortcuts:** `_save [slot]`, `_load <slot>`, `_reset`, `_inventory`, plus room JSON dumps and verbose logs.

## Common Options

Both single (`-game`) and double (`--game`) dashes work across all flags:

| Flag | Default | Description |
| :--- | :--- | :--- |
| `-game=<dir>` | `data` | Directory containing your story `.if` files. |
| `-lang=<code>` | `EN` | Language for system messages (`EN`, `DE`, etc.). |
| `-port=<num>` | `8080` | HTTP port for `--server` and `--mud-server`. |
| `-test-dir=<dir>` | `test` (next to `data`) | Folder scanned for `.iftest` files by `--test`. |
| `-log` | `false` | Logs player inputs to `log.txt`. |

## Production Standalone Binaries

Running `./build.sh` runs all Go tests and builds standalone production executables (with `--debug` and developer commands stripped):

* `if-cli` — Standalone player CLI
* `if-server` — Standalone single-player web server
* `if-mud-server` / `if-mud-client` — Standalone multiplayer MUD server & terminal client
* `if-encrypt` — Asset encryption utility
* `if-lsp` — Standalone Language Server (copied into `if-vscode/bin/if-lsp`)
* `if-zcode`, `if-glulx`, `if-c`, `if-js` — Standalone story compilers
