---
title: "ANSI C89 Native"
weight: 36
description: "Transpile single-player CLI .if games to portable, dependency-free ANSI C89 source code for nearly any OS or architecture."
---

# ANSI C89 Transpiler (`.c`)

The **ANSI C89 transpiler** (`if-c` or `if --c`) compiles single-player CLI `.if` projects into a single, self-contained **ANSI C89** (ISO C90) source file—requiring **only the C standard library and `-lm`** at link time.

Because C89 is universally supported across desktop, server, retro, and embedded toolchains (GCC, Clang, MSVC, MinGW, TCC, DJGPP, etc.), you can compile the generated `.c` file to a tiny standalone native executable without shipping a Go runtime or interpreter.

---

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

---

## 2. Supported Features

- **World & Parser**: Rooms (`rooms/**/*.if`), objects (`@obj, optional < parent`), inheritance (`objects/*.if`), optional-word object scoring, `?`/`~` guards, consecutive `!` aliases, global commands, `aliases.if`, and single-word object examination.
- **Scripting & Numbers**: Full IEEE-754 double-precision arithmetic (`double`) and integers, `?`/`~` conditionals, `%` conditional loops, `%var` iterator loops, `>` interactive choices, `<word$x>` / `<number$x>` placeholders, custom `words/*.if`, and all lifecycle callbacks.
- **Scoped Variables & State**: Global `$$`, `#room$`, `@obj$`, bubble-up `$var`, per-turn `&var`, overflow runtime variables, system variables (`$_room`, `$_amount`, `$_location`, `$_taken`, `$_mud`), inventory operations (`take`, `drop`, `use`, `has`, `display_inventory`), and interactive `input`, `input_word`, `input_number`, `input_float`.
- **Save & Load Persistence**: `save` and `load` serialize runtime state directly to local save files (`IFSAVE1` format, optionally keyed by slot name).
- **Unicode Input Folding**: Case-folds ASCII and common Latin-1/German UTF-8 characters (`ä ö ü Ä Ö Ü`) during command tokenization while preserving UTF-8 text output.

---

## 3. CLI-Mode Caveats

- **Single-Player CLI Mode Only**: MUD/multiplayer and password words (`say`, `whisper`, `login`, `input_password`, etc.) emit compile warnings and a runtime error message.
- **Multimedia Protocol Tags Stripped**: Web/audio tags (`[[SHOW_CANVAS]]`, `[[IMAGE ...]]`, `[[PLAY_MUSIC ...]]`, `[[PLAY_SOUND ...]]`) are automatically omitted.
- **Link Math Library (`-lm`)**: On Unix/Linux/GCC toolchains, pass `-lm` when compiling the generated `.c` file.
