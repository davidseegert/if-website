---
title: "Write Once, Play Everywhere!"
date: 2026-12-21T13:30:00+01:00
draft: false
description: "How one folder of plain-text .if files becomes a terminal game, a browser app, a retro story file, a native executable, or a shared online world."
---

You start with a small folder and a plain idea. A room, a lamp, a locked door, and a few lines of story. In IF that whole game lives in readable text files. You can open them in any editor, change a sentence, and play again.

Then comes the natural question. Can other people play it?

Maybe they live in a terminal. Maybe they only have a browser. Maybe they are attached to an old Infocom interpreter, or they want to click a link on a phone, or they want to wander into the same room as a friend and argue about who gets the lamp.

The nice answer is that you do not need to rewrite the story for each of them. IF has a whole family of targets, and they all start from the same `.if` project.

## Two ways to bring a story to life

The first way is the interpreter. The regular `if` program reads your room files, object files, commands, and scripts while the game runs. Edit a room and the next turn sees the change. This is how the command line version works, and it is also how the web server, the WebAssembly build, and the multiplayer server work. The Go engine sits in the middle and talks to a different host for output, input, saves, and files.

The second way is compilation. For platforms that should not carry the Go engine around, IF reads the whole project once and turns it into something else. The front end parses all those rooms and objects into a shared intermediate representation, or IR for short. It is a structured picture of your game: rooms, objects, commands, variables, loops, choices, callbacks, and all the little pieces your story is made of. Several backends then walk that same picture and produce a target.

One backend writes ANSI C. Another writes ES5 JavaScript. Another writes a standalone PHP web backend. Two more write classic interactive fiction story files for the Z-Machine and Glulx. The backends are different, but they are looking at the same story. That shared front end is also where a lot of consistency comes from. Compiled targets resolve words and object references at compile time, which lets the compiler warn about typos before a player ever sees them.

There is a conformance suite full of small games and odd edge cases. Every backend runs those same fixtures, so a parser rule that works in the terminal has to behave the same way in C, JavaScript, PHP, Z-code, and Glulx. That sounds dry until you remember what it protects: your puzzle should not suddenly change its mind because you exported it to a different machine.

With that out of the way, let us walk through the doors.

## The command line and the encrypted suitcase

The plain CLI target is the home base. It runs your folder as it is, prints to the terminal, and saves state in ordinary files. It is the fastest way to write and test, because there is no build step between you and the next room.

You can also build a single native executable that carries an encrypted copy of your game inside it. The story files are packed into an AES-256-GCM archive and baked into the binary, so players get one file to run and cannot casually open a text editor to read the ending. It is not a lock on a vault, and it does not pretend to be one, but it keeps spoilers out of sight and makes distribution wonderfully boring. Send the executable, tell someone to run it, done.

Good for: desktop distribution, offline play, fast authoring, and terminal lovers who like their fiction with a blinking cursor.

## The web server that hosts the room

The single-player web server wraps the engine in a small HTTP server and gives you a browser page with a terminal, clickable choices, canvas images, background music, and sound effects. Your `.if` files stay on the server, and so do the save files. Because the page is just HTML, CSS, and JavaScript talking to a few JSON endpoints, you can replace the built-in interface with your own layout.

This is the target for the interactive visual novel side of IF. You can show a painted scene, play a loop, let the player click a choice button, and keep the whole thing inside one cozy server. Since the engine is running on the server, the game keeps the full Go runtime and its dynamic memory, which is handy for larger or less predictable stories.

Good for: hosted games, custom interfaces, multimedia experiments, and anything where you want the server to keep the books.

## WebAssembly: the whole engine in a browser tab

WebAssembly takes the Go engine and your encrypted game data and turns them into a `.wasm` file. Add the small HTML shell and a pinch of JavaScript glue, and the adventure runs completely inside the browser. There is no backend to host. Put the folder on GitHub Pages, Netlify, or any static web server, and players can click a link and start playing.

Saves go to the browser's `localStorage`, named slots and all. The browser shell understands the same canvas, image, music, and sound tags as the web server, so a multimedia game can still be a static site. It is a very satisfying trick: a full engine and a full story sitting in a web page, with nobody home on the server side.

Good for: itch.io pages, static sites, game jams, and sharing a game with someone who should not have to install anything.

## ES5 JavaScript: the story that travels as a script

The JavaScript compiler takes a different route from WebAssembly. Instead of putting the Go engine in the browser, it translates your story into a single standalone ES5 JavaScript file wrapped in a UMD header. That file has zero external dependencies. It can run in a browser, including old WebViews and pages opened through `file://`, in Node.js, and in embedded JavaScript engines like QuickJS, Duktape, or Rhino.

You can ask it for an HTML player that uses the same browser shell as the other web targets, or bundle the script straight into one HTML file. For non-browser hosts, the generated file exposes a small `IFGame` interface. The host hands it a function for output, maybe a function for choices, and a place to save and load JSON. That makes it a neat fit for weird little environments, bot frameworks, text editors, or anything with a JavaScript engine and a dream.

Saves go to `localStorage` in the browser or to callbacks provided by the host. The language inside is still your `.if` game, with the same rooms, parser, timers, and floats.

Good for: single-file browser games, offline HTML, Node.js experiments, and embedding a story inside another JavaScript program.

## PHP: hosting on any regular web space

Most affordable web hosting plans, the same kind used for a WordPress blog or a small personal site, already come with PHP and let you upload files over FTP or a control panel, but do not let you run your own background server program. The PHP backend (`if --php`) is made for those hosts. It turns your story into two plain files: `game.php` and `index.html`. Drop them into a folder on your web space and people can start playing right away.

