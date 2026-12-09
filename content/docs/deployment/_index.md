---
title: "Deployment"
weight: 35
description: "Deploying and distributing your Interactive Fiction games."
---

# Deploying Your Interactive Fiction Game

Once you have written a masterpiece in the `.if` scripting language, it's time to share it with players! The `if-lang` toolchain provides multiple compiler and runtime targets to suit different platforms and playing styles:

1. **[Build Flags & Release Modes]({{< ref "build-flags.md" >}})**: Configure compilation with build tags like `dev` (developer shortcuts and `--debug` inspection) and `embedded` (single standalone binary).
2. **[CLI & Encryption (Terminal)]({{< ref "cli.md" >}})**: Distribute standard terminal-based executables, or bundle your game into a single AES-256-GCM encrypted binary.
3. **[Web Server (HTML)]({{< ref "server.md" >}})**: Run a lightweight single-player web server with customizable graphics, music, and sound.
4. **[WebAssembly (WASM)]({{< ref "wasm.md" >}})**: Compile your entire game into a standalone WASM application that runs client-side in the browser and saves progress to `localStorage`.
5. **[Z-Machine (`.z5` / `.z8`)]({{< ref "zcode.md" >}})**: Compile single-player CLI stories directly into standard Z-code binaries playable in Frotz, `dfrotz`, Gargoyle, or web Z-machine interpreters.
6. **[Multiplayer MUD]({{< ref "mud.md" >}})**: Host a multiplayer MUD (Multi-User Dungeon) server where players can explore the world, interact, and play together.

---

## Compiler & Runtime Targets Overview

| Target | Build / Tool | Output Artifact | UI & Media | Save Persistence | Best For |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **CLI** | `if-cli` / `if` | Native executable + `.if` files | Plain terminal (`[[...]]` stripped) | Local `.if` save files | Fast iteration & terminal play |
| **Embedded CLI** | `if-cli` (`-tags embedded`) + `if-encrypt` | Single native binary | Plain terminal (`[[...]]` stripped) | Local `.if` save files | Spoiler-free desktop distribution |
| **Web Server (HTML)** | `if-server` / `if --server` | HTTP server + HTML/JS/CSS | Canvas images, looping music, SFX, choice buttons | Server-side `.if` files | Hosted multimedia & graphic-novel games |
| **WebAssembly (WASM)** | `GOOS=js GOARCH=wasm` (`./wasm.sh`) | `if-wasm.wasm` + `index.html` | Canvas images, looping music, SFX, choice buttons | Browser `localStorage` | Serverless static web hosting (GitHub Pages, Netlify) |
| **Z-Machine (`.z5`/`.z8`)** | `if-zcode` / `if --zcode` | `.z5` or `.z8` story file | Classic Z-machine text + Unicode (`[[...]]` stripped) | Interpreter native (`@save` / `@restore`) | Retro interpreters (Frotz, Gargoyle) & Z-code players |
| **Multiplayer MUD** | `if-mud-server` + `if-mud-client` | REST server + terminal/web clients | Shared rooms, broadcasts, emotes, whispers | Per-user server state + auth | Online multi-player adventures |
