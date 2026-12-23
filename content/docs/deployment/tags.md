---
title: "Tags"
weight: 22
description: "Engine output tags for colors, styles, layout, multimedia, and web frontend extensions."
keywords:
  - tags
  - output tags
  - events
  - presentation
  - colors
  - styles
  - canvas
  - graphics
  - images
  - music
  - audio
  - sound effects
  - multimedia
  - custom tags
  - inline tags
  - web frontend
---

# Tags

Plain text goes a long way, yet sometimes you want a warning in red, an inscription in italics, a sound effect for a scene change, or an image above the story. **Tags** (`<# ... #>`) let you put styling, media, and frontend events straight into your `.if` text while keeping the same story files working across targets. Each target renders the tags it supports and drops the rest, so one script can display colors and media in a browser, ANSI colors in modern terminals, native styles on retro VMs, and clean plain text anywhere else.

Technically, tags are **engine output events** tied to each target's output registry. Presentation tags (`<# red #>`, `<# bold #>`, `<# style_reset #>`, and so on) become native colours and styles in the web shell, ANSI-capable terminals, Z-Machine, and Glulx, and are stripped in plain modes (`--tags=false`, `$ _tags false`, C89/CLI pipes, or ES5 JavaScript hosts with `stripProtocol: true`). Host/media tags (`show_canvas`, `image`, audio) are optional web-frontend features that other targets ignore:

| Target | Presentation tags | Web/media tags | Custom web tags |
| :--- | :--- | :--- | :--- |
| Web shell / WASM / JS browser | Styled spans | Rendered | Rendered via `IFShell` |
| Go CLI / C89 | ANSI SGR on TTY (`NO_COLOR` respected), plain otherwise | Dropped | Dropped |
| Z-Machine | Native `set_colour` / `set_text_style` | Dropped | Dropped |
| Glulx | Glk style hints (best-effort) | Dropped | Dropped |

## 1. Rules & Syntax

* **Tags are commands:** Presentation tags are single-word commands (`<# red #>`, `<# bg_blue #>`, `<# bold #>`, `<# style_reset #>`); web/media and custom tags may also take space-separated arguments (`<# show_canvas 800 600 #>`). Tag names are **case-insensitive**; spaces inside `<# ... #>` are optional.
* **Global switch:** `$ _tags true` in `config.if` (default) enables `<#...#>` output commands; `$ _tags false` or `--tags=false` suppresses all of them for clean plain output. Compilers accept `--tags=true|false` at compile time.
* **Handled by each target's registry:** Presentation tags are rendered where supported (web spans, ANSI terminals when interactive and `NO_COLOR` is unset, Z-Machine `set_colour`/`set_text_style`, Glulx Glk style hints) and stripped in plain/piped output. Unrecognized `<# ... #>` tags are silently ignored unless you register a custom parser in the web frontend.
* **Variables inside tags:** `$var` / `&temp` references inside a `<# ... #>` marker are interpolated in place, inline or standalone (string values are emitted without quotes). Keep machine-readable payloads **inside** the tag (`<# state $cash $day $city #>`) so text-only targets strip the payload together with the tag.
* **Standalone Lines for Media/Canvas:** Media and canvas commands (`show_canvas`, `image`, `play_music`, etc.) should be placed on their own line so web clients parse them cleanly.
* **Inline Styling:** Use built-in paired presentation tags (`<# red #>...<# /red #>`, `<# bold #>...<# /bold #>`) or register custom handlers as shown in Section 4.

## 2. Tags Reference

### Presentation: Colours & Text Styles

All style commands are **paired** (`<# token #>` … `<# /token #>`) except `<# style_reset #>`. Closing restores the previous value of that channel (per-channel stacks); style state persists across lines and turns until closed or reset.

* **Foreground colours:** `black`, `red`, `green`, `yellow`, `blue`, `magenta`, `cyan`, `white`, `lightgray`, `mediumgray`, `darkgray`, and `color_default` (host default). Example: `<# red #>warning<# /red #>`.
* **Background colours:** the same palette with a `bg_` prefix: `bg_black`, `bg_red`, …, `bg_darkgray`, `bg_default`. Example: `<# bg_blue #><# white #>DANGER<# /white #><# /bg_blue #>`.
* **Text styles:** `bold`, `italic`, `reverse`, `fixed` (monospace/fixed-pitch). Example: `<# bold #>important<# /bold #>`.
* **Reset:** `<# style_reset #>` (immediate, unpaired) restores all colours/styles to host defaults and clears open scopes.

Target rendering: web uses CSS classes (`if-fg-red`, `if-bg-blue`, `if-bold`, `if-italic`, `if-reverse`, `if-fixed`); ANSI terminals use SGR; Z-Machine uses native `set_colour`/`set_text_style`; Glulx maps the combined state to Glk style hints (best-effort). `--tags=false` / `$ _tags false` strips all commands for clean plain output.

### Engine Events

