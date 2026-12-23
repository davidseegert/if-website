---
title: "Z-Machine (.z5 / .z8)"
weight: 35
description: "Compile single-player CLI .if games directly into standard Z-machine (.z5 or .z8) story files."
keywords:
  - z-machine
  - zcode
  - z5
  - z8
  - infocom
  - frotz
  - dfrotz
  - interpreter
  - story file
  - compiler
  - retro
  - 256 kb
  - text adventure
  - portable
---

# Z-Machine Compilation (`.z5` / `.z8`)

Back in the 1980s, Infocom built a small virtual machine called the **Z-Machine** so classic text adventures like *Zork* could run on almost every home computer of the era. Four decades later, it is still widely supported on modern desktops, phones, web players like Parchment, and vintage hardware. The if-lang **Z-Machine compiler** (`if-zcode` or `if --zcode`) turns your single-player CLI `.if` story directly into standard **`.z5` or `.z8` story files** with no Inform 6 or ZILF setup required, ready to play in interpreters like **Frotz**, **`dfrotz`**, **Gargoyle**, and **Spatterlight**.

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
| `-tags <true\|false>` | from `$ _tags` (default `true`) | Compile `<# ... #>` presentation tags to native Z-machine style/colour opcodes; `false` strips them at compile time. |

## 2. Target Versions (`v5` vs `v8`)

| Version | Max Story Size | Max Dynamic + Static RAM | When to Use |
| :--- | :--- | :--- | :--- |
| **v5 (`.z5`)** | 256 KB (262,140 bytes) | 64 KB | Default for most adventures; widest retro interpreter compatibility. |
| **v8 (`.z8`)** | 512 KB (524,280 bytes) | 64 KB | Larger text-heavy stories that exceed 256 KB. |

In `auto` mode, the compiler builds `.z5` first unless the output extension is `.z8`, and automatically retries as `.z8` if the `.z5` size cap is exceeded.

## 3. Supported Language Features

* **World & Parser:** Rooms (`rooms/**/*.if`), objects (`@obj, optional < parent`), inheritance (`objects/*.if`), optional-word object scoring, `?`/`~` guards around `@` objects and `!` commands, consecutive `!` aliases, global commands (`commands.if` / `commands/*.if`), `aliases.if`, and single-word object examination.
* **Scripting & Control Flow:** Right-to-left Forth stack execution (`:` / `;`), `?`/`~` conditionals, `%` conditional loops, `%var` iterator loops (ranges `1..3`, `3..1`, and shadowing), `>` interactive choices, `<word$x>` / `<number$x>` command placeholders, custom `words/*.if`, and lifecycle callbacks (`^ _load`, `^ _before_input`, `^ _after_output`, etc.).
* **State & Inventory:** Scoped/bubble-up persistent `$` variables, global `$$` / `#room$` / `@obj$` references, per-turn `&` temp variables, system variables (`$_room`, `$_object`, `$_room_name`, `$_object_name`, `$_name`, `$_amount`, `$_location`, `$_taken`, `$_mud`, `$_go`, `$_js`, `$_c`, `$_z`, `$_glulx`, `$_input`), `player_take`, `player_drop`, `player_use`, `player_has`, `player_inventory`, `player_inventory_print`, `object_move`, `object_hide`, `object_show` (`#_hidden`), flow/logic/string/math words (`break`, `continue`, `return`, `and`, `or`, `mod`, `min`, `max`, `floor`, `abs`, `pick`, `str_*`), room lifecycle hooks (`_enter`, `_exit`), conditional choices (`? <cond>`, `0` auto-numbering), `<object$var>` / `<text$var>`, and `input` / `input_word` / `input_number`.
* **Unicode & Localization:** Automatically generates a per-game Z-machine **Unicode Translation Table** (supporting German umlauts `ä ö ü Ä Ö Ü ß`, `» «`, em-dashes, etc.) and folds uppercase umlauts during input tokenization.
* **Saves & Control:** `save`, `load`, `reset`, and `quit` compile to native Z-machine `@save`, `@restore`, `@restart`, and `@quit` opcodes.
* **Status Line (`^ _status`):** When a `^ _status` callback is defined, the story opens a native 1-line upper window (`@split_window 1`), redraws it with `@set_window 1` / `@set_cursor` / `@erase_line` before each prompt, and returns to the lower window for prose/input. Output is written raw (no flattening or truncation); keep the callback to a single fitting line. Presentation tags in the callback compile to native style/colour calls.

## 4. Known Z-Machine Limits

* **16-Bit Signed Integers Only:** The Z-machine has no floating-point instructions. Float literals truncate to 16-bit signed integers (`-32768..32767`) with a compile warning, `floor` returns integers unchanged, and `input_float` falls back to integer input.
* **Single-Player CLI Mode Only:** MUD/multiplayer and password words (`mud_say`, `mud_whisper`, `mud_login`, `input_password`, etc.) emit compile warnings and a runtime unsupported message.
* **Style Tags → Native Z-Machine Style/Colour:** `<# red #>`, `<# bg_blue #>`, `<# color_default #>`, `<# bg_default #>`, `<# bold #>`, `<# italic #>`, `<# reverse #>`, `<# fixed #>`, and `<# style_reset #>` compile to `set_colour` / `set_text_style` with a small runtime per-channel restore stack. Colours use the 12-entry Z-machine palette (default = colour `1`); interpreters may ignore background colours on some v5 implementations. `--tags=false` strips all presentation tags.
* **Web/Media Tags Dropped:** Web/media tags (`<# show_canvas #>`, `<# image ... #>`, `<# play_music ... #>`, `<# play_sound ... #>`) are ignored by the Z-machine target registry and omitted from output.
* **Interpreter-Native Saves:** `save` and `load` use the Z-machine interpreter's built-in file prompt (any `.if` slot-name argument is ignored).
* **Character Table Cap:** Up to 97 unique non-ASCII BMP characters can be registered in the Z-machine Unicode Translation Table per story.

*(Need 32-bit numbers, decimals, or unlimited Unicode? Consider [Glulx 3.1.2 (`.ulx`)]({{< ref "docs/deployment/glulx.md" >}}), or see [Target Compatibility & Limits]({{< ref "docs/deployment/compatibility.md" >}}).)*

## 5. Playing & Testing with Frotz

```bash
# Play interactively in terminal Frotz
frotz story.z5

# Run automated scripted tests with strict Z-machine error checking (-Z 3)
printf "look\ninventory\nquit\n" | dfrotz -q -m -w 1000 -h 999 -Z 3 story.z5
```
