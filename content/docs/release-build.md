---
title: Release Build
weight: 90
---

# Release Build

You can bundle your game data directly into the executable for distribution. This prevents players from easily reading or modifying your game files and simplifies distribution (single binary).


## 1. Automated Build (Recommended)

The easiest way to build the release binary is using the provided helper script:

```bash
./cli-embedded.sh
```

This script will:
1. Compile and run the `if-encrypt` tool.
2. Encrypt your `if/data` directory into `if/pkg/engine/assets.blob`.
3. Build the game engine with the `-tags embedded` flag.
4. Output the final binary `if-cli-embedded` to the project root.

You can then run the game immediately:

```bash
./if-cli-embedded
```

## 2. Manual Build Process

If you prefer to build manually or need to customize the steps:

### Encrypt your Data
First, create an encrypted blob of your `data` directory using the `if-encrypt` tool.

1. Build the tool:
   ```bash
   go build -C if/cmd/if-encrypt -o ../../../if-encrypt
   ```

2. Run the tool to generate `assets.blob`. **Important**: The output file MUST be placed in `if/pkg/engine/assets.blob` for the embedding to work.

   ```bash
   ./if-encrypt -input if/data -output if/pkg/engine/assets.blob
   ```

### Build with Embedding
To build your game with the embedded data, add the `-tags embedded` flag to your `go build` command.

```bash
go build -C if -tags embedded -o ../if-cli-embedded ./cmd/if-cli
```

## How it works

- The `if-encrypt` tool zips your `data` directory and encrypts it using AES-GCM.
- The encryption key is derived from the `GlobalSalt` constant in `if/pkg/engine/config.go`.
- The `-tags embedded` flag activates a special file in the engine that embeds `assets.blob` into the binary.
- When the game starts, it detects the embedded data, decrypts it in memory, and mounts it as a virtual read-only filesystem.
- Save files will still be written to the local disk (in the `save/` directory) as usual.

> [!WARNING]
> **Security Note**: The default encryption uses a hardcoded salt (`GlobalSalt` in `if/pkg/engine/config.go`). This provides obfuscation against casual inspection but is not secure against reverse engineering. For better security, you should change this salt value to something unique before releasing your game.

