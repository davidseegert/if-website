---
title: Download
---

# Download & Install

You can start writing Interactive Fiction games in minutes—either by downloading a prebuilt binary or by building the engine from source.

---

## Option 1: Prebuilt Releases (Recommended for Writers)

If you just want to write and play `.if` stories without installing any programming tools:

1. Download the latest archive for **Windows**, **macOS**, or **Linux** from the [GitHub Releases Page](https://github.com/davidseegert/interactive-fiction/releases).
2. Unzip it into a folder on your computer.
3. Verify it works by opening a terminal in that folder and running:

```bash
./if --help
```

From there, follow the **[Getting Started Tutorial]({{< ref "docs/tutorial/getting-started.md" >}})** to build your first playable adventure.

---

## Option 2: Build from Source (Developers)

If you have [Go](https://go.dev/) installed and want the latest features or custom builds, clone the repository and build the unified developer binary (`if`):

```bash
git clone https://github.com/davidseegert/interactive-fiction.git
cd interactive-fiction
go build -C if-lang -tags dev -o if ./cmd/if
```

To run all tests and build every standalone binary (`if`, `if-cli`, `if-server`, `if-mud-server`, `if-mud-client`, `if-zcode`, `if-glulx`, `if-c`, `if-encrypt`, `if-lsp`), run:

```bash
./build.sh
```

---

## Next Steps

* **[Getting Started Tutorial]({{< ref "docs/tutorial/getting-started.md" >}})**: Build your first escape-room game step by step.
* **[Installation Reference]({{< ref "docs/reference/installation.md" >}})**: Detailed setup notes and optional VS Code syntax highlighting.
* **[Deployment Guides]({{< ref "docs/deployment/_index.md" >}})**: Export your game for terminal, browser (Web Server / WASM), Z-Machine, Glulx, C89, or multiplayer MUD.
