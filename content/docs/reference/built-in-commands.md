---
title: Built-in Commands
---

# Built-in Commands

These commands are built into the engine and are available at all times. They handle game state management and basic interaction.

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
