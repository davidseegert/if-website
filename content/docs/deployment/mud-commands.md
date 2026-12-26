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

In a multiplayer game, players spend a lot of time interacting with each other: greeting someone who walks in, emoting across the room, whispering privately, checking who is online, or handing over an item. In if-lang's MUD mode, the parser includes built-in shortcuts for everyday chat (`say`, `'`/`do` emotes, and `@user`/`whisper`) right away. Other social and account actions (such as `give`, `online`, or login commands) are left to your game: you expose them as normal `!` commands calling the `mud_*` script words below, so you choose what players are allowed to do. *(Item giving has no built-in shareable/bound flags today; gate it in your command scripts or omit the command if you want items bound.)*

## 1. Chat and Roleplay

### Say a Message

Broadcasts a message to every other player currently in your **same room**:

```text
> say Greetings, fellow travelers!
You say: Greetings, fellow travelers!
```

Other players in the room see: `Alice says: Greetings, fellow travelers!`

### Apostrophe Emote

Performs a roleplay action in your current room (formerly `do`):

```text
> ' smiles warmly.
```

Other players in the room see: `Alice smiles warmly.`

### Whisper to a Player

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

## 2. Trading Items

### Give an Item

`give` is not automatically registered; define a `! give` command in your game that calls `: mud_give ...`. Once exposed, `mud_give` transfers any inventory item/amount to another player in the same room (the game script decides whether particular items or amounts are allowed):

```text
> give bob iron_key
You gave iron_key to bob.

> give bob gold_coin 50
You gave 50 gold_coin to bob.
```

## 3. Who Is Online

`online` is not automatically registered; define a `! online` command that calls `: mud_online`. It displays every player currently logged into the MUD server:

```text
> online
Online users: alice, bob, wizard1
```

## 4. MUD Script Words for Authors

While players type `say`, `'`, `whisper`, `give`, and `online`, your `.if` scripts can call the corresponding `mud_*` Forth words (remembering right-to-left stack evaluation, so write the recipient/username **first** and the message/password **second**, e.g., `: mud_whisper "bob" "Meet me at the tavern."`):

| Forth Script Word | Usage / Description |
| :--- | :--- |
| `mud_say` | `: mud_say <msg>` — Broadcasts a message to players in the current room. |
| `mud_emote` | `: mud_emote <action>` — Broadcasts an action emote to players in the room. |
| `mud_broadcast` | `: mud_broadcast <msg>` — Broadcasts room-wide narration (without a player prefix) to all players in the current room. |
| `mud_whisper` | `: mud_whisper <user> <msg>` — Sends a private message to an online player. |
| `mud_give` | `: mud_give <user> <@item> <amt>` — Transfers inventory items to another player in the room (for unique `@*` objects, `<amt>` must be `1` and ownership transfers atomically in `_world/`). |
| `object_holder` | `: print object_holder @item` — Pushes the canonical lowercase username (`$_mud_user`) holding a unique `@*` object, or `""` if unheld or outside MUD mode. |
| `mud_online` | `: mud_online` — Lists all online users. |
| `mud_players_here` | `%p mud_players_here` — Pushes display names of other online players in the current room (excluding self) for `%var` loops. |
| `mud_create_user` | `: mud_create_user <user> <password>` — Registers a new user account. |
| `mud_login` | `: mud_login <user> <password>` — Authenticates and loads the player's room and inventory. |
| `mud_logout` | `: mud_logout` — Logs out the current user session. |
| `mud_change_password` | `: mud_change_password <old> <new>` — Updates the current user's password. |
| `mud_change_username` | `: mud_change_username <new>` — Renames the current account (files stored lowercase, `_name` keeps requested casing) and migrates its save file. |
| `mud_delete_user` | `: mud_delete_user <user>` — Deletes a user account and its save state. |

## 5. Automatic Room Presence & Movement Notices

* **Room listings:** Whenever you enter a room or run `look`, the engine lists other players present (`Bob is here.`) when `$ _mud_describe_room_players true` (the default). Set `$ _mud_describe_room_players false` in `config.if` to render room players yourself with `%p mud_players_here`.
* **Arrivals & departures:** Players see real-time notices when someone enters or leaves (`Bob has arrived.`, `Wizard1 has left.`).
