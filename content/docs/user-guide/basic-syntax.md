---
title: Basic Syntax
---
# Basic Syntax

Game code is stored in `.if-files`. These files get interpreptet from top to bottom. By default a line written in a file gets printed on the screen.

## Syntax Quick Reference

| Char | Meaning          |
|------|------------------|
| .    | Linebreak        |
| ..   | New Paragraph    |
| @    | Object           |
| !    | Command          |
| :    | Script Command   |
| ?    | If               |
| $    | Variable         |
| #    | System variable  |

## Text Formatting

As linebreaks are also used for formatting code, linebrakes get not printed by default. To create a linebreak, start a line with a leading dot: `.`.
To create a new paragraph start a line with two leading dots: `..`.
