---
title: Conditional Logic
---

# Conditional Logic

The engine supports conditional execution of code blocks using `if`, `else`, and `elseif` constructs.

## If (`?`)

The `?` command is used to start a conditional block. It evaluates a script command or condition. If the result is not "0" (false), the indented block following it is executed.

**Syntax:**
```
? <condition>
    <code to execute if true>
```

**Example:**
```
? eq $hasKey 1
    You unlock the door.
```

## Else / Elseif (`~`)

The `~` command provides `else` and `elseif` functionality. It must be placed at the same indentation level as the preceding `?`.

### Elseif

You can chain multiple conditions by adding a condition after `~`.

**Syntax:**
```
~ <condition>
    <code to execute if elseif condition is true>
```

**Example:**
```
? eq $health 100
    You are healthy.
~ > $health 50
    You are wounded.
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
? eq $status 1
    Status is 1.
~ eq $status 2
    Status is 2.
~
    Status is unknown.
```

## Nested Conditions

You can nest conditional blocks by increasing indentation.

```
? has key
    ? eq $doorOpen 0
        You use the key to open the door.
        set doorOpen 1
    ~
        The door is already open.
~
    You don't have the key.
```

## Conditional Definitions

You can use conditional logic at the top level of a file to conditionally define objects or commands. These conditions are evaluated when the room is loaded.

**Example:**
```
? eq $hardMode 1
    @ dragon
        A terrifying dragon blocks your path!
        
        ! fight
            : print "The dragon is too strong!"
```

In this example, the `dragon` object will only exist in the room if the `$hardMode` variable is 1 when the player enters the room.
