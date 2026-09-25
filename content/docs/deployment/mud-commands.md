---
title: "MUD Commands"
weight: 41
description: "Communicate, emote, and trade items with other players inside the MUD."
---

# Multiplayer MUD Commands

When running in multiplayer MUD mode, the engine registers a set of specialized commands specifically designed for real-time player interaction.

---

## 1. Chat and Roleplay

### `say <message>`
Sends a message to all other players who are currently present in your **current room**.

*   **Example**:
    ```text
    > say Greetings, fellow travelers!
    You say: Greetings, fellow travelers!
    ```
*   **Other players see**:
    `Alice says: Greetings, fellow travelers!`

### `' <action>` (Apostrophe Emote)
Allows you to express actions or roleplay. Your name is prepended directly to the text message.
*(Note: This command was formerly known as `do`)*.

*   **Example**:
    ```text
    > ' smiles warmly.
    ```
*   **Other players see**:
    `Alice smiles warmly.`

### `whisper <player> <message>`
Sends a private message to a specific player anywhere on the server. The target player must be currently online.

*   **Example**:
    ```text
    > whisper bob Meet me at the tavern in five minutes.
    You whisper to bob: Meet me at the tavern in five minutes.
    ```
*   **Target player sees**:
    `Alice whispers: Meet me at the tavern in five minutes.`

### `@<player> <message>` (Whisper Shortcut)
You can whisper to any player quickly by prefixing their username with `@`.

*   **Example**:
    ```text
    > @bob Meet me at the tavern in five minutes.
    ```

---

## 2. Trading and Economy

### `give <player> <item> [amount]`
Transfers an item (or a specific quantity of currency/stackable items) from your inventory to another player in the same room. You must have the item in your inventory.

*   **Examples**:
    ```text
    # Give a key to Bob
    > give bob iron_key
    You gave iron_key to bob.
    
    # Give 50 gold coins to Bob
    > give bob gold_coin 50
    You gave 50 gold_coin to bob.
    ```

---

## 3. Server Utilities

### `online`
Displays a list of all players currently logged into the MUD server.
*(Note: This command was formerly known as `users`)*.

*   **Example**:
    ```text
    > online
    Online users: alice, bob, wizard1
    ```

---

## 4. User Account & Authentication

These commands manage player identities and credentials in MUD mode. They can be typed at the prompt or called from scripts:

| Command | Description |
| :--- | :--- |
| `create_user <username> <password>` | Registers a new user account with hashed password storage. |
| `login <username> <password>` | Authenticates and restores the player's saved room and inventory. |
| `logout` | Logs out the current user session and clears the active session state. |
| `change_password <old> <new>` | Updates the password for the currently authenticated user. |
| `change_username <new>` | Renames the current account and moves the player's save file. |
| `delete_user <username>` | Deletes the user account and associated save game state. |

---

## 5. Room Presence & Navigation
- **Automatic Look Listings**: When looking at a room (using the `look` command or entering), the names of all other players present are automatically printed at the end (e.g. `Bob is here.`, `Wizard1 is here.`).
- **Movement Notifications**: You will receive real-time notifications in your terminal or web log whenever a player enters or exits your room (e.g. `Bob has arrived.`, `Wizard1 has left towards north.`).
