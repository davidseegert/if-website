---
title: Aliases
---
# Aliases

Aliases are used to define synonyms for commands and objects.

## Global Aliases

Global aliases are defined in the `data/alias.if` file. All words written directly under each other are counting as aliases for each other. You can format the document by using leading whitespaces. All aliases defined in the document are used as synonyms for all commands and objects in the room.

Example for `alias.if`:

```
n
north

s
south

phone
    cellphone
    smartphone
```

## Local Aliases

You can define local aliases by defining multiple objects or commands under each other

```
@ phone
@ smartphone
@ cellphone
    ! call
    ! use
        You are using the cellphone for a call.
```
