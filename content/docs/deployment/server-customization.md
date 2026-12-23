---
title: "Web Customization"
weight: 21
description: "Learn how to replace the default HTML, CSS, and media assets to brand your game."
keywords:
  - customization
  - customize
  - branding
  - theme
  - html
  - css
  - media assets
  - server folder
  - http api
  - frontend
  - custom ui
  - web interface
  - template
  - replace assets
---

# Customizing the Web Interface

The built-in web player works out of the box and covers most playtesting needs, but you might want your published game to have its own look. Fonts, colors, layout, and artwork all affect how a story reads. This guide explains how to replace the default web UI by putting your own HTML, CSS, JavaScript, and media files inside a `server/` folder in your game directory. When the server finds your files there, it serves them instead of the built-in ones, with no Go edits or recompiling required.

## 1. Custom Asset Directory (`<GameDir>/server/`)

To override the default frontend, create a folder named `server` inside your game directory (the folder passed to `-game`).

When a browser requests a file, the server checks locations in this order:

1. **`<GameDir>/server/`** — Your custom files.
2. **Embedded defaults** — The built-in web UI compiled into the server.

### Example File Layout

```text
my-game-data/
├── rooms/
│   └── _main.if
├── commands.if
└── server/
    ├── index.html       <-- Your custom web interface
    ├── style.css        <-- Your custom stylesheet
    ├── logo.svg
    └── music.mp3
```

## 2. URL Mapping

Files inside your `server/` folder are served straight from the root of the web server:

* `my-game-data/server/index.html` → `http://localhost:8080/`
* `my-game-data/server/style.css` → `http://localhost:8080/style.css`
* `my-game-data/server/logo.svg` → `http://localhost:8080/logo.svg`

## 3. Communication Protocol (HTTP API)

If you write your own `index.html`, your JavaScript communicates with the engine using three JSON endpoints:

### Receiving Text (`GET /api/output`)

Poll periodically to fetch new output strings:

* **Response:** JSON array of strings, e.g., `["A shiny sword rests on the table.\n", "<# password_mode #>\n"]`.
* **Action:** Inspect each line for tags (engine output events enclosed in `<#` and `#>`; write them spaced, e.g. `<# password_mode #>`), handle the presentation/web tags your UI supports, and append story text to your UI.

For the full tag reference, see **[Tags]({{< ref "docs/deployment/tags.md" >}})**.

### Receiving Choices (`GET /api/choices`)

When the game reaches a multiple-choice (`>`) menu, active options are available here:

* **Response:** JSON array of choice objects (or `[]` when no menu is active):
  ```json
  [
    {"key": "1", "text": "1 Nothing", "label": "Nothing", "description": "Nothing"},
    {"key": "2", "text": "2 Run", "label": "Run", "description": "Run"}
  ]
  ```
* **Action:** Render clickable buttons displaying `opt.label || opt.text`, and send `opt.key` via `POST /api/input` when clicked.

### Sending Commands (`POST /api/input`)

Submit what the player typed or clicked:

* **Payload:** `{"input": "take sword"}`

### Minimal Custom Frontend Example (HTTP Server API)

```javascript
// Poll output and active choices every 200ms
async function gamePollLoop() {
    try {
        const [outRes, choicesRes] = await Promise.all([
            fetch('/api/output'),
            fetch('/api/choices')
        ]);

        const lines = await outRes.json();
        lines.forEach(line => {
            if (line.trim() === "<# password_mode #>") {
                document.getElementById('input').type = "password";
            } else if (line.trim().startsWith("<# ") && line.trim().endsWith(" #>")) {
                console.log("Control code received:", line.trim());
            } else {
                appendLineToUI(line);
            }
        });

        const choices = await choicesRes.json();
        renderChoiceButtons(choices);
    } catch (err) {
        console.error("Communication error", err);
    }
    setTimeout(gamePollLoop, 200);
}

// Send player input
async function sendCommand(commandText) {
    await fetch('/api/input', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ input: commandText })
    });
}

gamePollLoop();
```

## 4. Tutorial: Building Your Own HTML, CSS & JS

You have two ways to customize the browser frontend—either keep `if.js` and style/extend it, or build a 100% custom frontend from scratch.

### Option A: Custom HTML & CSS (Reusing `if.js`)

Create `data/server/index.html` and drop in your own CSS and layout. As long as your page includes `#output`, `#form`, `#input`, `#choices` (or `#choice-container`), and `<script src="if.js"></script>`, the built-in shell handles polling, WASM, compiled ES5 JS, choices, `localStorage` saves, and media tags automatically.

The shell scopes all browser storage by the game's `$ _id` config value (`if:<id>:...`) and exposes `IFShell.clearSessionStorage(id)` to clear only that game's sessionStorage keys. If you provide your own clearing helper, define `window.IF_CLEAR_SESSION_STORAGE = function (id) { ... }` and never call `sessionStorage.clear()` or `localStorage.clear()`.

```html

```html
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>My Adventure</title>
    <style>
        body { max-width: 44rem; margin: 2rem auto; font-family: Georgia, serif; }
        #output { white-space: pre-wrap; margin-bottom: 1rem; }
        .hidden { display: none; }
    </style>
</head>
<body>
    <div id="output"></div>
    <div id="choices" class="hidden"></div>
    <form id="form">
        <input type="text" id="input" autofocus autocomplete="off" placeholder="Command...">
        <button type="submit">Go</button>
    </form>
    <audio id="music-player" loop></audio>
    <audio id="sound-player"></audio>

    <script>
        // Optional: register custom <# ... #> tags before loading if.js
        window.IF_TAGS = {
            'B': function (ctx) { ctx.pushElement(document.createElement('strong')); },
            '/B': function (ctx) { ctx.popElement('strong'); }
        };
    </script>
    <script src="if.js"></script>
</body>
</html>
```

See **[Tags]({{< ref "docs/deployment/tags.md" >}})** for the full `IFShell.registerTag` and `IFShell.registerTagParser` API for custom web-frontend tags.

### Option B: Writing Your Own Frontend from Scratch (Without `if.js`)

If you compile with `if --js -game data -out game.js`, your own HTML/CSS/JS can drive the compiled game directly with no server and no `if.js`:

```html
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Custom JS Frontend</title>
    <style>
        #out { white-space: pre-wrap; font-family: monospace; }
    </style>
</head>
<body>
    <pre id="out"></pre>
    <div id="btns"></div>
    <form id="f"><input id="in" autocomplete="off"><button>Send</button></form>

    <script src="game.js"></script>
    <script>
        var out = document.getElementById('out');
        var btns = document.getElementById('btns');
        var inp = document.getElementById('in');

        var game = IFGame.create({
            onOutput: function (text) {
                out.appendChild(document.createTextNode(text));
            },
            onChoices: function (options) {
                btns.innerHTML = '';
                options.forEach(function (opt) {
                    var b = document.createElement('button');
                    b.type = 'button';
                    b.textContent = opt.label || opt.text;
                    b.onclick = function () { game.sendInput(opt.key); };
                    btns.appendChild(b);
                });
            },
            onClearChoices: function () {
                btns.innerHTML = '';
            }
        });

        document.getElementById('f').onsubmit = function (e) {
            e.preventDefault();
            var val = inp.value;
            inp.value = '';
            out.appendChild(document.createTextNode(val + '\n'));
            game.sendInput(val);
        };

        game.start();
    </script>
</body>
</html>
```

*(For HTTP server mode, replace `game.start()` / `game.sendInput(val)` with the `/api/output`, `/api/choices`, and `/api/input` calls shown in Section 3 above.)*
