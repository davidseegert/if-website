---
title: Built-in Commands
---

# Built-in Commands

While you will create many custom commands for your specific story, the engine comes with a standard "survival kit" of commands out of the box. These are the meta-actions that every player expects to have, like saving their progress or quitting the game.

You don't need to write any code for these; they are ready to use immediately.

Think of these as the distinct buttons on a game controller (Start, Select, Save), separate from the actions your character takes inside the world.

These
## Organizing Commands
Commands can be defined in:
1.  **`data/commands.if`**: A single file for global commands.
2.  **`data/commands/<command_name>.if`**: A file named after the command (e.g., `data/commands/jump.if`). If the command has multiple words (e.g. `pick up`), use underscores for the filename (e.g., `data/commands/pick_up.if`).
3.  **`data/commands/*.if`**: Any `.if` file in the `data/commands/` directory.
 commands are built into the engine and are available at all times. They handle game state management and basic interaction.

| Command | Description |
|---------|-------------|
| `save [name]` | Saves the current game state. If a name is provided, it saves to a specific slot. |
| `load [name]` | Loads a saved game state. If a name is provided, it loads from that slot. |
| `reset` | Resets the game to the initial state. |
| `quit` | Exits the game. |

## Standard Interaction

While most interaction commands are defined in the game scripts (e.g., in `data/commands.if` or room files), the engine has some hardcoded behaviors:

*   **`examine [object]`**: Looks at an object. If the object has a specific description or script, it is executed. (**Note**: Typing just the object name also triggers this behavior).
*   **`look`**: Often aliased to `examine room` to show the current room's description.
