---
title: "Layouts"
weight: 50
description: "How to customize the web interface with custom layouts."
---

# Custom Layouts

When you play an IF game in a web browser, the text is just one part of the experience. The colors, fonts, and layout of the page frame your story and set the mood.

**Layouts** allow you to act as the interior designer for your game's website. You can change the window dressing without touching the game logic itself.

This section explains how to swap out the default look of the game engine with your own custom HTML and CSS designs.

Both `if-server` and `if-mud-server` come with a built-in web interface (embedded in the executable). However, you can override this interface with your own HTML, CSS, JavaScript, and media files without recompiling the server.

## How it works

When the server receives a request for a file (like `index.html`), it checks locations in the following order:

1.  **Custom Server Directory**: `{GameDir}/server/` (e.g. `data/server/`)
2.  **Embedded Defaults**: The built-in `static/` files compiled inside the executable.

If a file exists in your `server/` directory, it will be served instead of the default embedded file.

## Example: Custom Index Page

To replace the main page:

1.  Navigate to your game data directory (e.g., `data/`).
2.  Create a `server` folder inside it: `data/server/`.
3.  Create an `index.html` file inside `server/`.

Now when you run the server:

```bash
./if-server -game data
```

Your custom `index.html` will be served at `http://localhost:8080/`.

## API Integration

If you create a custom interface, you can interact with the game engine using the HTTP API:

*   **`POST /api/input`**: Send commands to the engine.
    *   Payload: `{"input": "look"}`
*   **`GET /api/output`**: Retrieve the latest output lines.
    *   Response: JSON array of strings `["Line 1", "Line 2"]`.
*   **`GET /api/choices`**: Retrieve any active multiple-choice options.
    *   Response: JSON array of choice objects `[{"Text": "1 Nothing"}, {"Text": "2 Run"}]`. Empty array `[]` when no choice is active.

