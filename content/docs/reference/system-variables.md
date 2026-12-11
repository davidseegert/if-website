---
title: System Variables
weight: 100
---

# System Variables & Configuration

While you create your own variables (`$gold`, `$has_key`) to track story state, the engine also maintains built-in **System Variables** (`$_*`) and **Configuration Keys** (`config.if`) to manage where the player is, what they are carrying, and how the engine behaves.

## Read-Only System Variables (`$_*`)

These variables are maintained automatically by the engine and persisted in `save/<game_dir>/_current.if`:

* **`$_room`**: The current room reference (for example, `#kitchen`). Updated automatically by `: goto`.
  ```text
  ? = $_room #kitchen
      You smell fresh bread baking.
  ```
* **`$_location`**: Where a specific object currently resides (`_inventory`, `#roomname`, or `#_hidden`). Always check it with an object prefix, such as `@key$_location`:
  ```text
  ? = @key$_location #kitchen
      The key is still lying in the kitchen.
  ```
* **`$_amount`**: How many copies of an object the player carries in inventory (`@coins$_amount`). Updated automatically by `player_take`, `player_drop`, and `player_use` (and reset to `0` by `object_move`, `object_hide`, and `object_show`).
  ```text
  You have @coins$_amount gold coins.
  ```
* **`$_taken`**: Set to `"true"` on an object (`@key$_taken`) the first time it is picked up with `player_take`, so you can check whether an item was ever collected—even if it was later dropped or used.
* **`$_mud`**: Evaluates dynamically to `"true"` in multiplayer MUD mode, or `"false"` in single-player CLI/Web/compiled modes.
* **`$_input`**: Holds the trimmed raw input line entered by the player for the current turn (`""` before the first input or after a reset). It is updated once per turn for main player input and is not overwritten by script prompts (`input`, `input_word`, `input_number`, `input_float`, `input_password`, `input_choice`).
  ```text
  ! north
  ! south
  ! east
  ! west
      You can't go $_input .. .
  ```
  *(Note: The Z-Machine `@aread` instruction lowercases ASCII input at the VM level, whereas Go, C89, ES5 JS, and Glulx preserve input casing.)*

### Example State File (`save/data/_current.if`)

```text
$_room #kitchen
@key$_location _inventory
@key$_amount 1
@key$_taken true
@coins$_location _inventory
@coins$_amount 25
```

{{< alert type="warning" >}}
**Read-Only Protection:** All variables containing `$_` are protected system variables. Trying to overwrite them with `: set` produces `ERROR: System variable [$_...] is read-only.`
{{< /alert >}}

## Engine Configuration (`data/config.if`)

You can customize engine defaults by declaring special `$ _...` keys in `data/config.if` (or `data/config/*.if`):

| Key | Default | Description |
| :--- | :--- | :--- |
| `_title` | `"New Adventure"` | Game title used by web/config metadata. |
| `_start_room` | `"#_main"` | Initial room loaded when starting or resetting (`#_login` in MUD mode). |
| `_language` | `"EN"` | Default i18n message language (`EN`, `DE`, etc.). |
| `_prompt` | `"> "` | Prompt displayed before player input. |
| `_message_unknown_command` | (i18n default) | Custom message printed when no command matches. |
| `_message_empty_input` | (none) | Optional message printed when the player presses Enter on a blank line. |
| `_message_inventory_empty` | `"Inventory is empty."` | Message printed by `player_inventory` when carrying nothing. |
| `_message_inventory_header` | `"Inventory:"` | Header printed above items by `player_inventory`. |
| `_choice_control_codes` | `false` | Forces `[[CHOICE_START]]` / `[[CHOICE_END]]` wrapper tags on choice menus when `true`. |
