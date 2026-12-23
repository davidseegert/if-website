---
title: Next Steps
weight: 700
keywords:
  - tutorial
  - next steps
  - recap
  - patterns
  - publishing
  - share game
  - debugging
  - checking
  - inventory check
  - elseif
  - counter
  - room visits
  - distribution
---

# Next Steps

You've done it! Starting from an empty folder, you built a room, furnished it with interactive objects, tracked state with variables, hid an item behind conditional logic, and connected rooms into a playable escape-room game. Everything else in if-lang builds directly on those same ideas, so bigger stories are mostly a matter of putting them together in new ways. In this last chapter, we will recap what you learned, share a few common scripting patterns you will use often, show you how to check your story for mistakes, and cover how to share your game with players.

## What You Accomplished

By building the escape room, you learned the core tools of if-lang:

* **Project layout:** Organizing rooms (`rooms/`), global commands (`commands.if`), and aliases (`aliases.if`).
* **Rooms & formatting:** Writing scene descriptions and controlling line breaks with `..` and `\n`.
* **Objects:** Defining props with `@` and adding optional adjectives with `,`.
* **Commands:** Creating interactions with `!` and stacking aliases.
* **Variables & state:** Storing persistent values with `$` and modifying them with `: set $var <value>`.
* **Conditionals & inventory:** Branching with `?` / `~`, and using `player_take`, `player_has`, and `player_inventory_print`.
* **Room transitions:** Moving players between `.if` files with `: goto #room`.

## Ideas to Expand Your Game

* **Easy additions:** Add a `painting` or `window` to examine, or add shortcuts in `aliases.if` (like `x` for `examine` and `n` for `north`).
* **Intermediate features:** Track a turn counter using [Callbacks]({{< ref "docs/reference/callbacks.md" >}}), add consumable items with `: player_use @item`, or create a third room before the exit.
* **Advanced challenges:** Build NPC conversations using [Multiple Choice Input (`>`)]({{< ref "docs/reference/choices.md" >}}), loop over items with [Loops (`%`)]({{< ref "docs/reference/loops.md" >}}), or add custom reusable actions in `words/`.

## Common Patterns You Will Use Often

### Check Inventory Before an Action

```text
? player_has @key
    You unlock the door.
~
    You don't have the key.
```

### Multiple Branches (`elseif`)

```text
? = $health 100
    You are at full health!
~ >= $health 50
    You are bruised, but still standing.
~
    You are in critical condition!
```

### Counting Actions

```text
! pull lever
    : set $lever_pulls + 1 $lever_pulls
    You pull the lever.
    ? = $lever_pulls 3
        The lever snaps off!
```

*(Remember: `+ 1 $lever_pulls` pushes `$lever_pulls` and `1`, adds them, and `: set` stores the result back into `$lever_pulls`.)*

### First-Time Room Visit

```text
' Inside data/rooms/kitchen.if
$ kitchen_visited false

? = $kitchen_visited false
    You enter the kitchen for the first time. Dust swirls in the sunlight.
    : set $kitchen_visited true
~
    You are back in the kitchen.
```

## Checking & Debugging Your Story

Before sharing your game, run the built-in static linter to catch typos in `#room` links, `@object` references, unknown words, or dangling `~` branches:

```bash
./if --check escape-room
```

If something behaves unexpectedly while playtesting:

1. **Check indentation:** Lines inside a block (`@`, `!`, `?`, `~`) must share consistent indentation.
2. **Check variable names:** `$drawer_open` and `$drawerOpen` are two different variables.
3. **Use `--debug` mode:** Run `./if --debug -game escape-room`. You can type `$` to list active variables in the current scope, type `@drawer$status` to inspect the drawer's variable, or type `#end` to teleport straight to the ending room.

## Sharing Your Game

Once your story is ready for players, you have several ways to distribute it:

* **Standalone Encrypted Executable (Terminal):** Bundle your story into a single spoiler-free binary with `./cli-embedded.sh escape-room` (see [CLI & Encryption]({{< ref "docs/deployment/cli.md" >}})).
* **Hosted Web App or Serverless WASM:** Play in any browser with clickable choice buttons, images, and music (see [Web Server]({{< ref "docs/deployment/server.md" >}}) and [WebAssembly]({{< ref "docs/deployment/wasm.md" >}})).
* **Retro & Native Exports:** Compile your `.if` story to Z-Machine (`.z5`/`.z8`), Glulx (`.ulx`), or portable ANSI C89 (see [Deployment Overview]({{< ref "docs/deployment/_index.md" >}})).

## Essential Reference Pages

* **[Quick Reference]({{< ref "docs/quick-reference.md" >}})** — One-page cheat sheet for all symbols.
* **[Commands]({{< ref "docs/reference/commands.md" >}})** — Dynamic placeholders like `<number$var>` and `<object$var>`.
* **[Variables]({{< ref "docs/reference/variables.md" >}})** — Scopes (`$`, `$$`, `#room$`, `@obj$`) and temporary `&` variables.
* **[Scripting Words]({{< ref "docs/reference/words.md" >}})** — Full dictionary of built-in Forth words and operand order.
* **[If-Else Logic]({{< ref "docs/reference/if-else.md" >}})** and **[Loops]({{< ref "docs/reference/loops.md" >}})** — Branching and repeating code.

**Previous:** [Connecting Rooms]({{< ref "docs/tutorial/adding-rooms.md" >}})
