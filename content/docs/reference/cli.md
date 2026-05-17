---
title: CLI
---

# Command Line Interface

The **Command Line Interface** (or CLI) is the engine room of your game. It is the program you run in your terminal to actually play the game or test your changes.

While your players might eventually play your game on a website, you, the developer, will likely spend a lot of time here. It gives you direct control over how the game runs, which language it uses, and where it looks for files.

This reference explains the different knobs and dials you can turn when launching the game engine.

The interactive fiction engine is a command-line application that runs your game in the terminal.

## Synopsis

```bash
./interactive-fiction [options]
```

## Building the Engine

To build the engine from source:

```bash
go build -o ./interactive-fiction
```

This creates an executable named `interactive-fiction` in the current directory.


{{< alert type="tip" >}}
For information on building a single binary with embedded game data (Release Build) or asset encryption, see **[CLI & Encryption]({{< ref "docs/deployment/cli.md" >}})**.
{{< /alert >}}


## Running a Game

To start your game:

```bash
./interactive-fiction
```

The engine will load `data/main.if` and begin the game loop.

## Command-Line Options

### Language Selection

```bash
./interactive-fiction -lang=<language_code>
```

Sets the language for system messages and error output.

**Example:**
```bash
./interactive-fiction -lang=en    # English (default)
./interactive-fiction -lang=de    # German
```

The language code must match a translation file in the `i18n/` directory (e.g., `i18n/en.json`, `i18n/de.json`).

### Input Logging

```bash
./interactive-fiction -log
```

Logs all user input to `log.txt` in the current directory. Useful for:

- Debugging player behavior
- Testing game flows
- Recording playthroughs

**Example:**
```bash
./interactive-fiction -log -lang=en
```

### Custom Game Directory

```bash
./interactive-fiction -game=<directory_name>
```

Specifies a custom game directory to use instead of the default `data` directory. This is useful for:

- Managing multiple game projects in the same location
- Using custom directory structures
- Switching between different game versions

**Example:**
```bash
./interactive-fiction -game=mygame       # Uses ./mygame instead of ./data
./interactive-fiction -game=data_test    # Uses ./data_test for testing
```

The specified directory should contain the same structure as the `data` directory (with `rooms/`, `objects/`, `commands.if`, etc.).

## Examples

Start game in English with logging:
```bash
./interactive-fiction -lang=en -log
```

Start game in German:
```bash
./interactive-fiction -lang=de
```

## Exit the Game

To exit the game, use `Ctrl+C` or `Ctrl+D` in the terminal.
