---
title: Adding Logic
---
# Adding Logic

Now that we have rooms and objects, let's add some logic to our game.

## Conditional Execution

In the kitchen, we have a chest that can only be opened with a key. This is implemented using a conditional execution.

```
! open chest
    ? has key
        . You open the chest. There is a treasure inside!
        : set 1 chest_opened
    ? not has key
        . The chest is locked.
```

The `?` character is used for conditional execution. The command following the `?` is only executed if the value on top of the stack is not zero. The `has key` command puts a `1` on the stack if the player has the key, and a `0` otherwise. The `not` command inverts the value on the stack.

## Variables

We can also use variables to store the state of the game. In our example, we use the `chest_opened` variable to remember whether the chest has been opened.

```
: set 1 chest_opened
```

The `: set` command takes a value and a key from the stack and stores them as a key-value pair. In this case, we set the `chest_opened` variable to `1`.

We can use this variable later to change the description of the chest, for example.

```
@ chest
    ? get chest_opened
        . An open, empty chest.
    ? not get chest_opened
        . A wooden chest.
```

This will show a different description of the chest depending on whether it has been opened or not.

In the next chapter, we will learn how to publish our game.