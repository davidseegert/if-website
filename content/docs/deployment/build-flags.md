---
title: "Build Flags & Release Modes"
weight: 5
description: "Configure build tags to toggle dev builds, --debug runtime flags, embedded asset archives, and production hardening."
keywords:
  - build flags
  - build tags
  - tags
  - dev build
  - development build
  - debug
  - release mode
  - production
  - hardening
  - logging
  - scaffolding
  - new project
  - embedded assets
  - encryption
---

# Build Flags & Release Modes

What you need while writing a game is different from what you want when handing it to players. During development, extras like project scaffolding, `--debug` commands for inspecting variables, and session logs make testing much easier. When releasing, you usually want a smaller binary with cheats compiled out and your story files packed inside the executable. If you build the if-lang engine from source with Go, **build tags** (`-tags`) control which version gets compiled. *(If you downloaded a prebuilt release binary, you do not need Go build tags unless you want to ship a custom standalone binary.)*

## Available Build Tags

| Build Tag | Purpose | Default State (Tag Omitted) |
| :--- | :--- | :--- |
| `dev` | Enables developer builds containing `--debug` mode (developer input commands, variable inspection) and `--log` session logging. | **Disabled** (Production mode: all debug tools, `--debug`, and `--log` flags are stripped from the binary). |
| `embedded` | Compiles your encrypted `assets.blob` archive directly into the binary via `go:embed`. | **Disabled** (Filesystem mode: the engine reads `.if` files from disk). |

## 1. Dev Build (`-tags dev`) & `--debug` Flag

When developing your game or writing tests, compile with the `dev` tag.

### Unified `if` Dev Binary

You can build the unified `if` binary containing all engine modes:

```bash
go build -C if-lang -tags dev -o if ./cmd/if
```

### Running with `--debug`

In dev builds, pass `--debug` (or `-debug`) at runtime to activate live debug tools:

```bash
./if-lang/if --debug
./if-lang/if --server --debug
./if-lang/if --mud-server --debug
```

### What `--debug` Enables

* **Disk-backed active state:** Writes the active session state to `save/<game>/_current.if` on disk for inspection. Without `--debug`, the CLI keeps active state in RAM and only explicit `save`/`load` slots persist to disk (unless using `--cmd`, `--session`, or `--reset`).
* **Live Variable Mutation & Inspection:**
  * **Inspect:** Type `$health`, `$$score`, or `&counter` to print the raw value.
  * **Mutate:** Type `$health 50` or `&counter 10` to alter variable values mid-play.
* **Room Teleportation:** Type `#room_name` (e.g., `#kitchen`, `#cell`) to jump directly to any room.
* **Variable Scope Dump:** Type `$` to list all active variables in scope, or `$$` for global variables.
* **Interactive Stack Inspection:** Type `_stack` to view the current Forth stack contents (`STACK: [item1 item2].`).
* **Developer Input Commands:** Registers `_save [slot]`, `_load <slot>`, `_reset`, `_inventory`, `_stack`, `_log`, and `_note`.

### Session Logging (`--log`)

In dev builds, `--log [full|misses|inputs]` (with optional `--log-name <name>` and `--log-dir <dir>`) writes per-session playtest logs to `log/[<name>_]<timestamp>.log`. It works independently of `--debug`, so you can log regular playtests without enabling cheat commands.

### Production Release Hardening

When you omit `-tags dev`, standalone production binaries (`if-cli`, `if-server`, etc.) register **no developer input commands**, disable `--debug`, and silence debug logs. Players cannot invoke `_save`, `_load`, `_reset`, or inspect variables through user inputs. `if-cli` also omits the static linter (`pkg/lint`) and Language Server (`pkg/lsp`), keeping player executables small.

Even in a dev build that combines `dev` with `embedded`, `--debug` is refused at startup for encrypted games — a soft measure against turning a shipped binary into a cheat engine with one flag. Debug the plain `data/` source with a filesystem dev build instead, and use the `dev` + `embedded` combination (without `--debug`) to test the exact shipped form.

### Standalone Compiler & Tooling Binaries (`if-lsp`, `if-zcode`, `if-glulx`, `if-c`, `if-js`)

* **Language Server (`if-lsp`)**: For editor integration (`if-vscode`), build a dedicated `if-lsp` binary (`go build -C if-lang -ldflags="-s -w" -o if-lsp ./cmd/if-lsp`) containing only the static indexer and LSP server, and put it on `PATH` (or point `if.languageServer.path` at it). The VS Code extension does not bundle `if-lsp`.
* **Z-Machine Compiler (`if-zcode`)**: `go build -C if-lang -o if-zcode ./cmd/if-zcode`
* **Glulx Compiler (`if-glulx`)**: `go build -C if-lang -o if-glulx ./cmd/if-glulx`
* **ANSI C89 Transpiler (`if-c`)**: `go build -C if-lang -o if-c ./cmd/if-c`
* **ES5 JavaScript Compiler (`if-js`)**: `go build -C if-lang -o if-js ./cmd/if-js`

## 2. Project Scaffolding (`--new`)

The unified `if` binary includes a built-in project generator:

```bash
# Scaffold a new game project in 'myadventure'
./if-lang/if --new myadventure

# Scaffold into the default 'data' folder
./if-lang/if --new
```

If the destination folder already exists, the engine safely aborts with an error.

## 3. Embedded Mode (`-tags embedded`)

For distribution, bundle your game into a single standalone executable using asset encryption:

```bash
# 1. Encrypt your game files into if-lang/pkg/engine/assets.blob
go run -C if-lang ./cmd/if-encrypt -input ./data -output ./pkg/engine/assets.blob

# 2. Compile with the embedded tag
go build -C if-lang -tags embedded -o if-cli ./cmd/if-cli
```

In embedded mode:
* The virtual filesystem (`GameFS`) mounts the encrypted archive directly in memory.
* The executable runs standalone without requiring external `.if` files on disk.

## 4. Combining Build Tags

Combine multiple build tags with spaces inside `-tags`:

### Development with Embedded Assets

```bash
go build -C if-lang -tags "embedded dev" -o if ./cmd/if
```

### Clean Production Release

```bash
go build -C if-lang -tags embedded -o if-cli ./cmd/if-cli
```
