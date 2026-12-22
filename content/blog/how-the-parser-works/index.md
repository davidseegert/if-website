---
title: "How the Parser Works"
date: 2026-12-13T12:00:00+01:00
draft: false
description: "From `take lamp` to `@lamp!take`: a tour of the runtime parser that turns player input into an object command."
---

When a player types `take lamp`, IF does not simply search the source for the word `take` and run the first command it finds. It builds a small model of the sentence, works out which object the player means, works out which command on that object applies, scores the candidates, and only then runs the winner.

That pipeline is what we mean when we say **the parser** in this article. The `.if` source has already been read, and the room, its objects, and their commands are already known. The runtime parser’s job is to connect one sentence to one definition. In the example above, it connects `take lamp` to something we can write as `@lamp!take`: the `take` command defined on the `lamp` object.

This is the parser that makes IF feel conversational. It is also the parser that has to be careful when several interpretations are possible.

## Step one: turn the sentence into tokens

Everything starts with `tokenizePlayerInput`. The input is lowercased and split into tokens. This is not a naïve split on spaces. The tokenizer has a few rules:

Punctuation outside quotes (`,`, `!`, `?`, `;`, `:`, and a `.` that is not part of a decimal number) acts as a separator. A period inside `3.14` does not split the number. Quoted strings stay together as one token, including spaces. Apostrophes inside words, as in `captain's`, are preserved.

So:

```text
Take the lamp!
```

becomes the tokens `take`, `the`, `lamp`. The exclamation mark disappears as a separator. The quoted input:

```text
say "hello there"
```

becomes `say` and `"hello there"`, two tokens, with the quote preserved so the parser knows the second one was quoted.

An empty input has its own path: if the game defines an `_message_empty_input` handler, that message runs instead of the normal parser.

## Step two: rewrite words before matching

The raw tokens are not necessarily the words the parser compares. IF supports **phrase aliases** and **split aliases**, and both are applied to the whole input before object or command matching begins.

A phrase alias replaces a contiguous sequence of words. For example, a game could map `pick up` to `take`. Phrase aliases are applied longest-first, so a longer phrase wins over a shorter one that overlaps it. Quoted tokens are left alone.

A split alias handles constructions where a phrase is separated by other words, most famously German separable verbs. A rule such as `mach _ auf` can rewrite the relevant first and last words into a single canonical form while leaving the words in between in place.

After the phrase pass, individual words are compared through `getAlias`, which maps a word to its canonical form. That means a command written as `! take` and an input word `grab` can meet in the middle if `grab` is an alias for `take`.

There is one more input-level concept: **ignore words**. A project can define a file of words that should not count as meaningful input, articles and filler words such as `the`, `a`, or `please`. The presence of that file changes the matching rules. Without it, the parser is a bag-of-words matcher and extra words are allowed. With it, a command match must leave behind only ignored words; otherwise the match is rejected.

That is why the same game can accept both of these:

```text
take lamp
take the lamp
```

In the first case there are no leftovers. In the second, `the` is either ignored or the command fails in strict mode. The parser is not guessing; the project has told it which words carry no meaning.

## Step three: find the object

The first real search is for objects. `parseInputAbstraction` collects the objects that are currently accessible: objects in the room, objects that have been moved into the room, and global objects where appropriate. If none of those produce a match, it also checks the player’s inventory. Location state matters. An object that exists in the source but is currently inside a closed container should not be a candidate for `take lamp` unless the game’s location rules make it reachable.

Conditional definitions matter here too. When the room and its objects are loaded for matching, `?` conditions are evaluated. A command or object inside a branch that is currently false is not part of the candidate set. The parser is not considering every definition that was ever written; it is considering the definitions that are active right now.

Each candidate object has a set of names. The first header line supplies the primary name and its mandatory words; commas add optional words; consecutive headers add more alternatives; underscores in a header are treated as spaces when the word lists are built. A two-word object such as `@ brass lamp` requires both `brass` and `lamp` to appear for that alternative to match.

Object matching is bag-of-words. Order does not matter, and the words do not have to be adjacent. For each alternative, every mandatory word must be present somewhere in the input. The object then earns a score:

```text
10
+ one point per mandatory word
+ five points for every optional word that is present
- one point for every optional word that is missing
```

Exact matches are tracked separately. A word that matches the object name exactly is worth more than a word that only matches through an alias. The object’s total score is combined with that exact-match count, and the alternative with the best total wins.

The parser also removes the words that the object consumed from the input. This is called the **word pool**. If `lamp` is the object, then `lamp` is marked as used before command matching starts. That prevents a command pattern such as `! take lamp` from being satisfied by the same `lamp` that already identified the object. If the player really wants a command that mentions `lamp`, they have to type it twice, which is exactly the sort of ambiguity the pool is designed to expose.

For `take lamp`, the object search is straightforward. `lamp` is a mandatory name of the `lamp` object, so the object matches with a base score of 11, and the word pool becomes `take` plus an empty slot where `lamp` used to be.

## Step four: match commands on the object

Once an object is a candidate, the parser looks at the commands defined on that object. This is where `@lamp!take` comes from. The source might look like this:

```text
@ lamp
    A brass lamp.

    ! take
        You take the lamp.
```

A command header such as `! take` becomes a pattern of words: `take`. The parser matches those words against the pooled input, not against the original sentence. Every word in the command pattern must be present in the pool, and every matching word is consumed. Matching is still bag-of-words: `take lamp` and `lamp take` can both match a `! take` command on the lamp, provided the object words have been consumed appropriately.

