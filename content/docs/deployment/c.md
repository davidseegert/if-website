---
title: "ANSI C89 Native"
weight: 36
description: "Transpile single-player CLI .if games to portable, dependency-free ANSI C89 source code for nearly any OS or architecture."
keywords:
  - ansi c
  - c89
  - c90
  - c transpiler
  - native
  - portable
  - standalone
  - compiled
  - gcc
  - clang
  - source code
  - offline
  - embedded
---

# ANSI C89 Transpiler (`.c`)

If you want a fast, small binary that should still compile decades from now, plain C is a solid target. The **ANSI C89 transpiler** (`if-c` or `if --c`) converts your `.if` game into a single self-contained **ANSI C89** (ISO C90) `.c` source file that needs only the C standard library and `-lm`. Because C89 works with almost every desktop, server, retro PC, and embedded compiler (GCC, Clang, MSVC, MinGW, TCC, DJGPP, and others), you get fast native executables without bundling a Go runtime or interpreter.

## 1. Quick Start

```bash
# Transpile a project to ANSI C89
./if --c -game data -out story.c

# Or use the standalone transpiler binary
./if-c -game my_story -out my_story.c

# Compile with strict ANSI C89 warnings enabled
cc -std=c89 -pedantic -Wall -Wextra -Werror -O2 my_story.c -lm -o my_story
```

### CLI Options

| Flag | Default | Description |
| :--- | :--- | :--- |
| `-game <dir>` | `data` | Path to the `.if` game data directory. |
| `-out <path>` | `story.c` | Output C source file path. |
| `-tags <true\|false>` | from `$ _tags` (default `true`) | Compile style presentation calls (`rt_style_*`) into generated C. With `false`, presentation tags are stripped at compile time. |

## 2. Supported Features

* **World & Parser:** Rooms (`rooms/**/*.if`), objects (`@obj, optional < parent`), inheritance (`objects/*.if`), optional-word object scoring, `?`/`~` guards, consecutive `!` aliases, global commands, `aliases.if`, and single-word object examination.
* **Scripting & Numbers:** Full IEEE-754 double-precision arithmetic (`double`) and integers, `?`/`~` conditionals, `%` conditional loops, `%var` iterator loops, `>` interactive choices, `<word$x>` / `<number$x>` placeholders, custom `words/*.if`, and all lifecycle callbacks.
* **Scoped Variables & State:** Global `$$`, `#room$`, `@obj$`, bubble-up `$var`, per-turn `&var`, system variables (`$_room`, `$_object`, `$_room_name`, `$_object_name`, `$_name`, `$_amount`, `$_location`, `$_mud`, `$_go`, `$_js`, `$_c`, `$_z`, `$_glulx`, `$_input`), inventory & object operations (`player_take`, `player_drop`, `player_use`, `player_has`, `player_inventory`, `player_inventory_print`, `object_move`, `object_hide`, `object_show`, `#_hidden`), flow/logic/string/math words (`break`, `continue`, `return`, `and`, `or`, `mod`, `min`, `max`, `floor`, `abs`, `time_ms`, `pick`, `str_*`), room lifecycle hooks (`_enter`, `_exit`), conditional choices (`? <cond>`, `0` auto-numbering), `<object$var>` / `<text$var>`, and interactive `input`, `input_word`, `input_number`, `input_float`.
* **Save & Load Persistence:** `save` and `load` serialize runtime state directly to local save files (`IFSAVE1` format, optionally keyed by slot name).
* **Unicode Input Folding:** Case-folds ASCII and common Latin-1/German UTF-8 characters (`ä ö ü Ä Ö Ü`) during command tokenization while preserving UTF-8 text output.

## 3. CLI-Mode Caveats

* **Single-Player CLI Mode Only:** MUD/multiplayer and password words (`mud_say`, `mud_whisper`, `mud_login`, `input_password`, etc.) emit compile warnings and a runtime error message.
* **Style Tags → ANSI SGR:** `<# red #>`, `<# bg_blue #>`, `<# bold #>`, `<# italic #>`, `<# reverse #>`, `<# fixed #>`, and `<# style_reset #>` compile to ANSI SGR changes. Output is coloured only when stdout is an interactive TTY and `NO_COLOR` is unset (override for tests with `IF_COLOR=1`); pipes/tests stay plain. `--tags=false` compiles all presentation calls out.
* **Web/Media Tags Dropped:** Web/media tags (`<# show_canvas #>`, `<# image ... #>`, `<# play_music ... #>`, `<# play_sound ... #>`) are ignored by the C target registry and omitted.
* **Status Line (`^ _status`) is Opt-In Plain Text:** Set `$ _status true` in `config.if` to run `^ _status` and print its output as a regular line before each prompt. If unset or set to any value other than `true`, the callback is not executed. No ANSI cursor/status-bar tricks are used; the line scrolls with the transcript like normal output.
* **Resumable Bytecode VM (`-DIF_NO_MAIN`):** The generated C file embeds a compact bytecode table and a non-blocking stack VM (`if_start()`, `if_step(const char *line)`, `if_is_running()`, `if_is_waiting()`). `fgets()` is only called in the top-level `main()` loop, so you can compile with `-DIF_NO_MAIN` and drive the VM turn-by-turn from any C host or game loop.
* **Link Math Library (`-lm`):** On Unix/Linux/GCC toolchains, pass `-lm` when compiling the generated `.c` file.

See [Target Compatibility & Limits]({{< ref "docs/deployment/compatibility.md" >}}) for fixed buffer limits across compiled backends.
