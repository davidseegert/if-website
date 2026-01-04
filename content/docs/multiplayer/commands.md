---
title: "Commands"
weight: 10
description: "Special commands available in multiplayer mode."
---

# Multiplayer Commands

In addition to the standard game commands, the MUD server supports specific commands for interacting with other players.

## Communication

### `say <message>`
Broadcasts a message to all other players in the *current room*.

**Example:**
```
> say Hello everyone!
You say: Hello everyone!
```
*Other players see:* `PlayerName says: Hello everyone!`

### `' <action>` (Apostrophe)
Performs an emote or action that others can see. This is useful for roleplaying.
Previously known as `do`.

**Example:**
```
> ' waves enthusiastically.
```
*Output:* `PlayerName waves enthusiastically.`

## Interaction

### `give <user> <item> [amount]`
Transfers an item from your inventory to another player in the same room. You must be holding the item to give it.

**Example:**
```
> give alice golden_key
You gave golden_key to alice.

> give alice gold_coin 10
You gave 10 gold_coin to alice.
```

### `online`
Lists the names of all users currently connected to the server.
Previously known as `users`.

**Example:**
```
> online
Online users: alice, bob, charlie
```

## Room Awareness

The game automatically provides information about other players:
- **Presence**: When you look at a room, players present are listed as "User is in the room."
- **Movement**: You will see messages when players enter or leave your current room.

## Authentication

### `login <username> <password>`
Logs you into an existing account. This is typically handled automatically by the `#_login` room script.

### `create_user <username> <password>`
Creates a new user account. This is typically handled automatically by the `#_login` room script.
