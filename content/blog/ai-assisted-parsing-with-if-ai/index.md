---
title: "AI-Assisted Parsing: Giving Your Game a Forgiving Second Chance"
date: 2026-12-16T09:30:00+01:00
draft: false
description: "How IF adds optional, fail-open AI command resolution through a tiny sidecar app (`if-ai`), keeping your game deterministic, private, and free from vendor lock-in."
---

Classic text adventure parsers are fast, predictable, and easy to test. They also have one timeless frustration. A player types `grab the glowing lantern` while the game expects `take lamp`. Or a player writes `offer the merchant 3 apples for 50 gold` while the game expects `sell 3 apple for 50` on the merchant object. Aliases and synonyms help, and every author should add the obvious ones, but players will always invent phrasings nobody anticipated.

Handing the whole game to a large language model would be a worse trade. Pure LLM games hallucinate objects that do not exist, accidentally skip puzzles, cost money on every turn, break when an online API changes, and resist reliable saving and testing. IF takes a middle road instead: keep the deterministic parser in charge, and use AI strictly as a forgiving translator.

## Suggest, never execute

When AI assistance is enabled, the model never writes story text and never changes game state. The entire job is translation. A player types `offer the merchant 3 apples for 50 gold`, and IF gathers a short catalog containing only the commands and objects reachable right now, entries like `!look`, `@lamp!take`, or a merchant sale command with its number and object placeholders. That catalog, together with the player's sentence, goes to a small helper program called `if-ai`. The helper asks whatever AI provider has been configured and replies with one clean command line, `@merchant!sell 3 apple for 50`, or with nothing at all when no available command fits. IF then verifies that the merchant and the sale command really exist in this turn's allowlist, checks every number range and object reference, and executes the result through the normal engine. The model suggests. The engine decides.

That division of labor quietly prevents the usual AI headaches. Assistance fails open: when `if-ai` is not installed, when the connection is down, when an API key is missing, or when a model times out, nothing crashes and the game simply behaves like an ordinary IF game with its regular unknown-command message. Hidden objects, items inside closed containers, and disabled branches never enter the catalog, and even a guessed hidden target is rejected by the engine. Meta commands such as `quit`, `save`, `load`, and `restart`, along with debug commands and password commands, stay outside AI handling entirely. Helpful prompts stay intact too, because ambiguity questions and multiple-choice menus are handled by the deterministic engine without calling a model at all.

## A sidecar instead of a baked-in brain

Baking OpenAI, Anthropic, or Ollama code directly into the engine would have tied every game to whichever providers happened to be fashionable that year. Instead, all AI communication lives in a tiny standalone helper that sits beside the game executable:

```text
my-game/
├── if-cli          (or if-server / if-mud-server)
├── if-ai           (small helper binary, auto-discovered)
├── ai.if           (personal AI settings and provider config)
└── data/           (game files, zero keys, zero URLs)
    └── ai/
        └── prompt.if   (optional story-specific hints)
```

Think of `if-ai` as a plug-in adapter. API keys and provider URLs live in `ai.if`, outside the game data, so a game can be zipped up or encrypted with `if-encrypt` without any risk of leaking personal credentials. A game also outlives AI vendors, because a changed API or a preference for a free local model only requires editing `ai.if` or replacing `if-ai`, while the story files never need to be touched. The helper itself is a single zero-dependency binary speaking plain text over standard input and output, and a custom script can even take its place.

AI assistance is off by default, and once `if-ai` is present, authors choose how adventurous to be. In `off` mode, the normal deterministic parser runs alone and no model is ever called, which suits classic play, offline testing, and zero latency. The recommended `fallback` mode runs the normal parser first and calls AI only when understanding fails, so everyday commands like `n`, `look`, and `take lamp` stay fast while natural phrasing still finds a home. The experimental `always` mode lets AI interpret every turn first, still bypassing `quit` and `save` and still falling back to the normal parser on failure. Authors can also expose the choice inside the game itself, because the `: ai` script word switches modes in any style the story likes, and `$$_ai_mode` reports the current setting:

```text
! ai off
    : ai "off"
    AI assistance turned off.

! ai on
    : ai "fallback"
    AI assistance enabled (current mode: $$_ai_mode .. ).
```

When `if-ai` is absent, `$$_ai_mode` safely stays `"off"` no matter what a script tries to set. One optional line in `data/config.if` lets players see what the AI picked, by echoing the resolved command, and that gentle transparency teaches the game's real vocabulary while making any rare misinterpretation obvious at a glance.

## Five minutes of setup

Setup means placing `if-ai` beside the game executable and writing an `ai.if` file next to it. Inside that file, a simple naming rule keeps responsibilities separate: keys starting with an underscore, such as `_mode` and `_timeout`, are read by the IF host, while plain keys such as `provider`, `url`, `model`, and `api_key_env` belong to `if-ai` and stay invisible to game scripts. A local Ollama setup needs no API key at all and keeps play private, offline, and free of per-turn cost:

```text
' Host settings
$ _mode "fallback"
$ _timeout 8000

' Local Ollama
$ provider "openai"
$ url "http://127.0.0.1:11434/v1/chat/completions"
$ model "llama3.2"
```

Cloud providers work just as easily. OpenRouter, OpenAI, Anthropic, and Replicate all fit the same configuration shape, with `if-ai` carrying built-in drivers for Anthropic's Claude Messages API and Replicate's Predictions API, and an `api_key_env` setting pointing at an environment variable keeps secrets out of files:

```text
$ _mode "fallback"
$ _timeout 5000

' Example: OpenRouter (works with Gemini, Claude, GPT, Llama, etc.)
$ provider "openai"
$ url "https://openrouter.ai/api/v1/chat/completions"
$ model "google/gemini-2.5-flash"
$ api_key_env "OPENROUTER_API_KEY"
```

For a different flavor of speed, decision models such as TypeSafe's Jev, reached through OpenRouter's Decisions API or TypeSafe's own endpoint, skip word by word generation entirely. A decision model picks directly from the allowed choices in a fraction of a second and attaches a calibrated confidence score, and IF declines to guess whenever confidence falls below the configured threshold. Simple commands like `@lamp!take` resolve in a single fast call, while commands with placeholders, such as amounts or target objects, trigger one automatic follow-up pass to extract those values:

```text
$ _mode "fallback"
$ _timeout 3000

$ provider "decisions"
$ url "https://openrouter.ai/api/v1/decisions"
$ model "typesafe/jev-1.13"
$ api_key_env "OPENROUTER_API_KEY"
$ min_confidence 0.70
```

A quick terminal check confirms that a configuration is valid before a game ever launches. Running `./if-ai --check --config ./ai.if` prints `ok (...)` when the config and API key are valid, without spending any tokens, and explains clearly what is missing when they are not.

Prompt tuning follows the same separation of concerns, split into a story layer and a model layer so authors and players never tread on each other. Story hints belong in `data/ai/prompt.if`, where an author can add world specific context such as genre conventions or special verbs, in plain lines much like the text of any other `.if` file. Instructions about how a particular model prefers to be talked to belong in `ai.if`, where a custom system prompt can be written as a multi-line block, which is especially handy for tiny local models that respond best to very short instructions.

## Where AI assistance belongs

Native IF applications that can run a helper program gain AI resolution automatically, covering the terminal CLI in both ordinary and embedded forms, the single-player web server, and the multiplayer MUD server with its built-in concurrency limits keeping many players responsive at once. Standalone browser and retro exports such as WASM, JavaScript, C, Z-code, and Glulx cannot spawn helper programs, so those builds stay pure, self-contained, deterministic games, and the `: ai` word safely does nothing there. That is the goal in one line: forgiving natural language play when an author wants it, and rock-solid classic IF everywhere else.