* **`<# password_mode #>`**: Signals the web frontend to switch the input box to `type="password"` for masked password entry (used automatically before `> <password$var>`).
* **`<# choice #>`** / **`<# /choice #>`** / **`<# choice_clear #>`**: Marks choice option lists and instructs web clients to render or clear choice buttons. Emitted when `_tags` is enabled; other targets drop them.

### Web/Media Tags

These tags are emitted by the engine and rendered by the web frontend; other targets drop them.

#### Graphical Canvas Layouts

* **`<# show_canvas #>`**: Reveals the split-screen graphics panel at the default resolution (**1024×1024** pixels).
* **`<# show_canvas <width> <height> #>`**: Reveals the canvas at a custom resolution (e.g., `<# show_canvas 800 600 #>`).
* **`<# hide_canvas #>`**: Hides the graphics panel, returning to a full-width text view.
* **`<# clear_canvas #>`**: Wipes the canvas back to transparent.
* **`<# clear_canvas <color> #>`**: Fills the canvas with a solid background color (e.g., `<# clear_canvas #111111 #>` or `<# clear_canvas black #>`).

#### Image Drawing

* **`<# image <path> <x> <y> #>`** (or `<# image <path> #>`):
  * When the canvas panel is open (`<# show_canvas #>` is active), draws the image onto `#main-canvas` at `(x, y)` (defaults to `0, 0`).
  * When the canvas panel is hidden (the minimal default layout), inserts an inline `<img>` directly into `#output`.
  * Example: `<# image backgrounds/cave.png 0 0 #>`

#### Music & Sound Effects

* **`<# play_music <path> #>`**: Loops background music from `<GameDir>/server/`. Replaces any currently playing music.
  * Example: `<# play_music music/ambience.mp3 #>`
* **`<# stop_music #>`**: Stops looping background music.
* **`<# play_sound <path> #>`**: Plays a one-shot sound effect.
  * Example: `<# play_sound sfx/chime.wav #>`

## 3. Using Tags in `.if` Scripts

### Static Tag Lines

Place static tags directly in a room or command block:

```text
' data/rooms/cave_entrance.if
You enter a dark cavern.
<# play_music music/creepy.mp3 #>
<# show_canvas 1024 768 #>
<# clear_canvas #0b0b0bff #>
<# image backgrounds/cave.png 0 0 #>
```

### Dynamic Tags with Variables

Whole-token variable references (`$var`, `&temp`, `@obj$var`, …) written inside a `<# ... #>` marker are interpolated in place before the tag is emitted — whether the tag is inline in prose or alone on its line. Quoted string values are emitted without their quotes:

```text
' Standalone machine-data tag for a custom web frontend
<# state $cash $day $city #>

' Inline media tag built from variables
<# image $portrait_path 100 150 #>
```

Interpolation is per token (like ordinary text lines): a reference must be the whole token, so `portraits/$name.png` is printed literally. To build a complete tag from partial strings — or when the tag name itself must be computed — assemble it in a script line with `str_concat` and `: print`:

```text
! show_portrait <word$name>
    : print str_concat "<# image portraits/" str_concat $name ".png 100 150 #>"
```

## 4. Custom Tags (Web Frontend)

Custom tags are client-side extensions available in the web frontend. The default browser shell (`if.js`) intentionally stays minimal and exposes a plugin API (`window.IFShell` / `window.IF_TAGS`) so you can add your own formatting or UI tags without rewriting the shell. Other targets do not know custom tags and simply ignore/drop them.

### Step 1: Register Named Inline Tags (e.g. `<# b #>` / `<# /b #>`, `<# color red #>`)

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
You find a <# b #>rusty key<# /b #> glowing <# color gold #>brightly<# /color #>.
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
5. Built-in presentation commands (`red`, `bg_red`, `color_default`, `bg_default`, `bold`, `italic`, `reverse`, `fixed`, `style_reset`, and closing forms)
6. Built-in host/media defaults (`show_canvas`, `hide_canvas`, `clear_canvas`, `image`, `play_music`, `stop_music`, `play_sound`, `password_mode`)

Every handler receives a `ctx` object:

| Property / Helper | Description |
| :--- | :--- |
| `ctx.raw`, `ctx.content` | Full tag (`"<# color red #>"`) and trimmed inner text (`"color red"`). |
| `ctx.name` | Uppercased command token (`"COLOR"`). |
| `ctx.args`, `ctx.argText` | Array of space-separated arguments (`["red"]`) and raw remainder string (`"red"`). |
| `ctx.inline` | `true` when inside a text line, `false` when standalone on its own line. |
| `ctx.appendText(str)` | Appends plain text into the active output node and scrolls. |
| `ctx.appendNode(node)` | Appends a DOM element into the active output node and scrolls. |
| `ctx.pushElement(el)` / `ctx.popElement(tag)` | Opens/closes an inline wrapper element (like `<strong>` or `<span>`). |
| `ctx.sendInput(cmd)` | Sends a player input string directly to the active game driver. |
| `ctx.elements` | `{ output, input, form, choices, canvasContainer, canvas, canvasCtx, musicPlayer, soundPlayer }`. |
