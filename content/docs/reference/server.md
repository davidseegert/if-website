---
title: "Server"
weight: 30
---

# IF Server

The `if-server` component allows you to run your Interactive Fiction games as a web application. It wraps the core engine in a lightweight HTTP server, providing a REST API for input and output.

## Running the Server

To start the server, verify you are in the project root and run:

```bash
go run ./cmd/if-server
```

By default, this will start the server at `http://localhost:8080`.

## Command Line Arguments

`if-server` supports the following flags:

| Flag | Default | Description |
|------|---------|-------------|
| `-port` | `8080` | The port to listen on. |
| `-lang` | `EN` | The language setting for the game (e.g., `DE`, `FR`). |
| `-game` | `data` | The directory containing the game data files. |

### Example

Running a game in German on port 3000:

```bash
go run ./cmd/if-server -lang=DE -port=3000
```

## API Endpoints

The server exposes key endpoints for interacting with the game engine:

*   **`GET /api/output`**: Retrieves any new text output from the game engine.
*   **`POST /api/input`**: Sends user commands to the game engine.
    *   Payload: `{"input": "your command"}`

## Architecture

The server uses a `WebIO` adapter to bridge the standard game engine I/O with HTTP requests. It runs the game loop in a separate goroutine, handling input and output asynchronously via channels and buffers.
