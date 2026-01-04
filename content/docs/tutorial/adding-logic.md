---
title: Working with Variables
weight: 500
---

# Working with Variables

Right now, your game has a memory problem. If you open the chest, it opens. If you open it again... it opens again! It's like the game instantly forgets what just happened.

To fix this, we need to give the game a memory. We do this using **Variables**.

In this chapter, we will make your game smart. It will remember if a door is locked or unlocked, or if a chest has already been looted. This is where your world starts to feel real.

Your chest can be opened and closed, but there's a problem: you can open it repeatedly and always get the same message. Let's fix that by tracking whether the chest is open or closed using **variables**.

## What Are Variables?

Variables are like the game's memory. They store information that can change during gameplay, such as:

- Is the chest open or closed?
- Does the player have the key?
- How many times has the player visited a room?

Variables let you create dynamic, stateful games that respond to player actions.

## Defining Variables

Variables are defined in the `data/variables.if` file. Create this file and add:

```
$ chest_open 0
```

Let's break this down:

- **`$`**: Declares a variable
- **`chest_open`**: The variable name (use underscores, no spaces)
- **`0`**: The initial value (0 means "false" or "no", 1 means "true" or "yes")

This variable will track whether the chest is open. We start with `0` (closed).

## Using Variables in Commands

Now let's modify the chest to use this variable. Open `data/rooms/_main.if` and update the chest:

```
@ chest
    An old wooden chest with ornate brass hinges.
    
    ! open
        ? get $chest_open
            The chest is already open.
        ~
            You open the chest and find a rusty key inside!
            : set $chest_open 1
```

New concepts here:

- **`: get $chest_open`**: Gets the variable's value and puts it on the "stack" (think of it as temporary memory)
- **`?`**: Checks if the value is true (not 0). If yes, run the indented code
- **`~`**: Means "else"—runs if the `?` condition was false
- **`: set $chest_open 1`**: Sets the variable to 1 (true/open)

## How It Works

Let's trace through what happens:

**First time opening:**
1. `: get $chest_open` → puts `0` on the stack
2. `?` checks if it's true → `0` is false, so skip the "already open" message
3. `~` (else) runs → shows "You open the chest..." and sets `chest_open` to `1`

**Second time opening:**
1. `: get $chest_open` → puts `1` on the stack (it was changed!)
2. `?` checks if it's true → `1` is true, so run the "already open" message
3. `~` is skipped

## Adding the Close Command

Let's add a matching close command:

```
@ chest
    An old wooden chest with ornate brass hinges.
    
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
```

Now the chest properly tracks its state!

## Testing Your Variables

Run the game and try:

```
> open chest
You open the chest and find a rusty key inside!

> open chest
The chest is already open.

> close chest
You close the chest.

> open chest
You open the chest and find a rusty key inside!
```

Perfect! The chest now remembers whether it's open or closed.

## Understanding Conditional Logic

The pattern you just learned is fundamental:

```
? get $variable
    Do this if variable is true (not 0)
~
    Do this if variable is false (0)
```

This is called an **if-else** statement. You can use it for complex game logic.

## Variable Naming Conventions

Good variable names are:
- **Descriptive**: `chest_open` not `x`
- **Lowercase with underscores**: `player_health` not `PlayerHealth`
- **Clear purpose**: `door_locked` not `flag1`

## Improving the Chest Description

Let's make the chest description change based on whether it's open:

```
@ chest
    ? get $chest_open
        An old wooden chest with ornate brass hinges.
        
        The chest is open, revealing a key inside.
    ~
        An old wooden chest with ornate brass hinges.
        
        The chest is closed.
    
    ! open
        ...
```

Now when you `examine chest`, you'll see different text based on its state!

## Try It Yourself

Add a variable to track if the player has taken the key:

1. Add to `data/variables.if`:
   ```
   $ has_key 0
   ```

2. Add a "take key" command to the chest:
   ```
   ! take key
       ? get $chest_open
           ? get $has_key
               You already have the key.
           ~
               You take the rusty key.
               : set $has_key 1
       ~
           The chest is closed.
   ```

Notice you can nest `?` checks to create complex logic!

## What's Next?

You now have a fully interactive chest that tracks its state. But we're still trapped in one room! In the next chapter, you'll create a second room (the hallway) and add a locked door that can only be opened with the key from the chest.

**Key Takeaway**: Variables store game state. Define them with `$` in `variables.if`, get their values with `: get $varname`, and set them with `: set $varname value`. Use `?` and `~` for if-else logic.