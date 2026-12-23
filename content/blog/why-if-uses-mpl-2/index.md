---
title: "Why IF Uses the Mozilla Public License 2.0 (MPL-2.0): Your Game Is Yours, the Engine Stays Open"
date: 2026-12-18T22:01:00+01:00
draft: false
description: "Why IF uses MPL-2.0: your game can be sold under your terms, while distributed changes to the engine files stay open source."
---

Every license is really an answer to a simple question: where does the line fall between what is shared and what belongs to the person who made it? For IF, that question matters more than it might for most software, because an IF project is two things at once. There is the engine, a piece of machinery that many people have built and can all keep building. And there is the game, a work of writing and design that belongs to its author in a much more personal sense. The license has to protect both without confusing one for the other.

The short version can be said in one sentence: your game is yours, and the engine stays open. Your stories, writing, art, and assets are yours to license however you please, including selling your game commercially. What you cannot do is take the engine's source files, change them, and hand out the changed engine as a closed product. If you distribute modified engine files, those files stay under the [Mozilla Public License 2.0](https://www.mozilla.org/en-US/MPL/2.0/) and their source stays available to the people who receive them. You may still charge for your game and for support. The license does not object to making money. It objects to enclosing the machinery everyone shares.

## A compromise invented in a hurry

This bargain comes from Netscape in 1998. Microsoft was giving Internet Explorer away and bundling it with Windows, so Netscape answered by announcing on January 22 that it would open source its browser, even though no license had been chosen yet. By March 31 the cleaned up code was public under a new license drafted by Netscape lawyer Mitchell Baker, and the Mozilla project was born.

Netscape needed a license that existing choices did not offer. A permissive license would have let anyone fold the community's improvements into a closed product. The GPL would have made it painful for companies to build proprietary products on the code. So the MPL drew a finer line: covered files stay open, including changes to them, while separate files and the products built around them belong to their owners. MPL 2.0 polished that idea in 2012, but the heart of it never changed.

## What that means when you make a game

That boundary matters because it lines up with how an IF project is already organized. The engine lives in its own source files, and your game lives in separate `.if` files beside your writing and assets. Writing a story with IF means using the engine, not modifying it, so the MPL has nothing to say about your story. You can give the game away, sell it, or keep its source private forever. You can share plain `.if` files, or ship a standalone executable with the game encrypted inside, as the [CLI deployment guide]({{< ref "docs/deployment/cli.md" >}}) describes. Encryption hides your story from curious players, and that is entirely your decision. It does not turn the engine proprietary, because the engine inside the binary is still IF under its license, with its source available as below.

The one case where the license asks more of you is also the rarest one for most authors: changing the engine itself. If you improve a parser file for your game and ship a binary built on it, you may still charge for the game and the binary, but the engine files you changed stay MPL-2.0, and your recipients must be able to get their source. Your story and assets stay yours. Think of it this way: the improvements you make to the shared machinery remain shared, and everything you built for your game remains your own.

## Publishing your game, correctly

For the great majority of authors, who write `.if` files and never touch the engine source, publishing correctly comes down to one small courtesy: tell your players where the engine came from. Include a brief notice with your release stating that the game was made with IF, that the IF engine is open source under MPL-2.0, and where people can obtain the engine source. If you used the engine unmodified, linking the upstream repository is enough. If you did change engine files, link to your own published fork instead, so recipients can get the modified source. That notice is not a claim on your game. Your story and assets keep whatever license you choose, and it helps to say so in the same breath, so nobody mistakes the engine notice for a license over your work.

A notice like this covers most situations:

```text
Made with IF (https://if-lang.org).
The IF engine is open source under the Mozilla Public License 2.0.
Engine source: https://github.com/davidseegert/if-lang

This game, its text, and its assets are copyright <your name>
and licensed under <your terms>.
```

Where you put it depends on how players receive the game. For a download, a `NOTICE` or `README` file beside the executable or `.if` files is the natural place, and a credits or help screen inside the game reaches players who only open the binary. For a web release, put the same words on the page that hosts the game or in an in-game credits section, since browser players never see a download folder. A store page description works too, and many authors will include the notice in two of these places without thinking twice. You do not need to register anything, pay anyone, or publish your `.if` source for any of this. And in the rare case that you pass along the engine source itself, just leave the license files that ship with it in place.

## Relax about the fine print

License texts often read like warnings, and the MPL is no exception. The practical reality for an author publishing a game is much calmer. A finished game remains the author's game, full stop. A forgotten credit line does not transfer ownership of a story, does not force source files into the open, and does not interrupt sales. It is a small publishing detail, on the same level as a typo in the credits, and it has a small fix: add the notice to the download, the store page, or the in-game credits in the next update. Copies already downloaded by players simply stay as they are. New downloads get the corrected release. An outdated engine link has the same remedy. Update the link, re-upload the files, and a publishing detail that took a minute to fix is finished.

That calm outcome is the realistic worst case for an ordinary author: a polite message pointing out a missing or misplaced notice, followed by the simple fix itself. No fee arrives with such a message, and no registration or permission step stands in front of a finished game at any point. The MPL comes from a belief in free software, the idea that tools grow better when people can read them, use them, and improve them. Keeping the engine open protects future authors and future games. Energy belongs on the story, the puzzles, and the players. A couple of credit lines next to the game, and the fine print can happily fade into the background.

## Why this license, for this engine

A permissive license would treat the engine as a gift with no strings, and someone could improve IF, close the result, and leave authors stranded between an open engine falling behind and a closed one they have no rights in. The GPL would err the other way, landing its questions on authors: games ship as a single binary or browser build where story and runtime travel together, and many writers would worry, reasonably, that their own work was being pulled under the GPL along with it. MPL-2.0 avoids both traps. It is a well known license, used by Firefox and LibreOffice, and it claims only the files it covers. The engine remains open, and your game remains yours.

That is the promise at the heart of the choice. Your work will never be claimed by the tool you used to make it, and the machinery itself can never be taken away and closed. So build your world, sell it if you wish, keep its secrets encrypted if you wish, and add a small notice telling players where the engine came from. Then the bargain holds for the next author too.

---

*This is a plain language summary, not legal advice. The exact rules live in the [license text](https://www.mozilla.org/en-US/MPL/2.0/), Mozilla's [FAQ](https://www.mozilla.org/en-US/MPL/2.0/FAQ/) answers most practical questions, and the [License section]({{< ref "docs/_index.md" >}}) of the documentation states IF's own position in a few lines.*
