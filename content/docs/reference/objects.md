---
title: Objects
weight: 50
keywords:
  - objects
  - object
  - prop
  - item
  - thing
  - noun
  - nicknames
  - inheritance
  - containers
  - nested objects
  - global objects
  - object commands
  - adjectives
  - object variables
  - display name
---

# Objects

A room without **Objects** is just an empty stage. Objects are the props, furniture, keys, notes, doors, and characters that players can examine, pick up, carry, and interact with. They can belong to a single room, live globally so they can move around the map, or act as reusable templates shared by similar items. You can give objects natural adjectives and nicknames so players refer to them the way they actually talk, put objects inside containers like chests or drawers, and attach variables and commands that react to every step of a puzzle.

## Defining Objects

Define an object with `@` followed by its name. Plain text indented beneath `@` becomes the object's description, shown automatically when the player types the object's name by itself (e.g., `> key`):

```text
@ key
    A small brass key.
```

## Multi-Word Names

Join multiple required words with underscores `_`. Every mandatory word must appear in the player's input (in any order) to match:

```text
@ red_key
    A crimson iron key.
```

* Matches: `"red key"`, `"key red"`
* Does not match: `"key"`, `"red"`

## Optional Words and Adjectives

Add optional adjectives after a comma `,`. They are not required to match the object, but if the player includes them, this object scores higher than similar objects:

```text
@ key, red
    A small red key.
```

* Matches: `"key"`, `"red key"`, `"key red"`
* Does not match: `"red"` (the mandatory `"key"` part is missing)

If a room has `@ key, red` and `@ key, blue`, typing `take red key` automatically selects the red key.

## Display Names

Add an optional player-facing label to any object:

```text
@ silver_key
    $ _name "tarnished silver key"
    A small silver key.
```

- Inventory listings, container contents (`object_children_print`), ambiguity messages, and `object_name` / `current_object_name` use the display name.
- When `$ _name` is unset or empty, the humanized canonical identifier is used (`@silver_key` → `silver key`).
- Objects inherit `_name` through `< parent` templates (and the implicit `_object` fallback) unless they override it; the final fallback uses the child's canonical identifier.
- Display names are metadata only: they are not stored in save files and do not change parsing, aliases, object matching, or state keys.
- Inside object context, `$_name` and `$_object_name` resolve to the active object's label; `$_room_name` still resolves to the room's label.

## Object Commands

Define commands indented under an object using `!`:

```text
@ key
    A small brass key.

    ! take
        : player_take @key
        You pick up the key.

    ! use
        You unlock the door with the key.
        : goto #next_room
```

Object commands are active whenever the object is **in the current room** or **in the player's inventory**.

## Object Nicknames

Stack multiple `@` lines directly above an object's body to give it alternative names. Consecutive `@` lines at the same indent (a blank line ends the group) form **one** object: the body, `!` commands, `$` variables, and `< parent` belong to all of them. Each line carries its own mandatory words and optional words, exactly as if it were a separate definition:

```text
@ regenschirm, black < takeable
@ umbrella, black
@ brolly, black
    A sturdy umbrella.
    ! use
        You open the umbrella.
```

* Any of the names matches on its own (`brolly`, `umbrella`, and `regenschirm` all work, in any room where the object is present or carried).
* The **first line is always the canonical name** (put `< parent` on that line, mirroring stacked `!` commands whose first line is primary); blank lines and comments between stacked lines do not split the group. State is always stored under the canonical name (`@regenschirm$_location`, inventory lists it as `regenschirm`), and `$_object` inside its commands is the canonical name — no matter which name the player typed.
* Scripts may use any of the names interchangeably: `player_take @brolly`, `player_has @umbrella`, and `: set @brolly$polished 1` all resolve to the same object and variable.
* This works identically in the Go interpreter and in compiled targets (C89, ES5 JavaScript, Z-Machine, Glulx), for room-local and global (`objects/`) objects alike.

`data/aliases.if` is still the right tool for equating *words* everywhere in the game (for example `phone` / `smartphone` as interchangeable vocabulary for verbs and topics across many objects):

```text
' In data/aliases.if
phone
smartphone
cellphone
```

Stacked `@` nicknames, by contrast, are scoped to the one object and can carry their own optional words per name.

## Object Inheritance

Objects can inherit commands and variables (including multi-level chains like `child < parent < grandparent`) from global template objects using `<`. Every object also falls back to the implicit `_object` template after its explicit chain (see below):

