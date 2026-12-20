---
title: Installation
weight: 10
keywords:
  - installation
  - install
  - setup
  - download
  - prebuilt binary
  - release
  - build from source
  - go
  - golang
  - prerequisites
  - editor support
  - vscode
  - getting started
---

# Installation

Before writing your first story, you need the if-lang engine on your computer so you can run, validate, and playtest your `.if` files locally.

Think of this as setting up your desk before writing: once the `if` executable is ready, creating a new game takes a single command.

## Option 1: Download a Prebuilt Binary (Fastest)

1. Visit the [GitHub Releases Page](https://github.com/davidseegert/interactive-fiction/releases).
2. Download the package for your operating system (Windows, macOS, or Linux).
3. Unzip it into a folder on your computer.
4. Open a terminal in that folder and verify it runs:

```bash
./if --help
```

*(On Windows PowerShell or Command Prompt, run `if.exe --help`.)*

## Option 2: Build from Source (Requires Go)

If you prefer building the latest version directly from source code:

1. Install [Go](https://go.dev/) on your system.
2. Clone the repository and build the unified developer executable (`if`):

```bash
git clone https://github.com/davidseegert/interactive-fiction.git
cd interactive-fiction
go build -C if-lang -tags dev -o if ./cmd/if
```

This creates the `if` executable inside `if-lang/` (or run `./build.sh` from the repository root to run the test suite and build all standalone tools).

## Optional: Editor Support (VS Code)

While you can edit `.if` files in any plain-text editor, we recommend [VS Code](https://code.visualstudio.com/) with the official **Interactive Fiction extension**. It adds syntax highlighting and talks to the separately installed `if`/`if-lsp` language server for live error checking, hover docs for stack execution order, and autocomplete for rooms, objects, and variables.

See [VS Code Extension & Language Server]({{< ref "docs/reference/vscode-lsp.md" >}}) for setup details.

## Next Step

Once `./if --help` works, try the **[Getting Started Tutorial]({{< ref "docs/tutorial/getting-started.md" >}})** or jump straight to **[File Structure]({{< ref "docs/reference/file-structure.md" >}})**.
