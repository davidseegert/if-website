---
title: "CLI & Encryption"
weight: 10
description: "Distribute your game as a classic terminal application, with options to encrypt and embed game assets."
---

# CLI & Asset Encryption

Distributing your game as a Command Line Interface (CLI) application provides a classic retro feel. The IF engine supports both uncompiled source play and compiled, encrypted standalone executables.

---

## 1. Standard CLI Build
In standard mode, players run the engine, which reads uncompiled `.if` files from a local directory (usually named `data/`). This is best for development or open-source games.

### Build Instructions
```bash
# Navigate to the project root and compile the CLI interpreter
go build -o if-cli ./if/cmd/if-cli
```

### Running the Game
```bash
# Run the game by specifying the game folder
./if-cli -game=data
```

---

## 2. Release Build (Embedded & Encrypted)
For release distribution, you can encrypt your game scripts and embed them directly inside the Go binary. This creates a **single standalone executable** that protects your source code and is easy for players to run.

### The Easy Way: Automated Build
We provide a helper script to build a release binary automatically:
```bash
./cli-embedded.sh
```
This script automatically:
1. Compiles the encryptor tool (`if-encrypt`).
2. Encrypts your `data/` folder into an `assets.blob` file.
3. Compiles the engine using the `-tags embedded` build tag.
4. Outputs the single binary as `if/if-cli-embedded`.

### Manual Build Steps
If you want to run the pipeline manually, follow these commands:

1. **Build the Encryptor**:
   ```bash
   go build -o if-encrypt ./if/cmd/if-encrypt
   ```

2. **Encrypt Game Data**:
   Encrypt the files into a single bundle. **Important**: The output must be written to `if/pkg/engine/assets.blob` so Go's embedding tool can find it.
   ```bash
   ./if-encrypt -input if/data -output if/pkg/engine/assets.blob
   ```

3. **Build the Engine with Embedded Assets**:
   ```bash
   go build -tags embedded -o if-cli-embedded ./if/cmd/if-cli
   ```

---

## 3. How Encryption Works
The encryption utility uses **AES-256-GCM** to encrypt all files in your game directory into a single zip-like archive. 

The encryption key is derived using SHA-256 from a salt value called `GlobalSalt`.

{{< alert type="warning" >}}
**Security Warning**: The default salt is hardcoded in `if/pkg/engine/config.go` as `GlobalSalt`.

To prevent reverse engineering by players, you should change the value of `GlobalSalt` in `if/pkg/engine/config.go` to a unique, secret string before building your commercial game binaries!
{{< /alert >}}
