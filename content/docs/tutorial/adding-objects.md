---
title: Adding Objects
weight: 300
keywords:
  - tutorial
  - objects
  - desk
  - drawer
  - adjectives
  - optional words
  - props
  - items
  - defining objects
  - adding objects
---

# Adding Objects

A room description sets the stage, while **objects** are the props inside it: furniture, keys, notes, levers, and doors that players can actually interact with. Objects let a player stop just reading scenery and start poking around, inspecting details, picking things up, and unlocking secrets. In this chapter, you will add two objects to your starting room: a heavy **wooden desk** and a **drawer** built into it. Along the way, you will see how simple naming rules let players refer to objects naturally while keeping your files easy to read.

## 1. Defining Your First Object: The Desk

Open `escape-room/rooms/_main.if`. Keep your room description at the top, leave a blank line, and add the `@ desk` block below it. Use **4 spaces** (or a **Tab**) to indent the line underneath `@ desk`:

```text
You are in a small room. You can see a door to the north. In the corner of the room there is a wooden desk.

@ desk
    It is a heavy oak desk, stained with ancient ink.
```

### How It Works

* **`@ desk`**: The `@` symbol tells the engine, *"Define an object named `desk` here."*
* **Indentation**: Any lines indented under `@ desk` belong to that object. Plain text indented right under `@ desk` becomes its description.

### Testing the Desk

Save `rooms/_main.if`, switch to your running game, and type the object's name (`desk`):

```text
> desk
It is a heavy oak desk, stained with ancient ink.
```

Whenever a player types the name of a visible object by itself, the engine automatically displays that object's description!

*(Want players to also type `examine desk` or `look at desk`? We will add explicit commands like `! examine` in the next chapter.)*

## 2. Adding a Second Object: The Drawer

Now let's add a **drawer** to the room, just below `@ desk`:

```text
@ desk
    It is a heavy oak desk, stained with ancient ink.

@ drawer
    A small wooden drawer built into the desk.
```

Save the file and test both objects:

```text
> desk
It is a heavy oak desk, stained with ancient ink.

> drawer
A small wooden drawer built into the desk.
```

## 3. Giving Objects Better Names (Optional Words)

Right now, a player who types `wooden desk` won't match `@ desk` unless `"wooden"` is recognized. You can attach optional descriptive words (like adjectives) after a comma when you want to distinguish two similar objects—for example, `@ key, red` and `@ key, blue` (or `@ red_key` when both words should be required):

```text
@ red_key
    A crimson iron key.
```

With `@ red_key`, commands such as `examine red key` match both `red key` and `key red`, but `examine key` alone does **not** match because both words joined by `_` are required. (The bare-object shortcut—typing just an object's name with no verb—matches single-word names, so keep tutorial objects like `@ desk` and `@ drawer` to one word.)

For our escape room, simple one-word names (`@ desk`, `@ drawer`) are easiest for players to type. See [Objects]({{< ref "docs/reference/objects.md" >}}) for full details on multi-word names and optional adjectives.

## Try It Yourself

Try adding another piece of scenery to `rooms/_main.if`—for example, `@ window, dusty` or `@ painting, faded`. Test typing its first name (`window` or `painting`) in the terminal to verify your indentation is right.

In the next chapter, we will bring the drawer to life so players can actually **open** and **close** it!

**Key Takeaway:** Define objects with `@ name` (plus optional adjectives after `,`). Indent the description beneath `@` so the engine knows it belongs to that object.

**Previous:** [Your First Room]({{< ref "docs/tutorial/your-first-room.md" >}}) · **Next:** [Adding Commands]({{< ref "docs/tutorial/adding-commands.md" >}})
