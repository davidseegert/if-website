---
title: "Glulx 3.1.2 (.ulx)"
weight: 37
description: "Compile single-player CLI .if games directly into standard 32-bit Glulx 3.1.2 (.ulx) binaries with Unicode and floating-point support."
---

# Glulx Compilation (`.ulx`)

The **Glulx compiler** (`if-glulx` or `if --glulx`) compiles single-player CLI `.if` projects directly into standard **Glulx 3.1.2 (`.ulx`)** story binaries using only the Go standard library, with no external assembler required.

Compared to Z-machine `.z5`/`.z8`, Glulx offers a **32-bit virtual machine** with no 64 KB RAM cap, full UTF-32 **Glk Unicode I/O**, and native IEEE-754 **floating-point math**. Output files run in interpreters such as **Glulxe**, **Git**, **Gargoyle**, **Spatterlight**, and web interpreters like **Quixe**.

---

## 1. Quick Start

```bash
# Compile a project to Glulx 3.1.2 (.ulx)
./if --glulx -game data -out story.ulx

# Or use the standalone compiler binary
./if-glulx -game my_story -out my_story.ulx
```

### CLI Options

| Flag | Default | Description |
| :--- | :--- | :--- |
| `-game <dir>` | `data` | Path to the `.if` game data directory. |
| `-out <path>` | `story.ulx` | Output `.ulx` story file path. |

---

## 2. Why Glulx vs Z-Machine?

| Capability | Z-Machine (`.z5`/`.z8`) | Glulx 3.1.2 (`.ulx`) |
| :--- | :--- | :--- |
| **Address Space / Story Size** | 256 KB (`.z5`) / 512 KB (`.z8`), 64 KB RAM | 32-bit address space (no practical size limit) |
| **Arithmetic** | 16-bit signed integers (`-32768..32767`) | 32-bit signed integers + IEEE-754 `float32` |
| **Unicode Text** | ZSCII + up to 97 extra BMP characters | Full UTF-32 Glk (`glk_put_char_stream_uni` / line input) |
| **Save / Restore / Restart** | Native `@save` / `@restore` / `@restart` | Native Glk prompt `@save` / `@restore` / `@restart` |

---

## 3. Supported Language Features

- **World & Parser**: Rooms (`rooms/**/*.if`), objects (`@obj, optional < parent`), inheritance (`objects/*.if`), optional-word object scoring, `?`/`~` guards, consecutive `!` aliases, global commands, `aliases.if`, and single-word object examination.
- **Scripting & Math**: Right-to-left Forth stack execution, integer & `float32` arithmetic (`+`, `-`, `*`, `/`), comparisons, `%` conditional loops, `%var` iterator loops, synchronous `>` choice menus, `<word$x>` / `<number$x>` placeholders, custom `words/*.if`, and all callbacks.
- **Scoped Variables & Inventory**: Bubble-up `$var`, explicit `$$` / `#room$` / `@obj$` scopes, per-turn `&` temp variables, overflow runtime variables, system variables (`$_room`, `$_amount`, `$_location`, `$_taken`, `$_mud`), `take`, `drop`, `use`, `has`, `display_inventory`, and `input` / `input_word` / `input_number` / `input_float`.
- **Full VM Snapshot Saves**: `save`, `load`, and `reset` map directly to Glk fileref/stream selectors + Glulx `@save`, `@restore`, and `@restart`, capturing all RAM variables, object states, dynamic strings, and VM call stack.

---

## 4. CLI-Mode Caveats

- **Single-Player CLI Mode Only**: MUD/multiplayer and password words (`say`, `whisper`, `login`, `input_password`, etc.) emit compile warnings and a runtime unsupported message.
- **Multimedia Protocol Tags Stripped**: Web/audio tags (`[[SHOW_CANVAS]]`, `[[IMAGE ...]]`, `[[PLAY_MUSIC ...]]`, `[[PLAY_SOUND ...]]`) are omitted cleanly.
- **Interpreter-Native Saves**: `save` and `load` use the Glk interpreter's file prompt rather than `.if` slot names.
