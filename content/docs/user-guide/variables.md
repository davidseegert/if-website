---
title: Variables
---
# Variables

Variables are used to store the state of the game. They are key-value pairs.

## Setting Variables

You can set a variable using the `: set` command. It takes a value and a key from the stack.

```
: set 1 my_variable
```

This sets the variable `my_variable` to the value `1`.

## Getting Variables

You can get the value of a variable using the `: get` command. It takes a key from the stack and pushes the value onto the stack.

```
: get my_variable
```

If the variable does not exist, it pushes `0` onto the stack.

## System Variables

There are also system variables that are read-only. They are prefixed with a `#` character.

*   `#command`: The command the player entered.

Example:

```
! east
! west
! north
! south
    You can't go #command.
```
