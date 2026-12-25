---
title: "Building a MUD with IF: From Solo Story to Shared Online World"
date: 2026-12-24T22:25:00+01:00
draft: false
description: "How IF turns a plain-text interactive fiction project into a live multiplayer world with player accounts, room presence, chat, item trading, shared world state, and zero-dependency hosting."
---

Most interactive fiction is a quiet, solitary affair. One player walks through a house, flips a switch, picks up a lantern, and saves their progress to a private file. A **MUD** (Multi-User Dungeon) asks a different question: what happens when twenty people walk into that same house at the same time?

Suddenly you need player accounts, passwords, live room presence, speech and emotes, item trading, and a clear way to decide which doors open just for one adventurer and which gates groan open for everyone. Usually that means reaching for a database, a web framework, a real-time messaging layer, and a whole separate architecture.

In IF, multiplayer MUD mode is built right into the same engine that runs your single-player stories, with no external dependencies to install. You write ordinary rooms, objects, and commands as plain text files, start the built-in server, and players can join from a web browser or the terminal client. Here is how the pieces fit together if you want to build a shared online world of your own.

## One story folder, many live sessions

In single-player mode, one engine instance reads your `data/` files and writes your progress to a single save file. In MUD mode, the server spins up one lightweight engine session per connected browser or terminal client, all reading the same read-only `data/` folder:

```text
my-mud/
├── data/                       (read-only game definitions: rooms, objects, commands)
│   ├── config.if
│   ├── variables.if
│   ├── rooms/
│   │   ├── _login.if           (default entry room for unauthenticated connections)
│   │   ├── _main.if            (landing room after login)
│   │   └── courtyard.if
│   └── objects/
├── users/<game>/               (player account records: alice, bob, ...)
└── save/<game>/
    ├── alice.if                (Alice's personal room, flags, and inventory)
    ├── bob.if                  (Bob's personal room, flags, and inventory)
    └── _world/                 (shared world state shards, created only when used)
        ├── variables.if
        ├── rooms/
        └── objects/
```

Every connection gets an HTTP-only `session_id` cookie and talks to a tiny JSON API (`/api/input`, `/api/output`, `/api/choices`). That single protocol powers both the built-in browser interface (customizable via `data/server/`) and the standalone terminal client (`if-mud-client`).

## Accounts and the login room

A fresh connection in MUD mode does not drop straight into `#_main`. Unless you override `_start_room` in `config.if`, the server starts unauthenticated sessions in **`#_login`** (`data/rooms/_login.if`). You design the welcome screen and login flow in ordinary `.if` script:

```text
Welcome to the Lantern & Briar MUD!
Type "login" or "register" to enter.

& username ""
& password ""

! login
    > <text&username> Username:
    > <password&password> Password:
    : mud_login &username &password

! register
    > <text&username> Choose a username:
    > <password&password> Choose a password:
    : mud_create_user &username &password
    : mud_login &username &password
```

Using `&` temporary variables for the prompts keeps credentials out of save files, and `<password&...>` masks typing on the client before prehashing it. On the server side, account storage generates a fresh 16-byte random salt per user and stores a **PBKDF2-HMAC-SHA256** hash (120,000 iterations) in `users/<game>/<username>`.

A few quality-of-life and safety details are handled automatically:

* **Case-insensitive accounts with preserved display names:** `Alice` is stored as `users/<game>/alice` and `save/<game>/alice.if`, while `_name` remembers `Alice`. Inside scripts, `$_player` gives you the canonical lowercase ID (`"alice"`) and `$_player_name` gives you `"Alice"`.
* **Brute-force protection:** Three wrong passwords trigger a 5-minute in-memory lockout for that account without touching disk.
* **Single active session per account:** Logging in cleanly closes any older active session for the same user, and offline admin flags (`--set-password`, `--set-name`) revoke existing sessions on their next request.
* **Player self-service:** Expose `mud_logout`, `mud_change_password`, `mud_change_username`, or `mud_delete_user` as normal `!` commands if you want players to manage their own accounts in-game.

## Presence, chat, and trading

Once two players land in the same room, the social layer comes alive automatically:

* **Live room presence:** Entering a room or running `look` lists everyone else standing there (`Bob is here.`), and arrivals or departures broadcast to the room in real time (`Bob has arrived.`, `Bob has left.`).
* **Built-in chat shortcuts:** Players can immediately talk in the room with `say <message>`, perform roleplay emotes with `' <action>` (for example `' raises a mug.`), and send private messages anywhere in the world with `whisper <user> <message>` or `@<user> <message>`.
* **Author-controlled social commands:** Actions that depend on your game's rules are exposed as `mud_*` script words rather than hardcoded verbs. Define `! online` calling `: mud_online` to show who is connected, `! give` calling `: mud_give $target @item $amount` to trade items between players in the same room (gating or forbidding bound quest items however you like), and `: mud_broadcast "..."` whenever a room event needs a narrative announcement without a player-name prefix.

## Personal state vs. shared world state (`$*` and `@*`)

The hardest design question in any multiplayer text game is deciding what belongs to *one player* and what belongs to *the whole world*.

In IF, **everything is per-player by default**. Ordinary `$` variables and `@` objects live in `save/<game>/<username>.if`. That keeps personal quest journals, hit points, gold pouches, and individual discoveries cleanly isolated so players never break each other's stories by accident.

When you *do* want something shared by everyone on the server, you opt in right at the declaration with **`$*`** (for shared variables) or **`@*`** (for unique shared objects):