Exact matches are preferred over alias matches. The parser also records whether the matched command words appeared in the same order as the command pattern; that becomes a small tie-breaking bonus.

The object’s command score is:

```text
(command pattern length + 1 + object score) * 64
+ (command exact matches + object exact matches) * 2
+ in-order bonus
```

The `64` multiplier is what makes specificity matter. A command with more words in its pattern beats a shorter command that also happens to match. The exact-match and in-order terms are tie-breakers; they refine the choice once pattern length is taken into account. The object score is included because a better object match should produce a better overall command match.

If the object has no matching command, the parser walks up to the object’s parent and tries again. That is how shared behavior works: a `! take` defined on a base object can be inherited by everything that declares that base as its parent.

### Placeholders

Command patterns can contain placeholders. These are written in angle brackets with a type and a name, such as:

```text
! give <object$item> to <object$target>
! say <text$message>
! wait <number$turns>
```

The parser handles them in two passes. In the first pass it matches ordinary words and the `<number$...>`, `<word$...>`, and `<object$...>` placeholders. An object placeholder runs the same accessible-object scoring used for a directly named object and consumes the matching words. A number placeholder accepts a numeric token. A word placeholder accepts any remaining word.

The `<text$...>` placeholder is handled in a second pass, after everything else has been matched. It consumes the remaining tokens and stores them as a quoted string. This is what allows a command like `say hello there` to capture `hello there` as one message instead of trying to interpret each word as part of the command.

Each placeholder stores its captured value in a command variable. The command body can then read it as `$item`, `$target`, `$message`, and so on.

Commands with placeholders are treated specially during the final fallback: a global placeholder command is generic and noun-shaped, so the parser gives the player’s current focus a chance before falling through to it.

## Step five: choose the winner

Now the parser has candidates with scores. The winner is not simply the first match it found; it is the best-scoring match.

The order of the search is important. Object commands get the first chance, using the objects that matched the input. Only when no object command wins do room commands get scored, and global commands are considered after that. If nothing at all matches, the parser falls back to bare-object examination, focus, and the configured failure messages.

Within the object stage, every matching object command is compared. If two different objects have the same top score, the parser does not silently pick one. It raises an ambiguity: it sets `&_objects` to the competing object names, sets `&_command` to the command that matched, and runs `_message_ambiguous`. The game author can then ask the player which object they meant.

If a single object has multiple equally good commands, the stable sort keeps the earlier definition. Room commands and global commands are also best-score wins, with the earliest definition breaking ties.

The room and global stages use a simpler score because there is no object to add:

```text
(command pattern length * 64)
+ exact matches * 2
+ in-order bonus
```

A two-word room command such as `! pull lever` therefore beats a one-word command that also matches, unless the shorter command has enough exactness or order advantages to overcome the difference. This is the parser’s way of preferring the most specific description of what the player did.

For our example, `take lamp` never needs the room or global stages. The lamp object matches, its `! take` command matches the pooled `take`, and `@lamp!take` wins.

## Step six: execute the command

Once a winner is chosen, the parser does not just call a function. It prepares the same execution context that every other command uses.

`SetScriptContext(roomName, objectName)` records which room and object the command belongs to. That is what makes `@lamp` available inside the command body and what lets the command refer to its own object. `SetCommandVariables` installs the captured placeholder values as `$name` variables. The parser pushes the source file and line onto the diagnostic parse stack, runs the `_before_known_command` callback, interprets the command body, clears any loop signal, runs the `_after_known_command` callback, and finally clears the command variables.

The command body itself is ordinary IF: text, script lines, conditionals, loops, choices, and variable definitions. The parser’s work ends where the interpreter begins.

## When nothing matches

A good parser is defined as much by its fallbacks as by its successes.

If the input names an accessible object but no command matches, the parser does not immediately say “I don’t understand.” Once command matching has failed, it checks whether the input was *only* an object reference. If so, it prints that object’s description by running the object body, the block under `@lamp` before any `!` commands. Typing just `lamp` is therefore a valid way to examine the lamp.

If the player previously referred to an object and then types a command without naming it again, the parser can use the remembered **focus** as a late fallback. The focus is deliberately a fallback: an explicitly named object, a room command, or a specific global command gets its chance first. The focus is also dropped if the object is no longer accessible.

If the player named an object and used an unrecognized verb, the parser can run `_message_cant_do_that`, passing the object and the leftover command words. If a known object-command word appears without an object, it can run `_message_missing_object`; if it appears with words that do not name any known object, it can run `_message_object_not_found`. And if nothing at all fits, `_message_unknown_command` is the final fallback.

These messages are not hard-coded prose. They are part of the project, which means a game can phrase its failures in its own voice, or replace them with hints, jokes, or in-world responses.

## Why the parser feels forgiving

The parser is a bag-of-words matcher at heart. It does not require a rigid `verb noun` grammar, and it does not require the player to remember the exact order of a command pattern. That is why `take lamp`, `lamp take`, and `take the lamp` can all reach the same place, and why a game can accept natural variations without defining every one of them.

The strictness is opt-in. An ignore file turns the loose bag-of-words behavior into a stricter leftover check. Object word pooling stops the same word from doing double duty. Scoring prefers longer, more specific command patterns. Ambiguity detection refuses to guess when two objects fit equally well. And conditional definitions mean the candidate set changes as the game state changes.

That combination is the heart of the runtime parser: tokenize the sentence, normalize its words, find the objects it mentions, match commands against what is left, score the candidates, and execute the best one. The result is the small piece of magic that turns `take lamp` into `@lamp!take`.
