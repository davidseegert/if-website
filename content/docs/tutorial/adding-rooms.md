---
title: Connecting Rooms
weight: 600
keywords:
  - tutorial
  - rooms
  - connecting rooms
  - door
  - locked door
  - navigation
  - goto
  - second room
  - escape room
  - movement
---

# Connecting Rooms

You have a key, but nowhere to go! One room works as a practice space, yet interactive fiction gets much more interesting when players can walk from place to place: unlocking a cellar, stepping out onto a street, or leaving a locked study. Moving between separate room files turns a single scene into a map you can explore, and lets you put each doorway behind a puzzle. To finish your escape room, this chapter connects a locked **door** to the exit. In this chapter, you will:
1. Create a second room (`rooms/end.if`).
2. Add `@ door` to `rooms/_main.if` and check the player's inventory.
3. Use `: goto #end` to move the player between rooms.

## 1. Creating the Destination Room

Create a new file called `escape-room/rooms/end.if` and add these lines:

```text
You step out into a sunlit hallway. You escaped the locked room! .. \n
THE END
: quit
```

* **Room text**: Prints when the player arrives in `#end`. The `.. \n` at the end of the first line adds a blank line before `THE END`.
* **`: quit`**: Cleanly ends the game loop once the player wins.

## 2. Adding the Locked Door

Now open `escape-room/rooms/_main.if` and add `@ door` at the bottom:

```text
@ door
    A sturdy wooden door with a brass keyhole.

    ! examine
    ! look
        A sturdy wooden door blocks the way north. There is a brass keyhole near the handle.

    ! open
    ! unlock
        ? player_has @key
            You slide the brass key into the lock and turn it. The door creaks open! .. \n
            : goto #end
        ~
            You try the handle, but the door is locked. You need a key.
```

### Understanding Room Transitions

* **Room references start with `#`**: Inside scripts, `#end` always refers to `rooms/end.if`. (For example, `#_main` refers to `rooms/_main.if`, and `#kitchen` refers to `rooms/kitchen.if`.)
* **`? player_has @key`**:
  * If **true**: prints the opening message and runs `: goto #end`, which immediately loads and runs `rooms/end.if`.
  * If **false** (`~`): tells the player the door is locked.

{{< alert type="tip" >}}
**Multi-Room Navigation:** In larger games, rooms usually link to each other with directional commands like `! north` (`: goto #hallway`) and `! south` (`: goto #_main`). Because `end.if` is our finale, `: quit` wraps up the game right after the victory text.
{{< /alert >}}

## 3. Playing the Complete Game

Launch your finished escape room (or if you stayed in the same session, reset by restarting `./if -game escape-room`):

```bash
./if -game escape-room
```

Try playing from start to finish:

```text
You are in a small room. You can see a door to the north. In the corner of the room there is a wooden desk.

> open door
You try the handle, but the door is locked. You need a key.

> open drawer
You pull the drawer open with a creak.

> examine drawer
There is a small brass key inside the drawer.

> take key
You take the brass key.

> open door
You slide the brass key into the lock and turn it. The door creaks open!

You step out into a sunlit hallway. You escaped the locked room!

THE END
```

Congratulations—you just built a complete, interactive text adventure from scratch!

## What's Next?

In the final chapter, we will review what you learned, look at common patterns for expanding your world, and explore how to validate and share your game with players.

**Key Takeaway:** Every `.if` file in `rooms/` is a room referenced with `#name`. Move players between rooms using `: goto #room_name`.

**Previous:** [Logic and State]({{< ref "docs/tutorial/adding-logic.md" >}}) · **Next:** [Next Steps]({{< ref "docs/tutorial/publishing.md" >}})
