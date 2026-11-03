---
title: Getting Started
weight: 100
---

# Getting Started

Welcome to the Interactive Fiction (IF) engine tutorial! In this guide, you'll learn how to create your own text-based adventure game from scratch.

Have you ever wanted to write a story where the reader decides what happens next? That is the essence of Interactive Fiction. It is a blend of creative writing and game design, where you aren't just writing a book; you are building a living world for others to explore.

In this book, we won't assume you have any prior programming experience. We will treat learning IF just like learning a new spoken language: starting with the basics of vocabulary and grammar, and slowly building up to complex sentences and stories.

By the end of this guide, you will have a working storytelling engine on your computer, ready to bring your imagination to life. Let's turn the page and get started.

## What You'll Build

Throughout this tutorial, you'll create a complete mini-adventure game.

In this scenario:
*   You find yourself trapped in a small, locked room.
*   You must investigate your surroundings, specifically a **Wooden Desk**.
*   You will discover a **Drawer** that can be opened and closed.
*   Hidden inside is a **Key** that you must find and take.
*   Finally, you will use the key to unlock the **Door** and escape to freedom!

Along the way, you'll learn the core concepts of interactive fiction: rooms, objects, commands, inventory, and conditional logic.

## Prerequisites

No programming knowledge is required! You just need:
1.  A computer (Windows, Mac, or Linux)
2.  A text editor (Notepad, TextEdit, VS Code, etc.)
3.  Curiosity!

{{< alert type="tip" >}}
We'll recommend using [VS Code](https://code.visualstudio.com/) as your text editor, as there is a syntax highlighting extension for IF files available.
{{< /alert >}}

## Installing the IF Engine

To start building games, you simply need to download the engine.

1.  Go to the [Releases Page](https://github.com/davidseegert/interactive-fiction/releases).
2.  Download the version for your operating system.
3.  Unzip the file to a new folder on your computer.


{{< alert type="note" >}}
**Advanced Users**: If you want to build the engine from source code or deploy it across different environments (CLI, Web, WASM, MUD), check out the **[Deployment Guides]({{< ref "deployment" >}})**.
{{< /alert >}}


## Understanding the Project Structure

Your project folder should look like this:

```
interactive-fiction/          ' Main project folder
├── if                        ' The game engine executable
├── data/                     ' Your game content goes here
│   ├── rooms/                ' Room definition files
│   │   └── _main.if          ' Starting point
│   ├── config.if             ' Game configuration
│   ├── variables.if          ' Initial game variables
│   ├── commands.if           ' Global commands
│   └── aliases.if            ' Command shortcuts
└── save/                     ' Saved games (auto-generated)
    └── data/                 ' Saves for the default 'data' game
```

{{< alert type="tip" >}}
**Instant Project Scaffolding**: You can also scaffold a new, clean project anytime by running:
```bash
./if --new mygame
```
{{< /alert >}}

{{< alert type="note" >}}
The `save/` directory is automatically created and managed by the engine. You don't need to create or edit it manually.
{{< /alert >}}


## Running Your First Game

The engine comes with a basic starting file. Let's see what happens when you run it:

```bash
./if
```

You should see a prompt waiting for your input. The default game might show you a basic message or take you to a starting room.

To exit the game at any time, press `Ctrl+C` or `Ctrl+D`.

## What's Next?

Now that you have the engine running, you're ready to start building your escape room game! In the next chapter, you'll create your first room: the locked bedroom where your adventure begins.

**Pro tip**: Keep a terminal window open with the game running as you edit files. When you make changes, restart the game to see your updates in action.
