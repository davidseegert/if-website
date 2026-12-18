---
title: "Testing Your Text Adventure with AI Agents"
date: 2026-12-16T09:00:00+01:00
draft: false
description: "How one-shot sessions and playtest logs (`--session`, `--cmd`, `--log misses`) let coding agents like Claude play your game blind and uncover missing verbs, awkward phrasing, and dead ends."
---

Writing an interactive fiction game has a built-in blind spot: **you already know the exact words that work.**

When you test your own story, your fingers naturally type `take brass key` or `examine portrait` because you just wrote those commands five minutes ago. A real player does not have your notes. They type `grab key`, `pick up the shiny key`, `look behind painting`, or `kick lamp`, and hit a wall of *"I don't understand that."*

Finding friends to playtest every revision is slow. Fortunately, modern coding agents like **Claude Code**, **Gemini CLI**, or **Codex** make surprisingly effective blind playtesters, as long as your game engine gives them a clean way to play one turn at a time and leaves behind a clear log of what went wrong. That is exactly what IF's one-shot sessions and session logging were built for.

## One turn at a time, like an agent thinks

Most coding agents are built around running a command, reading its output, and deciding what to run next. Interactive terminal programs that stay open and wait for keyboard input are awkward for them to drive reliably. IF solves this with named one-shot sessions. Instead of keeping a game window open, each command runs a single turn, saves your progress to disk, prints what happened, and exits cleanly:

```bash
# 1. Start a fresh playthrough (prints the opening scene and saves state)
./if --session claude1 --reset

# 2. Send turns one by one (automatically resumes where the last turn left off)
./if --session claude1 --cmd "look"
./if --session claude1 --cmd "take lamp"
./if --session claude1 --cmd "talk elder"
```

Because the active save file stores the entire game state, including open multiple-choice menus, the agent can answer dialogs the exact same way, simply by sending `1` as the next command. Every turn is a plain, predictable shell command. No terminal emulation, no stuck processes, and multiple playtesters can run in parallel by using different session names, such as `claude1`, `explorer`, or `speedrun`.

Watching an agent play is interesting, but having a structured report afterwards is what actually makes the game better. In development builds, adding `--log` records every turn into a log file next to the game data, and session logging works independently of `--debug`, so playtesters play the real game without cheat commands enabled. Three modes cover the different questions a playtest can answer. The default `full` mode records the opening text, room changes, inputs, responses, and parser miss markers, which suits reading a complete playthrough like a transcript. The `misses` mode skips every successful turn and keeps only the failures, which makes it ideal for finding missing synonyms, verbs, and unimplemented scenery. The `inputs` mode keeps just room headers and player commands, handy when a compact walkthrough or replay script is enough. Combined with `--session`, every `--cmd` turn appends to a single session log file, such as `log/claude1.log`.

## The short log that tells the whole story

A 150-turn playtest transcript is long to read, and most turns worked fine, so there is little reason to reread `look` and `north` forty times. With `--log misses`, the log becomes a focused punch list of the moments a player hit a wall. Each failure carries the name of the message that handled it, and each name tells a slightly different story about what went wrong: `_message_unknown_command` means the verb or phrase was not recognized at all, `_message_cant_do_that` means the player named a real object but tried an action it does not support, `_message_object_not_found` often means the player used a known verb on scenery mentioned in the prose, `_message_missing_object` means a verb arrived without its object, and `_message_ambiguous` means two objects tied and the game had to ask which one was meant.

After a full playthrough, a session log might look like this:

```text
[turn 3]  #_main   | > kick lamp        | _message_cant_do_that (cmd=kick obj=lamp)
[turn 7]  #hallway | > look behind rug  | _message_object_not_found (cmd=look obj=behind rug)
[turn 12] #cellar  | > grab lantern     | _message_unknown_command
[turn 19] #cellar  | > take key         | _message_ambiguous (cmd=take objects=red key, blue key)
```

Four lines, and the fixes suggest themselves. Players try to interact with the rug mentioned in the hallway description, so perhaps the room needs a `@rug` object. Players call the lamp a lantern and use grab instead of take, so an alias in `aliases.if` would help. And two keys in the cellar collide on `take key`, which means the room text should distinguish them more clearly.

## Playing blind, on purpose

The single most important rule when testing with an AI agent is to keep it blind. An agent that reads your room files first will spoil itself and type your exact commands, just like you do. Instead, give the agent a clear boundary and a player persona. A prompt like this one, adapted to the game at hand, works well in Claude Code or any similar coding agent:

```text
Playtest my interactive fiction game in ./data without reading any files inside data/.
Treat yourself as a real player discovering the story for the first time.

Start a fresh session with:
  ./if --session claude_test --reset --log misses

Then play turn by turn using:
  ./if --session claude_test --log misses --cmd "<your command>"

Play for up to 60 turns. Try natural phrasing, examine scenery mentioned in room
descriptions, experiment with puzzles, and note anywhere you feel stuck, confused,
or surprised by a missing command.

When you finish, summarize:
1. Where you got stuck or confused.
2. Commands or synonyms you expected to work.
3. Any bugs, broken descriptions, or pacing issues.
```

For a full transcript instead of just failures, for example to check story tone and pacing, swap `--log misses` for `--log full`. A `--log-name` flag keeps different runs neatly labeled in `log/` whenever several playtests accumulate.

The rhythm that emerges is a simple loop that scales nicely. An agent plays blind with `--session play1 --reset --log misses`, the resulting log shows exactly where real phrasing ran into missing implementation, and those discoveries become edits to aliases, scenery, and room text. Whenever a playtest uncovers a genuine puzzle bug or an important command sequence, turning it into a permanent automated test in `test/` and running `./if --test` keeps the fix safe forever. And for live players who might benefit from natural language understanding while playing a finished game, the companion article on [AI-assisted parsing with `if-ai`]({{< ref "blog/ai-assisted-parsing-with-if-ai/index.md" >}}) takes the story further.
