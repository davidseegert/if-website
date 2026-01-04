---
title: Loops
---

# Loops

Sometimes you need to do the same thing over and over again. Maybe you want to count down a timer from 10 to 1, or print a message five times. Instead of writing the command five times, you can use a **Loop**.

A loop asks the computer to "repeat this action until I tell you to stop." It is a powerful tool for automating repetitive tasks within your game scripts.

Here we explain the syntax for creating these repeating cycles.

The engine supports `while` loops using the `%` command.

## While Loop (`%`)

The `%` command starts a loop that continues to execute its indented block as long as the condition evaluates to a non-zero value.

**Syntax:**
```
% <condition>
    <code to execute while true>
```

**Example:**

```
set count 3
% > $count 0
    Countdown: $count
    sub count 1
```

**Output:**
```
Countdown: 3
Countdown: 2
Countdown: 1
```

## Loop Control

Loops automatically terminate when the condition evaluates to "0". Ensure your loop condition eventually becomes false to avoid infinite loops.

## Nested Loops

Loops can be nested within other loops or conditional blocks.

```
set x 3
% > $x 0
    set y 2
    % > $y 0
        print $x
        print - 
        print $y
        ..
        sub y 1
    sub x 1
```
