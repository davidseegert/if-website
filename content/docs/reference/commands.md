---
title: Commands
---
# Commands

Commands are the way the player interacts with the game world. They are defined using the `!` character.

For a list of hardcoded system commands (like `save`, `load`), see [Built-in Commands](built-in-commands.md).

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

## Command Placeholders

Commands can include placeholders that capture dynamic values from user input into temporary variables. These variables are only available during the command's execution.

### Syntax

- `<number$varname>` - Captures a numeric value
- `<word$varname>` - Captures a single word (any non-numeric text)

### Example

```
! buy <number$amount> <word$item>
    : get $amount
    : print
    . \ You bought 
    : get $amount
    : print
    . \ 
    : get $item
    : print
```

When the player types `buy 3 potions`, the engine:
1. Matches the command pattern
2. Sets temporary variable `$amount` to `3`
3. Sets temporary variable `$item` to `potions`
4. Executes the command logic

### Placeholder Behavior

- Placeholders work with the bag-of-words parser (order-independent matching)
- Variables are temporary and only exist during command execution
- Multiple placeholders can be used in a single command
- Numeric placeholders only match valid numbers
- Word placeholders match any non-numeric input word

## Object-specific Commands

Object-specific commands are defined within an object definition. They are only available when the player is in the same room as the object.

Example:

```
@ key
    ! take
        : take key
```

## See Also

- [Scripting Commands](scripting-commands.md) for a list of commands you can use in your scripts (like `take`, `drop`, `if`).
