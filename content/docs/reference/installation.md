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

Before writing your first story, you need the if-lang engine on your computer so you can run, check, and playtest your `.if` files locally. Setup is light: there is no heavy IDE, package manager, or complicated toolchain to install. Once the single `if` executable is in place, creating a new game project takes one command, and editing takes nothing more than a plain text editor. Below, you can either download a prebuilt binary (the quickest option for most people) or build from source with Go if you want the latest version.

## Option 1: Download a Prebuilt Binary (Fastest)

1. Visit the [GitHub Releases Page](https://github.com/davidseegert/if-lang/releases).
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
git clone https://github.com/davidseegert/if-lang.git
cd if-lang
go build -tags dev -o if ./cmd/if
```

This creates the `if` executable in the repository root.

## Optional: Editor Support (VS Code & Zed)

While you can edit `.if` files in any plain-text editor, the official **VS Code** and **Zed** extensions add syntax highlighting, indentation, and bracket matching for `.if` and `.iftest` files. The VS Code extension can also talk to the separately installed `if`/`if-lsp` language server for live error checking, hover docs for stack execution order, and autocomplete for rooms, objects, and variables.

See [Syntax Highlighting]({{< ref "docs/reference/syntax-highlighting.md" >}}) for the editor packages and [VS Code Extension & Language Server]({{< ref "docs/reference/vscode-lsp.md" >}}) for setup details.

## Next Step

Once `./if --help` works, try the **[Getting Started Tutorial]({{< ref "docs/tutorial/getting-started.md" >}})** or jump straight to **[File Structure]({{< ref "docs/reference/file-structure.md" >}})**.
