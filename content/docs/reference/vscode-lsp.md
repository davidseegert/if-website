---
title: VS Code Extension & Language Server
---

# VS Code Extension & Language Server

The Interactive Fiction ecosystem includes an official **VS Code / Antigravity extension (`if-vscode`)** powered by a built-in, zero-dependency **Language Server (`if-lsp`)** and **Static Linter (`if --check`)**.

---

## Architecture & Build Separation

* **Excluded from `if-cli`**: The standard single-player production binary (`if-cli`) does **not** include the linter or language server, keeping player distributions small and hardened.
* **Unified Dev Binary (`if`)**: Includes both `if --check` (CLI linter) and `if --lsp` (Language Server over `stdio`).
* **Standalone `if-lsp` Binary**: A lightweight (~2.4 MB) standalone executable built from `./cmd/if-lsp` that compiles only `pkg/lint` and `pkg/lsp`. `./build.sh` automatically copies it into `if-vscode/bin/if-lsp` so the extension works out of the box with zero configuration.

---

## Features

### 1. Live Diagnostics (Inline Linting)
As you type or save `.if` files, the language server validates your project and highlights issues directly in the editor:
* **Missing Rooms (`missing-room`)**: Flags `#room` references when `rooms/<room>.if` does not exist.
* **Missing Objects & Templates (`missing-object`, `unknown-parent-object`)**: Flags unknown `@object` references or missing `< Parent` templates in `objects/`.
* **Right-to-Left Stack Underflow (`stack-underflow`)**: Simulates Forth stack execution from right to left on `:`, `?`, `~`, and `%` lines and warns when a word pops more items than are available on the stack.
* **Unknown Forth Words (`unknown-word`)**: Flags unrecognized words on script lines and suggests `#room`, `@object`, or `$variable` fixes if a matching identifier exists.
* **Read-Only System Variables (`readonly-system-var`)**: Prevents mutating protected `$_` system variables via `set`.
* **Dangling Conditionals (`dangling-else`)**: Flags `~` (`else` / `elseif`) lines that lack a preceding `?` block at the same indentation level.
* **Command Placeholders (`invalid-placeholder`)**: Validates `! command <number$var>` and `<word$var>` parameter syntax.

### 2. Context-Aware Autocomplete
* Type `#` to autocomplete all rooms in `rooms/`.
* Type `@` to autocomplete global objects (`objects/`) and current room objects.
* Type `$`, `$$`, or `&` to autocomplete project variables and read-only system variables (`$_room`, `$_location`, `$_amount`, etc.).
* Inside `:`, `;`, `?`, `~`, and `%` script lines, autocomplete suggests all built-in Forth words and custom words from `words/`.

### 3. Hover Documentation & Execution Order Preview
* **Built-in Forth Words**: Shows stack signature (`<key> <value> → (void)`), category, example usage, and a live **Right-to-Left Evaluation Order** breakdown for the current script line.
* **Rooms & Objects**: Displays a preview of the room description or object definition and its source file location.
* **System & User Variables**: Shows default values, scope, and read-only status.

### 4. Go to Definition (`F12` / `Cmd+Click`)
* `#kitchen` → opens `rooms/kitchen.if`.
* `@key` or `< Furniture` → jumps to the `@` object definition in the current room or `objects/`.
* Custom Forth word → opens `words/<word>.if`.
* `$variable` → jumps to its declaration in `variables.if`, `config.if`, or script assignment.

### 5. Document Outline (`DocumentSymbol`)
Populates the VS Code **Outline** view and breadcrumbs with `@` objects (and their nested `!` commands and `$` variables), room `!` commands, and `>` choice prompts.

---

## Installing the VS Code Extension

Build and package the extension from the `if-vscode/` directory:

```bash
cd if-vscode
./update.sh
```

Or manually:
```bash
# 1. Build binaries (automatically copies if-lsp into if-vscode/bin/if-lsp)
./build.sh

# 2. Package and install the VSIX extension
cd if-vscode
vsce package --allow-missing-repository
code --install-extension interactive-fiction-syntax-0.1.0.vsix
```

### Extension Settings
* `if.languageServer.path`: Optional custom path to the `if-lsp` executable. When left empty (default), the extension uses the bundled `bin/if-lsp` binary or falls back to `./if/if --lsp` in the workspace.
* Command Palette (`Cmd+Shift+P` / `Ctrl+Shift+P`): **Interactive Fiction: Restart Language Server**.

---

## CLI Static Checker (`if --check`)

You can run the exact same validation suite from the terminal or in CI pipelines:

```bash
# Check default 'data' directory
./if/if --check

# Check a custom game folder
./if/if --check path/to/game
```

