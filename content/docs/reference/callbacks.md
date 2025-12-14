---
title: Callbacks
---
# Callbacks

Callbacks allow you to execute custom scripts at specific points in the game loop. This is useful for implementing global game logic, such as tracking turns, handling status effects, or customizing the input/output process.

## How it works

The game engine looks for specific `.if` files in the `data/callbacks/` directory. If a file exists for a specific callback point, it is executed.

## Available Callbacks

The following callbacks are available, executed in this order during the game loop:

1.  **`beforeInput`**: Executed before the game waits for user input.
2.  *(User enters input)*
3.  **`afterInput`**: Executed immediately after the user enters input, before it is processed.
4.  **`beforeOutput`**: Executed before the game processes the input and generates output.
5.  *(Game processes input and prints output)*
6.  **`afterOutput`**: Executed after the output has been displayed.

## Usage

To use a callback, simply create a file with the callback name in the `data/callbacks/` directory.

**File Path:** `data/callbacks/<callback_name>.if`

### Example: Turn Counter

To implement a turn counter that increments every time the player enters a command, you can use the `afterInput` callback.

**File:** `data/callbacks/afterInput.if`

```
! increment_turn
    : add $turn_count 1
```

### Example: Status Effects

To apply status effects (like poison damage) after every turn, you can use the `afterOutput` callback.

**File:** `data/callbacks/afterOutput.if`

```
? has_poison
    : sub $health 1
    . You take 1 damage from poison!
```
