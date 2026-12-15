---
title: "MUD Commands"
weight: 41
description: "Communicate, emote, and trade items with other players inside the MUD."
keywords:
  - mud commands
  - multiplayer commands
  - chat
  - say
  - emote
  - whisper
  - tell
  - trade
  - give
  - inventory
  - online players
  - who
  - social
  - presence
  - mud words
---

# Multiplayer MUD Commands

When running in multiplayer MUD mode, the engine automatically enables social commands for talking, emoting, whispering, and trading with other online players—plus script words (`mud_*`) you can call inside `.if` files.

## 1. Chat and Roleplay

### `say <message>`

Broadcasts a message to every other player currently in your **same room**:

```text
> say Greetings, fellow travelers!
You say: Greetings, fellow travelers!
```

Other players in the room see: `Alice says: Greetings, fellow travelers!`

### `' <action>` (Apostrophe Emote)

Performs a roleplay action in your current room (formerly `do`):

```text
> ' smiles warmly.
```

Other players in the room see: `Alice smiles warmly.`

### `whisper <player> <message>` (or `@<player> <message>`)

Sends a private message to a specific online player anywhere in the world:

```text
> whisper bob Meet me at the tavern in five minutes.
You whisper to bob: Meet me at the tavern in five minutes.
```

Or use the `@` shortcut:

```text
> @bob Meet me at the tavern in five minutes.
```

Bob sees: `Alice whispers: Meet me at the tavern in five minutes.`

## 2. Trading Items (`give`)

### `give <player> <item> [amount]`

Transfers an item (or a specific stack quantity) from your inventory to another player in the same room:

```text
> give bob iron_key
You gave iron_key to bob.

> give bob gold_coin 50
You gave 50 gold_coin to bob.
```

## 3. Who Is Online (`online`)

Displays every player currently logged into the MUD server (formerly `users`):

```text
> online
Online users: alice, bob, wizard1
```

## 4. Script Words (`mud_*`) for Authors

While players type `say`, `'`, `whisper`, `give`, and `online`, your `.if` scripts can call the corresponding `mud_*` Forth words (remembering right-to-left stack evaluation, so write the recipient/username **first** and the message/password **second**, e.g., `: mud_whisper "bob" "Meet me at the tavern."`):

| Forth Script Word | Usage / Description |
| :--- | :--- |
| `mud_say` | `: mud_say <msg>` — Broadcasts a message to players in the current room. |
| `mud_emote` | `: mud_emote <action>` — Broadcasts an action emote to players in the room. |
| `mud_whisper` | `: mud_whisper <user> <msg>` — Sends a private message to an online player. |
| `mud_give` | `: mud_give <user> <@item> [<amt>]` — Transfers inventory items to another player in the room. |
| `mud_online` | `: mud_online` — Lists all online users. |
| `mud_create_user` | `: mud_create_user <user> <password>` — Registers a new user account. |
| `mud_login` | `: mud_login <user> <password>` — Authenticates and loads the player's room and inventory. |
| `mud_logout` | `: mud_logout` — Logs out the current user session. |
| `mud_change_password` | `: mud_change_password <old> <new>` — Updates the current user's password. |
| `mud_change_username` | `: mud_change_username <new>` — Renames the current account and migrates its save file. |
| `mud_delete_user` | `: mud_delete_user <user>` — Deletes a user account and its save state. |

## 5. Automatic Room Presence & Movement Notices

* **Room listings:** Whenever you enter a room or run `look`, the engine lists other players present (`Bob is here.`).
* **Arrivals & departures:** Players see real-time notices when someone enters or leaves (`Bob has arrived.`, `Wizard1 has left.`).
