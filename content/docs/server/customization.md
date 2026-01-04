---
title: "Customization"
weight: 2
---

# Customizing the Web Interface

By default, the server provides a simple, functional web interface. However, you can completely customize the look and feel of your game by providing your own frontend files.

## Directory Structure

To use a custom frontend, create a folder named `server` inside your game directory (the directory specified by the `-game` flag, which defaults to `data`).

The server looks for files in this order:
1.  **`<GameDir>/server/`**: It first checks if the requested file exists in your custom server folder.
2.  **Embedded Defaults**: If not found, it falls back to the built-in default files.

## Overriding index.html

To replace the main game interface, simply create an `index.html` file in your `server` folder.

**Example Structure:**

```text
my-game-data/
  ├── _main.if
  ├── rooms/
  └── server/
      ├── index.html       <-- Your custom interface
      ├── style.css        <-- Your custom styles
      └── images/
          └── logo.png     <-- Your assets
```

## Accessing Assets

Files placed in the `server` directory are served from the root URL path.

*   `my-game-data/server/index.html` -> `http://localhost:8080/`
*   `my-game-data/server/style.css` -> `http://localhost:8080/style.css`
*   `my-game-data/server/images/logo.png` -> `http://localhost:8080/images/logo.png`

This allows you to easily link to your CSS, JavaScript, and image files directly from your `index.html`.

## Default Frontend Behavior

If you do not provide a custom `index.html`, the server uses its embedded default frontend. This section describes how it works, so you can replicate or enhance it.

The default interface consists of:
1.  **Output Area**: An HTML element (`<div id="output">`) that displays the game text.
2.  **Input Field**: A text input (`<input id="input">`) where the player types commands.
3.  **Polling Mechanism**: A JavaScript loop that continuously asks the server for new text.

### How it Communicates

The default `if.js` script handles communication with the server using two main API endpoints. If you build a custom interface, you must implement similar logic.

#### 1. Receiving Output (Polling)

The client **must** periodically poll the server to check for new game text. The server does not push updates via WebSockets; it relies on the client to ask.

*   **Endpoint**: `GET /api/output`
*   **Response**: A JSON array of strings, e.g., `["You are in a dark room.", "There is a door here."]`
*   **Action**: Append these strings to your output display area.

For special instructions from the server that should not be displayed, see [Client Control Codes]({{< ref "client-control-codes.md" >}}).

#### 2. Sending Input

When the user presses Enter, the client sends the command to the server.

*   **Endpoint**: `POST /api/input`
*   **Payload**: JSON object `{"input": "your command here"}`.
*   **Action**: Clear the input field after sending.

### Example: Minimal Custom Client

Here is a minimal JavaScript snippet that replicates the core functionality:

```javascript
// 1. Poll for output every 200ms
async function poll() {
    try {
        const response = await fetch('/api/output');
        const lines = await response.json();
        
        lines.forEach(line => {
             // Handle special codes - see Client Control Codes page
             if (line === "[[PASSWORD_MODE]]") {
                 document.getElementById('input').type = "password";
             } else {
                 console.log(line); 
             }
        });
    } catch (err) {
        console.error("Connection lost", err);
    }
    setTimeout(poll, 200);
}

// 2. Send input
async function sendCommand(text) {
    await fetch('/api/input', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ input: text })
    });
}

// Start polling
poll();
```
