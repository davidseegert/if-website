---
title: Adding Objects
weight: 300
---

# Adding Objects

An empty room is a boring room. To make your game interesting, you need to add things for the player to interact with.

In this chapter, we will furnish your room with a **Desk** and a **Drawer**. We will also introduce a powerful concept: **Object Variables**, which let objects remember their own state (like whether a drawer is open or closed).

## The Desk

First, let's add the desk mentioned in our room description. Open `data/rooms/_main.if` and add this code:

```
@ desk
    A desk.

    ! examine
        The desk is made of wood. Under the desk there is a .. 
        ? = @drawer$status "open"
            open ..
        ~ 
            closed ..
        drawer.
    
    ! open
        ? has @key
            The desk creaks open.
        ~ 
            You can't open the desk, it's locked.
```

Whoa, there's a lot going on here! Let's break it down:

*   **`@ desk`**: Defines the object.
*   **`? = @drawer$status "open"`**: This checks the status of *another* object (the drawer). If the drawer is open, it says "open drawer". If not, it says "closed drawer".
*   **`..`**: Used to chain these words into a single sentence.

## The Drawer (and Object Variables)

Now we need to define the drawer. This is where we use an **Object Variable**.

```
@ drawer
    $ status "closed"

    ! examine
        ? = $status "closed"
            The drawer is closed.
        ~ 
            There is a key inside the drawer.
    
    ! open
        : set $status "open"
        You open the drawer.
    ! close
        : set $status "closed"
        You close the drawer.
```

### What is `$ status "closed"`?

Instead of defining a global variable in `variables.if`, we defined a variable *inside* the object. 
*   **`$ status`**: This variable belongs *only* to the drawer.
*   **`"closed"`**: The initial value.

### Interacting with State

*   **`! open`**: When the player types `open drawer`, we run `: set $status "open"`.
*   **`! close`**: We set it back to "closed".
*   **`! examine`**: We check `$status` to decide what description to show.

This is much cleaner than global variables because the "open/closed" logic stays right next to the drawer object.

## Referencing Other Objects

Look back at the `@ desk`. It checked `@drawer$status`. 
*   Inside `@ drawer`, we just use `$status`.
*   Outside `@ drawer` (like in the desk), we use `@drawer$status` to tell the engine *which* object's variable we want.

## Try It Out

Run your game:

```bash
./interactive-fiction
```

```
> examine desk
The desk is made of wood. Under the desk there is a closed drawer.

> open drawer
You open the drawer.

> examine desk
The desk is made of wood. Under the desk there is a open drawer.
```

The desk description changes automatically because it checks the drawer's state!

## What's Next?
You have a drawer that opens, but we promised a key! In the next chapter, we'll learn about **Conditional Objects** to make the key appear only when the drawer is open.