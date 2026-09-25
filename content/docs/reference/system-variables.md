---
title: System Variables
---

# System Variables

You create your own variables to track things like "has_key" or "gold_coins." But the engine also has its own set of internal notes it keeps to run the game. These are the **System Variables**.

These variables track the fundamental physics of the world: Where is the player right now? Where is that sword located? How many coins are in that stack?

Typically, the engine manages these for you automatically. But knowing how to read them gives you a deeper understanding of the simulation running under the hood.

System variables are used by the engine to track game state and provide information to scripts.

## User-Accessible Variables

*   `#command`: The command the player entered. This is available in command scripts.

## Dynamic Environment Variables

*   `$_mud`: Evaluates dynamically to `"true"` if the engine is running in multiplayer MUD server mode, or `"false"` in single-player mode.

## Internal State Variables

These variables are managed automatically by the engine and are persisted in the `save/<game_dir>/_current.if` state file:

*   `$_room`: Stores the current room reference (e.g., `#kitchen`). Set automatically by the `goto` command and room transitions.
*   `$_location`: Tracks where an object is located. Used per-object (e.g., `@key$_location`).
    *   Value `_inventory` indicates the item is in the player's inventory.
    *   Value `#roomname` indicates the item is located in a specific room.
*   `$_amount`: Tracks the quantity of an item in inventory (e.g., `@coins$_amount`).
    *   Automatically incremented/decremented by `take`, `drop`, and `use` commands.
*   `$_taken`: Automatically set to `"true"` (e.g., `@key$_taken`) the first time an item is taken into the player's inventory, allowing authors to check if an item was ever picked up.

### Example State File

```
$_room #kitchen
@key$_location _inventory
@key$_amount 1
@key$_taken true
@coins$_location _inventory
@coins$_amount 25
```

{{< alert type="warning" >}}
**Read-Only Protection**: All variables containing `$_` are protected system variables. Attempting to manually overwrite them via `: set` will be rejected by the engine with `ERROR: System variable [$_...] is read-only.`
{{< /alert >}}

