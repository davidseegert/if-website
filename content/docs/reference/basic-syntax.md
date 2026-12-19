---
title: Basic Syntax
weight: 30
keywords:
  - syntax
  - basic syntax
  - comments
  - indentation
  - formatting
  - text formatting
  - line breaks
  - preformatted
  - scripts
  - control flow
  - line prefix
  - interpolation
  - symbols
---

# Basic Syntax

Every language has rules. English has grammar, music has notation, and IF has **syntax**—the simple set of line prefixes and indentation rules the engine expects when reading your `.if` files.

Think of writing an `.if` script like writing a screenplay. You don't write boilerplate functions or semicolons; instead, a single symbol at the start of a line tells the engine whether a line is story text, an object, a player command, or a line of logic.

Game code lives in `.if` files, which are read from top to bottom. Any plain line without a special prefix is printed directly to the player with a line break at the end.

## Syntax Quick Reference

| Prefix / Token | Meaning | Example |
| :--- | :--- | :--- |
| `'` | **Comment** (must have a space after `'`; ignored by engine) | `' Opening scene` |
| `..` | **Line continuation** (join lines or trim space before punctuation) | `Hello ..` |
| `\n` | **Extra line break** (attach to end of a line for a single blank line; on its own line adds two) | `Text .. \n` |
| `@` | **Object** definition or reference (also a command-pattern object reference, e.g. `! take @lamp`) | `@ lamp` |
| `!` | **Command** definition | `! open` |
| `^` | **Custom word** / hook definition or explicit word call (`@obj^word`, `#room^word`) | `^ heal` |
| `:` | **Script line** (clears the stack before running) | `: goto #hallway` |
| `;` | **Script line** (keeps caller stack; used in `^` words) | `; +` |
| `?` | **If condition** (expects a `true`/`false` boolean) | `? player_has @key` |
| `~` | **Else / Elseif** at line start, or **Word reference** (`~word`) in expressions | `~ = $hp 0` / `: call ~heal` |
| `%` | **While loop** (`% <cond>`) or **Iterator loop** (`%var ...`) | `%i 1..3` |
| `>` | **Multiple-choice menu** prompt | `> Choose a path:` |
| `$` | **Persistent variable** (saved to disk) | `$ gold 10` |
| `&` | **Temporary variable** (in-memory only, resets each turn) | `& roll 0` |
| `#` | **Room reference** | `#kitchen` |

## Comments (`'`)

Lines starting with an apostrophe followed by a space (`' `) are comments for human readers and are completely ignored by the engine:

```text
' This is a note to myself. The player will never see it.
You step into a dimly lit tavern.
```

*(Note: Do not omit the space after `'`. A bare `'` without trailing text or used inside a word like `don't` is treated normally.)*

## Indentation

Indentation (using spaces or tabs consistently) shows **which lines belong inside a block**:

```text
@ chest
    A heavy oak chest.

    ! open
        ? player_has @key
            You unlock and open the chest.
        ~
            The chest is locked.
```

Every line indented under `@ chest` belongs to the chest. Every line indented under `! open` runs when the player opens it, and every line indented under `?` or `~` runs only for that branch.

## Text Formatting & Line Breaks

By default, every plain text line ends with a line break. You can control spacing with `..` and `\n`:

### Joining Lines with Trailing `..`

Place `..` at the end of a line to continue onto the next line with a single space instead of a line break:

```text
Hello ..
World!
```

Displays as:

```text
Hello World!
```

### Joining Lines with Leading `..`

You can also start the *next* line with `..` to attach it to the previous line:

```text
This is a very long sentence that I want to
.. split across two lines in my editor but print on one line.
```

Displays as:

```text
This is a very long sentence that I want to split across two lines in my editor but print on one line.
```

### Creating Blank Lines (`\n`)

Add `\n` to the end of a line to insert a single blank line after it:

```text
First paragraph. .. \n
Second paragraph.
```

Displays as:

```text
First paragraph.

Second paragraph.
```

