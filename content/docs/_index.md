---
title: Introduction
layout: single
---

# Documentation

This guide will walk you through the first steps of creating your own interactive fiction game.

## Installation

First, you need to have Go installed on your system. You can download it from [https://golang.org/](https://golang.org/).

Once you have Go installed, you can build the interactive fiction engine by running the following command in the project root directory:

```bash
go build -o ./interactive-fiction
```

This will create an executable file named `interactive-fiction` in the project root directory.

## Running the game

To start the game, run the following command:

```bash
./interactive-fiction
```


# Introduction

This book is the official documentation for the IF programming language. IF is short for **interactive fiction**, and this documentation contains a tutorial, a user guide, and a reference guide.

Interactive Fiction (IF) is a unique medium. It transports players into worlds made entirely of words, relying on their imagination to paint the scenery. Unlike video games where every pixel is drawn for you, IF asks the player to co-create the experience.

The IF programming language is designed with a single goal: to strip away the complex barriers of traditional coding and let you focus on the writing. We believe that if you can write a story, you can make a game. You don't need to worry about memory management or complex algorithms here.

Consider this documentation your field guide. We've structured it to be read from start to finish, guiding you from your first "Hello World" to your final published masterpiece. And when you need to look up a specific technical detail, the reference pages are always there to help.

> Right now IF is under heavy development and there is no released version yet. If you want, you can download the current development snapshot and play around with it.

## Quick Links
* [GitHub](https://github.com/davidseegert/interactive-fiction)
* Download
  * Windows
  * Mac
  * Linux

---

## What is IF?

**IF** is a **domain-specific language** specifically designed for building your own interactive fiction games. While you can use the engine to create any kind of interactive fiction, there is a heavy focus on developing **classical text adventures**.

This is, what an .if-file looks like:
~~~

* house.if

You are standing inside a small house. There is a chest in one corner of the room.

@ chest
    A wooden chest.
    ? player_has @dagger
        It's empty.
    ? not player_has @dagger
        There is a dagger inside.

@ dagger
    ! take
        ? not player_has @dagger
            : take @dagger
        ~ You've already taken the dagger.

~~~



## Core Philosophy

**What makes IF special?**

The main goal of **IF** is to make creating text adventures as easy as possible. Because of this specific focus, it doesn't matter if you already know other programming languages or not, because IF probabbly is unlike any other programming language you may have encountered.

* **Text-adventures first:** There might be some things, you can't do in IF. That's okay. If you want to do something more complex, there are plenty of other good options out there. If tries to be good at one thing specifically: Creating text-adventures.
* **Everything on disk:** There is no such thing as non persistent storage in IF. Every variable is directly stored on disk. You can inspect edit every game-file and variable value while running the game with nothing but a text editor. Also you don't have to worry about things like data serialization for savegames. 
* **Language independency:** IF should be usable by anyone who wants to create text-adventures. This includes undergraduate students from non-english speaking countries. Because of that IF favoures symbols over keywords and supports translations for things like compiler messages and reserved words.


---

## Getting Started

Right now, games created with the **IF** engine run directly in the **console**. However, other user interfaces, such as a web-based one and basic graphic support, are planned for future versions.

If you are new to the engine, we highly recommend you start with the **tutorial** for getting up and running quickly. The **demo game** created during the tutorial is included with every download of the **IF** engine.

You have two main options for getting the software: you can download the **precompiled binaries** for immediate use, or you can choose to **build the software from scratch** using the source code.

Ready to dive in and create your first text adventure?

## IF is Free
IF is released under the open source MIT license. You can use and modify it however you want, without any restrictions. This includes commercial usage.