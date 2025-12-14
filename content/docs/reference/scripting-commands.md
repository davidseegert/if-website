---
title: Scripting Commands
---
 

# Scripting Commands

This is a reference of all available scripting commands.

| Word                     | Description                                               |
|--------------------------|-----------------------------------------------------------|
| goto [room]              | Change room                                               |
| stack                    | Prints stack (debug)                                      |
| stack_size               | Pushes the current stack size onto the stack              |
| set [value] [key]        | Sets variable in a file to specified value.               |
| take [item]              | Adds item to the inventory file or increments amount by 1 |
| drop [item]              | Removes item from inventory and places it in current room |
| use [item]               | Removes item from inventory (consumes it)                 |
| display_inventory        | Shows all items in player's inventory with amounts        |
| has [item]               | Checks if the player has an item in the inventory file and returns 1 or 0 on the stack |
| get [key]                | Looks up a value of a variable in a file and puts it on the stack. Puts 0 on the stack if the variable not exists. |
| print [value]            | Prints the top element of the stack.                      |
| not [value]              | Logical NOT operation on the top of the stack.            |
| + [value1] [value2]      | Adds up the top two numbers on the stack.                 |
| - [value1] [value2]      | Subtracts value2 from value1.                             |
| / [value1] [value2]      | Divides value1 by value2. Returns 0 on division by zero.  |
| = [value1] [value2]      | Checks if two values are equal. Pushes 1 (true) or 0 (false). |
| cls                      | Clears the stack.                                         |
| add [variable] [value]   | Adds a value to a variable.                               |
| sub [variable] [value]   | Subtracts a value from a variable.                        |
| input                    | Gets a full line of input from the user and pushes it to stack |
| input_word               | Gets a single word from user (keeps prompting until single word entered) |
| input_number [min] [max] | Gets a number within range from user (keeps prompting until valid) |
| input_float [min] [max]  | Gets a floating-point number within range from user       |

## Custom Script Commands

You can define your own script commands by creating `.if` files in the `data/words/` directory. The filename becomes the command name.

For example, creating `data/words/heal.if` allows you to use the `: heal` command in your scripts.
