---
title: Aliases
weight: 80
keywords:
  - aliases
  - alias
  - synonyms
  - synonym
  - thesaurus
  - shorthand
  - abbreviation
  - word substitution
  - multi-word phrases
  - separable verbs
  - aliases.if
  - parser
---

# Aliases

Every text adventure writer eventually hits the "guess the verb" problem: you write `! take`, and your player tries `grab`, `pick up`, or `fetch`. One person types `look`, another types `l`; one writes `phone`, another writes `cellphone`. **Aliases** fix that in one place by letting you define game-wide synonyms and shorthand abbreviations. Whenever the parser spots an alias in the player's input, it swaps in the canonical (main) word before matching commands or objects, keeping your scripts short while letting players use their own phrasing.

## Global Aliases (`data/aliases.if`)

Global aliases are grouped into **paragraphs separated by a blank line**, with **one word per line**:

* The **first line** of each group is the **canonical word** (the word your `.if` scripts actually use).
* Every **subsequent line** in that group is treated as an alias for that canonical word.

### Example (`data/aliases.if`)

```text
' Shortcuts for common actions
look
l

north
n

examine
x
inspect

take
grab
pick

' Synonyms for an object (@ phone)
phone
smartphone
cellphone
mobile
```

With this file in place:
* Typing `l` is treated identically to `look`.
* Typing `x smartphone` or `inspect mobile` matches `! examine` on `@ phone`!

## Organizing Alias Files

The engine loads global aliases in this order:

1. **`data/aliases.if`** — Your main alias file.
2. **`data/aliases/*.if`** — Every `.if` file inside the `data/aliases/` folder (for example, `data/aliases/navigation.if` or `data/aliases/verbs.if`).

Splitting aliases into topic files inside `data/aliases/` keeps larger games tidy and easy to maintain.

## Multi-Word Phrases & Separable Verbs

Alias groups can also match **multi-word phrases** and **split (separable) verbs** across the input before command matching runs:

* **Contiguous phrases**: list multiple words on a line (for example `look at` under `examine`, or `pick up` under `take`). Longer phrases match before shorter ones.
* **Split / separable verbs (`first _ last`)**: use `_` between two words to recombine separated verb particles, such as German separable verbs (`mach _ auf` under `oeffne`, or `schau _ an` under `examine`). For example, `mach die tuer auf` rewrites to `oeffne die tuer`, and `mach auf` rewrites to `oeffne`.

```text
examine
look at
schau _ an

oeffne
mach _ auf
```

Quoted `"..."` tokens are never rewritten by phrase or split aliases.

## Local Command Aliases (Stacked `!`)

Inside a room or object, you do not need `aliases.if` just to share an action between two verbs—simply stack multiple `!` lines directly above the same indented block:

```text
@ door
    ! open
    ! unlock
    ! push
        You push the heavy oak door open.
```

Stacking `@` object lines works the same way and identically across all engines and compilers: consecutive `@` lines above one body are alternative names for a single object (see [Objects — Object Nicknames]({{< ref "docs/reference/objects.md" >}})). Use stacked `@` lines when the alternative names belong to one specific object; use `data/aliases.if` when the *words themselves* should be synonyms everywhere in the game (verbs, topics, and nouns across many objects).
