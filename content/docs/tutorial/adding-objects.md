---
title: Adding Objects
---

# Adding Objects

In the previous chapter, we added a chest and a key. Let's take a closer look at how to define objects.

## Object Definition

To define an object, you use the `@` character followed by the object's name. Everything that is indented below the object definition belongs to that object.

```
@ key
    A small, rusty key.
    ! take
        : take key
        . You take the key.
```

The text directly under the object definition is the object's description. It is shown when the player examines the object (e.g., `examine key`).

## Object Commands

You can also define commands that are specific to an object. In our example, we have a `take` command for the key. This command is only available when the player is in the same room as the key.

## The `examine` command

The `examine` command is a built-in command that allows the player to get more information about an object or the room itself.

*   `examine room`: Shows the room description and a list of objects in the room.
*   `examine <object>`: Shows the object's description.

In the next chapter, we will add more logic to our game.