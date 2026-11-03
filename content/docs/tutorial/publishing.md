---
title: Next Steps
weight: 700
---

# Next Steps

You've done it! You've built a world, filled it with objects, scripted logic, and created a complete experience. But a game isn't truly finished until someone else plays it.

In this final chapter, we'll look at how to package your game and share it with your friends. We'll also give you a roadmap for where to go next to learn even more advanced techniques.

Your journey as a game developer has just begun.

Congratulations! You've completed your first interactive fiction game. Let's recap what you've learned and explore where to go from here.

## What You've Accomplished

Through building the escape room game, you've mastered:

### Core Concepts
- ✅ **Project setup** - Installing Go, building the engine, understanding the file structure
- ✅ **Room creation** - Writing room descriptions, controlling line breaks with `..`
- ✅ **Objects** - Defining objects with `@`, creating descriptions, making them interactive
- ✅ **Commands** - Creating custom commands with `!` and chaining actions
- ✅ **Scripting** - Using `:` syntax for `goto`, `set`, `get`, and `print`
- ✅ **Variables** - Tracking game state in `variables.if`, changing values during gameplay
- ✅ **Conditional logic** - Using `?` for if statements and `~` for else
- ✅ **Multiple rooms** - Creating connected spaces and moving between them

### The Complete Escape Room

Your game now includes:
- A bedroom with a closeable chest
- A key that can be taken from the chest
- A locked door that requires the key
- A hallway representing freedom
- State tracking for chest, key, and door
- Conditional responses based on player actions

## Taking Your Game Further

Here are some ideas to expand your escape room:

### Easy Additions
- **More rooms**: Add a bathroom, closet, or basement
- **More objects**: Add a bed, mirror, or painting to examine
- **Flavor text**: Add atmospheric descriptions and details
- **Aliases**: Create shortcuts (add `n` for `north` in `data/aliases.if`)

### Intermediate Features
- **Inventory system**: Use `: take` and `: drop` to manage items (see [Scripting Words](../reference/words.md))
- **Multiple keys**: Different keys for different doors
- **Consumable items**: Candles that burn out, food that can be eaten
- **Turn counter**: Track how many moves the player has made

### Advanced Challenges
- **NPCs**: Create characters the player can talk to
- **Puzzles**: Combine multiple items to solve problems
- **Score system**: Award points for discoveries and achievements
- **Multiple endings**: Different outcomes based on player choices

## Exploring the Reference Documentation

Now that you understand the basics, dive deeper into the reference docs:

### Essential Reading
- **[Commands](../reference/commands.md)** - Learn about command placeholders like `<number$var>`
- **[Variables](../reference/variables.md)** - Master variable scopes (global, room, object)
- **[Scripting Words](../reference/words.md)** - Explore all available scripting words
- **[If-Else Logic](../reference/if-else.md)** - Advanced conditional statements with `elseif`
- **[Loops](../reference/loops.md)** - Use `%` for while loops

### Advanced Features
- **[Callbacks](../reference/callbacks.md)** - Execute code at specific points in the game loop
- **[System Variables](../reference/system-variables.md)** - Access internal engine state
- **[File Structure](../reference/file-structure.md)** - Understand the complete project layout

## Common Patterns

Here are some useful patterns you'll use frequently:

### Check if Player Has Item
```
? has key
    You have the key.
~
    You don't have the key.
```

### Multiple Conditions (elseif)
```
? = $health 100
    You're at full health!
~ = $health 50
    You're hurt.
~
    You're in critical condition!
```

### Counting Actions
```
! pull lever
    : add $lever_pulls 1
    You pull the lever.
    ? = $lever_pulls 3
        The lever breaks off!
```

### Room Visit Tracking
```
$ kitchen_visited 0

~ In kitchen.if:
? = $kitchen_visited 0
    You enter the kitchen for the first time. It's huge!
    : set $kitchen_visited 1
~
    You're back in the kitchen.
```

## Debugging Tips

When things don't work:

1. **Check indentation** - Every level should be consistent (2 or 4 spaces)
2. **Verify variable names** - `$chestOpen` vs `$chest_open` are different
3. **Use `--debug` mode** - Type variable names directly (e.g. `$chest_open`) to inspect their current value in real time
4. **Test incrementally** - Add one feature at a time
5. **Check `data/variables.if`** - Make sure variables are defined

## Sharing Your Game

Ready to share your creation?

### Packaging
1. Compile a standalone release executable via `./build.sh` or create a single encrypted release using `./cli-embedded.sh`
2. Share the executable with players (or zip your `data/` folder and `if-cli`)
3. Players run `./if-cli` to start the adventure immediately

### Tips for Distribution
- Include a README with the story premise
- List the first few commands to get players started
- Consider adding a "help" command that lists available actions
- Test on the target platform (Windows, Mac, Linux)

## Getting Help

Stuck or want to learn more?

- **Reference Documentation** - In the `docs/reference/` section
- **Code Examples** - Look at the test files in the engine repository
- **Community** - Check the project's GitHub for issues and discussions

## Your IF Journey Continues

You've built something amazing—a working interactive fiction game! The skills you've learned here form the foundation for creating rich, complex narrative experiences.

Some famous IF games started with simple concepts like your escape room and grew into beloved classics. Who knows where your game will go?

**Keep creating, keep experimenting, and most importantly—have fun!**

---

## Quick Reference Card

Here's a cheat sheet of what you learned:

| Syntax | Purpose | Example |
|--------|---------|---------|
| `..` | Prevent line break (end of line) or blank line (alone) | `Hello .. World!` or just `..` |
| `@` | Define object | `@ chest` |
| `!` | Define command | `! open` |
| `:` | Execute script | `: goto hallway` |
| `$` | Variable | `$chest_open` |
| `?` | If condition | `? get $has_key` |
| `~` | Else | `~` |

### Common Scripting Commands
- `: goto room` - Move to another room
- `: set $var value` - Change variable
- `: get $var` - Read variable (puts on stack)
- `: print "text"` - Display text
- `: take item` - Add to inventory
- `: has item` - Check if player has item

Happy coding! 🎮✨