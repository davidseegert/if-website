---
title: AI Integration
weight: 185
keywords:
  - ai
  - ai integration
  - sidecar
  - protocol
  - intent resolution
  - custom sidecar
  - ai.if
---

# AI Integration

Players often type phrasing you never thought to add as an alias, yet you do not want an AI model inventing plot twists, making up items, or changing game state directly. if-lang offers optional, fail-open **AI intent resolution** through an external sidecar executable in native Go hosts (`if-cli`, `if-cli-embedded`, `if-server`, `if-mud-server`). The engine never calls an LLM API itself: it sends the player's raw input and a list of currently reachable `.if` commands to the sidecar, checks the single-line reply against that allowlist, and runs the matched command through the normal deterministic engine. For a ready-made sidecar supporting Ollama, OpenRouter, OpenAI, Anthropic, Replicate, and Jev / Decision APIs, see [IF-AI]({{< ref "docs/reference/if-ai.md" >}}). This page covers the host settings and wire protocol for building or configuring a sidecar.

## Folder Layout & Discovery

Keep the sidecar executable and `ai.if` **next to your `if` executable** (outside `data/` so game distributions and `if-encrypt` never bundle user credentials):

```text
app/
├── if-cli            (or if-server / if-mud-server)
├── if-ai             (default sidecar binary name)
├── ai.if             (host + sidecar configuration)
└── data/
    └── ai/
        └── prompt.if (optional story-specific hints)
```

**Discovery order:**
- **`ai.if` config:** `IF_AI_CONFIG` env → `./ai.if` (next to executable) → `./ai.if` (working dir) → `~/.config/if/ai.if`
- **Sidecar binary:** `IF_AI_BIN` env → `_bin` in `ai.if` → `./if-ai` (next to executable) → `if-ai` on `$PATH`

## Host Settings (`ai.if` & Environment)

Inside `ai.if`, keys prefixed with **`_`** are owned by the `if` host (standard across all sidecars). Keys **without `_`** belong to the sidecar and are ignored by `if` and invisible to game scripts.

| `ai.if` Key | Env Override | Default | Description |
| :--- | :--- | :--- | :--- |
| `_mode` | `IF_AI_MODE` | `"off"` | `"off"`, `"fallback"`, or `"always"` |
| `_timeout` | `IF_AI_TIMEOUT` | `5000` | Upstream deadline in milliseconds |
| `_bin` | `IF_AI_BIN` | `if-ai` | Custom sidecar binary path or name |
| `_max_concurrent` | `IF_AI_MAX_CONCURRENT` | `8` | Max concurrent sidecar spawns (web/MUD servers) |

```text
' Host settings in ai.if
$ _mode "fallback"
$ _timeout 5000
' $ _bin "./my-custom-sidecar"
```

## Modes & In-Game Controls

| Mode | Behavior |
| :--- | :--- |
| `off` *(default)* | Deterministic parser only; sidecar is never invoked. |
| `fallback` | Deterministic parser runs first; sidecar runs only on parser failure (`unknown_command`, `cant_do_that`, `object_not_found`, `missing_object`). Never runs on ambiguous objects or pending `>` prompts. |
| `always` | Sidecar runs first instead of the deterministic parser. Meta/debug commands (`quit`, `save`, `load`, `restart`, `reset`) still bypass AI, and any sidecar error or no-match fails open to the deterministic parser. |

**Scripting & game-side files:**
- `: ai "<mode>"` — changes the active mode (`"off"`, `"fallback"`, `"always"`) in game state. No-op when the host has no sidecar configured (and unsupported/no-op on WASM/C/JS/Z-machine/Glulx).
- `$$_ai_mode` / `$_ai_mode` — read-only system variable returning the effective mode (`"off"` whenever no sidecar is attached).
- `data/ai/prompt.if` — optional game-provided instructions passed to the sidecar (`'` comment lines stripped).
- `data/config.if` — `$ _message_ai_resolved "(interpreted as: &_command .. )"` optionally prints the resolved command before executing it.

## Building Your Own Sidecar (Wire Protocol v1)

A sidecar is a **stateless one-shot CLI filter** invoked directly via `argv` (never through a shell):

```text
<sidecar> --protocol 1 --timeout <ms> [--config <path/to/ai.if>]
```

- `--protocol 1`: wire format version. Unsupported versions should write an error to `stderr` and exit `2`.
- `--timeout <ms>`: request deadline in milliseconds. The host kills the process after `timeout + 500 ms`.
- `--config <path>`: resolved path to `ai.if` (omitted if none was found).

### Request Format (`stdin`)

The host writes a UTF-8 `.if`-style request (max `256` KiB) and closes `stdin` (`EOF`):

```text
room: shop
reason: unknown_command
input:
    offer the merchant 3 apples for 50 gold
catalog:
    # @key2 (brass key)
    !look
    @lamp
    @lamp!take
    @merchant!sell <number$amount:1..99> <object$item> for <number$price>
context:
    Focus: @merchant
prompt:
    Prefer in-room objects over global commands.
```

- **Scalar field:** `key: value` (single line).
- **Block field:** `key:` followed by 4-space indented lines (blank line = 4 spaces; readers also accept bare empty lines inside a block).
- **Required blocks:** `input:`, `catalog:`.
- **Optional fields:** `room:`, `reason:`, `context:`, `prompt:`. Unknown fields must be ignored within protocol `1`.
- **Catalog entries:** `!cmd` (room/global), `@obj!cmd` (object command), `@obj` (inspect object), optional `# @obj (aliases)` hints. Hidden/unreachable objects, meta/debug commands, and `<password...>` commands are never included.

### Response Format (`stdout`, `stderr`, Exit Code)

| Exit Code | `stdout` | Host behavior |
| :--- | :--- | :--- |
| `0` | Single-line `.if` command (max `200` chars, not `NONE`) | Validate against turn allowlist + `PlaceholderSpec`, then execute |
| `0` | Empty or `NONE` | No match → run normal fallback path |
| Non-zero | Ignored | Error → log `stderr` (max `4` KiB) in debug mode, fail open |

Recommended non-zero exit codes (diagnostic only): `1` internal error, `2` bad request / unsupported protocol, `3` missing config/credentials, `4` provider error, `5` timeout.

### Minimal Custom Sidecar Example (Shell)

```sh
#!/bin/sh
# Toy sidecar: maps any input mentioning "lantern" to @lamp!take
payload=$(cat)
if printf '%s' "$payload" | grep -qi "lantern"; then
    echo "@lamp!take"
fi
```

Point `ai.if` at it with `$ _bin "./my-sidecar.sh"` and `$ _mode "fallback"`. For the full-featured official sidecar, see [IF-AI]({{< ref "docs/reference/if-ai.md" >}}).
