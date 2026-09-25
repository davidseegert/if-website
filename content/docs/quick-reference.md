---
title: Quick Reference
---

# Quick Reference

This pages gives you a cheatsheet to look up the most common features of IF. If you want to learn IF, take a look at the tutorial section. If you have a more detailed question, consider reading the reference.




## Syntax Overview



## Special Characters

| Char | Meaning                                                       |
|------|---------------------------------------------------------------|
| ..   | Prevent linebreak / continue text (end of line) or blank line (alone) |
| #    | Room reference (e.g. `#kitchen`)                              |
| @    | Object (e.g. `@key`)                                          |
| !    | Command (e.g. `! north`)                                      |
| :    | Executed code (clears stack first)                            |
| ;    | Executed code (preserves caller stack)                        |
| ?    | Conditional "if" statement                                    |
| ~    | Conditional "else" or "elseif" statement                      |
| %    | While loop                                                    |
| %var | Iterator loop over values or ranges (e.g. `%i 1..3`)          |
| >    | Multiple choice input prompt                                  |
| $    | Variable reference (persisted to disk)                        |
| &    | Temporary variable reference (in-memory, cycle lifetime)      |
| $$   | Explicit global variable reference                            |
| @@   | Explicit global object reference                              |
| '    | Comment (line is ignored)                                     |
| \n   | Linebreak inside text                                         |
| <number$var> | Command placeholder for capturing numbers             |
| <word$var>   | Command placeholder for capturing words               |

## System Variables

| Variable | Description |
| :--- | :--- |
| `$_room` | Current room reference (e.g. `#kitchen`). Read-only. |
| `$_location` | Location of an object (`_inventory` or `#room`). Read-only. |
| `$_amount` | Quantity of stackable item in inventory. Read-only. |
| `$_taken` | Evaluates to `"true"` if item was ever taken into inventory. Read-only. |
| `$_mud` | Evaluates to `"true"` in MUD multiplayer mode, `"false"` otherwise. Read-only. |
| `#command` | Contains the exact command entered by the player in command scripts. |