---
title: "Multiplayer MUD"
weight: 40
description: "Host a persistent Multi-User Dungeon (MUD) for real-time multiplayer exploration."
---

# Multiplayer MUD Server

The Interactive Fiction engine includes a specialized multiplayer mode called **MUD** (Multi-User Dungeon). Running the engine in MUD mode compiles a persistent, multiplayer server where multiple people can log in simultaneously, see each other, chat, explore rooms, and share elements of the game world in real-time.

---

## 1. MUD Architecture
Unlike standard CLI or single-player web servers, a MUD server maintains a persistent, shared state in memory:
- **Shared Rooms**: If a player opens a door, takes an item, or triggers a room switch in-game, it affects the environment for everyone in that room.
- **Private Inventories**: Each player has an individual, secure inventory backed by server disk storage.
- **Asynchronous Broadcasting**: The server uses session-based cookies and channels to broadcast events (such as players arriving or talking) instantly to all connected terminals.

---

## 2. Building the Components

The MUD mode consists of two separate components: a multiplayer REST server and an optional CLI client.

### Building the Server
```bash
go build -o if-mud-server ./if/cmd/if-mud-server
```

### Building the Client CLI
Players can connect to your MUD using a standard web browser, or via the dedicated terminal client:
```bash
go build -o if-mud-client ./if/cmd/if-mud-client
```

---

## 3. Running the Server

Start the compiled MUD server and specify a game directory:

```bash
./if-mud-server -port=8080 -game=data
```

### Server Command Flags

| Flag | Default | Description |
|------|---------|-------------|
| `-port` | `8080` | The HTTP port the MUD server listens on. |
| `-game` | `data` | The game directory containing story assets. |
| `-lang` | `EN` | The active language for default prompts. |

Once running, players can play the MUD directly in their web browsers at `http://localhost:8080`!

---

## 4. Connecting via Terminal Client

Instead of a browser, players can run the terminal client to connect directly:

```bash
./if-mud-client -server http://localhost:8080
```

---

## 5. MUD Game Design Considerations

When designing a game intended for multiplayer play, keep these specialized rules in mind:

### The Login Screen
For the server to identify users, you **must** supply a special login room:
- Create a room named `#_login` in the file `rooms/_login.if`.
- When a user connects, the engine runs the `#_login` scripts, prompting for credentials.
- Use the `: create_user` and `: login` Forth instructions inside the script to authenticate.

### User Persistence
User accounts are dynamically created and stored inside the `users/` subdirectory on the server. Passwords are encrypted using **SHA-512** combined with your secret salt key.

### Next Steps
- **[MUD Commands]({{< ref "mud-commands.md" >}})**: Learn how players communicate and exchange items in MUD mode.
