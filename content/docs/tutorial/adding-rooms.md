---
title: Connecting Rooms
weight: 600
---

# Connecting Rooms

You have a key, but nowhere to go! To finish our game, we need a door to the north that leads to freedom.

In this chapter, you will learn how to:
1.  Create a second room (`end.if`).
2.  Use the `: goto` command to travel between rooms.
3.  Create a locked door that checks your inventory.

## 1. Creating the Destination

First, let's create the room that represents "Winning". Create a new file `data/rooms/end.if`:

```
THE END

: quit
```

*   **`THE END`**: This text will be displayed when you enter the room.
*   **`: quit`**: This command immediately ends the game loop.

## 2. The Locked Door

Now let's add the door to `data/rooms/_main.if`. This object will be our exit.

Add this code:

```
@ door
    A wooden door.
    
    ! open 
        ? has @key
            The door creaks open.
            : goto #end
        ~ 
            You can't open the door, it's locked.
```

### Understanding the Logic

*   **`! open`**: When the player types `open door`...
*   **`? has @key`**: We check if the player inventory contains the key object.
    *   **If YES**: We print "The door creaks open." and execute `: goto #end`.
    *   **If NO**: We print "You can't open the door, it's locked."

### The `: goto` Command

The `: goto` command moves the player to a different room.
*   **Syntax**: `: goto #room_name`
*   **`#end`**: This refers to `data/rooms/end.if`.

{{< alert type="tip" >}}
**Room Reference Tip**: Room files are referenced with a leading hash `#` symbol (e.g., `#end` targets `data/rooms/end.if`).
{{< /alert >}}

## 3. Testing the Entire Game

Now you have a complete game loop!

1.  Run the game.
2.  Try `open door` -> Locked!
3.  `open drawer`
4.  `take key`
5.  `open door` -> "The door creaks open." -> THE END!

## Congratulations!

You have built a fully functional Interactive Fiction game from scratch. You learned about:
*   Room descriptions
*   Objects (`@ desk`)
*   Object Variables (`$ status`)
*   Conditional Objects (`? = ...`)
*   Inventory (`? has ...`)
*   Movement (`: goto ...`)

## What's Next?

From here, you can expand your world. Add more rooms, more puzzles, and more complex logic. The engine is your playground!