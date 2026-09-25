---
title: Variables
---
# Variables

A good story needs to remember what happened in the past. Did the hero find the magic key? Is the dragon angry or sleeping? How much gold is in the coin purse? To track this changing information, we use something called **Variables**.

Think of a variable as a small, labeled box sitting on a shelf. You can put a value inside the box (like the number "5" in a box labeled "gold"), peek inside to see what's there, or swap it out for a new value later.

In this section, we will learn how to create these memory boxes, how to change what's inside them, and how to make the game react differently depending on what they contain. This is the secret to making your world feel alive and responsive.

Variables can be used to store text or numbers.

## Defining Variables

A variable needs to be defined before it can be used. To define a variable you need a name and a inital value.
To create a variable, use the `$` word.

Global variables can be defined in the variables.if file.

**Global variables example:**
~~~
~ /data/variables.if

$ my_number_variable 1
$ my_text_variable   "Hello World"
~~~


Variables can also be defined as part of a room or an object.

**Room example:**
~~~
~ /data/rooms/room.if
~ #room$visited

$ visited false

? $visited false
    This is printed only on first room fisit
    : set $visited false
~~~

**Object example:**
~~~
~ /data/objects/button.if
~ @button$pushed

@ button
    $ pushed 0
    
    ! push
        : set $pushed + 1 $pushed
        You pushed this button $pushed times.
~~~

## Setting Variables

You can set a variable using the `: set` command. Due to right-to-left execution, specify the key first and the value second:

```
: set $my_variable 1
```

This sets the variable `$my_variable` to the value `1`.

## Getting Variables

You can get the value of a variable using the `: get` command. It takes a key from the stack and pushes the value onto the stack.

```
: get my_variable
```

If the variable does not exist, it pushes `0` onto the stack.

## Loop Variables

Loop variables are created by **Iterator Loops** using the `%` command. They are referenced like normal variables using `$`, and are valid only within the loop block.

> [!NOTE]
> Loop variables **shadow** other variables with the same name. If you have a global variable `$i` and a loop `%i`, `$i` inside the loop refers to the loop variable.

**Example:**
```
%i 1..3
    Current: $i
```

## Temporary Variables

Temporary variables are in-memory variables that are **never saved to disk**. They use the `&` prefix instead of `$`.

### Defining Temporary Variables

The syntax mirrors regular variables:

```
& my_number 1
& my_text "Hello World"
```

Temporary variables can be defined at room level, object level, or inside commands:

**Room level:**
```
~ /data/rooms/battle.if

& turn_counter 0

! attack
    : set &turn_counter 1
    Turn: &turn_counter
```

**Object level:**
```
@ lever
    & pulled false

    ! pull
        : set &pulled true
        You pulled the lever.
```

**Inside commands:**
```
! calculate
    & result 0
    : set &result 42
    The result is &result
```

### Scoping & Lifecycle

Temporary variables have a well-defined lifecycle tied to the **interaction cycle**:

1. **User types input**
2. Engine starts interpretation → `&` variables are seeded from room/object definitions
3. Commands can define, read, and modify `&` variables
4. Engine finishes interpretation
5. **All `&` variables are cleared**
6. Next user input → variables are re-seeded to their default values

> [!IMPORTANT]
> Temporary variables defined at **room or object level** reset to their definition value at the start of each interaction cycle. Temporary variables defined **inside a command** only exist during that command's execution.

### Using `set` and `get`

You can modify temporary variables with the same `set` command used for regular variables:

```
& counter 0

! increment
    : set &counter 5
    Counter is now: &counter
```

### When to Use Temporary Variables

| Use `$` (regular) | Use `&` (temporary) |
|---|---|
| Track persistent game state (gold, health) | Intermediate calculations |
| Remember player choices across turns | Loop counters and accumulators |
| Object states (locked, open, visited) | Temporary flags within a command |
| Anything that should survive save/load | Values that should reset each turn |

## System Variables

There are also system variables that are read-only. They are prefixed with a `#` character.

*   `#command`: The command the player entered.

Example:

```
! east
! west
! north
! south
    You can't go #command.
```

---

# Variable System

The interactive fiction engine supports three scopes for variables: **Global**, **Room**, and **Object**. Variables use a bubble-up resolution mechanism, allowing you to access variables at different scopes using various syntaxes.

## Variable Scopes

### Global Variables

