---
title: Logic and State
weight: 500
keywords:
  - tutorial
  - logic
  - state
  - conditionals
  - if else
  - conditional objects
  - inventory
  - puzzle
  - drawer
  - key
  - boolean
---

# Logic and State

In the last chapter, we made a drawer that opens and closes and remembers its state from turn to turn. Now let's put something worth finding inside it: a **brass key**. Puzzles start working when your world reacts to what happened earlier, hiding clues until someone looks in the right place or changing a message after an item is taken. In this chapter, you will use **conditionals** (`?` and `~`) to keep the key hidden until the drawer is open, vary the drawer's description to match what is inside, and give players an **inventory** to carry what they find.

## 1. Conditional Objects

We want the key to exist *only* while the drawer is open. If the drawer is closed, the player should not be able to see or take the key.

Open `escape-room/rooms/_main.if` and add this block at the bottom of the file (at the top indentation level, outside `@ desk` and `@ drawer`):

```text
? = @drawer$status "open"
    @ key
        A small brass key.

        ! examine
        ! look
            A small brass key glints in the light.

        ! take
            ? not player_has @key
                : player_take @key
                You take the brass key.
            ~
                You already have the key.
```

### How It Works

1. **`? = @drawer$status "open"`**: The `?` prefix starts an **if** check. It asks: *"Does `@drawer`'s `$status` variable equal `"open"`?"*
   * Notice `@drawer$status`: because we are outside `@ drawer`, we prefix `$status` with `@drawer` to read that specific object's variable.
2. **`@ key, small brass`**: Because `@ key` is indented underneath the `?` line, the key **only exists in the room when the drawer is open**.
3. **`? not player_has @key`**: Checks whether `@key` is already in the player's inventory.
   * If not, `: player_take @key` moves the key into inventory and prints `"You take the brass key."`
   * Otherwise (`~`, meaning **else**), it prints `"You already have the key."`

## 2. Smarter Drawer Descriptions

Now let's update `@ drawer` so examining it tells a richer story:

* If the drawer is closed → `"The drawer is closed."`
* If the drawer is open and the player already took the key → `"The drawer is empty."`
* If the drawer is open and the key is still inside → `"There is a small brass key inside the drawer."`

We can also prevent `"You pull the drawer open"` from printing twice if the drawer is already open! Update `@ drawer` in `rooms/_main.if`:

```text
@ drawer
    $ status "closed"
    A small wooden drawer built into the desk.

    ! examine
    ! look
        ? = $status "closed"
            The drawer is closed.
        ~
            ? player_has @key
                The drawer is empty.
            ~
                There is a small brass key inside the drawer.

    ! open
        ? = $status "open"
            The drawer is already open.
        ~
            : set $status "open"
            You pull the drawer open with a creak.

    ! close
        ? = $status "closed"
            The drawer is already closed.
        ~
            : set $status "closed"
            You push the drawer shut.
```

Look closely at the indentation under `! examine`:
* The outer `?` and `~` align at the same indentation (8 spaces).
* Inside the `~` (else) branch, a nested `? player_has @key` / `~` checks whether the key is still there (indented 12 spaces).

## 3. Adding an Inventory Command

Once the player picks up the key, they should be able to check what they are carrying.

Open `escape-room/commands.if` and add an `inventory` command:

```text
! look
    : look

! inventory
    : player_inventory_print

! quit
    : quit
```

`player_inventory_print` prints the items the player is carrying. *(Use `player_inventory_print` when you want to display items; plain `player_inventory` instead pushes item references onto the stack for `%var` loops. You can also customize headers and fallback messages later in `config.if`; see [System Variables and Configuration]({{< ref "docs/reference/system-variables.md" >}}).)*

To give players shortcuts, create a new file called `escape-room/aliases.if` and list alias groups separated by blank lines:

```text
look
l

inventory
i
inv
```

## 4. Testing the Puzzle

Save both files and try playing through what we have so far:

```text
> examine drawer
The drawer is closed.

> open drawer
You pull the drawer open with a creak.

> examine drawer
There is a small brass key inside the drawer.

> take key
You take the brass key.

> i
key

> examine drawer
The drawer is empty.
```

Notice how the key only becomes available once the drawer is open, and examining the drawer updates right after you take it!

## Full Checkpoint

Here is what `escape-room/rooms/_main.if` should look like right now:

```text
You are in a small room. You can see a door to the north. In the corner of the room there is a wooden desk.

@ desk
    It is a heavy oak desk, stained with ancient ink.

    ! examine
    ! look
        It is a heavy oak desk, stained with ancient ink.

@ drawer
    $ status "closed"
    A small wooden drawer built into the desk.

    ! examine
    ! look
        ? = $status "closed"
            The drawer is closed.
        ~
            ? player_has @key
                The drawer is empty.
            ~
                There is a small brass key inside the drawer.

    ! open
        ? = $status "open"
            The drawer is already open.
        ~
            : set $status "open"
            You pull the drawer open with a creak.

    ! close
        ? = $status "closed"
            The drawer is already closed.
        ~
            : set $status "closed"
            You push the drawer shut.

? = @drawer$status "open"
    @ key
        A small brass key.

        ! examine
        ! look
            A small brass key glints in the light.

        ! take
            ? not player_has @key
                : player_take @key
                You take the brass key.
            ~
                You already have the key.
```

## What's Next?

You found the key! Now all we need is a locked door and an exit room to complete the escape.

**Key Takeaway:** Use `?` (if) and `~` (else) to branch logic or reveal objects conditionally, and use `: player_take` / `player_has` / `player_inventory_print` to manage items.

**Previous:** [Adding Commands]({{< ref "docs/tutorial/adding-commands.md" >}}) · **Next:** [Connecting Rooms]({{< ref "docs/tutorial/adding-rooms.md" >}})
