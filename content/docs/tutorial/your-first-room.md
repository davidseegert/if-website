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

Every IF game starts with a special file called `_main.if` in the `data/rooms/` directory. This file has already been created for you and will be executed when the game begins.

Open the file `data/rooms/_main.if` and add the following content:

```
You are in a small room. You can see a door to the north. In the corner of the room there is a wooden desk.
```

## Testing Your Room

Save the file and run the `./interactive-fiction` executable again. You should see:

```
You are in a small room. You can see a door to the north. In the corner of the room there is a wooden desk.

>
```

Thats the text you just wrote! A room-file will be evaluated every time you enter that room. Regular text gets printed on the screen. 

The `>` prompt is where you type commands. Try typing `look`:

```
> look
```

This will show you the room description again: 

```
You are in a small room. You can see a door to the north. In the corner of the room there is a wooden desk.

> look
You are in a small room. You can see a door to the north. In the corner of the room there is a wooden desk.
```

{{< alert type="note" >}}
The look command is predefined under ./data/commands/look.if. For now we just take it as given, but later on you can delete, rename or modify it as you like.
{{< /alert >}}


## Hot Reloading

One of the best features of the IF engine is that you don't need to restart the game to see your changes.

Try this experiment:

1. Keep the game running.
2. Open your `_main.if` file in your text editor.
3. Change the description to something else, for example:

```text
You are in a large, cold room. The air smells of dust.
```

4. Save the file.
5. Switch back to your running game and type `look`:

```text
You are in a small room. You can see a door to the north. In the corner of the room there is a wooden desk.
> look
You are in a large, cold room. The air smells of dust.
```

The engine reloads the room file immediately. This makes writing and testing your game incredibly fast!

{{< alert type="tip" >}}
**Instant Hot-Reloading**: The engine invalidates all static file caches at the start of every input/output cycle. Any changes you save to rooms, objects, commands, or aliases on disk take effect on the **very next turn**—no restarting needed!
{{< /alert >}}


## Understanding Room Files

Let's understand the structure:

1. **Room Description**: Any text at the top of the file (not indented, not starting with special characters) is the room description
2. **Line Control**: Lines break automatically. Use `..` at the end of a line to continue text without breaking
3. **The Prompt**: The `>` is where players type their commands




## Try It Yourself

Before moving on, try modifying the room description. For example:

- Make it scarier: *"You wake up in a dark, musty bedroom. Cobwebs hang from the corners."*
- Make it cozier: *"You wake up in a small, cozy bedroom. Sunlight streams through a window."*
- Add more details: *"Old paintings hang on the walls. Dust particles dance in the air."*

Try using `..` to control line breaks - experiment with putting it at the end of lines to see how text flows together.

Run the game after each change to see how it affects the experience.

## What's Next?

You've created your first room! But it's pretty boring right now. You can't interact with anything! In the next chapter, you'll add objects that players can examine and eventually interact with!

**Key Takeaway**: Rooms are defined by text at the top of `.if` files. Lines break automatically. Use `..` at the end of a line to continue without breaking, or use `..` alone to create blank lines.