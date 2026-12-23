---
title: CLI
weight: 180
keywords:
  - cli
  - command line
  - terminal
  - if command
  - usage
  - flags
  - options
  - run
  - compile
  - serve
  - lsp
  - lint
  - test
  - new
  - encrypt
  - help
---

# Command Line Interface (`if`)

The **`if` Command Line Interface** is the main terminal tool you use while building a game. It handles everyday jobs like creating a new project folder, playtesting in the terminal or a browser, checking for typos and broken room links, running automated story tests, and powering editor autocomplete. In development builds, that same `if` binary also includes multiplayer MUD mode, asset encryption, and the native and retro compilers. Once you know a few flags, you can take a story from first draft to release with one tool.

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

In `-tags dev` builds, pass `--debug` to enable live inspection and developer shortcuts while playing:

```bash
./if --debug
./if --server --debug
./if --mud-server --debug
```

`--debug` is refused at startup for encrypted (embedded) games — debug the plain `data/` source instead. This stops a shipped dev-capable binary from being turned into a cheat engine with one flag.

### Commands Enabled by `--debug`

1. **Inspect or mutate variables:**
   * Type `$health`, `$$score`, or `&counter` to print its value.
   * Type `$health 50` or `&counter 10` to change its value mid-play.
2. **Teleport to any room:** Type `#room_name` (for example, `#cell`) to jump directly there.
3. **Dump scope variables:** Type `$` to list active variables in scope, or `$$` to list global variables.
4. **Inspect the stack:** Type `_stack` to print the current Forth stack.
5. **Developer shortcuts:** `_save [slot]`, `_load <slot>`, `_reset`, `_inventory`, `_log`, and `_note`.

## Session Logging (`--log`)

In `-tags dev` builds, pass `--log` to record playtest sessions to `log/[<name>_]<timestamp>.log` (next to `data/` and `save/`). Session logging works independently of `--debug`, so playtesters can run the regular game without cheats enabled while still capturing logs across CLI, `--server`, and `--mud-server`:

```bash
./if --log                   # defaults to full mode
./if --log full --log-name alice
./if --log misses            # logs only parser failures (_message_unknown_command, etc.)
./if --log inputs            # logs room headers and player inputs only
```

| Mode | Captures | Best for |
| :--- | :--- | :--- |
| `full` *(default)* | Intro, room transitions, inputs, choice answers, filtered output, and miss markers | End-to-end playtest review |
| `misses` | Only turns that triggered parser-failure diagnostics (`_message_unknown_command`, `_message_object_not_found`, `_message_cant_do_that`, `_message_missing_object`, `_message_ambiguous`) | Finding missing verbs, synonyms, and scenery objects |
| `inputs` | Room headers and player inputs (including choice selections) | Minimal replay / walkthrough capture |

Use `--log-name <name>` to add a filename prefix and `--log-dir <dir>` to override the output directory. When `--debug` is enabled, you can also control logging mid-session with `_log [full|misses|inputs|off] [name]` and insert manual comments with `_note <text>`.

## One-Shot Turns & Named Sessions (`--cmd`, `--session`, `--reset`)

For bots, AI playtesters, scripts, or external frontends, you can run one turn per process invocation without keeping an interactive terminal open:

```bash
# Start a fresh session (prints intro, creates save/<game>/bot1.if, and exits)
./if --session bot1 --reset

# Send turns one by one (auto-resumes save/<game>/bot1.if and exits)
./if --session bot1 --cmd "look"
./if --session bot1 --cmd "take lamp"

# Combine with --log to append all turns into a single log/bot1.log file
./if --session bot1 --log misses --cmd "kick lamp"
```

Multiple-choice dialogs (`>`) persist their active state (`$_choice`) in the session save file, so answering a choice menu works identically across separate `--cmd` calls (`--cmd "talk elder"` → `--cmd "1"`).

*(Storage note: `--cmd`, `--session`, and `--reset` keep the active session file on disk. In ordinary interactive play without `--debug`, active state is kept in RAM and only explicit `save`/`load` slots persist to disk; dev-build `--debug` mode writes `_current.if` for inspection.)*

## Common Options

Both single (`-game`) and double (`--game`) dashes work across all flags:

| Flag | Default | Description |
| :--- | :--- | :--- |
| `-game=<dir>` | `data` | Directory containing your story `.if` files. |
| `-lang=<code>` | `EN` | Language for system messages (`EN`, `DE`, etc.). |
| `-port=<num>` | `8080` | HTTP port for `--server` and `--mud-server` (`--mud-server` accepts `off` to disable HTTP). |
| `-tls-port=<num>` | *(none)* | Optional HTTPS port for `--mud-server` (requires `-tls-cert` and `-tls-key`); HTTP and HTTPS can run together. |
| `-tls-cert=<path>` | *(none)* | PEM TLS certificate for `--mud-server -tls-port`. |
| `-tls-key=<path>` | *(none)* | PEM TLS private key for `--mud-server -tls-port`. |
| `-trust-proxy` | `false` | Trust `X-Forwarded-Proto` from a reverse proxy for `Secure` cookies/HSTS in `--mud-server`. |
| `-session-timeout=<dur>` | `30m` | Idle timeout before `--mud-server` closes, flushes, and removes a session. |
| `-set-password <user> <pass>` | — | Reset an existing MUD account password and exit (`--mud-server` only; place other flags before this; invalidates live sessions for that user). |
| `-set-name <user> <new-name>` | — | Rename an existing MUD account/display name and exit (`--mud-server` only; files stay lowercase, `_name` keeps casing; invalidates live sessions for that user). |
| `-timeout=<dur>` | `10s` | Per-request HTTP timeout for `--mud-client`. |
| `-insecure` | `false` | Skip TLS certificate verification in `--mud-client` (self-signed development certs only). |
| `-test-dir=<dir>` | `test` (next to `data`) | Folder scanned for `.iftest` files by `--test`. |
| `--cmd <text>` | *(interactive)* | Execute a single command turn and exit (auto-resumes session). |
| `--session <name>` | `_current` | Named save session file (`save/<game>/<name>.if`). |
| `--reset` | `false` | Delete the session save file before starting. |
| `--tags[=true\|false]` | from `$ _tags` (`true`) | Enable/disable `<# ... #>` output commands; `false` strips all tags for clean plain output. |
| `--log [mode]` | *(off)* | Log session to `log/` (`full`, `misses`, `inputs`; dev build only). |
| `--log-name <name>` | *(none)* | Optional name prefix for session log filename (dev build only). |
| `--log-dir <dir>` | `log` (next to `data`) | Override directory for session logs (dev build only). |
| `--version`, `-V` | `false` | Print the binary version and exit. |
| `--help`, `-h` | `false` | Show CLI usage help and exit. |

## Production Standalone Binaries

Running `./build.sh` runs all Go tests and builds standalone production executables (with `--debug` and developer commands stripped):

* `if-cli` — Standalone player CLI
* `if-server` — Standalone single-player web server
* `if-mud-server` / `if-mud-client` — Standalone multiplayer MUD server & terminal client
* `if-encrypt` — Asset encryption utility
* `if-lsp` — Standalone Language Server (for editor integration; put on `PATH` or set `if.languageServer.path` in `if-vscode`)
* `if-zcode`, `if-glulx`, `if-c`, `if-js` — Standalone story compilers
