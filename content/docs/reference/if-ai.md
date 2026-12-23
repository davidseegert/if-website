---
title: IF-AI
weight: 186
keywords:
  - if-ai
  - sidecar
  - openai
  - openrouter
  - ollama
  - anthropic
  - replicate
  - jev
  - decisions
  - ai.if
---

# `if-ai` Reference Sidecar

If you want natural-language command matching without writing your own companion program, **`if-ai`** is the ready-to-use sidecar. It is a small, zero-dependency Go binary implementing the [AI Integration]({{< ref "docs/reference/ai-integration.md" >}}) Protocol v1. Placed next to a native `if` host (`if-cli`, `if-server`, `if-mud-server`), it connects to local models or cloud APIs including Ollama, OpenRouter, OpenAI, Anthropic, Replicate, and Jev / Decision endpoints. You configure your provider once in an `ai.if` file outside `data/`, keeping credentials separate from your game files.

## Building & Checking

```bash
go build -C if-ai -o if-ai .
./if-ai/if-ai --version
./if-ai/if-ai --check --config ./if-ai/ai.if
```

Place the `if-ai` binary and `ai.if` next to your `if` executable (never inside `data/`).

**CLI flags:**

```text
if-ai [--protocol 1] [--timeout 5000] [--config ./ai.if]
if-ai --check [--config ./ai.if]
if-ai --version
```

- `--protocol`: defaults to `1`; exits `2` with a `stderr` message if unsupported.
- `--timeout`: upstream HTTP deadline in milliseconds (defaults to `5000`).
- `--config`: optional path to `ai.if` (default lookup: `IF_AI_CONFIG` → `./ai.if` → `<exe-dir>/ai.if` → `~/.config/if/ai.if`).
- `--check`: validates config and credentials without sending an LLM request.
- `--version`: prints `if-ai` version and supported protocol, then exits `0`.

## `ai.if` Sidecar Options

Inside `ai.if`, host keys start with `_` (`_mode`, `_timeout`, `_bin`, `_max_concurrent` — see [AI Integration]({{< ref "docs/reference/ai-integration.md" >}})), while `if-ai` keys omit `_`:

| `ai.if` Key | Env Override | Default | Description |
| :--- | :--- | :--- | :--- |
| `provider` | `IF_AI_PROVIDER` | `"openai"` | `"openai"`, `"anthropic"`, `"replicate"`, or `"decisions"` |
| `url` | `IF_AI_URL` | *(per provider)* | Provider HTTP endpoint URL |
| `model` | `IF_AI_MODEL` | *(required except replicate)* | Model identifier/slug |
| `api_key_env` | `IF_AI_API_KEY_ENV` | *(none)* | Environment variable name holding the API key (recommended; takes precedence over `api_key`) |
| `api_key` | `IF_AI_API_KEY` | *(none)* | Direct inline API key (optional; not required for `localhost`/`127.0.0.1`) |
| `temperature` | — | `0` | Sampling temperature |
| `max_tokens` | — | `1024` | Max completion tokens (headroom for reasoning models) |
| `reasoning_effort` | `IF_AI_REASONING_EFFORT` | *(unset)* | Optional reasoning level (`"minimal"`, `"low"`, `"medium"`, `"high"`) for reasoning models |
| `min_confidence` | `IF_AI_MIN_CONFIDENCE` | `0.70` | Minimum calibrated probability (`0..1`) for `"decisions"` provider |
| `anthropic_version` | — | `"2023-06-01"` | `anthropic-version` header for `"anthropic"` |
| `site_url` | — | *(unset)* | Optional `HTTP-Referer` header (OpenRouter) |
| `app_name` | — | *(unset)* | Optional `X-Title` header (OpenRouter) |
| `system_prompt` | `IF_AI_SYSTEM_PROMPT` | *(built-in)* | Overrides built-in system instructions (supports multi-line blocks) |

## Provider Configurations

### 1. `openai` — Ollama, llama.cpp, OpenRouter, OpenAI, Groq

Works with any OpenAI-compatible `/v1/chat/completions` endpoint.

**Local Ollama (no API key required):**
```text
$ _mode "fallback"
$ _timeout 8000

$ provider "openai"
$ url "http://127.0.0.1:11434/v1/chat/completions"
$ model "llama3.2"
```

**OpenRouter (including reasoning models):**
```text
$ _mode "fallback"
$ _timeout 10000

$ provider "openai"
$ url "https://openrouter.ai/api/v1/chat/completions"
$ model "meta/muse-spark-1.3-contributor"
$ api_key_env "OPENROUTER_API_KEY"
$ reasoning_effort "low"
$ max_tokens 1024
```

### 2. `anthropic` — Claude Messages API

```text
$ _mode "fallback"
$ _timeout 5000

$ provider "anthropic"
$ url "https://api.anthropic.com/v1/messages"
$ model "claude-haiku-4-5-20251001"
$ api_key_env "ANTHROPIC_API_KEY"
```

### 3. `replicate` — Replicate Predictions API

Uses `Prefer: wait` with automatic polling fallback within `--timeout`:

```text
$ _mode "fallback"
$ _timeout 10000

$ provider "replicate"
$ url "https://api.replicate.com/v1/models/meta/meta-llama-3-8b-instruct/predictions"
$ api_key_env "REPLICATE_API_TOKEN"
```

### 4. `decisions` — Jev & OpenRouter Decisions API

Uses discriminative decision models (`typesafe/jev-1.13`, `google/gemini-decision`, `liquid/d1.2`, etc.) via OpenRouter (`/api/alpha/decisions`) or TypeSafe's official Jev endpoint:

```text
$ _mode "fallback"
$ _timeout 3000

$ provider "decisions"
$ url "https://openrouter.ai/api/alpha/decisions"
$ model "typesafe/jev-1.13"
$ api_key_env "OPENROUTER_API_KEY"
$ min_confidence 0.70
```

- **Pass 1 (`choice`, auto-chunked):** splits catalogs larger than 254 entries into batched `choice` questions in a single HTTP request (enriched with `# @obj (aliases)` hints) plus `NONE`, rejecting answers below `min_confidence`. Parameterless commands (`!look`, `@lamp!take`) finish in **1 call**.
- **Pass 2 (only if placeholders exist):** resolves `<number>`, `<float>`, `<word>`, and `<object>` placeholders via batched `choice` questions over candidate tokens / reachable `@objects` and fills the `.if` template.

## Customizing the System Prompt (`system_prompt`)

`ai.if` supports multi-line `$ key` blocks—including `|` verbatim lines—so you can tune the system prompt for a specific model right inside `ai.if`:

```text
$ system_prompt
    | You are a strict command resolver for an interactive fiction game.
    | Map PLAYER INPUT to exactly ONE matching entry from CATALOG, or NONE.
    | Reply with ONLY that single command line.
```

- **`|` lines** preserve exact leading spaces, blank lines (`|`), and literal `'`.
- **Plain indented lines** (without `|`) strip `'` comments and join lines with `\n`.
- **Prompt layering:** `$ system_prompt` in `ai.if` overrides `if-ai`'s built-in system instructions (model-specific), while `data/ai/prompt.if` appends story-specific hints on top (author-specific). Player input is always isolated in the `user` message.
