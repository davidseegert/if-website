---
title: "Glulx 3.1.2 (.ulx)"
weight: 37
description: "Compile single-player CLI .if games directly into standard 32-bit Glulx 3.1.2 (.ulx) binaries with Unicode and floating-point support."
keywords:
  - glulx
  - ulx
  - glulxe
  - git interpreter
  - 32-bit
  - unicode
  - floating point
  - compiler
  - story file
  - interpreter
  - z-machine alternative
  - retro
---

# Glulx Compilation (`.ulx`)

**Glulx** is a modern 32-bit virtual machine for interactive fiction designed to lift the Z-Machine's 64 KB memory and 16-bit integer limits. The if-lang **Glulx compiler** (`if-glulx` or `if --glulx`) compiles single-player CLI `.if` projects directly into standard **Glulx 3.1.2 (`.ulx`)** story files using only the Go standard library—no external assembler required.

Compared to Z-Machine `.z5`/`.z8`, Glulx adds a **32-bit address space**, full UTF-32 **Glk Unicode I/O**, and native IEEE-754 **floating-point math**. Output files run in interpreters such as **Glulxe**, **Git**, **Gargoyle**, **Spatterlight**, and web interpreters like **Quixe**.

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
| `-tags <true\|false>` | from `$ _tags` (default `true`) | Compile `<# ... #>` presentation tags to Glk style hints / `glk_set_style`; `false` strips them at compile time. |

## 2. Why Glulx vs Z-Machine?

| Capability | Z-Machine (`.z5`/`.z8`) | Glulx 3.1.2 (`.ulx`) |
| :--- | :--- | :--- |
| **Address Space / Story Size** | 256 KB (`.z5`) / 512 KB (`.z8`), 64 KB RAM | 32-bit address space (no practical size limit) |
| **Arithmetic** | 16-bit signed integers (`-32768..32767`) | 32-bit signed integers + IEEE-754 `float32` |
| **Unicode Text** | ZSCII + up to 97 extra BMP characters | Full UTF-32 Glk (`glk_put_char_stream_uni` / line input) |
| **Save / Restore / Restart** | Native `@save` / `@restore` / `@restart` | Native Glk prompt `@save` / `@restore` / `@restart` |

*(Need `.z5`/`.z8` for classic Frotz? See [Z-Machine Compilation]({{< ref "docs/deployment/zcode.md" >}}).)*

## 3. Supported Language Features

* **World & Parser:** Rooms (`rooms/**/*.if`), objects (`@obj, optional < parent`), inheritance (`objects/*.if`), optional-word object scoring, `?`/`~` guards, consecutive `!` aliases, global commands, `aliases.if`, and single-word object examination.
* **Scripting & Math:** Right-to-left Forth stack execution, integer & `float32` arithmetic (`+`, `-`, `*`, `/`), comparisons, `%` conditional loops, `%var` iterator loops, synchronous `>` choice menus, `<word$x>` / `<number$x>` placeholders, custom `words/*.if`, and all callbacks.
* **Scoped Variables & Inventory:** Bubble-up `$var`, explicit `$$` / `#room$` / `@obj$` scopes, per-turn `&` temp variables, overflow runtime variables, system variables (`$_room`, `$_object`, `$_room_name`, `$_object_name`, `$_name`, `$_amount`, `$_location`, `$_taken`, `$_mud`, `$_go`, `$_js`, `$_c`, `$_z`, `$_glulx`, `$_input`), `player_take`, `player_drop`, `player_use`, `player_has`, `player_inventory`, `player_inventory_print`, `object_move`, `object_hide`, `object_show` (`#_hidden`), flow/logic/string/math words (`break`, `continue`, `return`, `and`, `or`, `mod`, `min`, `max`, `floor`, `abs`, `pick`, `str_*`), room lifecycle hooks (`_enter`, `_exit`), conditional choices (`? <cond>`, `0` auto-numbering), `<object$var>` / `<text$var>`, and `input` / `input_word` / `input_number` / `input_float`.
* **Full VM Snapshot Saves:** `save`, `load`, and `reset` map directly to Glk fileref/stream selectors + Glulx `@save`, `@restore`, and `@restart`, capturing all RAM variables, object states, dynamic strings, and VM call stack.
* **Status Line (`^ _status`):** When a `^ _status` callback is defined, the story opens a native 1-row Glk `TextGrid` window above the main `TextBuffer` window, clearing and redrawing it before each prompt, then restores the main window. Output is written raw (no flattening or truncation); keep the callback to a single fitting line. Presentation tags in the callback map to Glk style hints as in normal output.

## 4. CLI-Mode Caveats

* **Single-Player CLI Mode Only:** MUD/multiplayer and password words (`mud_say`, `mud_whisper`, `mud_login`, `input_password`, etc.) emit compile warnings and a runtime unsupported message.
* **Style Tags → Glk Style Hints (best-effort):** `<# red #>`, `<# bg_blue #>`, `<# bold #>`, `<# italic #>`, `<# reverse #>`, `<# fixed #>`, and `<# style_reset #>` map the combined state onto the custom `style_User1` slot via `glk_stylehint_set`/`glk_stylehint_clear` plus `glk_set_style`. Glk treats style hints as suggestions and many interpreters only consult hints when a window is created, so exact colours/attributes depend on the interpreter; plain prose and scoping semantics are identical. `--tags=false` strips presentation tags.
* **Web/Media Tags Dropped:** Web/media tags (`<# show_canvas #>`, `<# image ... #>`, `<# play_music ... #>`, `<# play_sound ... #>`) are ignored by the Glulx target registry and omitted cleanly.
* **Interpreter-Native Saves:** `save` and `load` use the Glk interpreter's file prompt rather than `.if` slot names.
