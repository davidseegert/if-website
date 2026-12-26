---
title: Getting Started
weight: 100
keywords:
  - tutorial
  - getting started
  - install
  - setup
  - new project
  - first game
  - beginner
  - prerequisites
  - escape room
---

# Getting Started

Welcome to the if-lang tutorial! In this guide, you will build your own text-based adventure game from scratch.

Have you ever wanted to write a story where the reader decides what happens next? That is the essence of Interactive Fiction: a blend of creative writing and game design where you build a living world for others to explore.

We will not assume any prior programming experience. Learning if-lang works a lot like picking up a simple new language: you start with single sentences and slowly add actions, memory, and puzzles.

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

1. Go to the [GitHub Releases Page](https://github.com/davidseegert/if-lang/releases) and download the archive for your operating system.
2. Unzip it into a new folder on your computer.
3. Open a terminal in that folder and check that the `if` executable works:

```bash
./if --help
```

{{< alert type="note" >}}
**Want to build from source instead?** If you have Go installed, run `go build -tags dev -o if-lang ./cmd/if-lang` inside `if-lang`, or see [Installation]({{< ref "docs/reference/installation.md" >}}) and the [Deployment Guides]({{< ref "docs/deployment/_index.md" >}}).
{{< /alert >}}

## Setting Up Your Project Folder

Next to the `if` executable, create an empty folder for your game called `escape-room`, with a `rooms/` folder inside it:

```text
escape-room/
└── rooms/
```

Open the `escape-room` folder in your text editor and keep your terminal open in the parent folder where the `if` executable lives.

*(When you start playing in the next chapter, the engine will automatically create a `save/` folder next to `escape-room/` to store your progress.)*

## What's Next?

With the engine installed and your project folder ready, you are all set to write your opening scene.

**Next:** [Your First Room]({{< ref "docs/tutorial/your-first-room.md" >}})
