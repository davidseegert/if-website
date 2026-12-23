---
title: Your First Room
weight: 200
keywords:
  - tutorial
  - first room
  - rooms
  - starting room
  - main room
  - hot reload
  - line breaks
  - testing
  - game loop
  - beginner
---

# Your First Room

Every if-lang game starts in a **room**. In interactive fiction, a room just means one distinct place: a locked bedroom, a forest clearing, a quiet alley, or the bridge of a starship. Think of it as a stage set. Before you add props, characters, and puzzles, you need to describe the place so the player can picture where they are standing. In this chapter, you will write your opening scene in `rooms/_main.if`, run it in the terminal, watch your edits show up right away without restarting, and learn how to control line breaks and blank lines.

## Editing the Starting Room

By default, the engine begins every new game in the file `rooms/_main.if`.

Open `escape-room/rooms/_main.if` in your text editor, replace the two starter lines with the following description, and save the file:

```text
You are in a small room. You can see a door to the north. In the corner of the room there is a wooden desk.
```

## Testing Your Room

Run the game from your terminal:

```bash
./if -game escape-room
```

You should see the exact text you wrote, followed by the `>` input prompt:

```text
You are in a small room. You can see a door to the north. In the corner of the room there is a wooden desk.

>
```

That's it! Every plain line in a room file is printed directly to the screen when the player enters the room.

Now type `look` at the prompt and press **Enter**:

```text
> look
You are in a small room. You can see a door to the north. In the corner of the room there is a wooden desk.
```

{{< alert type="note" >}}
Where did the `look` command come from? We defined it ourselves in `escape-room/commands.if` (`! look` wired to `: look`), and `escape-room/aliases.if` adds the shortcut `l`. Later you can add more global commands there, like `inventory` and `quit`.
{{< /alert >}}

## Hot Reloading

One of the best things about writing in if-lang is that you do **not** have to restart the game every time you tweak your writing.

Try this experiment:

1. Leave your game running in the terminal.
2. Open `escape-room/rooms/_main.if` in your text editor.
3. Change the text to something else and save the file:

```text
You wake up in a small, dusty room. A heavy wooden desk sits in the corner, and a closed door leads north.
```

4. Switch back to your running game and type `look`:

```text
> look
You wake up in a small, dusty room. A heavy wooden desk sits in the corner, and a closed door leads north.
```

The new description appears immediately!

{{< alert type="tip" >}}
**Instant Hot Reloading:** At the start of each turn, the engine clears its file cache so edits to rooms, objects, commands, and aliases take effect on the very next turn.
{{< /alert >}}

## Controlling Line Breaks

Each line in an `.if` file normally prints on its own line. Two simple tokens give you full control over spacing:

* **`..` (joining lines):** Put `..` at the end of a line (or the start of the next line) to keep two lines on the same paragraph without a line break.
* **`\n` (extra line break):** Add `\n` to the end of a line to insert a single blank line after it. (Putting `\n` on a line by itself adds *two* blank lines, because that line already gets its own newline in addition to the extra break.)

Try replacing `rooms/_main.if` with this two-paragraph description:

```text
You are in a small room. You can see a door to the north. ..
In the corner of the room there is a wooden desk. .. \n
The air is quiet and still.
```

When you type `look`, the first two lines join smoothly, followed by a single blank line and the final sentence. (The `..` before `\n` prevents a stray space from being left after the period.)

## Try It Yourself

Before moving on, rewrite the room description to match the mood you want:

* Make it eerie: *"Cobwebs hang from the rafters, and the floorboards creak beneath your boots."*
* Make it cozy: *"Morning sunlight spills across a worn rug, warming a heavy oak desk."*

When you're happy with your starting scene, let's put real objects inside it.

**Key Takeaway:** Plain lines in `rooms/_main.if` print as your starting room. Use `..` to join lines and `.. \n` at the end of a line to add a blank line.

**Previous:** [Getting Started]({{< ref "docs/tutorial/getting-started.md" >}}) · **Next:** [Adding Objects]({{< ref "docs/tutorial/adding-objects.md" >}})
