---
title: Adding Objects
weight: 300
---

# Adding Objects

An empty room is a boring room. To make your game interesting, you need stuff! Items to collect, furniture to search, and strange artifacts to examine.

In Interactive Fiction, we call these things **Objects**.

In this chapter, we will furnish your empty bedroom. We'll add a mysterious chest and learn how to describe it to the player so they'll be itching to find out what's inside.

Your bedroom is starting to take shape, but players can't interact with anything yet. Let's fix that by adding a chest object.

## What Are Objects?

Objects are things in your game world that players can examine and interact with. They can be:

- Items (keys, books, potions)
- Furniture (chests, tables, doors)
- Characters (NPCs, animals)
- Interactive elements (buttons, levers)

## Creating the Chest

Open `data/rooms/_main.if` and add the chest object at the end of the file:

```
You wake up in a dimly lit bedroom.

The door to the north is locked.
There's a wooden chest against the wall.

@ chest
    An old wooden chest with brass hinges.
    
    It looks like it hasn't been opened in years.
```

Let's break this down:

- **`@ chest`**: The `@` symbol defines an object named "chest"
- **Indented text**: Everything indented under the `@` belongs to that object
- **Object description**: The text under the object definition is shown when the player examines it

## The Importance of Indentation

In IF, **indentation matters**. Everything indented under `@ chest` is part of the chest object. Use consistent indentation (spaces or tabs, but be consistent).

✅ **Correct:**
```
@ chest
    This is the chest description.
    
    More details here.
```

❌ **Incorrect:**
```
@ chest
This is not properly indented.
```

## Testing Your Object

Save the file and run the game again:

```bash
./interactive-fiction
```

Now try the `examine` command on the chest:

```
> examine chest
```

You should see:

```
An old wooden chest with brass hinges.
 
 It looks like it hasn't been opened in years.
```

## The Built-in Examine Command

The `examine` command is automatically available for all objects. You can use it to look at anything in the room:

- `examine room` - Shows the room description and lists objects
- `examine chest` - Shows the chest's description
- `examine <anything>` - Shows that thing's description

## Adding More Detail

Let's make the chest description more atmospheric:

```
@ chest
    An old wooden chest with ornate brass hinges.
    
    The wood is dark with age, and you can see scratches on the lock.
    Something valuable might be inside...
```

The more detail you add, the more immersive your game becomes. But don't overdo it—keep descriptions concise and evocative.

## Try It Yourself

Practice by adding another object to the room. For example, add a window:

```
@ window
    A small window with dusty glass.
    
    You can barely see outside through the grime.
```

Run the game and try:
- `examine room` (should mention both the chest and window)
- `examine window` (should show the window description)

## What's Next?

You can examine the chest, but that's all you can do with it. In the next chapter, you'll learn how to add commands that let players interact with objects—like opening the chest to find what's inside!

**Key Takeaway**: Objects are defined with `@` followed by a name. Everything indented underneath is part of that object. The text directly under the object definition is its description.