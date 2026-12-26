---
title: System Variables
weight: 100
keywords:
  - system variables
  - built-in variables
  - read-only variables
  - state file
  - config
  - configuration
  - config.if
  - messages
  - engine settings
  - room variable
  - location
  - inventory amount
---

# System Variables & Configuration

While you create your own variables (`$gold`, `$has_key`) to remember plot details, the engine keeps track of its own built-in state as well. **Read-only System Variables** (`$_*`) automatically record facts about the player and current scene (such as which room they are standing in, which object is being acted upon, and how many items they carry), so you can read them in conditions and text without tracking duplicates yourself. Alongside them, **Configuration Keys** in `data/config.if` set basic game details like the title, input prompt, language, and standard engine messages.

## Read-Only System Variables

These variables are maintained automatically by the engine and persisted in `save/<game_dir>/_current.if`:

* **`$_room`**: The current room reference (for example, `#kitchen`), derived from the active player object's location. Updated automatically by `: goto` and `: player_set`.
  ```text
  ? = $_room #kitchen
      You smell fresh bread baking.
  ```
* **`$_player`**: The active player object reference (defaults to `@_player`; updated by `: player_set @actor`). Persisted in save state.
* **`$_player_name`**: Display name of the active player object (`$_name` on the active player; in MUD mode falls back to the logged-in user's display name when `@_player` has no authored `$_name`, or `""` for uncustomized `@_player` in single-player).
* **`$_mud_user`**: Canonical lowercase username of the logged-in player in MUD mode (e.g. `"alice"`), or `""` when logged out or outside MUD mode. Matches the username returned by `object_holder`.
* **`$_object`**: The active object reference inside an object's description, command, guard, or inherited template handler (for example, `@key`). Lets `< parent` and `_object` templates use `player_take $_object`, `player_drop $_object`, `player_has $_object`, `object_hide $_object`, etc. Evaluates to `ERROR` outside an object context.
  ```text
  ' In data/objects/takeable.if
  @ takeable
      ! take
          : player_take $_object
          You pick up $_object .. .
  ```
* **`$_name`**: Display name of the current script context: the active object's `$ _name` inside an object, otherwise the current room's `$ _name`, falling back to the humanized canonical identifier. Empty outside room/object context. `$ _name "..."` is definition metadata authored in a room or object (not persisted in save state); object names inherit through `< parent` (and the implicit `_object` fallback). Explicit scoped reads `@obj$_name`, `#room$_name`, and `#room@obj$_name` work everywhere. Display names never affect parsing, aliases, matching, or save keys.
* **`$_room_name`**: Display name of the current room (authored `$ _name` or humanized room identifier), even inside object context.
* **`$_object_name`**: Display name of the active object context, or empty string outside object context.
* **`$_focus`**: The last object the player explicitly referenced (for example, `@mara`). When a later command omits the object, the engine tries that object's commands as a late fallback. It is cleared whenever the player changes rooms, and it is stored in the active state file so a reload can continue the same interaction.
  ```text
  > ask mara about batavia
  > ask treasure
  ' The second command is tried against Mara first.
  ```
* **`$_location`**: Parent pointer of a specific object — where it currently resides: `#roomname`, `#_hidden`, or another object (`@_player` or another active actor for carried items, `@chest`, or fully-qualified `#hall@chest` for a room-local parent). Always check it with an object prefix such as `@key$_location`, or bare `$_location` inside an object or inherited template (resolves dynamically to the active child object). Declare an object's starting parent with `$ _location @chest` (or `$ _location #intro` inside `objects/_player.if` to choose the starting room) in its definition (on the instance, not a `<` template); state written by `object_move`/`player_take`/`player_drop` overrides the authored default. Scope follows the parent chain transitively and stops at closed containers (`$open false` / `$ _open false`) and other MUD players' inventories:
  ```text
  ? = @key$_location #kitchen
      The key is still lying in the kitchen.
  ```
* **`$_amount`**: How many copies of an object are stacked in inventory (`@coins$_amount`, or bare `$_amount` inside an object/template). Updated automatically by `player_take`, `player_drop`, and `player_use` (when `player_use` reaches `0`, the object moves to `#_hidden`; `object_move`, `object_hide`, and `object_show` reset `$_amount` to `0`).
  ```text
  You have @coins$_amount gold coins.
  ```
* **`$_mud` / `$_go` / `$_js` / `$_c` / `$_z` / `$_glulx` / `$_php`** — Read-only **target flags** (`"true"` / `"false"`). Exactly one is `"true"`:
  * **`$_go`**: Go interpreter/runtime in single-player mode (CLI, Web Server, WASM, embedded).
  * **`$_js`**: ES5 JavaScript compiled target.
  * **`$_c`**: ANSI C89 compiled target.
  * **`$_z`**: Z-machine / Z-code compiled target.
  * **`$_glulx`**: Glulx compiled target.
  * **`$_php`**: PHP compiled target in single-player mode (in PHP MUD mode `$_mud` is true instead).
  * **`$_mud`**: multiplayer MUD mode (Go MUD server or PHP `--mud` build; `$_go` and `$_php` are false).
  ```text
  ? $_z
      This build has no real-time clock.
  ~ $_js
      Running in the browser shell.
  ```
* **`$_ai_mode`**: Effective AI intent resolution mode (`"off"`, `"fallback"`, or `"always"`). Always evaluates to `"off"` if the host has no `if-ai` resolver configured. Updated via `: ai "<mode>"`.
* **`$_input`**: Holds the trimmed raw input line entered by the player for the current turn (`""` before the first input or after a reset). It is updated once per turn for main player input and is not overwritten by `>` choice or typed-input prompts (`> <text$var>`, `> <number&n:1..10>`, etc.).
  ```text
  ! north
  ! south
  ! east
  ! west
      You can't go $_input .. .
  ```
  *(Note: The Z-Machine `@aread` instruction lowercases ASCII input at the VM level, whereas Go, C89, ES5 JS, and Glulx preserve input casing.)*

### Example State File

```text
$_room #kitchen
$_player @_player
$_focus @mara
@key$_location @_player
@key$_amount 1
@coins$_location @_player
@coins$_amount 25
```

{{< alert type="warning" >}}
**Read-Only Protection:** All variables containing `$_` are protected system variables. Trying to overwrite them with `: set` produces `ERROR: System variable [$_...] is read-only.`
{{< /alert >}}

## Engine Configuration

You can customize engine defaults by declaring special `$ _...` keys in `data/config.if` (or `data/config/*.if`):

| Key | Default | Description |
| :--- | :--- | :--- |
| `_id` | 8-char hash fallback | Stable game identifier (sanitized). Used as the browser storage namespace (`if:<id>:...`) and available to scripts as `$_id`. Set `$ _id "my-game"` in `config.if` to keep saves/session data isolated on shared origins. |
| `_title` | `"New Adventure"` | Game title used by web/config metadata. |
| `_language` | `"EN"` | Default i18n message language (`EN`, `DE`, etc.). See [i18n]({{< ref "docs/reference/i18n.md" >}}). |
| `_prompt` | `"> "` | Prompt displayed before player input. |
| `_status` | unset (`false`) | C89 and Go plain-text targets only: set to `true` to run `^ _status` and print its output as a regular line before each prompt. Unset or any value other than `true` skips the callback entirely. Z-Machine, Glulx, and JS always use their native status destinations when `^ _status` is defined. |
| `_message_unknown_command` | (unset — silent) | Message printed when no command matches. See [Executable Messages](#executable-messages-_message_) below. |
| `_message_empty_input` | (unset — silent) | Message printed when the player presses Enter on a blank line. |
| `_message_inventory_empty` | (unset — silent) | Message printed by `player_inventory_print` when carrying nothing. |
| `_message_inventory_header` | (unset — silent) | Header printed above items by `player_inventory_print` (items still print when unset). |
| `_message_contents_empty` | (unset — silent) | Message printed by `object_children_print` when a container is empty. |
| `_message_current_room` | (unset — silent) | Message printed by the built-in `room` command, e.g. `"ROOM: $_room_name .. ."` |
| `_message_mud_disabled` | (unset — silent) | Message printed when a single-player command (`save`, `load`, `reset`) is used in MUD mode. `&_command` holds the command name; a legacy `%s` placeholder is also substituted by the Go engine. |
| `_message_object_not_found` | (unset — falls back to `_message_unknown_command`) | Near-miss message when a verb that works on some object is used with an object that is not in scope (`take dragon`). `&_command` = verb, `&_object` = requested words. |
| `_message_cant_do_that` | (unset — falls back to `_message_unknown_command`) | Near-miss message when an in-scope object has no such command (`kick duck`). `&_object` = object, `&_command` = leftover words. |
| `_message_missing_object` | (unset — falls back to `_message_unknown_command`) | Near-miss message when a verb that works on some object is used with no object (`take`). `&_command` = verb. |
| `_message_ambiguous` | (unset — falls back to `_message_unknown_command`) | Message printed when two or more distinct objects tie for a command. `&_objects` = comma-separated names, `&_command` = matched verb (empty for a bare object name). |
| `_message_ai_resolved` | (unset — silent) | Optional message printed when AI intent resolution maps player input to a canonical command (`&_command` = resolved `.if` command). |
| `_mud_describe_room_players` | `true` | MUD mode only: when `true`, entering a room automatically lists other online players present in that room. Set to `false` to disable automatic listing and render players yourself with `mud_players_here`. |
| `_mud_shared_drop_on_logout` | `false` | MUD mode only: when `true`, any unique shared `@*` objects held by a player are returned to their authored defaults on logout or session timeout. |
| `_tags` | `true` | Enables `<# ... #>` output commands (colour/style presentation, engine tags such as choices, and web/media annotations). Set `false` (or pass `--tags=false`) for clean plain output. |
| `_describe_room_objects` | `true` | When `true` (the default), every room render (start/reset, `goto`, `look`) prints one blank line followed by descriptions of all visible direct occupants of the current room (same order as `objects_here`). Empty descriptions fall back to the object display name. Set to `false` to disable. |
| `_describe_dropped_objects` | `false` (scaffold sets `true`) | When `true`, every room render prints one blank line followed by descriptions of direct room occupants whose current parent differs from their authored initial location (`object_moved`). If both describe flags are true, each object prints once. No blank line is printed when nothing is described. |

### Executable Messages

The engine itself is **silent** whenever a `_message_*` key is unset or empty — there are no built-in English defaults for these messages. Games opt in by declaring the keys they want, for example in the starter `config.if` created by `./if --new`.

A `_message_*` value is **executable `.if` text**, not a plain template string:

* Ordinary text is parsed like a one-line text block, so `..` glue and variable references work: `"ROOM: $_room .. ."`, `"You don't see any &_object here."`
* Temporary variables set by the parser for that situation are available as `&name`: `&_command`, `&_object`, and `&_objects`.
* Or the whole value can be a word reference naming a `^` word — `$ _message_ambiguous ~on_ambiguous` runs the `^ on_ambiguous` word from `words.if` / `words/*.if`. Inside such a hook, the `ambiguous_objects` word pushes the tied objects for `%var` loops.

```text
' data/config.if
$ _message_unknown_command "No command recognized."
$ _message_current_room "ROOM: $_room .. ."
$ _message_ambiguous ~on_ambiguous

' data/words.if
^ on_ambiguous
    Which do you mean: &_objects .. ?
    %key ambiguous_objects
        $key .. ?
```

Near-miss diagnostics run before the unknown-command fallback, and only when the corresponding message is configured; otherwise input falls through to `_message_unknown_command` (wrapped in the `_before_unknown_command` / `_after_unknown_command` callbacks). See [Commands]({{< ref "docs/reference/commands.md" >}}) for the exact cases. The same behavior applies in the Go engine and every compiled runtime (C, JS, Z-machine, Glulx).
