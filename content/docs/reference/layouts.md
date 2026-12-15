---
title: "Layouts"
weight: 170
description: "How to customize the web interface with custom layouts."
keywords:
  - layouts
  - custom layout
  - template
  - theme
  - html
  - css
  - javascript
  - override
  - web interface
  - frontend
  - index.html
  - http api
  - custom ui
---

# Custom Layouts

When you run your game in a browser, typography, colors, and page layout shape the mood just as much as the prose.

**Custom Layouts** let you replace the built-in web UI of `if-server` and `if-mud-server` with your own HTML, CSS, JavaScript, images, and audio—without touching or recompiling the Go server.

## How Override Resolution Works

When the web server receives a request (such as `/`, `/style.css`, or `/logo.svg`), it looks in two places in order:

1. **Your game's `server/` directory** (e.g., `data/server/index.html`)
2. **Embedded defaults** compiled inside the server binary

If a matching file exists inside `<GameDir>/server/`, the server serves your custom file instead of the built-in default.

## Example: Custom `index.html`

1. Inside your game folder (e.g., `data/`), create a `server/` folder: `data/server/`.
2. Add your own `index.html` (plus any CSS, images, or audio files) inside `data/server/`.
3. Start the web server:

```bash
./if --server -game data
# or standalone:
./if-server -game data
```

Your custom `index.html` is now served at `http://localhost:8080/`.

## HTTP API Endpoints

Custom web frontends communicate with the running game using three JSON endpoints:

* **`GET /api/output`**: Returns an array of buffered output strings since the last poll (e.g., `["You are in a forest.\n"]`).
* **`POST /api/input`**: Sends a player command as JSON: `{"input": "look"}`.
* **`GET /api/choices`**: Returns currently active multiple-choice (`>`) options (or `[]` when no choice menu is open):
  ```json
  [{"key": "1", "text": "1 Nothing", "label": "Nothing", "description": "Nothing"}]
  ```

For a working JavaScript polling example and canvas/audio protocol tags, see **[Web Customization]({{< ref "docs/deployment/server-customization.md" >}})** and **[Client Control Codes]({{< ref "docs/deployment/server-control-codes.md" >}})**.
