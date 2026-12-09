---
title: "Build Flags & Release Modes"
weight: 5
description: "Configure build tags to toggle dev builds, --debug runtime flags, embedded asset archives, and production hardening."
---

# Build Flags & Release Modes

The Interactive Fiction engine uses Go compile-time **build tags** (`-tags`) to configure engine features, strip developer tooling, and embed encrypted assets into standalone binaries.

---

## Available Build Tags

| Build Tag | Purpose | Default State (Tag Omitted) |
| :--- | :--- | :--- |
| `dev` | Enables the dev build containing `--debug` mode (developer input commands, variable inspection, room dumps, and verbose engine logs). | **Disabled** (Production mode: all debug tools and flags are completely stripped from the binary). |
| `embedded` | Directs the engine to load assets from an in-memory encrypted `assets.blob` archive via `go:embed`. | **Disabled** (Filesystem mode: engine reads plaintext assets directly from disk). |

---

## 1. Dev Build (`-tags dev`) & `--debug` Flag

When developing your game or writing tests, compile with the `dev` tag.

### Unified `if` Dev Binary
You can build the unified `if` binary that contains all engine modes:
```bash
go build -C if-lang -tags dev -o if ./cmd/if
```

### Running with `--debug`
In dev builds, pass the `--debug` (or `--dev` / `-debug`) flag at runtime to activate debug features:
```bash
./if-lang/if --debug
./if-lang/if --server --debug
./if-lang/if --mud-server --debug
```

### What `--debug` Enables
* **Live Variable Mutation & Inspection:**
  * **Inspect**: Type `$health`, `$$score`, or `&counter` to print the raw value.
  * **Mutate**: Type `$health 50` or `&counter 10` to alter variable values mid-play.
* **Room Teleportation:** Type `#room_name` (e.g. `#kitchen`, `#cell`) to jump directly to any room.
* **Variable Scope Dump:** Type `$` to list all active variables in scope, or `$$` for global variables.
* **Interactive Stack Inspection:** Type `_stack` to view the current Forth stack contents (`STACK: [item1 item2].`).
* **Developer Input Commands:** Registers `_save [slot]`, `_load <slot>`, `_reset`, `_inventory`, and `_stack`.
* **Verbose Engine Logging & Room Dump:** Prints room definition JSON dumps on each turn and streams logs to stdout/stderr.

### Production Release Hardening
By default (omitting `-tags dev`), standalone production binaries (`if-cli`, `if-server`, etc.) register **no developer input commands**, disable `--debug`, and silence debug logs. Players cannot invoke `_save`, `_load`, `_reset`, or inspect variables through user inputs. Furthermore, `if-cli` never compiles or links the static linter (`pkg/lint`) or Language Server (`pkg/lsp`), keeping player executables minimal.

### Standalone Compiler & Tooling Binaries (`if-lsp`, `if-zcode`, `if-glulx`, `if-c`)
* **Language Server (`if-lsp`)**: For editor integration (`if-vscode`), `./build.sh` builds a dedicated, lightweight `if-lsp` binary (`go build -C if-lang -ldflags="-s -w" -o if-lsp ./cmd/if-lsp`) containing only the static indexer and LSP server without runtime servers or embedded assets.
* **Z-Machine Compiler (`if-zcode`)**: Builds a standalone `.z5`/`.z8` compiler (`go build -C if-lang -o if-zcode ./cmd/if-zcode`) containing only the Z-machine compiler backend (`pkg/zcode`).
* **Glulx Compiler (`if-glulx`)**: Builds a standalone `.ulx` compiler (`go build -C if-lang -o if-glulx ./cmd/if-glulx`) containing only the Glulx 3.1.2 compiler backend (`pkg/glulx`).
* **ANSI C89 Transpiler (`if-c`)**: Builds a standalone `.c` transpiler (`go build -C if-lang -o if-c ./cmd/if-c`) containing only the C89 transpiler backend (`pkg/cgen`).

---

## 2. Project Scaffolding (`--new`)

The unified `if` binary includes a baked-in project scaffolding tool:
```bash
# Scaffold a new game project with a custom folder name
./if-lang/if --new myadventure

# Scaffold into the default 'data' folder
./if-lang/if --new
```
If the destination folder already exists, the engine safely aborts with an error.

---

## 3. Embedded Mode (`-tags embedded`)

For distribution, bundle your game into a single standalone executable using asset encryption:

```bash
# 1. Encrypt your game files into pkg/engine/assets.blob
go run -C if-lang ./cmd/if-encrypt -input ../data -output ./pkg/engine/assets.blob

# 2. Compile with embedded tag
go build -C if-lang -tags embedded -o if-cli ./cmd/if-cli
```

In embedded mode:
* The virtual filesystem (`GameFS`) mounts the encrypted archive directly in memory.
* The game executable runs standalone without requiring external `.if` files on disk.

---

## 4. Combining Build Tags

You can combine multiple build tags using whitespace inside the `-tags` flag:

### Development with Embedded Assets
Test your embedded asset pipeline while keeping dev tools active:
```bash
go build -C if-lang -tags "embedded dev" -o if ./cmd/if
```

### Clean Production Release
Produce a clean production binary containing embedded assets with all dev commands and logs stripped:
```bash
go build -C if-lang -tags embedded -o if-cli ./cmd/if-cli
```
