---
title: Basic Syntax
---
# Basic Syntax

Game code is stored in `.if` files. These files are interpreted from top to bottom. By default, each line of text gets printed to the screen with an automatic line break.

## Syntax Quick Reference

| Char | Meaning          |
|------|------------------|
| ..   | Prevent linebreak / Continue text |
| @    | Object           |
| !    | Command          |
| :    | Script Command   |
| ?    | If               |
| ~    | Else / Elseif    |
| %    | While Loop       |
| $    | Variable         |
| #    | Room Reference   |
| '    | Comment          |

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

