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

Welcome to the if-lang tutorial! In this guide, you will build your own text-based adventure game from scratch.

Have you ever wanted to write a story where the reader decides what happens next? That is the essence of Interactive Fiction: a blend of creative writing and game design where you build a living world for others to explore.

We will not assume any prior programming experience. Think of learning if-lang like learning a simple new language—starting with single sentences and slowly adding actions, memory, and puzzles.

## What You Will Build

Over the next few chapters, you will create a complete **mini escape-room game**:

* You wake up inside a small, locked room.
* You investigate your surroundings, including a **wooden desk** with a **drawer**.
* You open the drawer and discover a hidden **key**.
* You pick up the key and use it to unlock the **door** and escape!

Along the way, you will learn the core building blocks of if-lang: rooms, objects, commands, variables, inventory, and conditional logic.

## Prerequisites

You do not need any coding background. You only need:

1. A computer (Windows, macOS, or Linux).
2. A plain text editor (such as [VS Code](https://code.visualstudio.com/), Notepad, or TextEdit).
3. Curiosity!

{{< alert type="tip" >}}
If you use [VS Code](https://code.visualstudio.com/), you can install the official **if-lang syntax highlighting and Language Server extension** so the editor highlights syntax and catches mistakes while you type. See [VS Code Extension & Language Server]({{< ref "docs/reference/vscode-lsp.md" >}}).
{{< /alert >}}

## Installing the if-lang Engine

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

Create a new folder called `escape-room`, with a `rooms/` folder inside it, and set up these four files yourself:

```text
escape-room/
├── rooms/
│   └── _main.if              ' Your starting room (#_main)
├── commands.if               ' Commands available everywhere (like "look")
├── aliases.if                ' Word shortcuts (like "l" for "look")
└── config.if                 ' Game title, prompt, and system messages
```

In your text editor, create each file with the following contents and save it.

**`escape-room/rooms/_main.if`** — the opening scene:

```text
Welcome to your new adventure!
This is the starting room.
```

**`escape-room/commands.if`** — the global `look` command:

```text
' Global commands
! look
    : look
```

**`escape-room/aliases.if`** — makes `l` a shortcut for `look` (separate alias groups with a blank line):

```text
' Word shortcuts
look
l
```

**`escape-room/config.if`** — the title, prompt, and engine messages:

```text
$ _title "Escape Room"
$ _language "EN"
$ _prompt "> "
$ _start_room "#_main"

' Messages for common situations
$ _message_unknown_command "No command recognized."
$ _message_empty_input ""
$ _message_inventory_empty "Inventory is empty."
$ _message_inventory_header "Inventory:"
$ _message_object_not_found "You don't see any &_object here."
$ _message_cant_do_that "You can't do that with the &_object .. ."
$ _message_missing_object "What do you want to &_command .. ?"
```

By default the engine begins in `rooms/_main.if` (also set explicitly by `_start_room` above). When you play, it will automatically create a `save/` folder next to `escape-room/` to store your progress.

## Running Your Game

Launch your new project from the terminal:

```bash
./if -game escape-room
```

*(The `-game` flag points the engine at your project folder; if your project is in the default folder name `data/`, you can simply run `./if`.)*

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
