---
title: Loops
---

# Loops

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
