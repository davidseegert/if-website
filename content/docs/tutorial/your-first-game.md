---
title: Your First Game
---


# Your First Game

This tutorial will guide you through the process of creating a simple interactive fiction game.

## The Goal

We will create a small game with two rooms: a kitchen and a living room. The player will start in the kitchen and can go to the living room. In the living room, there will be a key that the player can take. With the key, the player can open a chest in the kitchen.

## File Structure

First, let's create the necessary files. In the `data` directory, create a `rooms` subdirectory. Inside the `rooms` directory, create two files: `kitchen.if` and `living_room.if`.

Also in the `data` directory, create a `main.if` file.

## The `main.if` file

The `main.if` file is the entry point of our game. It will contain the initial setup. For now, we will just use it to go to the kitchen.

```
: goto kitchen
```

This command tells the engine to go to the `kitchen` room.

Now, let's continue with the kitchen in the next chapter.