---
title: Quick Reference
keywords:
  - quick reference
  - cheat sheet
  - cheatsheet
  - syntax overview
  - symbols
  - placeholders
  - reference card
  - summary
  - gotchas
  - system variables
---

# Quick Reference

Once you know the basics of if-lang, you usually just need to look up a single symbol, remember whether a variable starts with `$` or `&`, or check how to join two lines without an extra space. This page keeps the most common line prefixes, placeholders, system variables, and scripting pitfalls in one place so you can find them quickly while writing. If you are new to if-lang, start with the [Tutorial]({{< ref "docs/tutorial/getting-started.md" >}}). For full explanations and examples, check the Reference pages in the sidebar.

## Syntax Overview

An `.if` file is read top-to-bottom. Plain lines print text, prefixes mark structure or code, and **indentation** (spaces or tabs) groups lines into blocks:

```text
' Comments start with an apostrophe and a space
You stand in a quiet hall.

$ torch_lit false

@ torch, wooden
    A resin-soaked torch.
    ! light
        ? = $torch_lit false
            : set $torch_lit true
            You light the torch.
        ~
            It is already burning.
```

## Special Characters & Placeholders

| Syntax | Meaning | Example |
| :--- | :--- | :--- |
| `'` | Comment (must have a space after `'`; ignored by engine) | `' Room setup` |
| `..` | End of line: join next line with a space; start of line: attach to previous line; mid-line: remove space before `..` | `You have $gold .. !` |
| `\n` | Extra line break token (attach to a line end for a single blank line) | `Text .. \n` |
| `#` | Room reference; `#room@obj` names an object in a specific room | `#kitchen`, `#attic@chest` |
| `@` / `@*` | Object definition (`@*` = unique shared object in MUD mode), reference, or command-pattern object reference | `@key`, `@* crown`, `! take @key` |
| `!` | Command definition; optional literal words after `,` (`! hang <object$item>, up`) | `! open` |
| `,` (in `!`) | Starts optional command words (each independently optional; same comma syntax as object optional adjectives) | `! hang <object$item>, up` |
| `^` | Custom word definition with optional inputs / trailing `...` (`^ name &a <number&b> ...`) or lifecycle hook (`^ _load`, `^ _enter`) | `^ heal &amount`, `^ count_args ...` |
| `:` | Execute script line (clears current stack / word frame first) | `: goto #hallway` |
| `;` | Execute script line (preserves current stack; used for multi-line stack scripting / multi-value returns) | `; +` |
| `?` | Conditional `if` block (condition evaluated on a fresh stack; expects a `true`/`false` boolean) | `? player_has @key` |
| `~` | Conditional `else` (bare `~`) or `elseif` (`~ <cond>`, evaluated on a fresh stack) | `~ = $hp 0` |
| `%` | While loop (condition evaluated on a fresh stack each check) | `% > &tries 0` |
| `%var` | Iterator loop over values or numeric ranges (values evaluated on a fresh stack) | `%i 1..3` |
| `>` | Multiple-choice prompt with indented options | `> What do you do?` |
| `$` / `$*` | Persistent variable (saved to disk; `$*` = shared across players in MUD mode, referenced normally as `$var`) | `$ gold 10`, `$* gate false` |
| `&` | Temporary variable (in-memory only, resets each turn) | `& roll 0` |
| `$$` | Explicit global variable (bypasses local shadowing) | `$$score` |
| `@@` | Explicit global object reference | `@@sword$damage` |
| `<number$var>` | Command placeholder capturing a number | `! pay <number$coins>` |
| `<word$var>` | Command placeholder capturing a single non-numeric word | `! greet <word$name>` |
| `<object$var>` | Command placeholder capturing an accessible object | `! give <object$item>` |
| `<text$var>` | Command placeholder capturing remaining words as text | `! sayto <object$npc> <text$msg>` |
| `<text>`, `_` | Anonymous command remainder/text placeholder (discards captured words; `_` is shorthand for `<text>` in command headers; also `<object>`, `<word>`, `<number>`, `<float>`) | `! explain <object$item> _` |
| `#_hidden` | Built-in hidden limbo room (`object_move` / `object_hide`) | `: object_move @key #_hidden` |
| `<# ... #>` | Presentation/host output command (single word or payload; pairs close with `/`; `style_reset` clears all; `$vars`/`&temps` inside are interpolated in place) | `<# red #>locked<# /red #>`, `<# bold #>`, `<# style_reset #>`, `<# state $cash $day $city #>` |
| `$ _tags` | Global switch for `<# ... #>` output commands (default `true`; `--tags=false` / `$ _tags false` strips all) | `$ _tags false` |
| `$ _status` | C89/Go plain-text targets only: set `true` to print `^ _status` as a regular line before each prompt (unset/other values skip the callback; Z-Machine, Glulx and JS use native status destinations whenever `^ _status` is defined) | `$ _status true` |

