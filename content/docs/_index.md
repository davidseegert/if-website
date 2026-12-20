---
title: Introduction
layout: single
keywords:
  - introduction
  - overview
  - documentation
  - home
  - about
  - interactive fiction
  - if-lang
  - getting started
  - license
  - mpl
---

# Introduction

This guide is the official documentation for the **if-lang** programming language for **Interactive Fiction**. The site includes a step-by-step tutorial, a quick cheat sheet, a language reference, and deployment guides.

Interactive Fiction is a unique medium. Instead of drawing every pixel for the player, it uses words to spark their imagination and invites them to decide what happens next.

if-lang is built around a simple idea: **if you can write a story, you can make a game**. You do not need any prior programming experience, and you don't have to worry about memory management, boilerplate, or complicated project setup.

## What Does if-lang Look Like?

Here is a complete room file (`data/rooms/house.if`). Even before learning the symbols, you can probably guess what most of it does:

~~~
' data/rooms/house.if
You are standing inside a small house. There is a chest in one corner of the room.

@ chest
    A wooden chest.
    ? player_has @dagger
        It is empty.
    ~
        There is a dagger inside.

@ dagger
    ! take
        ? not player_has @dagger
            : player_take @dagger
            You take the dagger.
        ~
            You have already taken the dagger.
~~~

### Reading the Example

* **Plain lines** (like `You are standing inside a small house...`) are printed directly to the player.
* **`'` (apostrophe)** starts a comment for the author—the engine ignores it.
* **`@` (at sign)** defines an object in the room (`@ chest`, `@ dagger`), and indented lines belong to it.
* **`!` (exclamation mark)** defines a player command (`! take`).
* **`?` and `~`** create `if` / `else` branches, and **`:`** runs an engine instruction (like `: player_take @dagger`).

## Core Philosophy

if-lang can feel quite different from general-purpose programming languages, because it focuses on a few deliberate principles:

* **Text adventures first:** if-lang is purpose-built for interactive fiction rather than trying to be a general-purpose language. Its syntax favors storytelling and clean, readable scenes.
* **Plain-text state on disk:** Persistent game variables (`$`) are saved directly in readable `.if` files on disk. You don't have to write custom save/load serialization code, and you can inspect or edit saved state with any text editor. (When you need throwaway values for a single turn, `&` temporary variables stay in memory.)
* **Symbol-driven and translatable:** if-lang relies on short punctuation prefixes (`@`, `!`, `?`, `~`, `:`, `$`) instead of English-heavy keywords, and supports localized system messages (`i18n/`) so creators anywhere can write in their own language.

## Where Your Game Can Run

You write your story once in `.if` files, and the if-lang toolchain can run or compile it for multiple platforms:

* **Terminal CLI** (`./if` or `./if-cli`) for classic text-only play or single encrypted executables.
* **Web Server & WebAssembly (WASM)** for browser play with clickable choices, canvas graphics, music, and sound effects.
* **Multiplayer MUD** (`./if --mud-server`) so multiple players can explore rooms, chat, and trade items together in real time.
* **Retro & Native Compilers** (`--zcode`, `--glulx`, `--c`) to export standalone `.z5`/`.z8`, `.ulx`, or portable ANSI C89 programs.

## How to Use This Documentation

* **New to if-lang?** Start with the **[Tutorial]({{< ref "docs/tutorial/_index.md" >}})** to build a complete escape-room game in seven short chapters.
* **Need a quick reminder?** Keep the **[Quick Reference]({{< ref "docs/quick-reference.md" >}})** open while you write.
* **Looking up a specific feature?** Browse the **Reference** pages in the sidebar (starting with **[Installation]({{< ref "docs/reference/installation.md" >}})** and **[Basic Syntax]({{< ref "docs/reference/basic-syntax.md" >}})**).
* **Ready to share your game?** Check the **[Deployment Guides]({{< ref "docs/deployment/_index.md" >}})** or visit the **[Download]({{< ref "download.md" >}})** page.

## License

if-lang is released under the open-source **Mozilla Public License 2.0 (MPL-2.0)**. You are free to use, modify, and distribute it, including for commercial games. Any modifications to if-lang's own engine source files must remain open source under MPL-2.0, while your `.if` stories and assets remain yours under any license you choose. For the reasoning behind this choice and worked examples, see the blog post [“Why if-lang Uses the Mozilla Public License 2.0 (MPL-2.0)”]({{< ref "blog/why-if-uses-mpl-2/index.md" >}}).
