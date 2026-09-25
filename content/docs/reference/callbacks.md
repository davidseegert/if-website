---
title: Callbacks
---
# Callbacks

sometimes you want something to happen *automatically*, without the player explicitly asking for it. Maybe the sun sets a little bit more after every turn. Maybe the player gets hungrier with every step they take.

**Callbacks** are like invisible tripwires or automated assistants. They wait for a specific moment in the game loop—like "right before the player types something" or "right after the game prints text"—and run a piece of script you've written.

This chapter serves as a guide to these hidden hooks, allowing you to create living worlds that change and breathe on their own.

Callbacks allow you to execute custom scripts at specific points in the game loop. This is useful for implementing global game logic, such as tracking turns, handling status effects, or customizing the input/output process.

## How it works

The game engine looks for specific `.if` files in the `data/callbacks/` directory. If a file exists for a specific callback point, it is executed.

## Available Callbacks

The following callbacks are available, executed in this order during the game loop:

1.  **`beforeInput`**: Executed before the game waits for user input.
2.  *(User enters input)*
3.  **`afterInput`**: Executed immediately after the user enters input, before it is processed.
4.  **`beforeOutput`**: Executed before the game generates any output (e.g., printing the room description).
5.  *(Game processes input)*
6.  **`beforeKnownCommand`** / **`beforeUnknownCommand`**: Executed immediately before the specific command logic runs (if recognized) or before the default error message is shown (if not recognized).
7.  *(Command executes or error prints)*
8.  **`afterKnownCommand`** / **`afterUnknownCommand`**: Executed immediately after the command logic finishes or the error message is displayed.
9.  **`afterOutput`**: Executed after all interaction cycle output has been displayed.

## Special Callbacks

*   **`onLoad`**: Executed when a new game starts or a save game is loaded. This is useful for initializing global variables or setting up the game state.

## Usage

To use a callback, simply create a file with the callback name in the `data/callbacks/` directory.

**File Path:** `data/callbacks/<callback_name>.if`

### Example: Turn Counter

To implement a turn counter that increments every time the player enters a command, you can use the `afterInput` callback.

**File:** `data/callbacks/afterInput.if`

```if
: set $turn_count + 1 $turn_count
```

### Example: Status Effects

To apply status effects (like poison damage) after every turn, you can use the `afterOutput` callback.

**File:** `data/callbacks/afterOutput.if`

```if
? $has_poison
    : set $health - 1 $health
    You take 1 damage from poison!
```
