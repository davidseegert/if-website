---
title: Objects
---

# Objects

A room without **Objects** is just an empty box. Objects are the furniture, the keys, the swords, and the mysterious notes that fill your world. They are the things players want to pick up, examine, and use.

If Rooms are the stage, Objects are the props. And just like props in a movie, they can be simple decoration or critical plot devices.

In this chapter, we will learn how to create these items, describe them, and give them special behaviors that make them unique.

Objects are interactive elements in your game world. They can be items, furniture, characters, or anything the player can interact with.

## Defining Objects

Objects are defined using the `@` character followed by the object name:

```
@ key
    A small brass key.
```

The indented text below the object name is the object's description, shown when the player examines it.

## Multi-word Names

You can define objects with multiple words in their name using underscores `_` as spaces. All words in the main name are required to match the object.

```
@ red_key
    A red key.
```

- Matches: "red key", "key red"
- Does not match: "key", "red"

## Optional Words (Adjectives)

You can add optional words (like adjectives) separated by a comma `,`. These words are not required to match the object, but if the player types them, this object will be prioritized over others.

```
@ key, red
    A small red key.
```

- Matches: "key", "red key", "key red"
- Does not match: "red" (the mandatory "key" part is missing)

This is useful for disambiguation. If you have `@key, red` and `@key, blue`:
- "take key": Matches both (game logic decides, usually first found).
- "take red key": Matches `@key, red` with a higher score.

## Object Commands

You can define commands specific to an object:

```
@ key
    A small brass key.
    
    ! take
        : take key
        You take the key.
    
    ! use
        You unlock the door with the key.
        : goto next_room
```

Object commands are only available when the player is in the same room as the object.

## Multiple Names

You can define multiple names for the same object by listing them on separate lines:

```
@ umbrella
@ parasol
@ brolly
    A red umbrella.
```

Now the player can refer to this object as "umbrella", "parasol", or "brolly".

## Object Inheritance

Objects can inherit from other objects using the `<` syntax:

```
@ chair < furniture
    A wooden chair.
```

This object inherits all commands and properties from the `furniture` object.

## Global Objects
Global objects are defined in `data/objects/` and can be inherited by objects in rooms. They serve as templates for common object types.

## Organizing Objects
Global objects can be defined in:
1.  **`data/objects.if`**: A single file for all global objects.
2.  **`data/objects/<object_name>.if`**: A file specifically for one object (e.g., `data/objects/lamp.if`).
3.  **`data/objects/*.if`**: Any `.if` file in the `data/objects/` folder.

**Example:** `data/objects/furniture.if`

```
@ furniture
    ! examine
        It's a piece of furniture.
```

## Object Variables

Objects can have their own variables:

```
@ lamp
    A brass lamp.
    $ is_lit 0
    
    ! light
        ? = 0 $is_lit
            : set $is_lit 1
            The lamp is now lit.
```

## Variable Scoping

When accessing variables from within an object:

- `$var` - Bubble-up: checks object scope, then room scope, then global scope
- `$$var` - Explicitly access global variables
- `@object$var` - Access a variable from a local object (room scope first, then global objects)
- `@@object$var` - Access a variable from a global object (objects folder)

## Referencing Objects

You can reference objects in text and scripts:

```
@ key
    ! take
        : take key
        You now have @key.
```

The `@key` reference will be replaced with the object's name.

## Best Practices

- Keep object descriptions short and focused
- Use inheritance for common object types (furniture, containers, etc.)
- Use object variables for object-specific state
- Group related commands together
- Use descriptive command names that match player expectations