In single-player mode, each visitor gets their own save folder on the server linked to a small session ID in browser `localStorage`, with no login screen and no cookies. Compile with `--mud` instead and the exact same two files work as a multiplayer MUD, with player accounts, chat, whispers, trading, and shared world state stored as readable `.if` files in `save/_world/`.

Good for: standard web hosting plans, keeping your story files on the server, and hosting a solo game or a multiplayer MUD with a simple file upload.

## ANSI C89: a story that compiles almost anywhere

The C backend writes one self-contained ANSI C89 source file. It needs only the C standard library and the math library, which means you can hand it to GCC, Clang, MSVC, TCC, or some ancient compiler running under an emulator, and get a small native executable out the other side. No Go runtime, no JavaScript engine, no interpreter to install.

This is the target for people who enjoy the phrase "it runs on my calculator" and mean it. The generated C supports the puzzle language, the parser, loops, choices, callbacks, floating-point numbers, UTF-8 text, and save files in a simple local format. Because it is C89, the compile step is also a great way to reach retro machines, embedded boards, or operating systems that have a C compiler and not much else.

The tradeoffs are honest and visible. The compiled single-player targets use fixed-size pools for some runtime storage, and mobile or web multimedia tags are stripped because a terminal has no canvas to show. If your game stays within those bounds, the result is tiny and fast.

Good for: native executables on unusual platforms, retro hardware, small downloads, and anyone who likes source code that outlives operating systems.

## Z-Machine: visiting Infocom's old neighborhood

The Z-Machine is the virtual machine Infocom built for text adventures like *Zork*. IF can compile your game directly into a standard `.z5` or `.z8` story file, with no Inform 6 or ZILF toolchain involved. The result runs in Frotz, Gargoyle, Spatterlight, Parchment, and a long list of other interpreters.

A `.z5` file is limited to 256 KB, while `.z8` allows 512 KB, and the compiler can pick automatically or fall back when a story grows past the smaller cap. Both versions keep some classic constraints: integers are 16-bit, there are no native floating-point numbers, and text uses ZSCII plus a Unicode translation table with room for 97 extra characters. In exchange you get the widest retro compatibility in interactive fiction and interpreter-native saves that show up in the classic save prompt.

This is the target for a traditional text adventure that should feel at home in an old interpreter or a browser-based Z-code player. It is also just plain fun that a language from 2026 can shake hands with a machine from 1979.

Good for: retro interpreters, text-only stories, archive-friendly distribution, and going "look, it runs in Frotz."

## Glulx: more room, more letters, more numbers

Glulx is the modern 32-bit cousin of the Z-Machine. It was designed to lift the old size and number limits, and IF compiles straight to standard Glulx 3.1.2 `.ulx` story files. The output runs in Glulxe, Git, Gargoyle, Spatterlight, and web interpreters like Quixe.

Where Z-code counts memory in tens of kilobytes and integers on one hand, Glulx offers a 32-bit address space, 32-bit integers, 32-bit floating-point math, and full Unicode through Glk. Saves map to the interpreter's native save prompt, and the story file can hold a much larger adventure than a `.z5` or `.z8` comfortably can.

If your game has big text, translated prose, decimals, or just a lot of rooms and objects, Glulx is usually the comfortable choice. It still lives in the classic interpreter world, so players can open it in the tools they already use.

Good for: large or text-heavy stories, Unicode-heavy writing, floating-point puzzles, and modern IF interpreters.

## The MUD server: when the room has other people in it

Every target so far is a single-player experience. The multiplayer MUD server takes the same `.if` world and turns it into a shared online place. Players log in, walk into the same rooms, see each other, talk, emote, whisper, and trade items. The server keeps per-user state files, handles accounts, and broadcasts events in real time.

There is a terminal client for playing over HTTP and a web client for browser visitors. Authors can use the `mud_*` script words for chat and account actions, and the regular parser still handles all the room commands. Rooms can also react to who is present, which opens the door to shared puzzles and social spaces.

The compiled C, JavaScript, Z-code, and Glulx targets are single-player only, and the compiler will warn if a story calls MUD words there (while PHP supports both single-player and `--mud` builds). That is not a bug so much as a boundary: a single story file sitting on a retro interpreter does not have a room full of other players to whisper to.

Good for: online multiplayer adventures, shared worlds, roleplay spaces, and games where half the fun is talking to other people.

## Same story, different costume

The targets share a language, but they do not wear the same clothes.

Terminal, C, Z-code, and Glulx builds strip the web multimedia tags such as `<# image ... #>` and `<# play_music ... #>`, so the same story still reads cleanly when there is no canvas or speaker. Saves are local files, browser storage, server files, or interpreter prompts depending on where the game runs. Z-Machine has its 16-bit integers and character table, Glulx has 32-bit numbers and floats, and JavaScript and C have their own sensible limits. The [Target Compatibility & Limits]({{< ref "docs/deployment/compatibility.md" >}}) guide lays out the exact details.

That variety is a feature. You do not have to choose one target forever. Start the game in the CLI while you are still figuring out the parser and the plot. Build a browser version with music for sharing, or drop a PHP build onto shared hosting. Export a `.z8` or `.ulx` file for the retro crowd. Transpile to C when you want a small executable for a machine that deserves one. Or open the MUD server and invite everyone into the same castle at once.

You wrote the story once. It can still arrive in a dozen different rooms, each with its own door and its own way of saying welcome.
