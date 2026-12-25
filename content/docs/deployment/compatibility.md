---
title: "Target Compatibility & Limits"
weight: 50
description: "Feature matrix, unsupported words, parser differences, and runtime limits across the Go interpreter, Web/WASM, ES5 JavaScript, C89, Z-Machine, Glulx, and MUD targets."
keywords:
  - compatibility
  - feature matrix
  - limits
  - differences
  - portability
  - unsupported
  - parser differences
  - runtime limits
  - memory limits
  - precision
  - targets
  - backends
---

# Target Compatibility & Limits

Because if-lang lets one `.if` story run on everything from modern web browsers to 1980s Z-Machine interpreters, it helps to know upfront where those targets differ. Core storytelling features work everywhere, yet each platform has its own rules for numbers, Unicode text, clocks, save files, styling tags, and memory limits. Use this page as a portability checklist before publishing across both the **Go runtime** (CLI, Web Server, WASM, MUD) and the **ahead-of-time compilers** ([ANSI C89]({{< ref "docs/deployment/c.md" >}}), [ES5 JavaScript]({{< ref "docs/deployment/js.md" >}}), [PHP Web & MUD]({{< ref "docs/deployment/php.md" >}}), [Z-Machine]({{< ref "docs/deployment/zcode.md" >}}), and [Glulx]({{< ref "docs/deployment/glulx.md" >}})) so nothing catches you off guard.

## 1. Feature Compatibility Matrix

