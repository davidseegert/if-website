---
title: "Multiplayer MUD"
weight: 40
description: "Host a persistent Multi-User Dungeon (MUD) for real-time multiplayer exploration."
keywords:
  - mud
  - multiplayer
  - multi-user dungeon
  - server
  - client
  - login
  - accounts
  - users
  - real-time
  - online
  - persistent world
  - hosting
  - rooms
  - chat
---

# Multiplayer MUD Server

A **MUD** (Multi-User Dungeon) turns your interactive fiction story into a shared online world. Multiple players can log in at the same time, see who else is in the room, talk, emote, trade items, and interact with shared rooms in real time.

## 1. How MUD Architecture Differs from Single-Player

* **Shared world state:** If one player opens a door or flips a switch in a room, everyone in the world sees that change.
* **Private player state & inventories:** Each player has their own account, current room (`$_room`), and personal inventory stored under `save/<game_dir>/<username>.if`.
* **Live broadcasts:** Session channels deliver arrivals, departures, room speech, emotes, and whispers to connected players in real time.

## 2. Running the MUD Server & Client

### With the Unified Dev Binary (`if`)

Open two terminals—one for the server, one for a terminal player client (or open `http://localhost:8080` in a browser):

```bash
# Terminal 1: Start the MUD server
./if --mud-server -port=8080 -game=data

# Terminal 2: Connect with the terminal MUD client
./if --mud-client -server http://localhost:8080
```

*(Tip: Pass `--debug` to `./if --mud-server --debug` during testing to enable developer inspection.)*

### Standalone Production Builds

Build production server and client executables without developer flags:

```bash
go build -C if-lang -o if-mud-server ./cmd/if-mud-server
go build -C if-lang -o if-mud-client ./cmd/if-mud-client

./if-lang/if-mud-server -port=8080 -game=data
./if-lang/if-mud-client -server http://localhost:8080
```

## 3. Setting Up the Login Room (`rooms/_login.if`)

In MUD mode, new connections start in **`#_login`** (`data/rooms/_login.if`) instead of `#_main` so players can sign in or register an account before entering the world.

Here is a minimal working `data/rooms/_login.if`:

```text
Welcome to the Interactive Fiction MUD!
Authentication required. Type "login" or "create_user".

$ username ""
$ password ""

! login
    > <text$username> Username:
    > <password$password> Password:
    : mud_login $username $password

! create_user
    > <text$username> Username:
    > <password$password> Password:
    : mud_create_user $username $password

! quit
    : quit
```

### User Account Storage

Registered accounts are stored inside `users/<game_dir>/<username>`, where passwords are salted and hashed with **SHA-512** (remember to customize `GlobalSalt` in `if-lang/pkg/engine/config.go` for production servers).

## Next Steps

* **[MUD Commands]({{< ref "docs/deployment/mud-commands.md" >}})**: Learn the chat, emote, trading, and `mud_*` account script words.
* **[Target Compatibility & Limits]({{< ref "docs/deployment/compatibility.md" >}})**: Review which features are MUD-only versus portable across compilers.
