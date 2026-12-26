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

As your game grows from one room into dozens of linked scenes, spotting a misspelled `#room` or an unmatched `?` branch by hand gets harder. Both official editor extensions — **VS Code (`if-vscode`)** and **Zed (`if-zed`)** — pair syntax highlighting with a zero-dependency **Language Server (`if-lsp`)**. As you type, it catches broken references, stack underflows, unreachable rooms, and unused or typoed variables, and adds context-aware autocomplete, quick fixes, references, rename, signature help, inlay hints, and jump-to-definition across your project. It shares the same rules as the standalone static linter (`if-lang --check`), so you get consistent checks both while editing and before release. For the highlighting grammars, see [Syntax Highlighting]({{< ref "docs/reference/syntax-highlighting.md" >}}).

## Architecture & Build Separation

* **Excluded from `if-cli`**: The player-facing `if-cli` binary omits the linter and language server to keep game distributions small and clean.
* **Unified Dev Binary (`if-lang`)**: Includes both `if-lang --check` (CLI linter) and `if-lang --lsp` (Language Server over `stdio`).
* **Standalone `if-lsp` Binary**: A lightweight executable built from `./cmd/if-lsp` (or use the unified `if-lang` binary via `if-lang --lsp`). Neither editor extension bundles a language server; install `if-lsp` or `if-lang` separately on `PATH` (lookup order: `if-lsp`, then `if-lang --lsp`).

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
* **Story-Authoring Hints**: Flags unreachable rooms (`unreachable-room`), dead-end rooms (`dead-end-room`), and dims unused variables, custom words, and global objects (`unused-variable`, `unused-word`, `unused-object`).

### 2. Scope- & Context-Aware Autocomplete & Snippets

* Type `#` for rooms, `#room$` for that room's variables, `#room@` for objects in that room, and `#room@obj$` for object variables.
* Type `@` for objects (ranking current-room objects first), `@obj$` for object variables, and `@ obj < ` for parent templates.
* Type `$`, `$$`, or `&` for variables and read-only system variables (`$_*`).
* Type `<# ` for portable color/style tags (`bold`, `red`, `bg_blue`, `style_reset`) and web/media tags (`show_canvas`, `image`, `play_music`, `play_sound`).
* Inside `:`, `;`, `?`, `~`, and `%` script lines, autocomplete suggests built-in Forth words and custom `^` words.
* In `.iftest` files, autocomplete suggests `TEST`, `INPUT`, `OUTPUT`, `EXPECT`, `EXPECT_NOT`, and `ROOM` directives.

### 3. Hover, Signature Help & Inlay Hints

* **Hover**: Built-in Forth stack signatures + live **Right-to-Left Evaluation Order**, room connection stats, command aliases from `aliases.if`, and object/variable docs.
* **Signature Help**: Live parameter/operand-order hints while typing built-in words or custom `^` words.
* **Inlay Hints**: Subtle inline parameter labels for custom word arguments and non-commutative RPN ops (`-`, `object_move`).

### 4. Navigation, Refactoring & Quick Fixes

* **Go to Definition & Find All References**: Jump to or list all usages of `#rooms`, `@objects`, custom `^` words, and `$variables` across the workspace.
* **Rename Symbol (`F2`)**: Safely rename variables, objects, custom words, and rooms (including renaming `rooms/<name>.if`) across all files.
* **Quick Fixes (`Cmd+.` / `Ctrl+.`)**: Declare undefined variables in the current file or `variables.if`, create missing `rooms/<name>.if` files, add missing sigils, or apply fuzzy typo suggestions.
* **Workspace Symbols (`Cmd+T`)**, **Semantic Tokens**, **Document Formatting**, **Folding**, **CodeLens** (room reachability, reference counts, `.iftest` runner), and **Interactive Room Graph** preview in VS Code (`Interactive Fiction: Show Room Graph`).

### 5. Document Outline

Populates the VS Code **Outline** panel and breadcrumbs with `@` objects (and their nested `!` commands and `$` variables), room `!` commands, and `>` choice menus.

## Installing the VS Code & Zed Extensions

Neither extension bundles a language server. Install `if-lsp` or `if-lang` separately and put it on your `PATH`:

```bash
go install github.com/davidseegert/if-lang/cmd/if-lsp@latest
# or the unified binary (runs `if-lang --lsp`)
go install github.com/davidseegert/if-lang/cmd/if-lang@latest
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

* **VS Code (`if.languageServer.path`)**: Optional custom path to an `if-lsp` executable or the unified `if-lang` binary (`--lsp` is passed automatically). When left empty (default), the extension checks workspace binaries, then `if-lsp` and `if-lang --lsp` on `PATH`.
* **Zed (`lsp.if-lsp.binary.path`)**: Optional custom binary path in Zed's `settings.json`; defaults to `if-lsp`, then `if-lang --lsp` on `PATH`.
* **VS Code Commands**: **Restart Language Server**, **Show Room Graph**, **Run Story Test (`.iftest`)**, and **Check Story Project (Lint)**.

## CLI Static Checker

Run the exact same validation checks from your terminal or in CI:

```bash
# Check default 'data' directory
if-lang --check

# Check a custom game folder
if-lang --check path/to/game
```