**In `data/objects/furniture.if`:**
```text
@ furniture
    $ comfort "cozy"
    ! sit
        You sit down; it feels $comfort.
```

**In `data/rooms/study.if`:**
```text
@ chair < furniture
    A creaky wooden chair.
    $ comfort "creaky"
```

Now typing `chair` prints `"A creaky wooden chair."`, while typing `sit chair` runs the inherited `! sit` command **in `@ chair`'s context**, printing `"You sit down; it feels creaky."`.

* **Inherited commands & guards**: Commands and `?` guards inherited from a parent template execute in the **child** object's scope (`#room@chair`), so child overrides of `$` variables take precedence over parent defaults.
* **Self-referencing in templates (`$_object`)**: Use `$_object` inside a `< parent` template to target the active child instance with inventory and movement words (`player_take $_object`, `player_drop $_object`, `player_has $_object`, `object_hide $_object`, etc.), and bare `$_amount` / `$_location` to inspect the child's own inventory state.
* **Inherited variables & copy-on-write**: Reading `$var`, `@obj$var`, `@@obj$var`, or `#room@obj$var` walks the object's `< parent` chain (ending with the implicit `_object` fallback) if not set on the child. Writing `: set $var <value>` on a child performs **copy-on-write** onto that child instance without mutating the shared parent template or sibling objects.
* **Inherited `&` temporary variables**: Default `&` variables on parent templates are seeded automatically at the start of each turn (with child definitions overriding parent defaults).

### Implicit Base Object Fallback

Every object implicitly falls back to a global `@ _object` template **after** its explicit `< parent` chain. Define `@ _object` in `data/objects/_object.if` or `data/objects.if` to add default commands, guards, variables, temporary variables, `^` words, or `_name` metadata for all objects without writing `< _object` everywhere:

```text
' data/objects/_object.if
@ _object
    $ portable false
    ! take
        ? player_has $_object
            You already have $_object.
        ~
            You can't take $_object.
```

Now any room or global object inherits those defaults in its own `$_object` context. An object with an explicit parent (`@ chair < furniture`) checks `chair` → `furniture` → `_object`, so specific templates still win. `_object` itself never inherits from itself.

* If `_object` is **not defined**, the fallback is silently ignored and nothing changes.
* `_object` is a normal global template: its variables use the same copy-on-write rules, and it can be referenced with `@@_object$var` or explicitly inherited with `@ thing < _object`.
* Do not put `$ _location` on `_object` unless you intentionally want every object to inherit that default location.

## Nested Objects (Containers)

An object's `$_location` is a parent pointer, so any object can sit inside any other. Declare the starting parent in the child's own definition:

```text
@ chest
    $ open false
    An oak chest.

@ silver_key
    $ _location @chest
    A silver key.
```

Scope follows the parent chain: the key is reachable only while the chest is open (`$open false` seals its contents) and the chest itself is in scope. Move objects at runtime with `: object_move @silver_key @chest` (or `: player_take @silver_key` to take it out), and inspect the tree with `object_parent`, `object_inside`, `object_count`, `object_children_print`, and `object_children`. Note `< parent` remains inheritance (*is like*), never placement (*is inside*).

`object_moved <@obj>` reports whether an object's current direct parent differs from its authored initial location (its `$ _location` default, else its defining room, else `#_hidden`). Moving a container does not mark its contents as moved. `object_describe <@obj>` prints an object's description using the same full section execution as typing its name alone, with no visibility/filtering logic of its own.

By default (`$ _describe_room_objects true`), every room description is followed by the descriptions of all visible direct occupants. Set `$ _describe_room_objects false` in `config.if` to disable this, and/or set `$ _describe_dropped_objects true` to additionally describe direct room occupants with `object_moved` true (the scaffold project enables both flags). Auto-descriptions print one blank line before the block (none when nothing is described) and fall back to the object's display name when its description renders nothing.

## Built-in Player Object (`@_player`)

The player is represented by a real global object, **`@_player`**, which the engine automatically provides even if you do not define `data/objects/_player.if`.

* **Starting room**: To start in a room other than `#_main` (or `#_login` in MUD mode when `rooms/_login.if` exists), define `data/objects/_player.if` and set `$ _location`:
  ```text
  ' data/objects/_player.if
  @ _player
  @ self | me
      $ _location #intro
      $ _name "Detective Vale"
      You look ready for trouble.
  ```
