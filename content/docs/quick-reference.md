---
title: Quick Reference
---

# Quick Reference

This pages gives you a cheatsheet to look up the most common features of IF. If you want to learn IF, take a look at the tutorial section. If you have a more detailed question, consider reading the reference.


## Syntax Overview

{{< code id="code-syntax-overview">}}
Regular text is getting printent on screen.

* A comment is stated with an asterisk.

There are special characters in IF that can be used to indicate specific things:

# Room
@ Object
! Command
: Executed code
; Executed code, but keeps the stack of the previous execution 
? Conditional "if" statement
~ Conditional "else" statement
\ Linebreak

You you need to print one of the special characters on screen, you can escape it by prefixing it with a backslash, like:
\* \: \; \? \!
{{< /code >}}