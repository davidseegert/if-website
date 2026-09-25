---
title: Conditional Logic
---

# Conditional Logic

A story that never changes isn't interactive. To make your game react to the player's choices, your code needs to make decisions. "If the player has the key, unlock the door. Otherwise, say it's locked."

This decision-making process is handled by **Conditional Logic**.

Think of it as a fork in the road. The game looks at a certain fact (a variable), and based on whether that fact is true or false, it sends the player down a different path. This page explains the symbols we use to create these branching paths.

The engine supports conditional execution of code blocks using `if`, `else`, and `elseif` constructs.

## If (`?`)

The `?` command is used to start a conditional block. It evaluates a Forth expression or word (such as `=` or `has`). If the result on the stack is `true` or non-zero, the indented block following it is executed.

**Syntax:**
```
? <condition>
    <code to execute if true>
```

**Example:**
```
? = 1 $hasKey
    You unlock the door.
```

## Else / Elseif (`~`)

The `~` command provides `else` and `elseif` functionality. It must be placed at the exact same indentation level as the preceding `?`.

### Elseif

You can chain multiple conditions by adding a condition after `~`.

**Syntax:**
```
~ <condition>
    <code to execute if elseif condition is true>
```

**Example:**
```
? = 100 $health
    You are in perfect health.
~ = 50 $health
    You are wounded.
~
    You are clinging to life.
```

### Else

A bare `~` acts as a catch-all `else` block, executing if none of the previous conditions were met.

**Syntax:**
```
~
    <code to execute if all previous conditions failed>
```

**Example:**
```
? = 1 $status
    Status is 1.
~ = 2 $status
    Status is 2.
~
    Status is unknown.
```

## Nested Conditions

You can nest conditional blocks by increasing indentation.

```
? has key
    ? = 0 $doorOpen
        You use the key to open the door.
        : set 1 $doorOpen
    ~
        The door is already open.
~
    You don't have the key.
```

## Conditional Definitions

You can use conditional logic at the top level of a file to conditionally define objects or commands. These conditions are evaluated when the room is loaded.

**Example:**
```
? = 1 $hardMode
    @ dragon
        A terrifying dragon blocks your path!
        
        ! fight
            : print "The dragon is too strong!"
```

In this example, the `dragon` object will only exist in the room if the `$hardMode` variable is 1 when the player enters the room.
