---
title: Logic and State
weight: 500
---

# Logic and State

In the last chapter, we made a drawer that opens and closes. But an empty drawer isn't very helpful! We need a key.

In this chapter, we will learn about **Conditional Objects**—objects that only exist when certain conditions are met.

## The Conditional Key

We want the key to *only* be visible and interactable when the drawer is open.

Open `data/rooms/_main.if` and add this code at the bottom of the file (outside of any other object):

```
? = @drawer$status "open"
    @ key
        A small key.
        ! take
            You take the key.
            : take @key
```

### How it Works

1.  **`? = @drawer$status "open"`**: The engine checks this condition first.
2.  **`@ key`**: The key object is *indented* under the condition. This means the key **does not exist** unless the drawer is open.
3.  **`! take`**: A custom command to pick up the key.
4.  **`: take @key`**: The scripting command that actually puts the item in your inventory.

If the drawer is closed, the key effectively disappears from the game world. You can't see it, and you can't take it.

{{< alert type="tip" >}}
**Variable Scoping Tip**: Notice `@drawer$status` in the condition. The `@object$variable` notation lets you reference variables owned by another object anywhere in the game!
{{< /alert >}}

## Updating the Drawer Description

Let's make sure the drawer acknowledges the key appropriately. Update your `@ drawer` object:

```
@ drawer
    $ status "closed"

    ! examine
        ? = $status "closed"
            The drawer is closed.
        ~ 
            ? has @key
                The drawer is empty.
            ~ 
                There is a key inside the drawer.
```

*   **`? has @key`**: This checks if the player already has the key in their inventory.
    *   If **yes**, say "The drawer is empty."
    *   If **no** (and the drawer is open), say "There is a key inside."

## Testing the Logic

Run the game:

```bash
./interactive-fiction
```

```
> examine drawer
The drawer is closed.

> take key
I don't see any 'key' here.  <-- Key doesn't exist yet!

> open drawer
You open the drawer.

> examine drawer
There is a key inside the drawer.

> take key
You take the key.

> examine drawer
The drawer is empty.
```

## Reviewing the Full Code

Your `data/rooms/_main.if` should now look something like this:

```
You are in a small room. You can see a door to the north. In the corner of the room there is a wooden desk.

@ desk
    ... (desk code) ...

@ drawer
    $ status "closed"
    ! examine
        ? = $status "closed"
             The drawer is closed.
        ~
             ? has @key
                 The drawer is empty.
             ~
                 There is a key inside the drawer.
    ... (open/close commands) ...

? = @drawer$status "open"
    @ key
        A small key.
        ! take
            You take the key.
            : take @key
```

## What's Next?
You have the key! Now you need something to unlock. In the next chapter, we will create the locked door and the ending to your game.