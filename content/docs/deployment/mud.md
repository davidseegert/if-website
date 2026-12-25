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

Most interactive fiction is a solo experience, where one player explores one copy of the world. A **MUD** (Multi-User Dungeon) puts multiple players into the same online server so they can meet in rooms, see who is online, talk aloud, act out emotes, whisper privately, and trade items in real time. The built-in MUD server handles player accounts, live room presence, message broadcasting, and per-player save files out of the box, so you can use regular `.if` rooms to build a shared online game.

## 1. How MUD Architecture Differs from Single-Player

* **Private player state & inventories:** Each player has their own account, current room (`$_room`), personal inventory, and personal `$`/`@` state stored under `save/<game_dir>/<username>.if`. Room and object `.if` definitions in `data/` are read-only game content.
* **Opt-in shared world state (`$*` and `@*`):** Declare shared variables with `$* name value` and unique shared objects with `@* name` (all referenced normally with `$` and `@`). In MUD mode, shared state is stored in memory on the server and persisted in plain-text shards under `save/<game_dir>/_world/` (`variables.if`, `rooms/<room>.if`, `objects/<obj>.if`). Command turns are serialized on the server so multi-step read-modify-write scripts (such as drawing from a shared `$* stock` or grabbing a unique `@*` item) are atomic. Outside MUD mode, `$*` and `@*` automatically fall back to ordinary local state.
* **Live broadcasts:** Session channels deliver arrivals, departures, room speech, emotes, room-wide narration (`mud_broadcast`), and whispers to connected players in real time.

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

### HTTP, HTTPS, Timeouts & Production Hardening

The MUD server and terminal client use only the Go standard library. Plain HTTP is enabled by default on `-port` (default `8080`), so local play and reverse-proxy setups work without certificates:

```bash
./if --mud-server -port=8080 -game=data
# Direct HTTPS is optional on a separate port (TLS 1.2 minimum):
./if --mud-server -port=8080 -tls-port=8443 -tls-cert=server.crt -tls-key=server.key
```

* **Both listeners:** `-port` serves HTTP and `-tls-port` serves HTTPS; they can run together. Use `-port=off -tls-port=8443 ...` for HTTPS-only, or omit `-tls-port` for HTTP-only. If TLS terminates at a reverse proxy, keep the backend on HTTP and pass `-trust-proxy` so `X-Forwarded-Proto: https` marks cookies `Secure` and enables HSTS.
* **HTTPS & cookies:** The `session_id` cookie is always `HttpOnly` and `SameSite=Lax`, and is `Secure` on TLS (or trusted proxy HTTPS). `-insecure` on `if-mud-client` skips certificate verification for local self-signed certificates only.
* **HTTP timeouts:** Read-header, read, write, and keep-alive idle timeouts are bounded (5s / 15s / 15s / 60s), and request bodies are size-limited.
* **Idle sessions:** Sessions inactive longer than `-session-timeout` (default `30m`) are closed, their state is flushed to disk, and they are removed; the next request starts at `#_login` with a fresh session and the player must log in again.
* **New login evicts older sessions:** When an account logs in successfully, any older active sessions for that username are closed. Password/name changes made through `--set-password` or `--set-name` also invalidate that user's existing sessions on their next request.
* **Rate limiting (in memory):** API requests are limited per client IP (30 req/s, burst 60) and globally (1,200 req/s, burst 2,400) with HTTP 429 and `Retry-After`. Counters reset on process restart. With `-trust-proxy`, client IPs are taken from `X-Forwarded-For`; only enable it behind a trusted proxy.
* **Client timeout:** `if-mud-client` bounds each request with `-timeout` (default `10s`).
* **Resetting shared world state:** Pass `-reset-world` to `if-mud-server` (or delete `save/<game_dir>/_world/` or an individual shard file while stopped) to reset shared `$*`/`@*` state. Set `$ _shared_drop_on_logout true` in `config.if` if held `@*` objects should return to their authored defaults on logout or timeout.

