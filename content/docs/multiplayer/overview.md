---
title: Online Multiplayer
layout: single
---

# Online Multiplayer (MUD)

The **IF** engine includes a dedicated server component, `if-mud`, which allows you to host your interactive fiction games as a **Multi-User Dungeon (MUD)**. This enables multiple players to connect via a web browser, explore the world together, and interact with each other in real-time.

## Overview

Unlike the single-player console version, the MUD server maintains a persistent world state. Players can see each other, chat, and trade items. The server handles user sessions and synchronizes state changes across connected clients.

## Getting Started

### Building the Server

The MUD server is a separate binary. You can build it from the source code:

```bash
go build -o if-mud-server ./cmd/if-mud-server
```

### Running the Server

To start the server, run the `if-mud-server` executable. You can configure the port and the game data directory:

```bash
./if-mud-server -port=8080 -game=data
```

*   `-port`: The HTTP port to listen on (default: 8080).
*   `-game`: The directory containing your game data (default: `data`).
*   `-lang`: Language setting (default: `EN`).

Once running, you can access the game in your browser at `http://localhost:8080` (or the configured port).

## Connecting with Client CLI

You can also connect using the dedicated command-line client `if-mud-client`.

```bash
# Build
go build -o if-mud-client ./cmd/if-mud-client

# Run
./if-mud-client -server http://localhost:8080
```

## MUD-Specific Features

When running in MUD mode, the engine enables additional commands and behaviors designed for multiplayer interaction.

See [Commands](commands.md) for a full list of multiplayer-specific commands like `say`, `do`, and `give`.

## Game Design Considerations

*   **Login Room:** For the MUD to work correctly, your game data must include a `_login.if` file with a `#_login` room. Use the `input_password` command for secure password entry.
*   **User Accounts:** User accounts are stored in the `users/` directory. Passwords are hashed using SHA512 and a global salt.
*   **Shared State:** Changes to rooms (like opening a door or taking a unique item) are global and affect all players.
*   **Inventory Security:** Each player has their own private inventory saved on the server.

## Web Interface

The `if-mud` server provides a built-in web interface. It handles:
*   **Output:** displaying the game text log.
*   **Input:** a command line for sending instructions to the engine.
*   **Session Management:** preserving your login state via cookies so you can reconnect later.
