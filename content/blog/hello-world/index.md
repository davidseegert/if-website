---
title: "Hello World"
date: 2025-12-19T12:00:00+01:00
draft: false
description: "How a love for text adventures, a losing streak against old-school parsers, and a spare-time Go project turned into if, an interactive fiction engine built for the fun of making games."
---

## The Idea of Liking Text Adventures

I have always loved the idea of text adventures. On paper, they seem like the most accessible kind of game to make. You do not need graphics, sound effects, music, or 3D modeling. All you need is words.

For a long time, though, playing them never really clicked with me. Every time I tried, I ended up fighting the parser and losing. That changed when I stumbled into a MUD, an online multiplayer text adventure. Playing alongside other people who could point me in the right direction made all the difference. Once the friction faded, I realized a good text adventure can be even more immersive than a modern AAA game. Just like reading a book or playing Dungeons & Dragons, your own head does all the rendering.

Ever since then, I wanted to build one myself.

## Why I Built IF

When I started looking for tools, I hit a wall. The dedicated interactive fiction languages I found felt a bit obscure to me. On the other hand, using a general-purpose programming language meant building a world model, save-game logic, and everything else from scratch.

To be clear, this is not a criticism of existing interactive fiction languages. It is much more about me being too lazy to sit down and learn them properly. (That said, I still really want to read [Adventure in Prolog](https://amzi.com/AdventureInProlog/advtop.php) one of these days.)

Instead of learning an existing language, I started writing the if interpreter in Go. I designed the syntax purely around how I imagined a text adventure engine should feel, complete with its own quirks, like storing variables in a file so you can inspect them live on disk. I am not claiming it is better or more intuitive than other tools out there. It is simply the tool I built for myself, shaped the way I like to work.


## Development and AI

For about a year, I worked on if in my free time and built the core foundation by hand: rooms, objects, parsing, save games, and the basic mechanics. Then AI came along and accelerated everything.

With AI in the mix, I was able to add MUD mode, build additional backends, and put together initial documentation and demos. I will be honest: I took some shortcuts with AI on the docs and demo games, and I want to go back and improve them by hand. Still, because this is a spare-time project, it simply would not be in its current state without that boost.

Even more exciting is what AI opens up for text adventures themselves. Better parsers can derive player intent and match it to valid commands, which gets especially interesting with decision models like jev. Beyond gameplay, AI can also help authors test their games, track down bugs, suggest missing aliases, and polish the overall experience.

## Early Days

if is still very early in development, and a lot will change over time. There will be bugs, questionable design decisions, and breaking changes down the road.

Even so, I am sharing it now in the hope that a few other people might enjoy using it to build their own games. At the end of the day, this project is not about language implementation best practices. It is about writing games and having fun.

If you have feedback, ideas, bug reports, or anything else to share, I would love to hear from you. Right now, the best way is to [reach out on GitHub](https://github.com/davidseegert/if-lang/issues) or via [email](mailto:david@seegert.org).

Now go and build something awesome!

— David
