---
title: Adding Commands
weight: 400
keywords:
  - tutorial
  - commands
  - examine
  - open
  - close
  - drawer
  - variables
  - scripts
  - right-to-left
  - actions
  - verbs
  - adding commands
---

# Adding Commands

Right now, players can look at your desk and drawer, but they cannot *do* anything with them. **Commands** are the verbs of your game. They let players open, close, examine, push, or take objects, turning a static description into something you can play with. Pairing a command with a **variable** goes one step further: it gives an object a memory, so the game remembers whether the drawer is open or closed from one turn to the next. In this chapter, you will add actions to both the desk and the drawer.

## 1. Adding an `examine` Command

Earlier, typing `desk` showed the desk's description, while typing `examine desk` only produced an error. Let's define an `! examine` command on `@ desk`:

```text
@ desk
    It is a heavy oak desk, stained with ancient ink.

    ! examine
    ! look
        It is a heavy oak desk, stained with ancient ink.
```

Notice two new things:
* **`! examine`**: The `!` prefix defines a command that works on this object.
* **Stacked `!` lines**: Placing `! examine` and `! look` directly above the same indented block makes *both* commands run that block.

Test it in your game:

```text
> examine desk
It is a heavy oak desk, stained with ancient ink.

> look at desk
It is a heavy oak desk, stained with ancient ink.
```

{{< alert type="note" >}}
Why did `look at desk` work even though we didn't write `at`? The parser uses **bag-of-words** matching: it checks that the command verb (`look`) and the object (`desk`) are present in the player's sentence, regardless of filler words or word order.
{{< /alert >}}

## 2. Giving the Drawer Memory (Variables)

A drawer needs to remember whether it is **open** or **closed**. To make an object remember something, we give it a **variable** using `$`.

Think of a variable as a sticky note attached to the object. We write the variable's name (`status`) and its starting value (`"closed"`):

```text
@ drawer
    $ status "closed"
    A small wooden drawer built into the desk.
```

* **`$ status "closed"`**: Creates a persistent variable named `status` with the text value `"closed"`.
* **Quoted text**: Whenever a variable stores text in a definition or script line, wrap the text in double quotes (`"closed"`).

## 3. Opening and Closing with `:` Scripts

Now let's add `! open` and `! close` commands to `@ drawer` so players can change `$status` while playing.

Update `@ drawer` in `escape-room/rooms/_main.if`:

```text
@ drawer
    $ status "closed"
    A small wooden drawer built into the desk.

    ! examine
    ! look
        The drawer is currently $status .. .

    ! open
        : set $status "open"
        You pull the drawer open with a creak.

    ! close
        : set $status "closed"
        You push the drawer shut.
```

### Understanding Every New Piece

1. **Inline variable printing (`$status .. .`):** When plain text contains `$status`, the engine swaps in the variable's current value (`open` or `closed`). Because punctuation directly attached to `$status.` would break the lookup, we put `..` before the period so `You ... $status .. .` prints cleanly as `The drawer is currently closed.`!
2. **Script lines (`:`):** Any line starting with `:` executes engine instructions instead of printing text.
3. **Changing variables (`: set $status "open"`):** Replaces the sticky note on `$status` with `"open"`.

### How Right-to-Left Execution Works

In if-lang, script lines after `:` are evaluated **from right to left** using a **stack**:

```text
: set $status "open"
```

1. Reading from right to left, `"open"` is placed onto the stack first.
2. Next, `$status` is placed on top of `"open"`.
3. Finally, `set` pops the top item (`$status`, the target variable) and the item beneath it (`"open"`, the new value), and saves `"open"` into `$status`.

{{< alert type="tip" >}}
**Stack Tip:** Imagine stacking plates on a tray. You put `"open"` on the tray first, then `$status` on top. When `set` grabs two items from the top, it sees the variable name (`$status`) first and the new value (`"open"`) second. So in `: set`, always write the **variable first** and the **value second**!
{{< /alert >}}

## 4. Testing Open and Close

Save `rooms/_main.if` and try interacting with the drawer:

```text
> examine drawer
The drawer is currently closed.

> open drawer
You pull the drawer open with a creak.

> examine drawer
The drawer is currently open.

> close drawer
You push the drawer shut.

> drawer examine
The drawer is currently closed.
```

## Indentation Recap

Notice how indentation keeps everything organized:

```text
@ object_name             ' Level 0: Object definition
    $ var "value"         ' Level 1: Object variable
    Description text      ' Level 1: Shown when typing just the object name
    ! command             ' Level 1: Object command
        Action or text    ' Level 2: Runs when player types the command
```

## What's Next?

You can open and close the drawer, and it remembers its state! Next, we will hide a **key** inside the drawer that only appears once the drawer is open, and let the player pick it up.

**Key Takeaway:** Define commands with `!`, store state with `$`, and modify state with `: set $variable <value>`.

**Previous:** [Adding Objects]({{< ref "docs/tutorial/adding-objects.md" >}}) · **Next:** [Logic and State]({{< ref "docs/tutorial/adding-logic.md" >}})
