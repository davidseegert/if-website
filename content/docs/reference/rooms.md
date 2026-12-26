---
title: Rooms
weight: 40
keywords:
  - rooms
  - room
  - location
  - scene
  - place
  - navigation
  - movement
  - exits
  - compass
  - north
  - south
  - doors
  - lifecycle hooks
  - enter
  - exit
  - hidden
  - map
  - room variables
---

# Rooms

**Rooms** are the basic units of space in your game. A room does not have to be indoors: it can be a grassy field, a city street, a moving train car, or the bottom of the ocean. Like a scene in a movie, each room file represents one distinct place where the player is standing right now. It holds the description they read, the objects they can interact with, the exits they can take, and any scripts that run when they arrive or leave. Connecting room files together is how you turn separate scenes into a map players can explore.

## File Structure

Rooms are stored as `.if` files in the `data/rooms/` directory. Each file represents one room, referenced in scripts with a leading `#` (for example, `data/rooms/kitchen.if` is `#kitchen`).

By default, a new game starts in `data/rooms/_main.if` (`#_main`) — or `#_login` in MUD mode when `data/rooms/_login.if` exists. To start in a different room, set `$ _location` on `@ _player` in `data/objects/_player.if`:

```text
@ _player
    $ _location #intro
```

If the starting room is `#_main` and `data/rooms/_main.if` does not exist, it is treated as an empty room file rather than an error. The game boots into a blank room, and global commands, callbacks, and script words still work.

## Room Anatomy

A room file can contain four parts:

1. **Room description** — Plain text printed whenever the player enters or looks at the room.
2. **Room variables (`$`, `&`)** — State scoped specifically to this room.
3. **Room-specific commands (`!`)** — Actions that only work in this room (like directional exits).
4. **Objects (`@`)** — Items, furniture, or characters placed in this room.

### Basic Room Example

```text
You are in a cozy kitchen.
There is a door to the north.

! north
    : goto #hallway

@ table
    A wooden table.
```

## Room Description

Plain text at the top level of the file (not indented and without a special prefix) is printed as the room description:

```text
You are standing in a grand hall.
The ceiling towers above you. .. \n
Portraits line the walls.
```

Use `.. \n` at the end of a line for a blank line and `..` to join wrapped lines together.

## Navigation Commands

Define directional commands inside a room to move between locations using `: goto #room`:

```text
! north
    : goto #hallway

! south
    : goto #garden

! east
    : goto #library
```

*(Remember: Always include `#` before the room name in `: goto #hallway`.)*

## Room Variables

You can define persistent variables (`$`) or per-turn temporary variables (`&`) inside a room file:

```text
$ lights_on 0
$ visited false

! flip switch
    ? = $lights_on 0
        : set $lights_on 1
        The lights flicker on.
    ~
        : set $lights_on 0
        The lights click off.
```

## Room Lifecycle Hooks

Define `^ _enter` and `^ _exit` inside a room file to run setup or cleanup scripts automatically when the player enters or leaves:

```text
$ visits 0

^ _enter
    : set $visits + 1 $visits

^ _exit
    You step out through the archway.
```

* **`^ _enter`** runs on initial game start / `reset` (before the room description) and after `goto` switches into the room (before the room body runs).
* **`^ _exit`** runs on the old room right before `goto` leaves it for a valid destination room.
* **`look`** and **`load`** re-run the room body *without* triggering `_enter` or `_exit`.
* Every room render (start/reset, `goto`, and `look`) also runs the global look pipeline: `^ _before_look` → room body → auto-descriptions (`_describe_room_objects` / `_describe_dropped_objects`) → `^ _after_look`.
* Room files can also define any other room-scoped `^ helper` words.

## Display Names

Rooms can declare an optional player-facing name as metadata:

```text
$ _name "The Old Kitchen"
<# bold #>$_name <# /bold #>
You are standing in a cozy kitchen.
```

- `$_name` inside the room resolves to this label, falling back to the humanized room identifier (`#old_kitchen` → `old kitchen`) when unset/empty.
- `$_room_name`, `room_name #room`, and `current_room_name` expose the same display name in scripts and messages.
- `$ _name` is not persisted in save state and never affects navigation or matching.
- Use `$_room` for the raw room reference (`#old_kitchen`).

## Current Room and Hidden Sentinel

* **`$_room`**: Read-only system variable holding the current room reference (e.g., `#kitchen`).
* **`#_hidden`**: Built-in limbo room for hiding objects via `: object_move @obj #_hidden` or `: object_hide @obj`. Attempting `: goto #_hidden` is rejected with an error.

## Best Practices

* Keep room descriptions concise and evocative.
* Use `..` to wrap long sentences in your editor without adding line breaks, and `\n` for paragraph breaks.
* Use room variables (`$`) for room-specific state (such as `$lights_on`) and global variables in `data/variables.if` for player-wide state.
