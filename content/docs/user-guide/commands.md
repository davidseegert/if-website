---
title: Commands
---
# Commands

Commands are the way the player interacts with the game world. They are defined using the `!` character.

## Global Commands

Global commands are defined in the `data/commands.if` file. They are available everywhere in the game.

Example:

```
! look
    : examine room
```

This defines a global command `look` that is an alias for the built-in `examine room` command.

## Room-specific Commands

Room-specific commands are defined in the room files in the `data/rooms/` directory. They are only available when the player is in that room.

Example:

```
! north
    : goto kitchen
```

## Object-specific Commands

Object-specific commands are defined within an object definition. They are only available when the player is in the same room as the object.

Example:

```
@ key
    ! take
        : take key
```
