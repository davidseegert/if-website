---
title: if-lang — A Language for Interactive Fiction
---

{{< stage image="img/stage-1.png" >}}

# Create Worlds with Words

*if-lang* is a programming language for writing text adventures and interactive fiction.

<div class="button-group">
{{< button-primary url="/download/" >}}
    Download
{{< /button-primary >}}
{{< button-primary url="/docs/tutorial/getting-started/" variant="light" >}}
    Start Your Adventure
{{< /button-primary >}}
</div>


{{< /stage >}}


{{< section >}}

# What *if-lang* Looks Like

The syntax is designed to be fast to type and easy to read. Regular text gets printed. Objects are declared with `@` and commands are defined with `!`.

~~~
' data/rooms/entrance.if
You are standing in front of a door.

@ door
    ! examine
        A large wooden door.

    ! open
        ? player_has @key
            You open the door with the key you found and step into a hallway.
            : goto #hallway
        ~
            The door is locked. You need a key to open it.
~~~

<div class="button-group">
{{< button-primary url="/playground/" >}}
    Try it in the Playground
{{< /button-primary >}}
{{< button-primary url="/docs/" variant="light" >}}
    Read the documentation
{{< /button-primary >}}
</div>

{{< /section >}}

{{< section >}}

# Why Choose *if-lang?*

if-lang is designed to make writing text-based games simple and enjoyable—even if you have never written code before.

{{< cards >}}
    {{< card >}}
        **Free and Open Source**
        ![Open Source](/img/icons/open-source.svg)
        Released under the Mozilla Public License 2.0 (MPL-2.0). Free for personal and commercial games.
        [Learn more]({{< ref "docs/_index.md" >}})
    {{< /card >}}
    {{< card >}}
        **Easy to Learn**
        ![Easy to Learn](/img/icons/learn.svg)
        if-lang's line-based syntax is designed to be fast to write and easy to read.
        Get started within minutes.
        [Learn more]({{< ref "docs/tutorial/getting-started.md" >}})
    {{< /card >}}
    {{< card >}}
        **Play Anywhere**
        ![Play Anywhere](/img/icons/cross-platform.svg)
        Run your story in the terminal, in a browser, on retro Z-Machine/Glulx players, or as a multiplayer MUD.
        [Learn more]({{< ref "docs/deployment/mud.md" >}})
    {{< /card >}}
{{< /cards >}}

{{< /section >}}

{{< section >}}
# Play Wherever You Want

Run your game in any browser, on retro Z-Machine players, or compile down to C to build for nearly any device.

![](img/compile.jpg)

{{< /section >}}

{{< section >}}

# AI Native

**Never fight with the parser again.** Let an AI agent [playtest and debug your game](/blog/testing-games-with-agents/) turn by turn, or use [AI-assisted parsing](/blog/ai-assisted-parsing-with-if-ai/) to let LLMs and decision models translate natural language into the commands your game already understands. The model only suggests a command from the list available this turn, and the engine verifies and runs it, so your game stays deterministic, private, and fully in your control.

{{< ai-logos >}}

{{< ai-parser-demo >}}

{{< button-primary url="/docs/reference/if-ai/" >}}
    Read the IF-AI docs
{{< /button-primary >}}

{{< /section >}}

{{< section >}}

# Latest Articles

{{< latest-articles >}}

{{< button-primary url="/blog/" variant="light" >}}
    Read the Blog
{{< /button-primary >}}

{{< /section >}}

{{< section >}}

# Demos

Play complete interactive fiction games built with if-lang, right in your browser.

{{< featured-demos >}}

{{< button-primary url="/demos/" variant="light" >}}
    See more demos
{{< /button-primary >}}

{{< /section >}}
