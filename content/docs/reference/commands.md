---
title: Commands
---
# Commands

Imagine you are the director of a play, and the player is the lead actor. You need to tell the actor what specific actions they are allowed to perform in each scene. Can they "open" the door? "Talk" to the wizard? "Take" the sword? In Interactive Fiction, these allowed actions are called **Commands**.

Commands are the verbs of your game world. They are the bridge between the player's mind and the game's logic. Without defined commands, a player might want to "unlock the chest," but the game simply won't know that "unlock" is a word it should listen for.

In this chapter, we will look at how to define these verbal triggers. We'll start with the simple actions that work everywhere, and then move to specific commands that only work in special situations.

Commands are the way the player interacts with the game world. They are defined using the `!` character.

For a list of hardcoded system commands (like `save`, `load`), see [Built-in Commands](built-in-commands.md).

## Global Commands

Global commands are defined in the `data/commands.if` file or in individual `.if` files within the `data/commands/` directory. They are available everywhere in the game.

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
    . You bought 
    : get $amount
    : print
    . 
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

- [Scripting Words](words.md) for a list of words you can use in your scripts (like `take`, `drop`, `if`).