Global variables are defined in [data/variables.if](cci:7://file:///Volumes/KINGSTON/dev/interactive-fiction/data/variables.if:0:0-0:0) and are accessible from anywhere in the game.

**Definition:**
```
$ gold 100
$ player_name "Alice"
```

### Room Variables

Room variables are defined within individual room files (e.g., `data/rooms/kitchen.if`) and are scoped to that specific room.

**Definition in `data/rooms/kitchen.if`:**
```
$ temperature "hot"
$ items_count 5
```

### Object Variables

Object variables are defined within object definitions, either in room files or in `data/objects/` folder.

**Definition:**
```
@ chest
    $ is_open 0
    $ contents "gold coins"
```

## Variable Resolution

### Bubble-Up Resolution: `$variable`

When you reference a variable using `$variable`, the engine searches in this order:
1. **Object scope** (if inside an object command)
2. **Room scope** (if in a room)
3. **Global scope** (in variables.if)

**Example:**

Assuming:
- Global: `$ test "GLOBAL"` in `variables.if`
- Room: `$ test "ROOM"` in `kitchen.if`
- Object: `$ test "OBJECT"` in `@ box`

```
~ In the room (but not in an object)
Test: $test
~ Output: "ROOM" (room variable takes precedence over global)

~ Inside the box object
@ box
    $ test "OBJECT"
    ! examine
        Value: $test
        ~ Output: "OBJECT" (object variable takes precedence)
```

### Explicit Global: `$$variable`

Use `$$variable` to explicitly access the global variable, bypassing room and object scopes.

**Example:**
```
~ Global variable
$ score 100

~ Room with same variable name
$ score 50

Show room score: $score
~ Output: "50"

Show global score: $$score
~ Output: "100"
```

### Explicit Room Reference: `#roomName$variable`

Access a variable from a specific room.

**Example:**
```
~ In kitchen.if
$ temperature "hot"

~ From another room or object
Kitchen temp: #kitchen$temperature
~ Output: "hot"
```

### Explicit Object Reference: `@objectName$variable`

Access a variable from a specific object. The engine first checks if the object exists in the current room, then falls back to `data/objects/` folder.

**Example:**
```
~ In current room
@ chest
    $ is_locked 1

~ Access from anywhere in the room
Check lock: @chest$is_locked
~ Output: "1"

~ Or from a global object in data/objects/chest.if
@ chest
    $ capacity 100

~ Access from any room
Max capacity: @chest$capacity
~ Output: "100"
```

## Complete Example

**File: `data/variables.if`**
```
$ health 100
$ game_mode "normal"
```

**File: `data/rooms/dungeon.if`**
```
$ health 75
$ danger_level "high"

Health here: $health
~ Output: "75" (room variable)

Global health: $$health
~ Output: "100" (global variable)

@ trap
    $ health 50
    ! examine
        Trap damage: $health \
        ~ Output: "50" (object variable)
        
        Room health: #dungeon$health \
        ~ Output: "75" (room variable)
        
        Global health: $$health \
        ~ Output: "100" (global variable)
```

## Setting Variables

### Using the `set` Command

The `set` command uses the same bubble-up mechanism to determine which variable to modify.

**Example:**
```
~ Set object variable (if in object context)
: set $value 10

~ Set room variable (if in room context, not in object)
: set $value 20

~ Explicitly set global variable
: set $$value 30

~ Explicitly set room variable from anywhere
: set #dungeon$value 40

~ Set temporary variable (in-memory only)
: set &temp 50
```

## Best Practices

1. **Use bubble-up (`$var`)** for most common cases - it follows natural scoping rules
2. **Use explicit global (`$$var`)** when you need to access/modify game-wide state from within a room or object
3. **Use explicit room (`#room$var`)** when you need to access another room's state
4. **Use explicit object (`@obj$var`)** when you need to check or modify object properties from outside the object
5. **Use temporary (`&var`)** for intermediate calculations or values that should not persist between turns
6. **Avoid name collisions** - use descriptive names to minimize conflicts between scopes

## Summary Table

| Syntax | Scope | Resolution Order | Persisted |
|--------|-------|------------------|-----------|
| `$var` | Bubble-up | Object → Room → Global | Yes |
| `$$var` | Global only | Global | Yes |
| `#room$var` | Specific room | Room `room` | Yes |
| `#room@obj$var` | Object in room | Object `obj` in room `room` | Yes |
| `@obj$var` | Specific object | Current room's `obj` → `objects/obj.if` | Yes |
| `&var` | Temporary | In-memory only | No |