* **Inventory as containment**: Carried items live inside the active player object (`@key$_location` is `@_player`, or whatever character `$_player` currently points to). Inventory helper words (`player_take`, `player_drop`, `player_use`, `player_has`, `player_inventory`, `player_inventory_print`) all operate on `$_player`.
* **Swapping playable characters**: Call `: player_set @detective` (for example in `^ _load` or during a scene change) to make `@detective` the active player. `$_player`, `$_player_name`, `$_room`, and inventory automatically follow the newly active character.
* **Guardrails**: The active player object cannot be hidden (`object_hide`, `object_move $_player #_hidden`), taken/dropped/used, or switched onto a hidden object. It is also excluded from `_describe_room_objects` and `objects_here`, and internal `_`-prefixed names like `_player` cannot be matched by player input unless given explicit non-internal aliases (`@ self`, `@ me`).

## Shared Unique Objects

In multiplayer MUD mode, ordinary `@` objects give each player their own independent copy. Prefix an object header with **`@*`** to make it a **single unique shared object** in the world (for stacked aliases, place `@*` on the first canonical header):

```text
' data/objects/crown.if
@* golden_crown
@ crown, golden
    $ _location #vault
    $ polished false
    A heavy golden crown.
```

* **One place at a time:** A `@*` object's `$_location`, `$_amount`, its own `$` variables, and any copy-on-write overrides from `< parent` templates live in `save/<game>/_world/`. When a player takes it (`player_take`), its world location becomes `@_player:<username>` so only that player carries it and it disappears from the room for everyone else.
* **Querying the holder:** Use `object_holder @golden_crown` to get the canonical lowercase username currently holding a `@*` object (matching `$_mud_user`), or `""` if unheld or in single-player mode.
* **Containment rule:** A `@*` object may be placed inside a `#room`, `#_hidden`, a player's inventory, or another `@*` container (moving a `@*` container carries its `@*` contents transitively), but cannot be placed inside a personal `@` container.
* **Templates & single-player:** Reusable templates like `< container` (`$ open false`) work unchanged on both `@ bag < container` (personal) and `@* guild_chest < container` (shared). Outside MUD mode, `@*` degrades to an ordinary `@` object.
* **Shared fungible stock:** For supplies multiple players draw from concurrently (such as 5 torches), combine a shared counter `$* torch_stock 5` with a personal `@ torch` item.

## Global Objects

Global objects live in `data/objects/` (or `data/objects.if`) and serve either as reusable templates (`< furniture`) or as shared objects moved between rooms with `: object_move @item #room`:

1. **`data/objects.if`**: A single file containing multiple global objects.
2. **`data/objects/<object_name>.if`**: One file per object (e.g., `data/objects/lamp.if`).
3. **`data/objects/*.if`**: Any `.if` file inside `data/objects/`.

## Object Variables & Scoping

Objects can hold their own persistent (`$`) or temporary (`&`) variables:

```text
@ lamp
    A brass lamp.
    $ is_lit 0

    ! light
        ? = $is_lit 0
            : set $is_lit 1
            The lamp is now lit.
        ~
            It is already lit.
```

When reading or writing variables from inside an object:

* `$var` — Bubble-up lookup: checks this object (and its `< parent` chain, ending with the implicit `_object` fallback) → current room → global object (and parents) → global `variables.if`. Writes copy-on-write inherited variables onto the child.
* `$$var` — Explicit global variable in `variables.if` / `config.if`.
* `@object$var` — Variable on a specific object (checks current room first, then `data/objects/`, walking `< parent` chains and the implicit `_object` fallback).
* `@@object$var` — Variable explicitly on a global object in `data/objects/` (walking `< parent` chains and the implicit `_object` fallback on read).

## Referencing Objects in Scripts

In script lines (`:`, `?`, `~`, `%`), reference an object by prefixing its name with `@`:

```text
@ key
    ! take
        : player_take @key
        You put the key in your pocket.
```

*(Note: Plain text lines only interpolate `$`, `$$`, `&`, `#room$`, and `@obj$var` variables—writing `@key` in plain narrative text prints literally as `@key`.)*

## Best Practices

* Keep object descriptions focused and vivid.
* Use `<` inheritance for shared behaviors like containers, doors, or furniture.
* Use `@ _object` for truly universal default responses across every object.
* Use object variables (`$`) for per-object state (`is_lit`, `locked`, `opened`).
* Stack `@` lines for per-object nicknames; use `data/aliases.if` only when words should be synonyms everywhere in the game.