## Common Scripting Gotchas

* **Right-to-left evaluation:** Script lines (`:` and `;`) push tokens onto the stack from right to left. Write the variable **first** and the value **second**: `: set $gold 10`, `: set $gold + 5 $gold`, `: set $hp - $hp 1`.
* **Conditions start fresh:** `?`, `~ <cond>`, `%`, and `%var` clear the stack before evaluating their condition/value expression. Use `&`/`$` variables to carry state between lines; `;` is the only script line that preserves existing stack values.
* **Own-stack blocks `( ... )`:** Evaluate a script sub-expression on a fresh frame and splice its leftover results onto the parent stack. Examples: `: print + (+ 1 1) (+ 7 4)` → `13`; `(dup 5)` yields two values; blocks nest and `()` is a no-op. Quoted parens stay literal (`("a(b)")`). Unmatched parentheses are errors; early `return`/`break`/`continue` unwinds open blocks and discards inner values (`: return (+ 1 1)` returns a computed expression).
* **Booleans are strict:** `?` and `%` require `true` or `false` (unquoted). Numbers like `1` or `0` are *not* treated as booleans—write `? = $has_key 1` or `? > $hp 0`.
* **Prefixes are required in scripts:** Rooms need `#` (`: goto #kitchen`), objects need `@` (`: player_take @key`), and text literals need double quotes (`: set $status "open"`).
* **Plain text needs no prefix:** Write story text directly without any leading symbol. Only use `..` when joining lines or removing spaces before punctuation (`You found $coins .. coins!`).
* **Object defaults:** every object implicitly falls back to a global `@ _object` template (in `objects/_object.if` or `objects.if`) after its explicit `< parent` chain. If `_object` is undefined, nothing changes. Use it for shared default responses/variables; `_object` itself never self-inherits.
* **Timing:** `time_ms` pushes a monotonic millisecond timestamp (zero point unspecified). Take two readings and subtract (`: set &elapsed / - time_ms &t0 1000` for seconds). It is a real clock in Go, C89 and ES5 JS; targets without a clock (Z-machine, Glulx) return `-1` as a sentinel.

## System Variables (Read-Only)

Target flags (`$_go`, `$_js`, `$_c`, `$_z`, `$_glulx`, `$_mud`) are read-only `"true"`/`"false"` values; exactly one is true. Use them directly as conditions: `? $_js`.

| Variable | Description |
| :--- | :--- |
| `$_room` | Current room reference (e.g., `#kitchen`). |
| `$_object` | Active object reference inside object context. |
| `$_name` | Context display name (object `$ _name`, else room `$ _name`, else humanized fallback; empty outside context). |
| `$_room_name` | Current room display name. |
| `$_object_name` | Active object display name (empty outside object context). |
| `$_location` | Parent location of an object (`#room`, `#_hidden`, or `@parent` such as `@_player` or `@chest`). |
| `$_amount` | Quantity of an item currently in inventory. |
| `$_mud` | Target flag: `"true"` in multiplayer MUD mode, `"false"` otherwise. |
| `$_player` | Active player object reference (defaults to `@_player`; changed via `: player_set @actor`). |
| `$_player_name` | Active player display name (`$_name` on active player, or MUD display name fallback). |
| `$_mud_user` | Canonical lowercase username of the logged-in player in MUD mode (matches `object_holder`), or `""` otherwise. |
| `$_go` | Target flag: `"true"` on the Go interpreter/runtime in single-player mode (CLI/Web/WASM/embedded). |
| `$_js` | Target flag: `"true"` on the ES5 JavaScript compiled target. |
| `$_c` | Target flag: `"true"` on the ANSI C89 compiled target. |
| `$_z` | Target flag: `"true"` on the Z-machine/Z-code compiled target. |
| `$_glulx` | Target flag: `"true"` on the Glulx compiled target. |
| `$_input` | Trimmed raw input line entered by the player for the current turn. |
| `$_ai_mode` | Effective AI intent resolution mode (`"off"`, `"fallback"`, or `"always"`); updated via `: ai "<mode>"`. |