Putting `\n` on a line by itself adds *two* blank lines, because that line already gets its own line ending in addition to the extra break. Use `.. \n` at the end of the preceding line to keep a single blank line with no trailing space.

### Variable Interpolation & Mid-Line `..`

When you write `$var`, `$$var`, `&var`, `#room$var`, or `@obj$var` as a space-separated word inside plain text, the engine replaces it with the variable's value:

```text
You currently carry $gold gold coins.
```

Because tokens are matched by spaces, punctuation attached directly to `$gold!` would prevent the engine from recognizing `$gold`. Use `..` right before the punctuation to remove the space before `..`:

```text
You found $gold .. !
```

If `$gold` is `15`, this prints:

```text
You found 15!
```

Variable names consist of letters, digits, and underscores. A standalone punctuation token such as `&` or `$` (for example in `»A. & C.«` or `$ 5`) is not a variable reference and prints literally.

### Preformatted Lines (`|`)

Normally, leading whitespace is *structure*: a text line's indented
following lines belong to its block and are not printed separately.
For preformatted output (ASCII maps, tables, aligned columns), prefix
each line with `|`:

```text
|    [Library] -- [Hall]
|           |
|        [Crypt]
```

A line whose first non-whitespace character is `|` is preformatted:
everything after the `|` is printed **verbatim** — leading spaces are
content (not structure), and the content is never parsed as a
directive, command, or object. The marker's own indentation decides
where the line sits (top level, or inside a `?` branch like any other
line). A bare `|` prints an empty line. `$variables` still
interpolate per token; `..` glue and `\n` escapes are *not* processed
on preformatted lines.

Preformatted blocks preserve whitespace as written. Use the paired
`<# fixed #>` / `<# /fixed #>` presentation command when you also want
fixed-pitch/monospace styling on any target that supports it.

### Presentation Tags (`<# ... #>`)

Single-word presentation commands can be embedded in prose or placed on
their own line (a standalone style-only line emits no visible newline):

```text
The door is <# red #>locked<# /red #>.
<# bg_blue #><# white #>DANGER<# /white #><# /bg_blue #>
<# bold #>important<# /bold #>
<# style_reset #>
```

- **Foreground colours:** `black`, `red`, `green`, `yellow`, `blue`, `magenta`, `cyan`, `white`, `lightgray`, `mediumgray`, `darkgray`, `color_default`.
- **Background colours:** prefix with `bg_` (`bg_red`, `bg_default`, …).
- **Styles:** `bold`, `italic`, `reverse`, `fixed`.
- **Close:** prefix with `/` (`<# /red #>`, `<# /bg_red #>`, `<# /bold #>`). Closing restores the previous value of that channel; style state persists across lines/turns until closed or reset.
- **Reset:** `<# style_reset #>` (unpaired) restores all channels to host defaults and clears open scopes.
- **Global switch:** `$ _tags true` (default) / `$ _tags false` in `config.if`, or `--tags=true|false` on CLI/compiler commands. With tags disabled, all `<# ... #>` commands are stripped for clean plain output.
- **Variables in tags:** `$vars` and `&temps` inside a `<# ... #>` marker are interpolated in place (each whole-token reference; string values are emitted without quotes), inline or standalone (`<# state $cash $day $city #>`, `<# image $portrait_path 100 150 #>`). Keep non-visual payloads inside the tag so text-only targets drop them together with the tag.

See [Tags]({{< ref "docs/deployment/tags.md" >}}) for target-by-target rendering details.

## Scripts (`:` vs `;`) and Control Flow

* Use **`:`** for normal script instructions (`: goto #kitchen`, `: set $gold 10`). Each `:` line clears any leftover values on the stack before running.
* Use **`;`** inside custom reusable words (`data/words/*.if`) when you want to read arguments left on the stack by the caller.
* Use **`?`** / **`~`** for conditionals and **`%`** for loops:
  * [Conditional Logic (If / Else / Elseif)]({{< ref "docs/reference/if-else.md" >}})
  * [Loops]({{< ref "docs/reference/loops.md" >}})
  * [Scripting Words]({{< ref "docs/reference/words.md" >}})