## 3. Setting Up the Login Room (`rooms/_login.if`)

In MUD mode, new connections default to **`#_login`** (`data/rooms/_login.if`) instead of `#_main`. `_start_room` is a global game setting in `data/config.if` (not per-player): if `_start_room` is explicitly set, MUD mode honors it too. The starter scaffold sets `$ _start_room "#_main"`, so set `$ _start_room "#_login"` (or remove the key) in your MUD `config.if` to keep players in the login room until authenticated.

Here is a minimal working `data/rooms/_login.if`:

```text
Welcome to the Interactive Fiction MUD!
Authentication required. Type "login" or "create_user".

& username ""
& password ""

! login
    > <text&username> Username:
    > <password&password> Password:
    : mud_login &username &password

! create_user
    > <text&username> Username:
    > <password&password> Password:
    : mud_create_user &username &password

! quit
    : quit
```

*(Use temporary `&` variables for password prompts so the pre-hashed credential is not persisted into the player's save file.)*

### User Account Storage

Registered accounts are stored inside `users/<game_dir>/<username>` as a small plain-text record. Usernames use `^[a-zA-Z0-9._-]{3,20}$`; account and save **file names are stored in lowercase** (for example `Alice` lives in `users/data/alice` and `save/data/alice.if`), while `_name` preserves the original mixed-case spelling (`Alice`). Logins, lookups, and admin commands are case-insensitive.

Passwords are never stored directly: `mud_create_user` and `mud_change_password` generate a fresh random 16-byte **`_salt` per player** and store a **PBKDF2-HMAC-SHA256** hash (120,000 iterations fixed in code) as `_salt` and `_hash`. Changing a password rotates the salt.

The account record also stores:

* `_name` — display name with original casing (e.g. `Alice`)
* `_created` — account creation time (Unix epoch seconds, UTC)
* `_last_login` — last successful login time (Unix epoch seconds, UTC)

Failed-login counters are **never written to the account file**; they live only in server RAM and reset when the process restarts. After **3 wrong passwords**, that username+salt is locked for **5 minutes**; denied attempts do not run PBKDF2 and do not extend the window. A successful login resets the counter and updates `_last_login`; changing/resetting the password rotates the salt (and clears the old in-memory counter key). There is no legacy hash migration—delete old accounts created before per-user salting.

*(The salt lives in the account file under `users/`, not in the player's `save/` state, so game scripts cannot read or overwrite it. Plain HTTP is supported for local play and reverse proxies; use HTTPS end-to-end or at a trusted proxy for public servers so credentials and session cookies are not sent in plaintext.)*

### Admin Account Management (Password & Name)

Administrators can overwrite an existing account's password or rename its username/display name from the command line; these commands update the account (and save file for renames) and exit without starting the server:

```bash
./if-mud-server -game data --set-password alice new-password
./if-mud-server -game data --set-name alice Alicia
# or with the unified dev binary:
./if --mud-server -game data --set-password alice new-password
./if --mud-server -game data --set-name alice Alicia
```

Put regular flags such as `-game` before `--set-password` / `--set-name`. `--set-name` validates the new name with the same username rule, stores files lowercase (`users/data/alicia`, `save/data/alicia.if`), and saves `_name` with the requested casing (`Alicia`). A case-only change such as `--set-name alice Alice` just updates `_name` without moving files. `--set-password` hashes the raw password the same way as the standard `<password>` prompt, rotates `_salt`/`_hash`, and preserves `_name`/`_created`/`_last_login`. Both commands invalidate any live sessions for that user (they are closed on their next request). The account must already exist.

## Next Steps

* **[MUD Commands]({{< ref "docs/deployment/mud-commands.md" >}})**: Learn the chat, emote, trading, and `mud_*` account script words.
* **[Target Compatibility & Limits]({{< ref "docs/deployment/compatibility.md" >}})**: Review which features are MUD-only versus portable across compilers.
