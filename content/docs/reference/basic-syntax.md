---
title: Basic Syntax
---
# Basic Syntax

Every language has rules. English has grammar, music has notation, and the IF engine has **Syntax**. Don't let the technical word scare you—it just means the "punctuation" or specific way you need to write things so the computer understands you.

Think of writing code like writing a screenplay. You have specific formats to tell the difference between what a character says, what the scene looks like, and what actions occur. Similarly, in IF, we use simple symbols to tell the computer: "This is a room," or "This is an object," or "This is something the character says."

This page serves as your guidebook to these symbols. You don't need to memorize every single rule right now, but reading through this will give you a feel for the "rhythm" of the language.

Game code is stored in `.if` files. These files are interpreted from top to bottom. By default, each line of text gets printed to the screen with an automatic line break.

## Syntax Quick Reference

| Char | Meaning          |
|------|------------------|
| ..   | Prevent linebreak / Continue text / Blank line |
| @    | Object           |
| !    | Command          |
| :    | Script Command (clears stack before executing) |
| ;    | Script Command (preserves stack from caller) |
| ?    | If condition     |
| ~    | Else / Elseif    |
| %    | While Loop / Iterator Loop (`%var`) |
| $    | Variable (persisted to disk) |
| &    | Temporary Variable (in-memory, cycle lifetime) |
| >    | Multiple Choice  |
| #    | Room Reference   |
| '    | Comment          |
| \n   | Explicit Linebreak (inside text lines) |

## Text Formatting

Each line in an `.if` file automatically creates a line break in the game output. To control line breaks, use `..`:

### Preventing Line Breaks

Place `..` at the end of a line to continue text on the next line without breaking:

**Example:**
```
Hello ..
World!
```

This will display as:
```
Hello World!
```

### Joining Lines

You can also start a line with `..` to join it to the previous line. This uses the same logic as if you ended the previous line with `..`.

**Example:**
```
This is a very long sentence that I want to 
.. split across two lines in the code but show as one line.
```

This will display as:
```
This is a very long sentence that I want to split across two lines in the code but show as one line.
```

### Creating Blank Lines

Use `..` alone on a line to create a blank line in the output:

**Example:**
```
First paragraph.
..
Second paragraph.
```

This will display as:
```
First paragraph.

Second paragraph.
```

### Connecting Words

You can use `..` to connect words across lines, even removing spaces:

**Example:**
```
hello ..
!
```

This becomes: `hello!`

## Control Flow

- [Conditional Logic (If / Else / Elseif)]({{< ref "docs/reference/if-else.md" >}})
- [Loops]({{< ref "docs/reference/loops.md" >}})

You can use `?` for `if` conditions, `~` for `else` or `elseif` logic, and `%` for `while` loops.

