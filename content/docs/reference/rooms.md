---
title: Rooms
---

# Rooms

**Rooms** are the fundamental units of space in your game. But don't let the name limit you—a "room" doesn't have to be indoors. A "room" can be a grassy field, a city street, or the bottom of the ocean.

Think of a Room as a "Scene" in a movie. It represents one distinct location where the player is currently standing. When the player moves "North," they are essentially cutting to the next scene.

This reference guide shows you how to construct these scenes and connect them together to form a map.

Rooms are the fundamental building blocks of your interactive fiction game. Each room represents a location that the player can visit and interact with.

## File Structure

Rooms are stored as `.if` files in the `data/rooms/` directory. Each file represents a single room.

**Example:** `data/rooms/kitchen.if`

## Room Anatomy

A room file consists of:

1. **Room description** - The text displayed when the player enters or examines the room
2. **Room-specific commands** - Commands that only work in this room (like directional navigation)
3. **Objects** - Items and interactive elements in the room
4. **Room variables** - State specific to this room

## Basic Example

```
You are in a cozy kitchen.
There is a door to the north.

! north
    : goto hallway

@ table
    A wooden table.
```

## Room Description

The room description is plain text at the beginning of the file. Use `\` for line breaks within the description.

```
You are standing in a grand hall.
The ceiling towers above you.
Portraits line the walls.
```

## Navigation Commands

Define directional commands to move between rooms:

```
! north
    : goto hallway

! south
    : goto garden

! east
    : goto library
```

## Room Variables

You can define variables specific to a room using the `$` syntax:

```
$ lights_on 0
$ visited 0

! flip switch
    ? = 0 $lights_on
        : set $lights_on 1
        The lights turn on.
    ~
        : set $lights_on 0
        The lights turn off.
```

## Current Room

The special variable `$_room` always contains the current room's path. You can use this in scripts and conditions.

## Best Practices

- Keep room descriptions concise but evocative
- Use `\` for line breaks instead of multiple text lines
- Group related commands together
- Use room variables for room-specific state (like whether lights are on/off)
- Use global variables for game-wide state (like inventory or quest progress)
