---
title: Building from Source
weight: 100
---

# Building from Source

This guide explains how to build the Interactive Fiction engine from source code. Most users should simply download the pre-built binaries, but if you want to modify the engine or build it for a specific platform, this guide is for you.

## Prerequisites

*   **Go**: You need Go 1.21 or later installed. Download it from [golang.org](https://golang.org/).
*   **Git**: Required to clone the repository.
*   **Make** (Optional): Useful for running build scripts.

## 1. Development Build

A development build creates an executable that loads game data from the local `data/` folder on your disk. This is perfect for writing and testing games because you can change your `.if` files and simply restart the game to see changes.

```bash
# Navigate to the project root
cd interactive-fiction

# Build the engine
go build -o ./interactive-fiction
```

To run it:
```bash
./interactive-fiction
```

It will look for a `data/` directory in the current working directory.

## 2. Release Build (Embedded)

A release build embeds all your game data (the `data/` directory) directly into the executable. This creates a single, standalone binary that is easy to share and prevents players from accidentally modifying your game files.

The embedded data is encrypted to provide basic obfuscation.

### Automated Build (Recommended)

Use the provided helper script to build a release binary:

```bash
./cli-embedded.sh
```

This script performs the following steps automatically:
1.  Compiles the encryption tool (`if-encrypt`).
2.  Encrypts your `data/` directory into a binary blob (`assets.blob`).
3.  Builds the engine with the `embedded` tag.
4.  Outputs the final binary as `if-cli-embedded`.

### Manual Build Process

If you need to customize the process, here are the manual steps:

1.  **Build the Encryptor**:
    ```bash
    go build -C if/cmd/if-encrypt -o ../../../if-encrypt
    ```

2.  **Encrypt Data**:
    Run the tool to create the asset blob.
    **Important**: The output must be exactly `if/pkg/engine/assets.blob`.
    ```bash
    ./if-encrypt -input if/data -output if/pkg/engine/assets.blob
    ```

3.  **Build the Engine**:
    Use the `-tags embedded` flag.
    ```bash
    go build -C if -tags embedded -o ../if-cli-embedded ./cmd/if-cli
    ```

### Encryption Configuration

The embedded data is encrypted using AES-GCM. The encryption key is derived from a salt value defined in the code.


{{< alert type="warning" >}}
**Security Note**: The default salt is hardcoded in `if/pkg/engine/config.go` as `GlobalSalt`.

While this prevents casual users from reading your game files, it is **not secure** against determined reverse engineering. If you are releasing a commercial game, you should change the `GlobalSalt` value to something unique before building.
{{< /alert >}}

