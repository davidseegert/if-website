---
title: Built-in Commands
---

# Built-in Commands

While you will create many custom commands for your specific story, the engine comes with a standard "survival kit" of commands out of the box. These are the meta-actions that every player expects to have, like saving their progress or quitting the game.

You don't need to write any code for these; they are ready to use immediately.

Think of these as the distinct buttons on a game controller (Start, Select, Save), separate from the actions your character takes inside the world.

Commands are built into the engine and are available at all times. They handle game state management and basic interaction.

| Command | Description |
|---------|-------------|
| `save [name]` | Saves the current game state. If a name is provided, it saves to a specific slot. |
| `load [name]` | Loads a saved game state. If a name is provided, it loads from that slot. |
| `reset` | Resets the game to the initial state. |
| `quit` | Exits the game. |
| `room` | Prints the reference name of the player's current room. |
| `inventory` | Displays all items currently in the player's inventory (also available as `i` or `inv`). |

## Standard Interaction

While most interaction commands are defined in the game scripts (e.g., in `data/commands.if` or room files), the engine has some hardcoded behaviors:

*   **`examine [object]`**: Looks at an object. If the object has a specific description or script, it is executed. (**Note**: Typing just the object name also triggers this behavior).
*   **`look`**: Often aliased to `examine room` to show the current room's description.
*   **`room`**: Built-in command that looks up and displays the active room identifier (e.g., `Current room is: #kitchen`).
*   **`inventory`** (or `i`, `inv`): Displays all carried items and their respective stack amounts.
