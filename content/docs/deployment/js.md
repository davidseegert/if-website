---
title: "ES5 JavaScript (UMD)"
weight: 37
description: "Compile single-player .if games into a standalone, zero-dependency ES5 UMD JavaScript file for browsers, Node.js, and embedded JS engines."
keywords:
  - javascript
  - js
  - es5
  - umd
  - browser
  - node
  - nodejs
  - embedded
  - host api
  - localstorage
  - standalone
  - single html
  - module
  - web player
---

# ES5 JavaScript Compiler (`.js`)

Sometimes you want your game to run in a browser or inside another app without setting up a server or shipping a WebAssembly file. The **ES5 JavaScript compiler** (`if-js` or `if --js`) turns your `.if` story into a single, small, dependency-free **ES5** JavaScript file wrapped in a **UMD** (*Universal Module Definition*) header. It works even from local `file://` HTML pages offline, drops easily into an existing website or Node.js script, and connects to embedded runtimes through a minimal host interface for input, output, and saves. That means the same `game.js` runs in:

* **Web browsers** (including older WebViews and `file://` URLs without an HTTP server)
* **Node.js** (`require('./game.js')`)
* **Embedded JS runtimes** (QuickJS, Java GraalJS / Rhino, Duktape, Goja, etc.)

## 1. Quick Start

```bash
# Compile to a standalone ES5 UMD module
./if --js -game data -out game.js

# Or use the standalone compiler binary
./if-js -game my_story -out game.js

# Also generate an HTML player using the unified web shell (linked to game.js)
./if --js -game data -out game.js -html index.html

# Or generate a single self-contained HTML file with everything bundled inline
./if --js -game data -html story.html -bundle
```

### CLI Options

| Flag | Default | Description |
| :--- | :--- | :--- |
| `-game <dir>` | `data` | Path to the `.if` game data directory. |
| `-out <path>` | `game.js` | Output ES5 JavaScript file path. |
| `-html <path>` | `""` | Optional output HTML player path using the unified `pkg/web` shell. |
| `-bundle` | `false` | Inline `game.js` directly inside the `-html` file as a single-file web build. |
| `-tags <true\|false>` | from `$ _tags` (default `true`) | Keep all `<# ... #>` output tags (for browser shell) or strip them at compile time (`false`). |

## 2. Browser Usage (`localStorage` + Multimedia)

When `-html` is specified, `if-js` pairs `game.js` with the same unified `if.js` browser shell used by the [Web Server]({{< ref "docs/deployment/server.md" >}}) and [WebAssembly (WASM)]({{< ref "docs/deployment/wasm.md" >}}) targets:

* **No server required:** Double-click a `-bundle` HTML file (`file://`) or drop it onto any static host.
* **Minimal UI + Presentation, Multimedia & Choices:** Uses the clean browser-native `if.js` shell supporting styled text (`<# red #>`, `<# bg_blue #>`, `<# bold #>`, `<# italic #>`, `<# reverse #>`, `<# fixed #>`, `<# style_reset #>`), `<# show_canvas #>`, `<# image #>`, `<# play_music #>`, `<# play_sound #>`, `<# password_mode #>`, and clickable choice buttons—plus `IFShell.registerTag` / `window.IF_TAGS` for custom `<# ... #>` tags (see [Tags]({{< ref "docs/deployment/tags.md" >}}) and [Web Customization]({{< ref "docs/deployment/server-customization.md" >}})).
* **Save persistence:** Automatically saves and loads named slots in browser `localStorage` under `if:<id>:js:<slot>`, where `<id>` is the game's `$ _id` config value (or an 8-character hash fallback when unset).

## 3. Non-Browser & Embedded Host API

The compiled `game.js` exposes `IFGame` (via `module.exports` in CommonJS, `define()` in AMD, or global `IFGame` in browsers and embedded VMs like QuickJS or Rhino):

```js
// Node.js / CommonJS: var IFGame = require('./game.js');
// Embedded VM (QuickJS / Rhino / GraalJS / Duktape): global IFGame is defined

var game = IFGame.create({
    onOutput: function (text) {
        print(text); // send text to host terminal/UI
    },
    onChoices: function (options) {
        // optional: [{ key, label, text, description }]
    },
    onClearChoices: function () {
        // optional: called after a choice is resolved
    },
    onStatus: function (text) {
        // optional: current ^ _status line (no trailing newline); omitted hosts ignore it
    },
    storage: {
        // optional: synchronous JSON save/load callbacks (defaults to localStorage or in-memory map)
        save: function (slot, jsonData) { return true; },
        load: function (slot) { return null; }
    },
    now: function () { return Date.now(); }, // optional: monotonic millisecond clock for time_ms (defaults to performance.now / Date.now)
    stripProtocol: true // set true for plain-text hosts to strip <# ... #> tags
});

game.start();
game.sendInput('look');
```

### Instance Methods

| Method | Description |
| :--- | :--- |
| `game.start()` | Initializes state, executes room `_enter` / description / `onLoad` / `beforeInput`, and pauses for input. |
| `game.sendInput(line)` | Sends a player line (command, `input*` answer, or choice selection) and steps until the next pause or `quit`. |
| `game.isRunning()` | Returns `true` until the story executes `quit`. |
| `game.isWaiting()` | Returns `'cmd'`, `'choice'`, `'input'`, `'input_word'`, `'input_number'`, `'input_float'`, `'input_password'`, or `null`. |
| `game.exportState()` | Serializes the full runtime state (room, variables, overflow vars, inventory/object state) to a JSON string. |
| `game.importState(json)` | Restores runtime state from a JSON string exported by `exportState()`; returns `true` on success. |

## 4. Supported Features & Caveats

* **Full Single-Player `.if` Support:** Rooms, objects (`@obj, opt < parent`), inheritance, `?`/`~` guards, `%`/`%var` loops, `break`/`continue`/`return`, conditional `>` choices + `0` auto-numbering, `float64` + integer arithmetic, `time_ms` (monotonic milliseconds; `host.now` optional override), `<word$x>`/`<number$x>`/`<object$x>`/`<text$x>` placeholders, `words/*.if`, all callbacks, `input_password`, Unicode text, and `<# ... #>` presentation tags (rendered by the browser shell; stripped by plain hosts with `stripProtocol: true` or `--tags=false`).
* **Status Line (`^ _status`):** If the game defines `^ _status`, the runtime invokes the host `onStatus(text)` callback before each prompt (no config flag needed). The bundled browser shell renders it in a dedicated `#status-bar` element and parses presentation tags there; hosts without `onStatus` simply ignore it, keeping the main transcript unchanged. Output is passed through raw (aside from trimming trailing line breaks).
* **Single-Player Mode Only:** MUD/multiplayer words (`mud_say`, `mud_whisper`, `mud_login`, etc.) emit compile warnings and a runtime error message.

See [Target Compatibility & Limits]({{< ref "docs/deployment/compatibility.md" >}}) for cross-target comparisons.
