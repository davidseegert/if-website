---
title: Adding Objects
weight: 300
---

# Adding Objects

A room description sets the scene, but **objects** bring the world to life. Objects are the things your players can touch, examine, pickup, and manipulate. They are the puzzle pieces of your game.

In this chapter, we're going to furnish your empty room with two items: a **Desk** and a **Drawer**. Along the way, you'll learn how to make objects remember their state (is it open or closed?) and how to write scripts that change the world.

## 1. The Simple Object: A Desk

Let's start with something straightforward. We want a heavy oak desk in the room. It does not need to do anything fancy yet; it just needs to exist.

Open your `data/rooms/_main.if` file. Beneath your room description, add the following code. Use the **Tab** key to indent the lines under `@ desk`.

```text
@ desk
    It is a heavy oak desk, stained with ancient ink.
```

### What just happened?
*   **`@ desk`**: The `@` symbol is how you tell the engine, "I am now defining an object called 'desk'".
*   **The Description**: Any text you write indented under the name becomes the object's description.

**Try it out!**
Switch to your running game (or restart it) and type:
```text
> look at desk
It is a heavy oak desk, stained with ancient ink.
```

## 2. Objects with Memory (Variables)

Now for something more interesting. A desk is usually static, but a **Drawer** is dynamic. It can be **open** or it can be **closed**.

To make an object "remember" something, we use a **Variable**. Think of a variable as a sticky note attached to the object where we can write down its current status.

Add this below your desk definition:

```text
@ drawer
    $ status "closed"
    A small wooden drawer.
```

*   **`$ status "closed"`**: We created a variable named `status` and wrote "closed" on it.
*   **Scope**: This variable lives *inside* the drawer. If you had five different drawers, each would have its own `status` sticky note.

## 3. Making it Move (Commands & Scripts)

If you run the game now, you can look at the drawer, but you can't open it. Let's teach the drawer how to respond to the **open** command.

Update your drawer code to look like this:

```text
@ drawer
    $ status "closed"
    
    ! open
        : set "open" $status
        You pull the drawer open with a creak.
```

### The Scripting Language (`:`)

You've just written your first line of code! The line starting with **`:`** is a script.

*   **`!`**: Defines a command (something the player types).
*   **`:`**: Defines an action (logic the computer runs).

When the player types `open drawer`, the engine runs your script:
`set $status "open"`

This essentially peels off the "current status" sticky note and replaces it with one that says "open".

### 🧠 Under the Hood: The Stack & RPN

In the IF engine, scripts beginning with `:` are evaluated using **Reverse Polish Notation (RPN)** on a value stack:

`: set "open" $status`

1. **Left-to-Right Pushing**: As the line is read, `"open"` is pushed onto the stack first, followed by `$status`.
2. **Execution (`set`)**: The `set` instruction pops top-of-stack (`$status`, the target variable) and then pops the value (`"open"`).
3. **Assignment**: It sets `$status` to `"open"`.

{{< alert type="tip" >}}
**Stack Tip**: Think of the stack as a tray of plates. You put `"open"` on the tray first, then put `$status` on top of it. When `set` runs, it takes `$status` off top first, then takes `"open"` right under it!
{{< /alert >}}

## 4. Dynamic Descriptions (Conditionals)

We have a problem. Even if we open the drawer, looking at it still says "A small wooden drawer." It doesn't *look* open.

We need the description to change based on the variable. We do this with **`?`** (If) and **`~`** (Else).

Replace your drawer description with this:

```text
@ drawer
    $ status "closed"

    ! examine
        The drawer is ..
        ? = $status "open"
            open.
        ~
            closed.
```

### Glueing Text Together (`..`)
Notice the **`..`** at the end of "The drawer is ..". This tells the engine **"Don't stop! Keep reading the next lines and glue them onto this sentence."**

### How the Logic Flows
1.  The engine prints "The drawer is ".
2.  **`? = $status "open"`**: It asks, "Does the status variable equal 'open'?"
3.  **If YES**: It prints "open." -> *"The drawer is open."*
4.  **If NO (~)**: It prints "closed." -> *"The drawer is closed."*

## 5. Putting it All Together

Let's polish it up. We want to be able to close the drawer too. Here is the final code for your `_main.if` file.

Type this in, verify your indentation, and give it a spin!

```text
You are in a small room. You can see a door to the north. In the corner of the room there is a wooden desk.

@ desk
    It is a heavy oak desk.

@ drawer
    $ status "closed"

    ! examine
        The drawer is ..
        ? = $status "open"
            open.
        ~
            closed.

    ! open
        : set "open" $status
        You open the drawer.

    ! close
        : set "closed" $status
        You close the drawer.
```

## Challenge

Can you add a third state? Maybe if the player opens the drawer, they find it's actually **locked**? 
(Hint: You might need a new variable, like `$ locked "true"`!)

In the next chapter, we will connect rooms together and let the player walk around!