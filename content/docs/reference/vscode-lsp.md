---
title: VS Code Extension & Language Server
weight: 190
keywords:
  - vscode
  - visual studio code
  - extension
  - lsp
  - language server
  - editor
  - autocomplete
  - completion
  - hover documentation
  - diagnostics
  - linting
  - go to definition
  - document outline
  - ide
---

# VS Code Extension & Language Server

As your game grows from one room into dozens of linked scenes, spotting a misspelled `#room` or an unmatched `?` branch by hand gets harder. The official **VS Code extension (`if-vscode`)** pairs syntax highlighting with a zero-dependency **Language Server (`if-lsp`)**. As you type, it catches broken references, stack underflows, and typoed variables, and adds context-aware autocomplete and jump-to-definition across your project. It shares the same rules as the standalone static linter (`if --check`), so you get consistent checks both while editing and before release. For the highlighting grammar and the Zed extension, see [Syntax Highlighting]({{< ref "docs/reference/syntax-highlighting.md" >}}).

## Architecture & Build Separation

* **Excluded from `if-cli`**: The player-facing `if-cli` binary omits the linter and language server to keep game distributions small and clean.
* **Unified Dev Binary (`if`)**: Includes both `if --check` (CLI linter) and `if --lsp` (Language Server over `stdio`).
* **Standalone `if-lsp` Binary**: A lightweight executable built from `./cmd/if-lsp` (or use the unified `if` binary via `if --lsp`). The VS Code extension does **not** bundle a language server; install `if-lang` separately and make `if` or `if-lsp` available on `PATH` (or set `if.languageServer.path`).

## Features

### 1. Live Diagnostics (Inline Linting)

As you type or save `.if` files, the language server flags common mistakes directly in your editor:

* **Missing Rooms (`missing-room`)**: Flags `#room` references when `rooms/<room>.if` does not exist.
* **Missing Objects & Templates (`missing-object`, `unknown-parent-object`)**: Flags unknown `@object` references or missing `< parent` templates in `objects/`.
* **Right-to-Left Stack Underflow (`stack-underflow`)**: Simulates Forth stack execution from right to left on script, condition, and loop lines (`:`, `?`, `~`, `%`, `%var`) and warns when a word pops more values than are on the stack. `:` and condition/loop lines start with a fresh stack; `;` inherits the caller stack; `( ... )` blocks simulate their own stack frame.
* **Unmatched Parentheses (`unmatched-paren`)**: Flags unpaired `(` or `)` in script/condition expressions.
* **Unknown Forth Words (`unknown-word`)**: Flags unrecognized words on script lines and suggests `#room`, `@object`, or `$variable` fixes when a matching identifier exists.
* **Read-Only System Variables (`readonly-system-var`)**: Catches attempts to mutate protected `$_` system variables via `set`.
* **Dangling Conditionals (`dangling-else`)**: Flags `~` (`else` / `elseif`) lines that lack a matching `?` block at the same indentation level.
* **Command Placeholders (`invalid-placeholder`)**: Validates `! command` placeholders (`<number$var>`, `<word$var>`, `<object$var>`, `<text$var>`).

### 2. Context-Aware Autocomplete

* Type `#` to autocomplete all rooms in `rooms/`.
* Type `@` to autocomplete global objects (`objects/`) and objects in the current room.
* Type `$`, `$$`, or `&` to autocomplete project variables and read-only system variables (`$_room`, `$_location`, `$_amount`, etc.).
* Inside `:`, `;`, `?`, `~`, and `%` script lines, autocomplete suggests all built-in Forth words and custom words from `words/`.

### 3. Hover Documentation & Execution Order Preview

* **Built-in Forth Words**: Shows stack signature, category, example usage, and a live **Right-to-Left Evaluation Order** breakdown for the current line.
* **Rooms & Objects**: Previews the room description or object definition and its source file.
* **System & User Variables**: Shows default values, scope, and read-only status.

### 4. Go to Definition (`F12` / `Cmd+Click`)

* `#kitchen` → opens `rooms/kitchen.if`.
* `@key` or `< furniture` → jumps to the `@` object definition in the current room or `objects/`.
* Custom Forth word → opens `words/<word>.if`.
* `$variable` → jumps to its declaration in `variables.if`, `config.if`, or script assignment.

### 5. Document Outline

Populates the VS Code **Outline** panel and breadcrumbs with `@` objects (and their nested `!` commands and `$` variables), room `!` commands, and `>` choice menus.

## Installing the VS Code Extension

The extension does not bundle a language server. Install `if-lang` separately and put `if` or `if-lsp` on your `PATH`:

```bash
go install github.com/davidseegert/if-lang/cmd/if@latest
# or the standalone language server
go install github.com/davidseegert/if-lang/cmd/if-lsp@latest
```

Or download a release archive from [if-lang releases](https://github.com/davidseegert/if-lang/releases).

Then install the extension from the [if-vscode latest release](https://github.com/davidseegert/if-vscode/releases/latest) VSIX (use **Extensions: Install from VSIX...** in VS Code, or the CLI):

```bash
code --install-extension interactive-fiction-syntax.vsix
```

To build and install from the `if-vscode/` source folder (requires Node/npm; no Go toolchain needed for the extension itself):

```bash
cd if-vscode
./update.sh
```

Or manually:

```bash
cd if-vscode
npx --yes @vscode/vsce package
code --install-extension interactive-fiction-syntax-0.1.1.vsix
```

### Extension Settings

* `if.languageServer.path`: Optional custom path to an `if-lsp` executable or the unified `if` binary (`--lsp` is passed automatically for `if`). When left empty (default), the extension checks workspace binaries, then `if-lsp` and `if --lsp` on `PATH`.
* Command Palette (`Cmd+Shift+P` / `Ctrl+Shift+P`): **Interactive Fiction: Restart Language Server**.

## CLI Static Checker (`if --check`)

Run the exact same validation checks from your terminal or in CI:

```bash
# Check default 'data' directory
./if-lang/if --check

# Check a custom game folder
./if-lang/if --check path/to/game
```
