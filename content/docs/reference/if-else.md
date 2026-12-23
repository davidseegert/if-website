---
title: Conditional Logic
weight: 110
keywords:
  - conditional logic
  - conditional
  - if
  - else
  - elseif
  - if-else
  - branch
  - branching
  - conditions
  - logic
  - boolean
  - and or not
  - nested conditions
  - question mark
---

# Conditional Logic

A story that never reacts to the player is not really interactive. To make your world respond ("If the player has the key, unlock the door; otherwise, tell them it is locked"), you use **Conditional Logic** with `?` and `~`. Each condition checks a true-or-false question and runs only the matching indented block beneath it. You can use conditionals inside commands, room text, loops, and even around `@` object definitions to keep hidden items out of sight until the right moment, which makes them useful for almost any puzzle or branching scene.

## If (`?`)

The `?` prefix evaluates a script condition. If the condition pushes **`true`**, the indented block beneath `?` runs.

Every condition (`?` and `~ <condition>`) is evaluated on a **fresh stack**: any values left by earlier lines are cleared before evaluation, and the resulting boolean is popped afterward. Use `&`/`$` variables to carry values between lines.

You can group expressions in `( ... )`—for example `? = (+ 1 1) 2` evaluates the block on its own stack and passes its result to `=`. Unmatched parentheses are errors before the line runs.

**Syntax:**
```text
? <condition>
    <lines to execute if true>
```

**Example:**
```text
? = $has_key 1
    You unlock the door.
```

{{< alert type="warning" >}}
**Booleans are strict (`true` / `false`):** `?` expects an actual `Boolean` value (`true` or `false`), **not** a number. Writing `? $coins` or `? 1` triggers a type error. Always use a comparison (`? > $coins 0`, `? = $flag 1`) or a boolean word (`? player_has @key`).
{{< /alert >}}

## Elseif & Else (`~`)

Use `~` at the **exact same indentation level** as its matching `?` to chain alternatives:

### Elseif (`~ <condition>`)

Runs only if all earlier branches in the chain were false **and** this condition is `true`:

```text
? = $health 100
    You are in perfect health.
~ >= $health 50
    You are bruised, but steady.
~
    You are clinging to life!
```

### Else (bare `~`)

A bare `~` with nothing after it acts as a catch-all `else` branch if every previous branch was `false`:

```text
? = $status 1
    Status is 1.
~ = $status 2
    Status is 2.
~
    Status is unknown.
```

## Combining Conditions (`and`, `or`, `not`)

Combine multiple checks using `not`, `and`, or `or` (remembering right-to-left stack evaluation):

```text
? and player_has @key = $door_locked true
    You unlock the heavy iron door.
    : set $door_locked false

? or player_has @torch = $lights_on true
    You can see clearly in the cavern.
~
    It is pitch dark!

? not player_has @ticket
    The conductor blocks the train car.
```

## Nested Conditions

You can nest `?` / `~` blocks by indenting further:

```text
? player_has @key
    ? = $door_open 0
        You use the key to open the door.
        : set $door_open 1
    ~
        The door is already open.
~
    You don't have the key.
```

## Conditional Definitions

You can also wrap `@` objects or `!` commands inside `?` / `~` blocks. The engine evaluates them when loading the room or command:

```text
? = $hard_mode true
    @ dragon
        A terrifying dragon blocks your path!

        ! fight
            : print "The dragon is too strong!"
```

In this example, `@ dragon` only exists in the room while `$hard_mode` is `true`.
