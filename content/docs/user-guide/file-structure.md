---
title: File Structure
---
# File Structure

All files of a game are stored in the `data` directory. Inside of the `data` directory there are the following files and subdirectories.

*   **`rooms/`** Contains all room-files of the game. Each file in this directory represents a single room.
*   **`objects/`** Contains all object-files of the game. Each file in this directory represents a single object.
*   **`alias.if`** In this file word aliases can be defined. These can be used as alternative names for objects or commands.
*   **`main.if`** This is the starting point of each game. If a new game gets startet, the interpreter is parsing the `main.if` file.
*   **`commands.if`** All commands defined in this file are globally available.
*   **`prepositions.if`** This file contains a list of prepositions that are used by the parser to understand the player's input.
