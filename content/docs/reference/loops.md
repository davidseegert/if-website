---
title: Loops
weight: 120
keywords:
  - loops
  - loop
  - while
  - iterator
  - for loop
  - range
  - repeat
  - break
  - continue
  - return
  - script control
  - nested loops
---

# Loops

Sometimes a scene needs to repeat the same steps several times: counting down a fuse, rolling three dice, printing every item in a backpack, or checking a list of clues. **Loops** let you write those steps once instead of copying and pasting lines over and over. Using the **`%`** prefix, if-lang offers two simple kinds: **While Loops** (`% <condition>`) that keep running as long as a condition stays true, and **Iterator Loops** (`%var <values>`) that step through a list of values one item at a time.

## While Loops (`%`)

A `%` loop repeats its indented block as long as `<condition>` evaluates to the boolean `true`. The condition is evaluated on a **fresh stack** before every check—leftover stack values are cleared—so keep loop state in `&`/`$` variables.

```text
& tries 3
% > &tries 0
    Tries remaining: &tries
    : set &tries - 1 &tries
```

**Output:**
```text
Tries remaining: 3
Tries remaining: 2
Tries remaining: 1
```

You can also use a boolean variable directly:

```text
& searching true
% &searching
    Searching for clues...
    : set &searching false
```

*(Just like `?`, `%` requires a `true` or `false` boolean—never a bare number—and make sure your loop body updates the condition so it doesn't loop forever!)*

## Iterator Loops (`%variable`)

An iterator loop (`%name`) evaluates the values after `%name` on a **fresh stack** (clearing any leftover stack values), then runs once for each resulting value, binding that value to `$name` inside the loop body.

Both loop kinds accept normal expressions including own-stack `( ... )` blocks, e.g. `%i (1..3)` or `% < (+ 1 1) 10`.

```text
%fruit "apple" "banana" "orange"
    I like $fruit
```

**Output:**
```text
I like apple
I like banana
I like orange
```

{{< alert type="note" >}}
Inside the loop, `$fruit` shadows any outer variable named `$fruit`. Once the loop ends, the outer variable is untouched.
{{< /alert >}}

### Numeric Ranges (`..`)

Use `start..end` to generate an integer sequence automatically (counting either up or down):

```text
%i 1..3
    Count: $i
```

**Output:**
```text
Count: 1
Count: 2
Count: 3
```

Counting down works the exact same way:

```text
%i 3..1
    Blastoff in $i
```

## Nested Loops

Loops can be nested inside other loops or `?` conditionals by increasing indentation:

```text
%x 1 2
    %y "A" "B"
        $x - $y
```

**Output:**
```text
1 - A
1 - B
2 - A
2 - B
```

## Early Loop & Script Control (`break`, `continue`, `return`)

* **`: break`**: Immediately exits the innermost loop (`%` or `%var`).
* **`: continue`**: Skips the rest of the current iteration and jumps to the next check/item.
* **`: return`**: Immediately exits the enclosing command, lifecycle hook (`_enter` / `_exit`), or custom word (unwinding any active loops).

```text
%i 1..5
    ? = $i 2
        : continue
    ? = $i 4
        : break
    Step $i
```

**Output:**
```text
Step 1
Step 3
```
