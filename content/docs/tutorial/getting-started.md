---
title: Getting Started
weight: 100
keywords:
  - tutorial
  - getting started
  - install
  - setup
  - new project
  - scaffold
  - run game
  - first game
  - beginner
  - prerequisites
  - escape room
---

# Getting Started

Welcome to the Interactive Fiction (IF) tutorial! In this guide, you will build your own text-based adventure game from scratch.

Have you ever wanted to write a story where the reader decides what happens next? That is the essence of Interactive Fiction: a blend of creative writing and game design where you build a living world for others to explore.

We will not assume any prior programming experience. Think of learning IF like learning a simple new language—starting with single sentences and slowly adding actions, memory, and puzzles.

## What You Will Build

Over the next few chapters, you will create a complete **mini escape-room game**:

* You wake up inside a small, locked room.
* You investigate your surroundings, including a **wooden desk** with a **drawer**.
* You open the drawer and discover a hidden **key**.
* You pick up the key and use it to unlock the **door** and escape!

Along the way, you will learn the core building blocks of IF: rooms, objects, commands, variables, inventory, and conditional logic.

## Prerequisites

You do not need any coding background. You only need:

1. A computer (Windows, macOS, or Linux).
2. A plain text editor (such as [VS Code](https://code.visualstudio.com/), Notepad, or TextEdit).
3. Curiosity!

{{< alert type="tip" >}}
If you use [VS Code](https://code.visualstudio.com/), you can install the official **IF syntax highlighting and Language Server extension** so the editor highlights syntax and catches mistakes while you type. See [VS Code Extension & Language Server]({{< ref "docs/reference/vscode-lsp.md" >}}).
{{< /alert >}}

## Installing the IF Engine

1. Go to the [GitHub Releases Page](https://github.com/davidseegert/interactive-fiction/releases) and download the archive for your operating system.
2. Unzip it into a new folder on your computer.
3. Open a terminal in that folder and check that the `if` executable works:

```bash
./if --help
```

{{< alert type="note" >}}
**Want to build from source instead?** If you have Go installed, run `go build -C if-lang -tags dev -o if ./cmd/if` or see [Installation]({{< ref "docs/reference/installation.md" >}}) and the [Deployment Guides]({{< ref "docs/deployment/_index.md" >}}).
{{< /alert >}}

## Creating Your Game Project

The easiest way to start a clean project is to let the engine generate the starter folders for you:

```bash
./if --new escape-room
```

This creates a new `escape-room/` folder with everything wired up:

```text
escape-room/
├── rooms/                    ' Your game locations
│   └── _main.if              ' Starting room (#_main)
├── commands.if               ' Commands available everywhere (like "look")
├── aliases.if                ' Word shortcuts (like "l" for "look")
├── variables.if              ' Global variables shared across the game
└── config.if                 ' Game title, prompt, and system settings
```

*(If you prefer to use the default folder name `data/`, run `./if --new` without a name. The engine will also automatically create a `save/` folder later to store your progress while playing.)*

## Running Your Game

Launch your new project from the terminal:

```bash
./if -game escape-room
```

*(If your project is in `data/`, you can simply run `./if`.)*

You should see the starter greeting and a `>` prompt waiting for your input:

```text
Welcome to your new adventure!
This is the starting room.

>
```

Type `look` and press **Enter** to repeat the description. When you are ready to stop playing, press `Ctrl+C` (or `Ctrl+D`).

## What's Next?

Keep your editor open on `escape-room/` and a terminal window ready to playtest. Notice in the next chapter that you won't even need to restart the game when you edit files—the engine reloads changes automatically!

**Next:** [Your First Room]({{< ref "docs/tutorial/your-first-room.md" >}})