```text
' data/variables.if
$* world_day 1                  ' shared across all players
$ score 0                       ' per-player

' data/rooms/courtyard.if
$ visited false                 ' per-player
$* gate_open false              ' shared room flag
$* torch_stock 5                ' shared fungible supply

@* iron_lever                   ' unique shared object
    $ pulled false              ' automatically shared (inside @*)
    ! pull
        : set $pulled true
        : set $gate_open true
        : mud_broadcast "The heavy iron gate grinds open!"
```

Notice what stays clean at the use site: **you still reference shared variables and objects with normal `$` and `@`**. You write `? $gate_open`, `: set $gate_open true`, `: unset $gate_open`, `The gate is $gate_open`, and `: player_take @golden_crown`, with no double sigils or special words required.

### Three ways objects work in a MUD

Because physical objects behave differently depending on the story, IF supports three clear patterns:

1. **Personal copies (`@ key`):** The default. Every player can pick up their own copy; taking it updates only their own save file.
2. **Unique shared objects (`@* golden_crown`):** One physical object exists in the entire world at a time. Its `$_location`, `$_amount`, its own `$` variables, and any inherited `< parent` template state (such as `$ open false` on `@* guild_chest < container`) all live in `_world/`. When Alice takes `@* golden_crown`, its location becomes `_inventory:alice`. It vanishes from the room for everyone else, appears only in Alice's inventory, cannot be taken or cloned by Bob, and transfers atomically via `mud_give "Bob" @golden_crown 1`. Use `object_holder @golden_crown` to check who holds it (matching `$_player`). Placing a `@*` object inside another `@*` container works transitively, while placing a `@*` object inside a personal `@` container is rejected so shared items never leak across private bags.
3. **Shared fungible supplies (`$* torch_stock` + personal `@ torch`):** When multiple players should draw from the same pile (say, five torches on a wall rack), pair a shared counter with a personal item:

```text
$* torch_stock 5

! take torch
    ? > $torch_stock 0
        : set $torch_stock - $torch_stock 1
        : player_take @torch
        : mud_emote "pulls a torch from the iron rack."
        You take a torch. $torch_stock left on the rack.
    ~
        The rack is empty.
```

### Safe concurrency and human-readable shards

Look closely at that `! take torch` command above. In a naive multi-threaded server, two players typing `take torch` at the same millisecond when `$torch_stock` is `1` would both pass `? > $torch_stock 0` and both receive a torch.

IF prevents that without forcing authors to learn locks or compare-and-swap primitives: the MUD server **serializes command turns** across sessions (never blocking while waiting for player input), while holding live shared state in an in-memory `WorldStore` so engines never see stale cached copies. Unauthenticated sessions in `#_login` can read shared state if you want a live welcome banner, but they are blocked from mutating `$*` variables or taking `@*` objects.

On disk, shared state is written lazily and atomically into plain-text shards under `save/<game>/_world/` mirroring your `data/` layout (`variables.if`, `rooms/courtyard.if`, `objects/golden_crown.if`). You can inspect any room or artifact in a text editor, delete a single room shard to reset one puzzle, or pass `-reset-world` to `if-mud-server` to wipe all shared world state cleanly.

Account lifecycles stay tidy too: renaming a user updates `_inventory:<old>` to `_inventory:<new>`, deleting an account returns any held `@*` artifacts to their authored defaults, and if your game cannot afford offline players hoarding unique quest keys, setting `$ _shared_drop_on_logout true` in `config.if` automatically releases held `@*` items on logout or session timeout.

## One story, single-player and multiplayer alike

If you test your MUD locally with `if-cli`, drop it into the browser WASM playground, or compile it to C89, ES5 JavaScript, Z-Machine, or Glulx, `$*` and `@*` automatically degrade to ordinary local `$` and `@` state (with `$_player` and `object_holder` returning `""`). You only need to guard multiplayer-only `mud_*` calls behind `? $_mud` if you want the exact same project to run solo as well as online.

## Running and hosting your MUD

Starting a local server takes two commands:

```bash
# Terminal 1: launch the MUD server (serves web UI + JSON API on :8080)
./if --mud-server -port=8080 -game=data

# Terminal 2: connect from the terminal client (or open http://localhost:8080)
./if --mud-client -server http://localhost:8080
```

When you are ready to put a world on the public internet, standalone production binaries (`if-mud-server` and `if-mud-client`) ship with zero external dependencies and built-in hardening:

* **Direct HTTPS or reverse proxy:** Enable TLS 1.2+ directly with `-tls-port=8443 -tls-cert=... -tls-key=...`, or sit behind Nginx/Caddy with `-trust-proxy` for `Secure` cookies and HSTS.
* **Built-in protection:** Bounded HTTP timeouts, request size limits, per-IP and global rate limiting (HTTP 429), idle session cleanup (`-session-timeout=30m`), and graceful shutdown that flushes both player saves and `_world/` shards before exiting.
* **Optional AI parsing:** Drop `if-ai` alongside `if-mud-server` and players get the same fail-open natural-language command translation in multiplayer too.

To dive deeper into every flag, script word, and configuration key, check out the [Multiplayer MUD Guide]({{< ref "docs/deployment/mud.md" >}}), [MUD Commands]({{< ref "docs/deployment/mud-commands.md" >}}), [Variables]({{< ref "docs/reference/variables.md" >}}), and [Objects]({{< ref "docs/reference/objects.md" >}}).
