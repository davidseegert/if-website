---
title: "Deployment"
weight: 35
description: "Deploying and distributing your Interactive Fiction games."
---

# Deploying Your Interactive Fiction Game

Once you have written a masterpiece in the `.if` scripting language, it's time to share it with players! The Interactive Fiction engine provides multiple flexible deployment targets to suit different platforms and playing styles:

1. **[Build Flags & Release Modes]({{< ref "build-flags.md" >}})**: Configure compilation with build tags like `debug` (developer shortcuts and verbose logs) and `embedded` (single standalone binary).
2. **[CLI & Encryption (Terminal)]({{< ref "cli.md" >}})**: Distribute standard terminal-based executables, or bundle your game into a single encrypted binary.
3. **[Web Server (HTML)]({{< ref "server.md" >}})**: Run a lightweight single-player web server with customizable graphics, music, and sound.
4. **[WebAssembly (WASM)]({{< ref "wasm.md" >}})**: Compile your entire game into a standalone WASM application that runs client-side in the browser and saves progress to local storage.
5. **[Multiplayer MUD]({{< ref "mud.md" >}})**: Host a multiplayer MUD (Multi-User Dungeon) server where players can explore the world, interact, and play together.
