---
title: "Z-Machine (.z5 / .z8)"
weight: 35
description: "Compile single-player CLI .if games directly into standard Z-machine (.z5 or .z8) story files."
---

# Z-Machine Compilation (`.z5` / `.z8`)

The **Z-Machine compiler** (`if-zcode` or `if --zcode`) compiles single-player CLI `.if` projects directly into standard **Z-machine v5 (`.z5`)** and **v8 (`.z8`)** story files—using only the Go standard library with **no external Inform 6 or ZILF toolchain** required.

Compiled story files run in any standard Z-machine interpreter such as **Frotz**, **`dfrotz`**, **Gargoyle**, **Spatterlight**, or browser-based Z-code players (e.g., Parchment).

---

## 1. Quick Start

```bash
# Auto-select v5 (automatically falls back to v8 if the story exceeds 256 KB)
./if --zcode -game data -out story.z5

# Force Z-machine v8 target
./if --zcode -game data -out story.z8 -version 8

# Using the standalone compiler binary
./if-zcode -game my_story -out my_story.z5
```

### CLI Options

| Flag | Default | Description |
| :--- | :--- | :--- |
| `-game <dir>` | `data` | Path to the `.if` game data directory. |
| `-out <path>` | `story.z5` / `story.z8` | Output story file path. |
| `-version <mode>` | `auto` | Target Z-machine version: `auto`, `5`, or `8` (also infers `8` when `-out` ends in `.z8`). |

---

## 2. Target Versions (`v5` vs `v8`)

| Version | Max Story Size | Max Dynamic + Static RAM | When to Use |
| :--- | :--- | :--- | :--- |
| **v5 (`.z5`)** | 256 KB (262,140 bytes) | 64 KB | Default for most adventures; widest retro interpreter compatibility. |
| **v8 (`.z8`)** | 512 KB (524,280 bytes) | 64 KB | Larger text-heavy stories that exceed 256 KB. |

In `auto` mode, the compiler builds `.z5` first unless the output extension is `.z8`, and automatically retries as `.z8` if the `.z5` size cap is exceeded.

---

## 3. Supported Language Features

- **World & Parser**: Rooms (`rooms/**/*.if`), objects (`@obj, optional < parent`), inheritance (`objects/*.if`), optional-word object scoring, `?`/`~` guards around `@` objects and `!` commands, consecutive `!` aliases, global commands (`commands.if` / `commands/*.if`), `aliases.if`, and single-word object examination.
- **Scripting & Control Flow**: Right-to-left Forth stack execution (`:` / `;`), `?`/`~` conditionals, `%` conditional loops, `%var` iterator loops (ranges `1..3`, `3..1`, and shadowing), `>` interactive choices, `<word$x>` / `<number$x>` command placeholders, custom `words/*.if`, and lifecycle callbacks (`onLoad`, `beforeInput`, `afterOutput`, etc.).
- **State & Inventory**: Scoped/bubble-up persistent `$` variables, global `$$` / `#room$` / `@obj$` references, per-turn `&` temp variables, system variables (`$_room`, `$_amount`, `$_location`, `$_taken`, `$_mud`), `take`, `drop`, `use`, `has`, `display_inventory` (`inventory`/`i`/`inv`), and `input` / `input_word` / `input_number`.
- **Unicode & Localization**: Automatically generates a per-game Z-machine **Unicode Translation Table** (supporting German umlauts `ä ö ü Ä Ö Ü ß`, `» «`, em-dashes, etc.) and folds uppercase umlauts during input tokenization.
- **Saves & Control**: `save`, `load`, `reset`, and `quit` compile to native Z-machine `@save`, `@restore`, `@restart`, and `@quit` opcodes.

---

## 4. Known Z-Machine Limits

- **16-Bit Signed Integers Only**: The Z-machine has no floating-point instructions. Float literals truncate to 16-bit signed integers (`-32768..32767`) with a compile warning, and `input_float` falls back to integer input.
- **Single-Player CLI Mode Only**: MUD/multiplayer and password words (`say`, `whisper`, `login`, `input_password`, etc.) emit compile warnings and a runtime unsupported message.
- **Multimedia Protocol Tags Stripped**: Web/audio tags (`[[SHOW_CANVAS]]`, `[[IMAGE ...]]`, `[[PLAY_MUSIC ...]]`, `[[PLAY_SOUND ...]]`) are automatically omitted from Z-machine output.
- **Interpreter-Native Saves**: `save` and `load` use the Z-machine interpreter's built-in file prompt (any `.if` slot-name argument is ignored).
- **Character Table Cap**: Up to 97 unique non-ASCII BMP characters can be registered in the Z-machine Unicode Translation Table per story.

---

## 5. Playing & Testing with Frotz

```bash
# Play interactively in terminal Frotz
frotz story.z5

# Run automated scripted tests with strict Z-machine error checking (-Z 3)
printf "look\ninventory\nquit\n" | dfrotz -q -m -w 1000 -h 999 -Z 3 story.z5
```
