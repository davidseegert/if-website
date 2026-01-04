---
title: Aliases
---
# Aliases

Sometimes we have different names for the same thing. You might call your friend "Robert," "Bob," or "Bobby." In your game, players might try to "take mobile," "take phone," or "take cell." You don't want the game to say "I don't know what a cell is" just because you only defined "phone"!

**Aliases** are essentially nicknames. They allow you to define multiple words that mean the exact same thing to the game engine.

In this section, we'll learn how to set up these synonyms to make your game smarter and less frustrating for players who might guess the "wrong" word.

Aliases are used to define synonyms for commands and objects.

## Organizing Aliases
Aliases can be defined in three ways, which are checked in this order:

1.  **`data/aliases.if`**: The main file for global aliases.
2.  **`data/aliases/word.if`**: A specific file for the word you are aliasing (e.g., `data/aliases/look.if` for "look").
3.  **`data/aliases/*.if`**: Any `.if` file inside the `data/aliases/` directory.

This flexibility allows you to keep your project organized, especially as the number of aliases grows. For example, you could have a file `data/aliases/navigation.if` containing all movement-related shortcuts.

## Local Aliases

You can define local aliases by defining multiple objects or commands under each other

```
@ phone
@ smartphone
@ cellphone
    ! call
    ! use
        You are using the cellphone for a call.
```
