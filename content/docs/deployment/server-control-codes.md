---
title: "Client Control Codes"
weight: 22
description: "Control your web interface, canvas graphics, music, and sound effects using script signals."
keywords:
  - control codes
  - protocol
  - signals
  - canvas
  - graphics
  - images
  - music
  - audio
  - sound effects
  - multimedia
  - custom tags
  - inline tags
  - web client
  - client signals
---

# Client Control Codes

In web builds (Single-Player Web Server, WebAssembly, ES5 JavaScript browser shell, and the web MUD client), your `.if` scripts can show canvas artwork or inline images, play background music, trigger sound effects, and handle custom tags enclosed in **`[[` and `]]`**.

In plain terminal modes (`if-cli`, Z-Machine, Glulx, C89, and ES5 JavaScript hosts with `stripProtocol: true`), these tags are **automatically stripped** so the same `.if` story works cleanly everywhere!

## 1. Rules & Syntax

* **Hidden in CLI:** Text inside `[[...]]` is removed automatically in terminal and compiled text targets. Any unrecognized `[[...]]` tag is also silently ignored in the default browser shell unless you register a custom parser.
* **Standalone Lines for Media/Canvas:** Media and canvas commands (`SHOW_CANVAS`, `IMAGE`, `PLAY_MUSIC`, etc.) should be placed on their own line so web clients parse them cleanly.
* **Inline Tags:** Wrap words inside story text with custom tags (for example `[[B]]...[[/B]]` or `[[COLOR red]]...[[/COLOR]]`) and register handlers in your frontend as shown in Section 4.

## 2. Protocol Signals Reference

### System Controls

* **`[[PASSWORD_MODE]]`**: Signals the web client to switch the input box to `type="password"` for masked password entry (used automatically before `> <password$var>`).
* **`[[CHOICE_START]]`** / **`[[CHOICE_END]]`** / **`[[CHOICE_CLEAR]]`**: Marks choice option lists and instructs web clients to render or clear choice buttons.
* **`[[PRE_START]]`** / **`[[PRE_END]]`**: Wraps a contiguous block of preformatted (`|`) output when `_pre_control_codes` is `true`. The default browser shell renders the enclosed lines inside a `<pre>` element (with no built-in styling overrides); custom clients can ignore or map these tags as needed.

### Graphical Canvas Layouts

* **`[[SHOW_CANVAS]]`**: Reveals the split-screen graphics panel at the default resolution (**1024×1024** pixels).
* **`[[SHOW_CANVAS <width> <height>]]`**: Reveals the canvas at a custom resolution (e.g., `[[SHOW_CANVAS 800 600]]`).
* **`[[HIDE_CANVAS]]`**: Hides the graphics panel, returning to a full-width text view.
* **`[[CLEAR_CANVAS]]`**: Wipes the canvas back to transparent.
* **`[[CLEAR_CANVAS <color>]]`**: Fills the canvas with a solid background color (e.g., `[[CLEAR_CANVAS #111111]]` or `[[CLEAR_CANVAS black]]`).

### Image Drawing

* **`[[IMAGE <path> <x> <y>]]`** (or `[[IMAGE <path>]]`):
  * When the canvas panel is open (`[[SHOW_CANVAS]]` is active), draws the image onto `#main-canvas` at `(x, y)` (defaults to `0, 0`).
  * When the canvas panel is hidden (the minimal default layout), inserts an inline `<img>` directly into `#output`.
  * Example: `[[IMAGE backgrounds/cave.png 0 0]]`

### Music & Sound Effects

* **`[[PLAY_MUSIC <path>]]`**: Loops background music from `<GameDir>/server/`. Replaces any currently playing music.
  * Example: `[[PLAY_MUSIC music/ambience.mp3]]`
* **`[[STOP_MUSIC]]`**: Stops looping background music.
* **`[[PLAY_SOUND <path>]]`**: Plays a one-shot sound effect.
  * Example: `[[PLAY_SOUND sfx/chime.wav]]`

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

---

## 4. Tutorial: Registering Custom `[[...]]` Control Codes

The default browser shell (`if.js`) intentionally stays minimal and exposes a plugin API (`window.IFShell` / `window.IF_TAGS`) so you can add your own formatting or UI tags without rewriting the shell.

### Step 1: Register Named Inline Tags (e.g. `[[B]]` / `[[/B]]`, `[[COLOR red]]`)

In a custom `data/server/index.html` (or any page loading `if.js`), define `window.IF_TAGS` **before** `<script src="if.js"></script>`, or call `IFShell.registerTag(name, handler)` after loading `if.js`:

```html
<script>
window.IF_TAGS = {
    'B': function (ctx) {
        ctx.pushElement(document.createElement('strong'));
    },
    '/B': function (ctx) {
        ctx.popElement('strong');
    },
    'COLOR': function (ctx) {
        var span = document.createElement('span');
        span.style.color = ctx.args[0] || 'inherit';
        ctx.pushElement(span);
    },
    '/COLOR': function (ctx) {
        ctx.popElement('span');
    }
};
</script>
<script src="if.js"></script>
```

Now your `.if` scripts can write:

```text
You find a [[B]]rusty key[[/B]] glowing [[COLOR gold]]brightly[[/COLOR]].
```

Inline elements pushed with `ctx.pushElement(el)` automatically reset at the end of each line.

### Step 2: Register a Generic Tag Parser (`IFShell.registerTagParser`)

Use `IFShell.registerTagParser(fn)` when you want to match patterns, handle prefixes, or override built-in tags. Return `true` to mark the tag handled, or `false` to let later handlers run:

```javascript
var unregister = IFShell.registerTagParser(function (ctx) {
    if (ctx.name === 'TITLE') {
        document.title = ctx.argText;
        return true;
    }
    if (ctx.name === 'ROOM_BG') {
        document.body.style.backgroundImage = 'url(' + ctx.args[0] + ')';
        return true;
    }
    return false;
});
```

### Dispatch Precedence & Context (`ctx`)

Tags resolve in this order:
1. Per-mount `options.tagParsers`
2. Global `IFShell.registerTagParser(...)` / `window.IF_TAG_PARSERS`
3. Per-mount `options.tags[NAME]`
4. Global `IFShell.registerTag(name, fn)` / `window.IF_TAGS[NAME]`
5. Built-in defaults (`SHOW_CANVAS`, `HIDE_CANVAS`, `CLEAR_CANVAS`, `IMAGE`, `PLAY_MUSIC`, `STOP_MUSIC`, `PLAY_SOUND`, `PASSWORD_MODE`)

Every handler receives a `ctx` object:

| Property / Helper | Description |
| :--- | :--- |
| `ctx.raw`, `ctx.content` | Full tag (`"[[COLOR red]]"`) and trimmed inner text (`"COLOR red"`). |
| `ctx.name` | Uppercased command token (`"COLOR"`). |
| `ctx.args`, `ctx.argText` | Array of space-separated arguments (`["red"]`) and raw remainder string (`"red"`). |
| `ctx.inline` | `true` when inside a text line, `false` when standalone on its own line. |
| `ctx.appendText(str)` | Appends plain text into the active output node and scrolls. |
| `ctx.appendNode(node)` | Appends a DOM element into the active output node and scrolls. |
| `ctx.pushElement(el)` / `ctx.popElement(tag)` | Opens/closes an inline wrapper element (like `<strong>` or `<span>`). |
| `ctx.sendInput(cmd)` | Sends a player input string directly to the active game driver. |
| `ctx.elements` | `{ output, input, form, choices, canvasContainer, canvas, canvasCtx, musicPlayer, soundPlayer }`. |
