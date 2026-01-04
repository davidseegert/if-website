---
title: Adding Rooms
weight: 600
---

# Adding Rooms

You have a bedroom, a chest, and a key. But a game with only one room is a very small prison! It's time to expand your world.

In this chapter, we will learn how to build new places and connect them together. We will create a hallway and a locked door, turning your simple scene into a traversable map.

This is where you become an architect.

You've mastered objects, commands, and variables. Now it's time to break free from the bedroom! In this chapter, you'll create a second room and learn how to move between rooms.

## The Escape Plan

Here's what we'll build:
1. A hallway (freedom!)
2. A locked door between the bedroom and hallway
3. The door can only be unlocked if the player has the key from the chest

## Creating the Hallway

Create a new file: `data/rooms/hallway.if`

```
You've escaped into a narrow hallway.

Sunlight streams through a window at the end.
The bedroom door is behind you to the south.

! south
    : goto _main
```

Let's understand this:

- **Room description**: The text at the top describes the hallway
- **`! south`**: A command to go back to the bedroom
- **`: goto _main`**: The scripting command that moves the player to the `_main` room

## The `goto` Command

The `: goto` command is how you move between rooms:

- **Syntax**: `: goto room_name`
- **Room name**: The filename without `.if` (e.g., `hallway.if` → `hallway`)
- **Main room**: The starting room is always `_main`

## Adding the Door to the Bedroom

Now let's add a door object to the bedroom that connects to the hallway. Open `data/rooms/_main.if` and add this door object:

```
@ door
    A heavy wooden door with an old lock.
    
    ! north
        ? get $has_key
            ? get $door_unlocked
                You open the unlocked door and step through.
                : goto hallway
            ~
                You unlock the door with the rusty key. It swings open!
                : set $door_unlocked 1
                : goto hallway
        ~
            The door is locked. You need a key.
    
    ! unlock
        ? get $has_key
            ? get $door_unlocked
                The door is already unlocked.
            ~
                You unlock the door with the rusty key.
                : set $door_unlocked 1
        ~
            You don't have a key.
```

## Adding the Door Variable

Don't forget to add the new variable to `data/variables.if`:

```
$ chest_open 0
$ has_key 0
$ door_unlocked 0
```

## How the Door Logic Works

Let's trace through what happens when the player types `north`:

**Without the key:**
1. `: get $has_key` → gets key status (0 = no key)
2. First `?` checks if true → 0 is false
3. `~` runs → "The door is locked. You need a key."

**With the key, first time:**
1. `: get $has_key` → 1 (has key)
2. First `?` is true → continue
3. `: get $door_unlocked` → 0 (not unlocked yet)
4. Second `?` is false → go to its `~`
5. Show unlock message, set `door_unlocked` to 1, goto hallway

**With the key, subsequent times:**
1. `: get $has_key` → 1
2. First `?` is true → continue
3. `: get $door_unlocked` → 1 (was unlocked)
4. Second `?` is true → "You open the unlocked door..."
5. `: goto hallway`

## Your Complete Bedroom File

Here's what your `data/rooms/_main.if` should look like now:

```
You wake up in a dimly lit bedroom.

There's a heavy wooden door to the north.
A wooden chest sits against the wall.

@ chest
    ? get $chest_open
        An old wooden chest with ornate brass hinges.
        
        The chest is open, revealing a key inside.
    ~
        An old wooden chest with ornate brass hinges.
        
        The chest is closed.
    
    ! open
        ? get $chest_open
            The chest is already open.
        ~
            You open the chest and find a rusty key inside!
            : set $chest_open 1
    
    ! close
        ? get $chest_open
            You close the chest.
            : set $chest_open 0
        ~
            The chest is already closed.
    
    ! take key
        ? get $chest_open
            ? get $has_key
                You already have the key.
            ~
                You take the rusty key.
                : set $has_key 1
        ~
            The chest is closed.

@ door
    A heavy wooden door with an old lock.
    
    ! north
        ? get $has_key
            ? get $door_unlocked
                You open the unlocked door and step through.
                : goto hallway
            ~
                You unlock the door with the rusty key. It swings open!
                : set $door_unlocked 1
                : goto hallway
        ~
            The door is locked. You need a key.
    
    ! unlock
        ? get $has_key
            ? get $door_unlocked
                The door is already unlocked.
            ~
                You unlock the door with the rusty key.
                : set $door_unlocked 1
        ~
            You don't have a key.
```

## Testing the Complete Game

Run your game and play through the entire sequence:

```bash
./interactive-fiction
```

Try this playthrough:

```
> north
The door is locked. You need a key.

> examine chest
An old wooden chest with ornate brass hinges. The chest is closed.

> open chest
You open the chest and find a rusty key inside!

> take key
You take the rusty key.

> north
You unlock the door with the rusty key. It swings open!
You've escaped into a narrow hallway...

> south
You wake up in a dimly lit bedroom...

> north
You open the unlocked door and step through.
```

## Directional Commands

Notice how we used `north` and `south` as commands. This is common in IF games:

- `north` or `n` - Go north
- `south` or `s` - Go south  
- `east` or `e` - Go east
- `west` or `w` - Go west

You can define these on room objects or globally in `data/commands.if`.

## Try It Yourself

Expand your game:

1. **Add more rooms**: Create `data/rooms/garden.if` accessible from the hallway
2. **Add more objects**: Put a window in the hallway
3. **Create puzzles**: Maybe the garden has a locked gate that needs a different key?

The structure is always the same:
- Create a `.if` file in `data/rooms/`
- Write the description
- Add objects with `@`
- Add commands with `!`
- Use `: goto` to connect rooms

## What's Next?

Congratulations! You've built a complete escape room game with:
- Multiple rooms
- Interactive objects
- Variables tracking state
- Conditional logic
- Movement between rooms

In the final chapter, we'll discuss next steps and point you toward more advanced features to continue your IF journey.

**Key Takeaway**: Use `: goto room_name` to move between rooms. Create new room files in `data/rooms/`. Connect rooms with directional commands. Use variables and conditionals to create locked door puzzles.