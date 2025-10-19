---
title: Scripting Commands
---
 

# Scripting Commands

This is a reference of all available scripting commands.

| Word                     | Description                                               |
|--------------------------|-----------------------------------------------------------|
| goto [room]              | Change room                                               |
| stack                    | Prints stack (debug)                                      |
| set [value] [key]        | Sets variable in a file to specified value.               |
| take [item]              | Adds item to the inventory file or increments amount by 1 |
| has [item]               | Checks if the player has an item in the inventory file and returns 1 or 0 on the stack |
| get [key]                | Looks up a value of a variable in a file and puts it on the stack. Puts 0 on the stack if the variable not exists. |
| print [value]            | Prints the top element of the stack.                      |
| not [value]              | Logical NOT operation on the top of the stack.            |
| + [value1] [value2]      | Adds up the top two numbers on the stack.                 |
| - [value1] [value2]      | Subtracts value2 from value1.                             |
| cls                      | Clears the stack.                                         |
| add [variable] [value]   | Adds a value to a variable.                               |
| sub [variable] [value]   | Subtracts a value from a variable.                        |
