---
title: Objects
---

# Objects

Objects are interactive elements in your game world. They can be items, furniture, characters, or anything the player can interact with.

## Defining Objects

Objects are defined using the `@` character followed by the object name:

```
@ key
    A small brass key.
```

The indented text below the object name is the object's description, shown when the player examines it.

## Object Commands

You can define commands specific to an object:

```
@ key
    A small brass key.
    
    ! take
        : take key
        \ You take the key.
    
    ! use
        \ You unlock the door with the key.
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

**Example:** `data/objects/furniture.if`

```
@ furniture
    ! examine
        \ It's a piece of furniture.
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
            \ The lamp is now lit.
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
        \ You now have @key.
```

The `@key` reference will be replaced with the object's name.

## Best Practices

- Keep object descriptions short and focused
- Use inheritance for common object types (furniture, containers, etc.)
- Use object variables for object-specific state
- Group related commands together
- Use descriptive command names that match player expectations
