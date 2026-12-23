---
title: "CLI & Encryption"
weight: 10
description: "Distribute your game as a classic terminal application, with options to encrypt and embed game assets."
keywords:
  - cli
  - terminal
  - command line
  - encryption
  - encrypt
  - embedded assets
  - single binary
  - standalone executable
  - release build
  - assets
  - distribution
  - protect source
---

# CLI & Asset Encryption

Distributing your game as a Command Line Interface (CLI) app gives players a classic, distraction-free terminal experience with a fast native binary and nothing extra to install. You can choose how tightly to package it: keep your readable `.if` scripts in a folder next to the player binary so players can inspect or mod them, or encrypt and embed your whole story inside a **single standalone executable** so nobody reads spoilers by opening the files.

## 1. Development & Standard CLI

### Unified Dev Binary (`if`)

During development, run the unified binary directly:

```bash
# Run CLI mode
./if -game=data

# Run with developer inspection and verbose logging
./if --debug -game=data
```

### Standalone Production CLI

To build a dedicated player executable without developer tools:

```bash
go build -C if-lang -o if-cli ./cmd/if-cli
./if-lang/if-cli -game=data
```

### Active State Storage

* **Normal play** (`./if` without `--debug`, standalone `if-cli`, and `if-cli-embedded`) keeps active session state in RAM; it does not rewrite `_current.if` on every turn, and the active state is discarded when the process exits.
* **`--debug`** (dev builds) persists the active state to `save/<game>/_current.if` on disk for inspection and debugging.
* **`--cmd`, `--session`, and `--reset`** keep the active/session state file on disk so one-shot and named-session workflows persist between invocations.
* **Explicit `save` / `load` slots** always persist to disk (or browser storage in WASM builds), regardless of how the active state is stored.

## 2. Release Build (Embedded & Encrypted)

For distribution, you can encrypt your game scripts and embed them inside the Go binary. Players receive a single executable they can run immediately.

### The Easy Way: Automated Script

If you are working in the source workspace, run the helper script from the repository root with your game folder:

```bash
./cli-embedded.sh escape-room
```

The game argument may be a project folder containing `data/` or a `data/` folder itself. The script automatically:
1. Compiles the encryptor tool (`if-encrypt`).
2. Encrypts the given game folder into `if-lang/pkg/engine/assets.blob`.
3. Compiles the player binary with `-tags embedded`.
4. Outputs the standalone executable as `if-lang/if-cli-embedded` and restores any previous `assets.blob`.

### Manual Build Steps

If you prefer running each step yourself (for example, with a custom game folder):

1. **Build the Encryptor:**
   ```bash
   go build -C if-lang -o if-encrypt ./cmd/if-encrypt
   ```

2. **Encrypt Game Data:**
   The encrypted archive **must** be written to `if-lang/pkg/engine/assets.blob` so Go's `go:embed` directive finds it:
   ```bash
   ./if-lang/if-encrypt -input path/to/mygame -output if-lang/pkg/engine/assets.blob
   ```

3. **Build the Engine with Embedded Assets:**
   ```bash
   go build -C if-lang -tags embedded -o if-cli-embedded ./cmd/if-cli
   ```
   *(Omitting `-tags dev` ensures developer commands like `_save`, `_load`, `_reset`, and `--debug` logs are stripped from your release binary. The embedded CLI uses the same runtime storage behavior as `if-cli`: active state stays in RAM unless persistent session flags or explicit `save`/`load` are used. See [Build Flags & Release Modes]({{< ref "docs/deployment/build-flags.md" >}}).)*

## 3. How Encryption Works

The encryption utility uses **AES-256-GCM** to encrypt the engine-readable story payload into a single compressed archive. The encryption key is derived via SHA-256 from a salt constant called `GlobalSalt`.

The packager uses an explicit story whitelist. It includes:

- Root files: `config.if`, `variables.if`, `aliases.if`, `ignore.if`, `commands.if`, `words.if`, and `objects.if`
- Folder files: `rooms/**/*.if`, `objects/*.if`, `commands/*.if`, `words/*.if`, `aliases/*.if`, `ignore/*.if`, and `config/*.if`
- Optional AI hints: `ai/prompt.if`

Everything else is excluded, including `server/` browser assets, images, saves, users, logs, tests, build outputs, and hidden metadata files. The web server and WASM packaging steps handle `server/` assets separately because browsers load them directly from the output directory.

{{< alert type="warning" >}}
**Security Warning:** The default salt is defined in `if-lang/pkg/engine/config.go` as `GlobalSalt`.

Before distributing a commercial or spoiler-sensitive binary, change `GlobalSalt` in `if-lang/pkg/engine/config.go` to your own unique, secret string and rebuild both `if-encrypt` and `if-cli-embedded`!
{{< /alert >}}
