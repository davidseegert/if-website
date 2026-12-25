---
title: "Deployment"
layout: single
weight: 35
description: "Deploying and distributing your Interactive Fiction games."
keywords:
  - deployment
  - deploy
  - distribute
  - distribution
  - publish
  - sharing
  - targets
  - compilers
  - runtime
  - platforms
  - export
---

# Deploying Your Interactive Fiction Game

if-lang follows a "write once, play anywhere" model. You write your game in plain `.if` files (rooms, objects, puzzles, and text) without committing to a single platform upfront. Once your story is ready to share, you can package or compile those same files for wherever your players are: a browser link with no server needed, a standalone terminal program, a self-hosted web app with music and art, a classic interactive fiction interpreter, or a multiplayer online world. Use the quick guide below to pick a target.

### Which Target Should You Pick?

* **Want players to open a link in any web browser with zero server setup?** Pick **[WebAssembly (WASM)]({{< ref "docs/deployment/wasm.md" >}})** or **[ES5 JavaScript]({{< ref "docs/deployment/js.md" >}})** (works even from `file://` and embedded JS engines).
* **Want a single downloadable terminal app with your `.if` scripts encrypted inside?** Pick **[CLI & Encryption]({{< ref "docs/deployment/cli.md" >}})**.
* **Want custom HTML/CSS, background music, sound effects, or images?** Pick **[Web Server (HTML)]({{< ref "docs/deployment/server.md" >}})** or **[WebAssembly (WASM)]({{< ref "docs/deployment/wasm.md" >}})**.
* **Want players to explore and chat together online (or host on shared PHP hosting)?** Pick **[Multiplayer MUD]({{< ref "docs/deployment/mud.md" >}})** or **[PHP Web & MUD Backend]({{< ref "docs/deployment/php.md" >}})**.
* **Want to play on classic interactive fiction interpreters or native desktop/retro hardware?** Pick **[Z-Machine]({{< ref "docs/deployment/zcode.md" >}})**, **[Glulx]({{< ref "docs/deployment/glulx.md" >}})**, or **[ANSI C89]({{< ref "docs/deployment/c.md" >}})**.

## All Deployment Guides

1. **[Build Flags & Release Modes]({{< ref "docs/deployment/build-flags.md" >}})**: Configure compilation with Go build tags (`dev` for `--debug` tools, `embedded` for single-file encrypted binaries).
2. **[CLI & Encryption (Terminal)]({{< ref "docs/deployment/cli.md" >}})**: Distribute terminal executables or bundle your story into a single AES-256-GCM encrypted binary.
3. **[Web Server (HTML)]({{< ref "docs/deployment/server.md" >}})**: Run a single-player HTTP web server with customizable graphics, music, and sound.
4. **[WebAssembly (WASM)]({{< ref "docs/deployment/wasm.md" >}})**: Compile your entire game into a serverless browser app that saves progress to `localStorage`.
5. **[Z-Machine (`.z5` / `.z8`)]({{< ref "docs/deployment/zcode.md" >}})**: Compile single-player CLI stories into standard Z-code binaries playable in Frotz, `dfrotz`, Gargoyle, or web interpreters.
6. **[ANSI C89 Native (`.c`)]({{< ref "docs/deployment/c.md" >}})**: Transpile single-player CLI stories into portable, dependency-free C89 source code you can compile with any C compiler.
7. **[ES5 JavaScript (`.js` / UMD)]({{< ref "docs/deployment/js.md" >}})**: Compile single-player stories into a standalone ES5 UMD module (or bundled HTML player) for browsers, Node.js, and embedded JS engines.
8. **[PHP Web & MUD Backend (`.php`)]({{< ref "docs/deployment/php.md" >}})**: Compile single-player or multiplayer MUD stories into a zero-dependency PHP web backend (`game.php` + `index.html`) for standard shared PHP hosting.
9. **[Glulx 3.1.2 (`.ulx`)]({{< ref "docs/deployment/glulx.md" >}})**: Compile single-player CLI stories into 32-bit Glulx binaries with full Glk Unicode I/O and floating-point support.
10. **[Multiplayer MUD]({{< ref "docs/deployment/mud.md" >}})**: Host a persistent Multi-User Dungeon server where players explore, emote, chat, and trade together.
11. **[Target Compatibility & Limits]({{< ref "docs/deployment/compatibility.md" >}})**: Compare supported features, unsupported words, parser caveats, and runtime limits across all targets.

## Compiler & Runtime Targets Overview

| Target | Build / Tool | Output Artifact | UI & Media | Save Persistence | Best For |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **CLI** | `if-cli` / `if` | Native executable + `.if` files | ANSI colour/styles on TTY (`NO_COLOR` respected), host/media tags stripped; `--tags=false` / `$ _tags false` gives plain output | Local `.if` save files | Fast iteration & terminal play |
| **Embedded CLI** | `if-cli` (`-tags embedded`) + `if-encrypt` | Single native binary | Same as CLI | Local `.if` save files | Spoiler-free desktop distribution |
| **Web Server (HTML)** | `if-server` / `if --server` | HTTP server + HTML/JS/CSS | Styled spans + canvas images, looping music, SFX, choice buttons | Server-side `.if` files | Hosted multimedia & visual-novel games |
| **WebAssembly (WASM)** | `if-wasm` (`GOOS=js GOARCH=wasm` + `if-encrypt`) | `if-wasm.wasm` + `index.html` | Styled spans + canvas images, looping music, SFX, choice buttons | Browser `localStorage` | Serverless static web hosting (GitHub Pages, Netlify) |
| **Z-Machine (`.z5`/`.z8`)** | `if-zcode` / `if --zcode` | `.z5` or `.z8` story file | Native colours/styles (`set_colour`, `set_text_style`) + Unicode; host/media tags stripped | Interpreter native (`@save` / `@restore`) | Retro interpreters (Frotz, Gargoyle) & Z-code players |
| **Glulx 3.1.2 (`.ulx`)** | `if-glulx` / `if --glulx` | `.ulx` story file | 32-bit Glk UTF-32 text + floats + best-effort Glk style hints; host/media tags stripped | Glk prompt `@save` / `@restore` | Large stories, decimals, modern Glulx interpreters (Gargoyle, Quixe) |
| **ANSI C89 (`.c`)** | `if-c` / `if --c` | `.c` source → native binary | ANSI colour/styles on TTY (`NO_COLOR`/pipes plain); host/media tags stripped | Local `IFSAVE1` files | Native executables on nearly any OS / architecture |
| **ES5 JavaScript (`.js`)** | `if-js` / `if --js` | `.js` (UMD) or bundled `.html` | Canvas, music, SFX, choice buttons (or stripped via host flag) | `localStorage` or host JSON storage | Serverless HTML (`file://`), legacy browsers, Node.js, QuickJS/Rhino |
| **PHP Web & MUD (`.php`)** | `if-php` / `if --php [--mud]` | `game.php` + `index.html` | Canvas, music, SFX, choice buttons, status bar | Server-side `.if` files (`_world/` shards in `--mud`) | Shared PHP hosting (FTP/cPanel), solo or multiplayer MUD without a Go daemon |
| **Multiplayer MUD** | `if-mud-server` + `if-mud-client` | REST server + terminal/web clients | Shared rooms, broadcasts, emotes, whispers | Per-user server state + auth | Online multiplayer adventures |
