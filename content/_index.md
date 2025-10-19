---
title: IF Programming Language
---

{{< stage image="img/stage-1.png" >}}

# Create Worlds with Words

IF is a programming language for text adventures. Unleash your creativity and build immersive, interactive stories with a simple and powerful scripting language. 

{{< button-primary url="/" >}}
    Start Your Adventure
{{< /button-primary >}}


{{< /stage >}}


{{< section >}}

# Why Choose IF?

IF is designed to be the best tool for creating text-based games. Here are a few reasons why you'll love it. 

{{< cards >}}
    {{< card >}}
        **Free and Open Source**
        ![Open Source](/img/icons/open-source.svg)
        Released under the MIT License, you can use IF for personal and commercial projects, for free.
        [Learn more](#)
    {{< /card >}}
    {{< card >}}
        **Easy to Learn**
        ![Open Source](/img/icons/learn.svg)
        IF's syntax is to designed to be fast to write and easy to learn.
        Get started within hours.
        [Learn more](#)
    {{< /card >}}
    {{< card >}}
        **Cross Platform**
        ![Open Source](/img/icons/cross-platform.svg)
        You write and play IF games on Windows, Mac and Linux computers.
        [Learn more](#) 
    {{< /card >}}
{{< /cards >}}

{{< /section >}}

{{< section >}}

# Example
{{< code id="code-example" >}}
You are standing in front of a door.

@ door

    ! examine
        A large wodden door.

    ! open

        ? not has @key
            The door is locked. You can't open it.

        ? has @key
            You're opening the door with the key you found. As you go through the door, you enter a hallway.
            : goto #hallway

{{< /code >}}
{{< /section >}}