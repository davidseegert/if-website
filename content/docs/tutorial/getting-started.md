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

Throughout this tutorial, you'll create a simple escape room game. You'll wake up in a locked bedroom, discover a chest containing a key, and use that key to unlock the door and escape. Along the way, you'll learn the fundamentals of interactive fiction development.

## Prerequisites

Before you begin, make sure you have **Go** installed on your system. You can download it from [https://golang.org/](https://golang.org/).

To verify Go is installed, run:

```bash
go version
```

You should see output showing your Go version (e.g., `go version go1.21.0`).

## Installing the IF Engine

First, you need to get the interactive fiction engine. You have two options:

### Option 1: Clone from Git

If you have git installed:

```bash
git clone https://github.com/yourusername/interactive-fiction.git
cd interactive-fiction
```

### Option 2: Download the Repository

Download the repository as a ZIP file and extract it to a folder of your choice.

## Building the Engine

Once you have the files, navigate to the project directory and build the executable:

```bash
cd interactive-fiction
go build -o ./interactive-fiction
```

This creates an executable file named `interactive-fiction` in the current directory. This is the game engine that will run your game.

## Understanding the Project Structure

Your project folder should look like this:

```
interactive-fiction/
├── data/                    # Your game content goes here
│   ├── rooms/              # Room definition files
│   │   └── _main.if        # Starting point
│   ├── variables.if        # Global variables
│   ├── commands.if         # Global commands
│   └── aliases.if          # Command aliases
├── save/                   # Saved games (auto-generated)
│   └── data/               # Saves for the default 'data' game
└── interactive-fiction     # The game engine
```

The `data/` directory is where you'll create all your game content. This is where we'll spend most of our time.

> [!NOTE]
> The `save/` directory is automatically created and managed by the engine. You don't need to create or edit it manually.

## Running Your First Game

The engine comes with a basic starting file. Let's see what happens when you run it:

```bash
./interactive-fiction
```

You should see a prompt waiting for your input. The default game might show you a basic message or take you to a starting room.

To exit the game at any time, press `Ctrl+C` or `Ctrl+D`.

## What's Next?

Now that you have the engine running, you're ready to start building your escape room game! In the next chapter, you'll create your first room: the locked bedroom where your adventure begins.

**Pro tip**: Keep a terminal window open with the game running as you edit files. When you make changes, restart the game to see your updates in action.
