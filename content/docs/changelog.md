---
title: "Changelog"
weight: 95
keywords:
  - changelog
  - releases
  - version
  - history
  - 0.2
  - 0.1.2
  - 0.1.1
  - 0.1.0
  - 0.0.x
  - migration
  - breaking changes
---

# Changelog

Feature and breaking-change history for **if-lang**. Internal refactors, CI tweaks, and minor fixes are omitted.

## 0.2

Unifies the player and inventory into the standard object tree with the built-in **`@_player`** object and standardizes MUD system variable names under the `_mud_` prefix.

### Breaking Changes

| 0.1 | 0.2 | Notes |
| :--- | :--- | :--- |
| `$ _start_room "#intro"` in `config.if` | `@ _player` + `$ _location #intro` in `objects/_player.if` | `#_main` remains the default when unset (or `#_login` in MUD mode when `rooms/_login.if` exists). |
| `"_inventory"` location sentinel (`@key$_location`, `object_move`, `object_inside`) | `$_player` / `@_player` | Carried items now store `$_location = $_player` (e.g. `@_player`, `@bob`, or `@_player:<user>` for shared `@*` items in MUD). |
| `$_player` (MUD username) | `$_mud_user` | `$_player` is now the active player object ref (`@_player`, `@bob`, …). |
| `$ _shared_drop_on_logout` | `$ _mud_shared_drop_on_logout` | Renamed for consistency with `_mud_*`. |
| `:` in identifiers | Disallowed (error) | `:` is reserved in variable, object, room, and word names. |

### New & Changed Features

* **Built-in `@_player` object:** Auto-synthesized even without `objects/_player.if`. Customize starting room, `$_name`, aliases (`@ self`, `@ me`), and commands in `objects/_player.if`.
* **Playable actor swapping (`: player_set @actor`):** Switch `$_player` to another object at runtime (or in `^ _load`). `$_room`, `$_player_name`, and inventory follow the active actor.
* **Custom MUD room player listing:** `$_mud_describe_room_players` (default `true`) toggles automatic player listing; `mud_players_here` pushes other online players in the current room for `%p mud_players_here` loops.
* **`player_use` hides at 0:** Consuming the last copy of an item moves it to `#_hidden` so inventory containment stays consistent with `object_move @item $_player`.

## 0.1.2

* **Shared MUD state (`$*` / `@*`):** Shared world variables and objects visible across multiplayer MUD sessions.
* **Shared bytecode VM:** JavaScript, ANSI C89, and PHP export targets now run on a shared bytecode VM.
* **Nested wait loops:** Support for nested wait/input loops in scripts.

## 0.1.1

* **Auto-numbered choice values (`0.<id>`):** Support for `0.<id>` choice values across all targets.
* **Config variable defaults:** Consistent default values for script variables across all targets.
* **Describe room objects by default:** Room descriptions list present objects by default.
* **WASM playground state editing:** Exposed live game state and value editing in the WebAssembly playground.

## 0.1.0

Initial public release of **if-lang**.

* **Optional and anonymous command words:** Flexible command matching patterns.
* **Presentation tag styles & variable interpolation:** Styled protocol tags with variable interpolation support.
* **Implicit `_object` parent:** Objects inherit from `_object` implicitly.
* **Typed word parameters & target flags:** Parameter types on custom words and per-target compilation flags.
* **Unified lifecycle callbacks:** Lifecycle hooks unified as leading-underscore `^` words (e.g. `^ _load`, `^ _before_input`, `^ _after_input`, `^ _before_output`, `^ _after_output`).
* **Fresh-stack directives & own-stack expression blocks:** Isolated stack evaluation for conditionals and expression blocks.
* **Multi-target runtime support:** CLI, web server, multiplayer MUD, WASM, JS, ANSI C89, PHP, Z-code, and Glulx.

## 0.0.x

* Pre-release versions prior to `v0.1.0` have no git history or release tags in the `if-lang` repository.
