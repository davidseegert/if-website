---
title: "Web Customization"
weight: 21
description: "Learn how to replace the default HTML, CSS, and media assets to brand your game."
---

# Customizing the Web Interface

The built-in web player works right out of the box, but you can replace its HTML, CSS, JavaScript, and media assets with your own custom design—without editing or recompiling the Go server.

---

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

---

## 2. URL Mapping

Files inside your `server/` folder are served straight from the root of the web server:

* `my-game-data/server/index.html` → `http://localhost:8080/`
* `my-game-data/server/style.css` → `http://localhost:8080/style.css`
* `my-game-data/server/logo.svg` → `http://localhost:8080/logo.svg`

---

## 3. Communication Protocol (HTTP API)

If you write your own `index.html`, your JavaScript communicates with the engine using three JSON endpoints:

### Receiving Text (`GET /api/output`)

Poll periodically to fetch new output strings:

* **Response:** JSON array of strings, e.g., `["A shiny sword rests on the table.\n", "[[PASSWORD_MODE]]\n"]`.
* **Action:** Inspect each line for control codes (enclosed in `[[` and `]]`), handle any visual/audio commands, and append story text to your UI.

For all protocol tags, see **[Client Control Codes]({{< ref "docs/deployment/server-control-codes.md" >}})**.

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

### Minimal Custom Frontend Example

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
            if (line.trim() === "[[PASSWORD_MODE]]") {
                document.getElementById('input').type = "password";
            } else if (line.trim().startsWith("[[") && line.trim().endsWith("]]")) {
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
