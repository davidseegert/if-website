---
title: "Client Control Codes"
weight: 22
description: "Control your web interface, canvas graphics, music, and sound effects using script signals."
---

# Client Control Codes

In web builds (Single-Player Web Server, WebAssembly, ES5 JavaScript browser shell, and the web MUD client), your `.if` scripts can show canvas artwork, play background music, trigger sound effects, and style bold text using special tags enclosed in **`[[` and `]]`**.

In plain terminal modes (`if-cli`, Z-Machine, Glulx, C89, and ES5 JavaScript hosts with `stripProtocol: true`), these tags are **automatically stripped** so the same `.if` story works cleanly everywhere!

---

## 1. Rules & Syntax

* **Hidden in CLI:** Text inside `[[...]]` is removed automatically in terminal and compiled text targets.
* **Standalone Lines for Media/Canvas:** Media and canvas commands (`SHOW_CANVAS`, `IMAGE`, `PLAY_MUSIC`, etc.) should be placed on their own line so web clients parse them cleanly.
* **Inline Bold Formatting (`[[B]]` / `[[/B]]`):** Wrap words inside story text with `[[B]]` and `[[/B]]` to render **bold text** in web clients:
  ```text
  You notice a [[B]]rusty iron key[[/B]] glinting in the corner.
  ```

---

## 2. Protocol Signals Reference

### System Controls

* **`[[PASSWORD_MODE]]`**: Signals the web client to switch the input box to `type="password"` for masked password entry (used automatically before `input_password`).
* **`[[CHOICE_START]]`** / **`[[CHOICE_END]]`** / **`[[CHOICE_CLEAR]]`**: Marks choice option lists and instructs web clients to render or clear choice buttons.

### Graphical Canvas Layouts

* **`[[SHOW_CANVAS]]`**: Reveals the split-screen graphics panel at the default resolution (**1024×1024** pixels).
* **`[[SHOW_CANVAS <width> <height>]]`**: Reveals the canvas at a custom resolution (e.g., `[[SHOW_CANVAS 800 600]]`).
* **`[[HIDE_CANVAS]]`**: Hides the graphics panel, returning to a full-width text view.
* **`[[CLEAR_CANVAS]]`**: Wipes the canvas back to transparent.
* **`[[CLEAR_CANVAS <color>]]`**: Fills the canvas with a solid background color (e.g., `[[CLEAR_CANVAS #111111]]` or `[[CLEAR_CANVAS black]]`).

### Image Drawing

* **`[[IMAGE <path> <x> <y>]]`** (or `[[IMAGE <path>]]`): Draws an image from `<GameDir>/server/` onto the canvas at `(x, y)` (defaults to `0, 0`).
  * Example: `[[IMAGE backgrounds/cave.png 0 0]]`

### Music & Sound Effects

* **`[[PLAY_MUSIC <path>]]`**: Loops background music from `<GameDir>/server/`. Replaces any currently playing music.
  * Example: `[[PLAY_MUSIC music/ambience.mp3]]`
* **`[[STOP_MUSIC]]`**: Stops looping background music.
* **`[[PLAY_SOUND <path>]]`**: Plays a one-shot sound effect.
  * Example: `[[PLAY_SOUND sfx/chime.wav]]`

---

## 3. Using Control Codes in `.if` Scripts

### Static Control Lines

Place static tags directly in a room or command block:

```text
' data/rooms/cave_entrance.if
You enter a dark cavern.
[[PLAY_MUSIC music/creepy.mp3]]
[[SHOW_CANVAS 1024 768]]
[[CLEAR_CANVAS #0b0b0bff]]
[[IMAGE backgrounds/cave.png 0 0]]
```

### Dynamic Control Codes with Variables

Plain lines containing *only* a `[[...]]` tag are passed through verbatim without variable substitution. When you need to build a tag dynamically from a variable (for instance, `$name`), assemble it in a script line with `str_concat` and `: print`:

```text
! show_portrait <word$name>
    : print str_concat "[[IMAGE portraits/" str_concat $name ".png 100 150]]"
```
