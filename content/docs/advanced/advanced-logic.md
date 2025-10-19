---
title: Advanced Logic
---
# Advanced Logic

This section covers some advanced logic that you can use in your games.

## Chaining Commands

You can chain multiple commands together in a single line.

```
: get my_variable 1 + set my_variable
```

This will get the value of `my_variable`, add 1 to it, and then set `my_variable` to the new value.

## Stack Manipulation

You can use the stack to perform more complex operations. For example, you can use it to swap the values of two variables.

```
: get var1 get var2 set var1 set var2
```
