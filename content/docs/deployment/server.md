---
title: "Web Server (HTML)"
weight: 20
description: "Run single-player games as a hosted web application with a graphic/sound frontend."
keywords:
  - web server
  - html
  - browser
  - hosted
  - http server
  - rest api
  - single-player
  - web app
  - port
  - flags
  - multimedia
  - graphics
  - audio
  - online hosting
---

# Single-Player Web Server

If you want people to play in a web browser instead of a terminal, the **Single-Player Web Server** starts a browser-playable version of your `.if` game with one command. It wraps the core engine in a lightweight HTTP server and includes a built-in web player with clickable choice buttons, canvas graphics, images, background music, and sound effects. That works well for local playtesting, hosting on your own server, or sharing games that rely on visuals and audio alongside the text.

## 1. Running the Server

### With the Unified Dev Binary (`if`)

During development, launch the web server directly:

```bash
./if --server -port=8080 -game=data
```

*(Tip: Add `--debug` to enable live variable inspection or `--log` to record playtest sessions while testing.)*

### Standalone Production Build

To compile a lightweight, standalone production server without developer tools:

```bash
go build -C if-lang -o if-server ./cmd/if-server
./if-lang/if-server -port=8080 -game=data
```

Open your browser to `http://localhost:8080` to play.

### Command-Line Flags

| Flag | Default | Description |
| :--- | :--- | :--- |
| `-port` | `8080` | HTTP port the web server listens on. |
| `-lang` | `EN` | Language setting for system messages (e.g., `DE`, `EN`). |
| `-game` | `data` | Directory containing your `.if` game files. |
| `-tags <true\|false>` | from `$ _tags` (`true`) | Enable/disable `<# ... #>` output commands for this server run (`false` strips all tags for clean plain output). |

**Example (running a German game on port 3000):**
```bash
./if-server -lang=DE -port=3000 -game=my_game_folder
```

## 2. Server Architecture & REST API

Under the hood, the server uses an asynchronous `WebIO` bridge so the game loop runs in a background goroutine while the browser polls for updates:

* **`GET /api/meta`**: Returns game metadata JSON (`{"id":"neon-rain","title":"Neon Rain"}`), including the resolved `$ _id` used to namespace browser session storage.
* **`GET /api/output`**: Returns a JSON array of output strings buffered since the last poll (e.g., `["You are in a forest.\n"]`).
* **`POST /api/input`**: Submits the player's command or choice selection (`{"input": "go north"}`).
* **`GET /api/choices`**: Returns currently active multiple-choice (`>`) options (or `[]` when no choice menu is active).

## 3. Customizing Look, Graphics & Audio

* **[Customizing the Web Interface]({{< ref "docs/deployment/server-customization.md" >}})**: Replace the built-in HTML, CSS, JavaScript, and media files.
* **[Tags]({{< ref "docs/deployment/tags.md" >}})**: Engine output tags for text colors/styles plus web-frontend media tags (canvas images, music, sound effects, custom UI tags).
