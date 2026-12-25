---
title: "PHP Web & MUD Backend"
weight: 38
description: "Compile single-player or multiplayer MUD .if games into a standalone, zero-dependency PHP web backend and HTML player for standard shared PHP hosting."
keywords:
  - php
  - shared hosting
  - cpanel
  - ftp
  - web backend
  - mud
  - multiplayer
  - localstorage
  - cookie
  - flock
---

# PHP Web & MUD Backend (`.php`)

To host a story or a multiplayer **MUD** on regular web space (the same kind of PHP web hosting used for WordPress or personal sites, where you upload files via FTP or a control panel), use the **PHP compiler** (`if-php` or `if --php`). It builds a self-contained `game.php` and a matching `index.html`. Upload both files, make sure PHP can write to `save/`, and the game is live.

## 1. Quick Start

```bash
# Single-player PHP web build (outputs game.php + index.html)
./if --php -game data -out dist/game.php

# Multiplayer MUD PHP build (bakes IF_MUD_MODE = true into game.php)
./if --php --mud -game my_mud -out dist/game.php

# Or use the standalone compiler binary
./if-php --mud -game my_mud -out dist/game.php -html dist/index.html
```

### CLI Options

| Flag | Default | Description |
| :--- | :--- | :--- |
| `-game <dir>` | `data` | Path to the `.if` game data directory. |
| `-out <path>` | `game.php` | Output standalone PHP backend file. |
| `-html <path>` | `index.html` next to `-out` | Output vanilla HTML/JS/CSS player wired to `game.php`. Pass `-html none` to skip HTML generation. |
| `-save-dir <dir>` | `save` | Relative directory next to `game.php` where save files and world state are stored. |
| `--mud` | `false` | Bake multiplayer MUD mode (`const IF_MUD_MODE = true;`) into `game.php` at compile time. |
| `-tags <true\|false>` | from `$ _tags` (default `true`) | Keep `<# ... #>` presentation/media tags for the browser shell (`true`) or strip them at compile time (`false`). |

## 2. Single-Player vs. MUD Mode

The mode is baked into `game.php` when you compile, so no server flags or `.htaccess` rewrite rules are needed on the host:

| Feature | Single-Player (`./if --php`) | Multiplayer MUD (`./if --php --mud`) |
| :--- | :--- | :--- |
| **Target flags** | `$_php` is `"true"`, `$_mud` is `"false"` | `$_mud` is `"true"`, `$_php` is `"false"` |
| **Session tracking** | Browser `localStorage` session ID (`if:<id>:sid`) sent via JSON/header (no cookies) | `HttpOnly; SameSite=Lax` cookie (`if_sid`) |
| **Saves** | Plain-text `.if` per session: `save/<sid>/_current.if` and `save/<sid>/<slot>.if` | Per-user `save/players/<user>.if` + PBKDF2-HMAC-SHA256 `save/users/<user>.if` |
| **Shared world (`$*`, `@*`)** | Degrades to per-session local state | Sharded plain-text `save/_world/{variables.if,rooms/<room>.if,objects/<obj>.if}` serialized with `flock(LOCK_EX)` |
| **Live multiplayer** | Not enabled | File-backed `_events.log` + `_presence.json` polled automatically by `index.html`; idle users pruned after 5 minutes |

## 3. Shared Hosting Notes

* **Requirements:** PHP 8.0+ (uses only standard built-in functions: `json`, `hash_pbkdf2`, `flock`, `random_bytes`; `mbstring` recommended for UTF-8 case folding).
* **Save Directory Protection:** On first write, `game.php` creates `save/.htaccess` (`Require all denied` / `Deny from all`) to block direct HTTP browsing of save and user files on Apache hosts. On Nginx, deny public access to `/save/`.
* **Human-Readable `.if` Saves:** All persistent player saves and `_world/` shards use plain `.if` key/value syntax. Mid-turn pauses (such as `>` choices or `> <word&x>` prompts inside loops) use a temporary `_vm.state` file that is removed as soon as the turn finishes.
* **No Story Source Exposed:** Because your game runs server-side inside `game.php`, players only see the rendered output in the browser.

See [Target Compatibility & Limits]({{< ref "docs/deployment/compatibility.md" >}}) for how PHP compares with the Go, JS, C89, Z-Machine, and Glulx targets.