| Feature / Capability | Go CLI / Embedded | Web Server / WASM | ES5 JavaScript (`.js`) | PHP Web / MUD (`.php`) | ANSI C89 (`.c`) | Z-Machine (`.z5` / `.z8`) | Glulx 3.1.2 (`.ulx`) | MUD Server |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Core `.if` language** (`rooms/`, `objects/`, `commands/`, `words/`, `aliases.if`, callbacks, `?`/`~`, `%`/`%var`, `break`/`continue`/`return`, `^ _enter`/`^ _exit`, conditional `>` choices + `0` / `0.<id>` auto-numbering, `<word$x>`/`<number$x>`/`<object$x>`/`<text$x>`, `@obj, opt` scoring) | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| **Arithmetic / Numbers** | `float64` & int | `float64` & int | IEEE-754 `Number` (`float64`) & int | PHP `float` (`float64`) & int | `float64` (`double`) & int | **16-bit signed int only** (`-32768..32767`) | 32-bit signed int + IEEE-754 `float32` | `float64` & int |
| **`input_float` & `floor`** | Full `float64` | Full `float64` | Full `float64` | Full `float64` | Full `float64` | `input_float` → integer `input_number`; `floor` → integer no-op; float literals truncate to int (warning) | Native `float32` | Full `float64` |
| **Clock (`time_ms`)** | Yes (monotonic ms) | Yes (monotonic ms) | Yes (monotonic ms; host `now` hook supported) | Yes (`microtime(true)`) | Yes (monotonic ms via POSIX/Windows clock; `time()` seconds fallback) | **Sentinel `-1`** (no clock; `time_ms` returns `-1`) | **Sentinel `-1`** (no clock; `time_ms` returns `-1`) | Yes |
| **Unicode & Case Folding** | Full UTF-8 | Full UTF-8 | Full UTF-16 / Unicode | Full UTF-8 (`mbstring`) | UTF-8 output; tokenization & `str_lower`/`str_upper` fold ASCII + `ä ö ü Ä Ö Ü` | ZSCII + per-story Unicode Translation Table (max **97 unique non-ASCII BMP chars**); folds ASCII + `ä ö ü Ä Ö Ü` | Full UTF-32 Glk I/O (`str_lower`/`str_upper` fold ASCII + `ä ö ü Ä Ö Ü`) | Full UTF-8 |
| **Presentation Tags** (`<# red #>`, `<# bg_red #>`, `<# bold #>`, `<# italic #>`, `<# reverse #>`, `<# fixed #>`, `<# style_reset #>`) | Raw tags emitted for web/CLI; CLI renders ANSI on TTY ([`NO_COLOR`](https://no-color.org/) respected) or strips otherwise; `$ _tags false` strips all | **Rendered** as styled spans | **Rendered** in browser shell; stripped when `stripProtocol: true` or compiled with `--tags=false` | **Rendered** in browser shell; `--tags=false` strips at compile time | ANSI SGR on TTY (`NO_COLOR`/pipes plain); `--tags=false` omits style opcodes | Native `set_colour` / `set_text_style`; `--tags=false` strips | Glk style hints (`style_User1`, best-effort); `--tags=false` strips | Stripped by terminal client unless custom client renders tags |
| **Host/Media Annotations** (`<# show_canvas #>`, `<# image ... #>`, `<# play_music ... #>`, `<# play_sound ... #>`) | Stripped | **Rendered** | **Rendered** in browser shell (stripped when `stripProtocol: true`) | **Rendered** in browser shell | Stripped | Stripped | Stripped | Stripped in terminal client |
| **Global tag switch** (`$ _tags` / `--tags=true\|false`) | Yes | Yes | Yes (compile-time `--tags`; host `stripProtocol` for plain Node) | Yes (compile-time `--tags`) | Yes (compile-time `--tags`) | Yes (compile-time `--tags`) | Yes (compile-time `--tags`) | Yes |
| **Status Line (`^ _status`)** | Opt-in `$ _status true`: printed as a regular line before each prompt; otherwise callback not executed | Same as Go CLI | Host `onStatus(text)` callback / browser `#status-bar` (no config flag; no-op without host hook) | Browser `#status-bar` (`status` field in JSON response) | Opt-in `$ _status true`: plain line before prompt; otherwise callback not executed | Native 1-line upper window (raw text) | Native 1-row Glk `TextGrid` window (raw text) | Same as Go CLI |
| **`save` / `load` Persistence** | Local `.if` files in `save/` (named slots supported) | Web Server: `save/` files; WASM: browser `localStorage` under `if:<id>:...` (named slots supported) | Browser `localStorage` (`if:<id>:js:<slot>`) or host-injected JSON callbacks | Server-side `.if` files (`save/<sid>/` in solo; `save/players/` in `--mud`) | Local `IFSAVE1` files (named slots supported) | Native `@save` / `@restore` via interpreter prompt (slot arg ignored) | Native Glk `@save` / `@restore` via interpreter prompt (slot arg ignored) | Per-user server state files |
| **MUD Words** (`mud_say`, `mud_emote`, `mud_broadcast`, `mud_whisper`, `mud_give`, `mud_online`, `mud_login`, `mud_logout`, `mud_create_user`, `mud_delete_user`, `mud_change_username`, `mud_change_password`) | Runtime only in MUD mode (`$_mud` is `"false"` in CLI) | Runtime only in MUD mode | **Unsupported** (compile warning + runtime error) | **Yes** when compiled with `--mud` (warning + error in solo PHP) | **Unsupported** (compile warning + runtime error) | **Unsupported** (compile warning + runtime message) | **Unsupported** (compile warning + runtime message) | **Yes** |
| **Shared State (`$*`, `@*`, `$_player`, `$_player_name`, `object_holder`)** | Degrades to local `$`/`@` (`""` for player/holder) | Degrades to local `$`/`@` (`""` for player/holder) | Degrades to local `$`/`@` (`""` for player/holder) | **Yes** in `--mud` (`_world/` shards + `flock`); local in solo | Degrades to local `$`/`@` (`""` for player/holder) | Degrades to local `$`/`@` (`""` for player/holder) | Degrades to local `$`/`@` (`""` for player/holder) | **Yes** (`_world/` shards) |
| **`input_password`** | Yes | Yes | **Yes** (`<# password_mode #>` in browser shell) | **Yes** (`<# password_mode #>` in browser shell) | **Unsupported** (compile warning + runtime error) | **Unsupported** (compile warning + runtime message) | **Unsupported** (compile warning + runtime message) | Yes |
| **Dev Shortcuts & `--debug`** (`-tags dev`) | Yes (when built with `dev` tag) | Web Server only (disabled in WASM production build) | Not present | Not present | Not present | Not present | Not present | Yes (when built with `dev` tag) |

## 2. Known Parser & Language Differences

### Stacked `@` Object Definitions (`@altname` / `@object`)

* **`@object, opt1 opt2`** (comma syntax for optional modifiers/adjectives) is **supported across all targets**.
* **Stacked `@` lines** (e.g., `@phone` followed on the next line by `@smartphone` above one shared body) are **supported across all targets**: consecutive `@` lines at the same indent form one object whose alternatives each carry their own mandatory/optional word sets. The canonical name (always the first stacked line — put `< parent` there) owns all state (`$_location`/`$_amount`, inventory display, `$_object`), and script references by any alternative name resolve to it. See [Objects]({{< ref "docs/reference/objects.md" >}}).
* **Caveat (compiled targets):** object references *constructed at runtime* as strings (e.g. a `&temp` holding `"@alias"` passed to `player_take`) resolve by canonical name in compiled targets — literal `@alias`/`@alias$var` references in scripts are canonicalized at compile time and work everywhere. Use canonical names for dynamically constructed references in portable games.
* Global `data/aliases.if` (or `data/aliases/*.if`) remains the tool for equating *words* game-wide; stacked `!` command aliases work as expected across all targets.

### Static vs. Dynamic Word Resolution

* **Compiled targets (C89, ES5 JavaScript, Z-Machine, Glulx)** resolve built-in words and `words/*.if` statically at compile time and emit compile warnings for unknown words.
* **Go interpreter** resolves words dynamically during execution.

### System Variable `$_input`

* All targets (Go runtime, `cgen`, `jsgen`, `zcode`, `glulx`) support `$_room`, `$_object`, `$_mud`, `$_input`, `$_name`, `$_room_name`, `$_object_name`, `@obj$_name`, `#room$_name`, `room_name`, `object_name`, `current_room_name`, `current_object_name`, `@obj$_amount`, and `@obj$_location` (conformance case `27_display_names`).
* Target flags `$_go`, `$_js`, `$_c`, `$_z`, `$_glulx`, `$_php`, and `$_mud` are read-only `"true"`/`"false"` values on every target; exactly one is true (Go single-player reports `$_go`, PHP single-player reports `$_php`, Go or PHP MUD reports `$_mud`, other compiled targets report their own flag).
* On Z-Machine (`.z5` / `.z8`), `@aread` lowercases ASCII input at the VM level, so `$_input` reflects the lowercased line; Go, C89, ES5 JS, and Glulx preserve the player's casing.
* For structured command arguments (`<word$x>`, `<text$x>`, `<number$x>`, `<object$x>`), prefer typed command placeholders.
* **`to_number` on Z-Machine:** parses integer strings only (no float support); other targets accept decimals/exponents matching the Go engine.

## 3. Compiled Backend Runtime & Memory Limits

The Go runtime allocates dynamically using OS/browser memory, while compiled targets use fixed-capacity pools and VM limits:

| Limit / Pool | Go Interpreter | ES5 JavaScript (`.js`) | ANSI C89 (`.c`) | Z-Machine (`.z5` / `.z8`) | Glulx 3.1.2 (`.ulx`) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Story / RAM Size** | OS memory | Host JS heap | OS memory | `.z5`: 256 KB max story, 64 KB dynamic+static RAM<br>`.z8`: 512 KB max story, 64 KB dynamic+static RAM | 32-bit address space (64 KiB VM call stack) |
| **Forth Value Stack (`stackCap`)** | Unbounded | Unbounded | `256` | `128` | `64` |
| **Nested Iterator Loops (`loopMaxDepth` / `loopPoolCap`)** | Unbounded | Unbounded | `16` depth / `256` items | `16` depth / `128` items | `8` depth / `256` items |
| **Dynamic String Pool (`dynStrSlots` × max length)** | Unbounded | Unbounded | `128` slots × `512` bytes | `48` slots × `80` bytes | `128` slots × `256` runes |
| **Runtime Overflow Variables (`ovfCap`)** | Unbounded | Unbounded | `64` | `16` | `128` |
| **Input Line / Token Caps** | Unbounded | `32` tokens per command line | Line-buffered | Interpreter line limit | `256` runes per line / `64` words per line |
