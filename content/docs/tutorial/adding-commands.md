---
title: Adding Commands
weight: 400
---

# Adding Commands

A game where you can only look around is a bit like a museum—beautiful, but static. We want our players to touch, break, open, and use things!

In this chapter, we will turn your static description into an interactive toy. We will teach the game how to understand new verbs, allowing the player to actually *do* things with the objects you've created.

Let's breathe some life into that chest we made.

Now that you have a chest in your room, let's make it interactive. In this chapter, you'll learn how to add custom commands and use the powerful `:` scripting syntax.

## What Are Commands?

Commands are actions that players can perform. Some commands are built into the engine (like `examine`), but you can create your own custom commands for objects.

## Adding an "Open" Command

Let's allow players to open the chest. Modify your chest object in `data/rooms/_main.if`:

```
@ chest
    An old wooden chest with ornate brass hinges.
    
    The wood is dark with age, and you can see scratches on the lock.
    Something valuable might be inside...
    
    ! open
        You open the chest and find a rusty key inside!
```

New elements explained:

- **`! open`**: The `!` symbol defines a command named "open"
- **Indented under `! open`**: The action that happens when the player types "open chest"
- **Command text**: The `\` starts a line of text displayed to the player

## Testing the Command

Save and run the game:

```bash
./interactive-fiction
```

Now try:

```
> open chest
```

You should see:

```
You open the chest and find a rusty key inside!
```

Congratulations! You've created your first interactive command!

## Understanding the `:` Scripting Syntax

The text output is nice, but what if we want to do more complex things? That's where the `:` syntax comes in.

The `:` symbol tells the engine to execute a scripting command. Let's use it to display a message:

```
@ chest
    An old wooden chest with ornate brass hinges.
    
    ! open
        : print "You open the chest slowly..."
        
        Inside, you find a rusty old key!
```

The `: print` command outputs text to the player. It's more powerful than just using `\` because you can combine it with other scripting commands.

## Multiple Script Commands

You can chain multiple scripting commands together. Each line starting with `:` is executed in order:

```
@ chest
    An old wooden chest with ornate brass hinges.
    
    ! open
        : print "You hear the hinges creak as you open the chest..."
        : print "Inside, you find a rusty old key!"
        
        The key might unlock something...
```

## Mixing Text and Scripts

You can freely mix regular text (starting with `\`) and script commands (starting with `:`):

```
! open
    The chest creaks open.
    : print "You found a key!"
    
    It's rusty but might still work.
```

Both styles work—use what feels natural for your game.

## Adding a Close Command

Let's also add a command to close the chest:

```
@ chest
    An old wooden chest with ornate brass hinges.
    
    ! open
        You open the chest and find a rusty key inside!
    
    ! close
        You close the chest.
```

Now players can both open and close the chest!

## Try It Yourself

Practice by adding more commands to the chest:

```
! kick
    You kick the chest. Ouch! That hurt.
    
! examine lock
    The lock looks old but sturdy.
```

Get creative! What other interactions make sense for a chest?

## Important Notes

### Command Matching

The engine matches commands using a "bag of words" approach. This means:

- `open chest` matches the `open` command on the chest
- `chest open` also matches (word order doesn't matter for simple commands)
- `open` alone might not work if there are multiple openable objects

### Indentation Hierarchy

Remember the structure:
```
@ object
    Description
    
    ! command
        What happens
```

Each level of indentation has meaning:
1. `@` level: Object definition
2. Text under `@`: Object description
3. `!` level: Command definition (indented under object)
4. Text under `!`: Command action (indented under command)

## What's Next?

You can now open and close the chest, but there's a problem: you can open it over and over, and the message is always the same. What if we want to track whether the chest is already open? 

In the next chapter, you'll learn about **variables**—how to remember the state of objects and create more dynamic, realistic interactions.

**Key Takeaway**: Commands are defined with `!` followed by the command name. Use `:` to execute scripting commands like `print`. Mix `\` text and `:` scripts to create rich interactions.
