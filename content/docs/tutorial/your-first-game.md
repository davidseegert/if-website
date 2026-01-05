---
title: Your First Room
weight: 200
---

# Your First Room

Every great journey begins with a single step, and every great game begins with a single room. In Interactive Fiction, the "room" is the fundamental unit of space. It could be a bedroom, a forest clearing, or even the cockpit of a starship.

In this chapter, we will create your very first room. We will write the text that sets the scene for your player and defines the atmosphere of your game.

Think of this as painting the background for your play. Before we add actors or props, we need a stage for them to stand on.

Now that you have the IF engine set up, it's time to create your first room. In our escape room scenario, this will be the bedroom where the player wakes up.

## Creating the Main Entry Point

Every IF game starts with a special file called `_main.if` in the `data/rooms/` directory. This file is executed when the game begins.

Create the file `data/rooms/_main.if` and add the following content:

```
You are in a small room. You can see a door to the north. In the corner of the room there is a wooden desk.
```

Let's break down what this means:

- **Line 1**: This is the room description. It's the first thing players see when they enter.
- **`..`**: The two dots prevent a line break. Line 2 with `..` creates a blank line. Line 3 ends with `...` which continues to line 4 without breaking.
- **Line 4**: Continues from line 3.


{{< alert type="note" >}}
In the IF engine, each line of text automatically creates a line break in the output.
*   Use `..` at the **end** of a line to prevent the break and continue text on the next line.
*   Start the **next** line with `..` to explicitly merge it with the previous one (useful for long descriptions).
*   Use `..` alone on a line to create a blank line.
{{< /alert >}}


## Testing Your Room

Save the file and run your game:

```bash
./interactive-fiction
```

You should see:

```
You are in a small room. You can see a door to the north. In the corner of the room there is a wooden desk.

>
```

The `>` prompt is where you type commands. Try typing `examine room`:

```
> examine room
```

This will show you the room description again. The `examine` command is built into the engine and works everywhere.

## Understanding Room Files

Let's understand the structure:

1. **Room Description**: Any text at the top of the file (not indented, not starting with special characters) is the room description
2. **Line Control**: Lines break automatically. Use `..` at the end of a line to continue text without breaking
3. **The Prompt**: The `>` is where players type their commands

## Common Beginner Mistakes

❌ **Don't do this:**
```
You wake up in a dimly lit bedroom. ..
The door is locked.  # Wrong - space before ..
```

✅ **Do this:**
```
You wake up in a dimly lit bedroom.
..
The door to the north is locked.
```

The `..` on its own line creates a blank line. At the end of a line, `..` continues without breaking: `locked. ..` would connect to the next line.

## Try It Yourself

Before moving on, try modifying the room description. For example:

- Make it scarier: *"You wake up in a dark, musty bedroom. Cobwebs hang from the corners."*
- Make it cozier: *"You wake up in a small, cozy bedroom. Sunlight streams through a window."*
- Add more details: *"Old paintings hang on the walls. Dust particles dance in the air."*

Try using `..` to control line breaks - experiment with putting it at the end of lines to see how text flows together.

Run the game after each change to see how it affects the experience.

## What's Next?

You've created your first room! But it's pretty boring right now—you can't interact with anything. In the next chapter, you'll add a chest object that players can examine and eventually open.

**Key Takeaway**: Rooms are defined by text at the top of `.if` files. Lines break automatically. Use `..` at the end of a line to continue without breaking, or use `..` alone to create blank lines.