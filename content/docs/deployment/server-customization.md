---
title: "Web Customization"
weight: 21
description: "Learn how to replace the default HTML, CSS, and media assets to brand your game."
---

# Customizing the Web Interface

By default, the server provides a built-in web interface. However, you can completely customize the look and feel of your game by providing your own frontend files.

---

## 1. Custom Asset Directory
To override the default frontend, create a folder named `server` inside your game folder (the directory passed to the `-game` flag).

The server looks for assets in this order:
1.  **`<GameDir>/server/`**: Custom files provided by your game folder.
2.  **Embedded Defaults**: Built-in default files compiled into the engine.

### Example File Layout
```text
my-game-data/
  ├── _main.if
  ├── rooms/
  └── server/
      ├── index.html       <-- Your custom interface
      ├── style.css        <-- Your custom styles
      ├── logo.svg
      └── music.mp3
```

## 2. Serving Mechanics
Files placed in your custom `server` directory are mapped directly to the root of the server URL:
- `my-game-data/server/index.html` matches `http://localhost:8080/`
- `my-game-data/server/style.css` matches `http://localhost:8080/style.css`
- `my-game-data/server/logo.svg` matches `http://localhost:8080/logo.svg`

---

## 3. Communication Protocols
If you write a completely custom `index.html`, your JavaScript must poll the REST API to receive outputs and post player commands.

### Receiving Text (Polling)
Because the server operates over standard HTTP, the web client must periodically ask for new lines.

*   **Endpoint**: `GET /api/output`
*   **Response**: A JSON array of strings, e.g. `["A shiny sword is on the table.", "[[PASSWORD_MODE]]"]`.
*   **Action**: Loop through the array, filter out any control codes (enclosed in `[[` and `]]`), and append the remaining text to your terminal interface.

For full information on control signals, see the **[Client Control Codes]({{< ref "server-control-codes.md" >}})** reference page.

### Receiving Choices (Multiple Choice Menus)
When the game enters a multiple-choice block (`>`), active options can be retrieved:

*   **Endpoint**: `GET /api/choices`
*   **Response**: A JSON array of choice objects, e.g. `[{"Text": "1 Nothing"}, {"Text": "2 Run"}]`. When no choice prompt is active, it returns `[]`.
*   **Action**: Render clickable buttons or links so users can click to submit their choice without typing.

### Sending Text (Inputs)
When the user submits a command:

*   **Endpoint**: `POST /api/input`
*   **Payload**: `{"input": "take sword"}`
*   **Action**: Clear the input field and wait for the next polling interval to capture the response.

### Minimal Custom Frontend Example
Here is a complete, minimal JavaScript skeleton that handles the full game cycle:

```javascript
// Poll the server every 200ms
async function gamePollLoop() {
    try {
        const res = await fetch('/api/output');
        const lines = await res.json();
        
        lines.forEach(line => {
             if (line === "[[PASSWORD_MODE]]") {
                 // Mask the input box for secure entries
                 document.getElementById('input').type = "password";
             } else if (line.startsWith("[[")) {
                 // Handle other visual or media control codes
                 console.log("Control code received: ", line);
             } else {
                 // Output standard narrative text
                 appendLineToUI(line);
             }
        });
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

// Run loop on page load
gamePollLoop();
```
