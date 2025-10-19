---
title: Adding Rooms
---

# Adding Rooms

In this part of the tutorial, we will create the kitchen and the living room.

## The Kitchen

Open the `data/rooms/kitchen.if` file and add the following content:

```
You are in the kitchen.

. There is a door to the living room to the east.
. There is a chest here.

! east
    : goto living_room

! open chest
    ? has key
        . You open the chest. There is a treasure inside!
        : set 1 chest_opened
    ? not has key
        . The chest is locked.

@ chest
    A wooden chest.
```

Let's break this down:

*   The first lines are the room description.
*   The `! east` command allows the player to go to the living room.
*   The `! open chest` command allows the player to open the chest, but only if they have the key.
*   The `@ chest` object is a description of the chest.

## The Living Room

Now, open the `data/rooms/living_room.if` file and add the following content:

```
You are in the living room.

. There is a door to the kitchen to the west.
. There is a key on the table.

! west
    : goto kitchen

@ key
    A small, rusty key.
    ! take
        : take key
        . You take the key.
```

In the living room, the player can take the key. The `: take key` command adds the key to the player's inventory.

In the next chapter, we will look at objects in more detail.