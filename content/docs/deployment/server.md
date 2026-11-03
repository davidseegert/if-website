---
title: "Web Server (HTML)"
weight: 20
description: "Run single-player games as a hosted web application with a graphic/sound frontend."
---

# Single-Player Web Server

The single-player Web Server allows you to host your Interactive Fiction games online as a web application. It wraps the core engine in a lightweight HTTP server, providing a polished web-based terminal interface.

---

## 1. Running the Server

### With Unified Dev Binary (`if`)
During development, launch the web server directly with the unified binary:
```bash
./if --server -port=8080 -game=data
```
*Tip: Add `--debug` to enable live variable inspection and verbose room dumps in the web interface.*

### Standalone Production Build
To compile a lightweight, standalone production server without developer tools:
```bash
go build -o if-server ./if/cmd/if-server
./if-server -port=8080 -game=data
```

By default, this will host the game at `http://localhost:8080`.

### Command Line Flags

| Flag | Default | Description |
|------|---------|-------------|
| `-port` | `8080` | The port the HTTP server listens on. |
| `-lang` | `EN` | The language setting for the game (e.g. `DE`, `EN`). |
| `-game` | `data` | The directory containing the game data `.if` files. |

**Example (Running a German game on port 3000):**
```bash
./if-server -lang=DE -port=3000 -game=my_game_folder
```

---

## 3. Server Architecture
The server uses an asynchronous `WebIO` interface to bridge the Go engine's input/output streams with HTTP:
- The game loop runs in a background goroutine.
- Text outputs are buffered in a queue.
- The web client periodically polls the server for new lines.

### REST API Endpoints
If you are developing a custom client, you will interact with the server via these two endpoints:

*   **`GET /api/output`**
    - Retrieves all output lines that have accumulated since the last check.
    - **Response Format**: A JSON array of strings, e.g. `["You are in a forest.", "It is dark."]`.
*   **`POST /api/input`**
    - Submits the player's next text command to the engine.
    - **Payload Format**: `{"input": "go north"}`.

---

## 4. Advanced Configurations
- **[Customizing the Interface]({{< ref "server-customization.md" >}})**: Replace the HTML, CSS, and assets to style your web client.
- **[Client Control Codes]({{< ref "server-control-codes.md" >}})**: Use special script syntax to control the web client's canvas, draw graphics, and play media.
