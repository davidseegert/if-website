---
title: Download
---

# Download & Install

Every link below always points to the **latest release** via GitHub's permanent `/releases/latest/download/` URLs. Each `if-lang` archive includes the unified `if-lang` binary plus all standalone executables (`if-cli`, `if-server`, `if-mud-server`, `if-mud-client`, `if-encrypt`, `if-lsp`, `if-zcode`, `if-glulx`, `if-c`, `if-js`).

## Most Popular (`if-lang`)

Choose the archive for your operating system and CPU:

| Platform | Download (Latest) | What it's for |
| :--- | :--- | :--- |
| **macOS (Apple Silicon)** | [if-lang-darwin-arm64.tar.gz](https://github.com/davidseegert/if-lang/releases/latest/download/if-lang-darwin-arm64.tar.gz) | Macs with M1, M2, M3, or M4 chips (2020+) |
| **macOS (Intel)** | [if-lang-darwin-amd64.tar.gz](https://github.com/davidseegert/if-lang/releases/latest/download/if-lang-darwin-amd64.tar.gz) | Older Intel-based Macs |
| **Windows (64-bit)** | [if-lang-windows-amd64.zip](https://github.com/davidseegert/if-lang/releases/latest/download/if-lang-windows-amd64.zip) | Standard 64-bit Windows PCs (Intel / AMD) |
| **Windows (ARM64)** | [if-lang-windows-arm64.zip](https://github.com/davidseegert/if-lang/releases/latest/download/if-lang-windows-arm64.zip) | Snapdragon / ARM Windows laptops & tablets |
| **Linux (64-bit x86)** | [if-lang-linux-amd64.tar.gz](https://github.com/davidseegert/if-lang/releases/latest/download/if-lang-linux-amd64.tar.gz) | Standard 64-bit Linux desktops, laptops & servers |
| **Linux (ARM64)** | [if-lang-linux-arm64.tar.gz](https://github.com/davidseegert/if-lang/releases/latest/download/if-lang-linux-arm64.tar.gz) | Raspberry Pi 4 / 5, Apple Silicon Linux VMs & ARM cloud servers |

Checksums: [SHA256SUMS.txt](https://github.com/davidseegert/if-lang/releases/latest/download/SHA256SUMS.txt) · All versions & release notes: [GitHub Releases](https://github.com/davidseegert/if-lang/releases)

### Quick Verify

Unzip the archive, open a terminal in that folder, and run:

```bash
./if-lang --version
./if-lang --help
```

*(On macOS, if Gatekeeper blocks an unsigned binary, run `xattr -dr com.apple.quarantine .` inside the extracted folder.)*

## Editor Extensions & Companion Tools

| Tool | Download / Install | What it's for |
| :--- | :--- | :--- |
| **VS Code Extension (`if-vscode`)** | [interactive-fiction-syntax.vsix](https://github.com/davidseegert/if-vscode/releases/latest/download/interactive-fiction-syntax.vsix) | `.vsix` — syntax highlighting, snippets, room graph, and LSP client. Requires a separate `if-lsp` or `if-lang` install on `PATH` |
| **Zed Extension (`if-zed`)** | [github.com/davidseegert/if-zed](https://github.com/davidseegert/if-zed) | Tree-sitter syntax highlighting, `if-lsp` support, symbol outline, and `.iftest` runnables (install via `zed: install dev extension`) |
| **Agent / LLM Skills (`if-skills`)** | [github.com/davidseegert/if-skills](https://github.com/davidseegert/if-skills) | Authoring & contributor skills for AI coding assistants |

### Optional AI Intent Resolver (`if-ai`)

Stateless zero-dependency companion binary for natural-language fallback in `if-cli`, `if-server`, and `if-mud-server` (see [if-ai docs]({{< ref "docs/reference/if-ai.md" >}})):

| Platform | Download (Latest) |
| :--- | :--- |
| **macOS (Apple Silicon / Intel)** | [darwin-arm64](https://github.com/davidseegert/if-ai/releases/latest/download/if-ai-darwin-arm64.tar.gz) · [darwin-amd64](https://github.com/davidseegert/if-ai/releases/latest/download/if-ai-darwin-amd64.tar.gz) |
| **Windows (64-bit / ARM64)** | [windows-amd64](https://github.com/davidseegert/if-ai/releases/latest/download/if-ai-windows-amd64.zip) · [windows-arm64](https://github.com/davidseegert/if-ai/releases/latest/download/if-ai-windows-arm64.zip) |
| **Linux (64-bit / ARM64)** | [linux-amd64](https://github.com/davidseegert/if-ai/releases/latest/download/if-ai-linux-amd64.tar.gz) · [linux-arm64](https://github.com/davidseegert/if-ai/releases/latest/download/if-ai-linux-arm64.tar.gz) |

Checksums: [SHA256SUMS.txt](https://github.com/davidseegert/if-ai/releases/latest/download/SHA256SUMS.txt) · All 18 platforms: [if-ai Releases](https://github.com/davidseegert/if-ai/releases)

## Additional Platforms (BSD, Single-Board, 32-bit & Niche Linux)

Prebuilt community targets (cross-compiled with `CGO_ENABLED=0`; verified via build, not booted in CI):

### BSD & Single-Board Computers

| Platform | `if-lang` (Latest) | `if-ai` (Latest) | What it's for |
| :--- | :--- | :--- | :--- |
| **FreeBSD (64-bit)** | [if-lang-freebsd-amd64.tar.gz](https://github.com/davidseegert/if-lang/releases/latest/download/if-lang-freebsd-amd64.tar.gz) | [if-ai-freebsd-amd64.tar.gz](https://github.com/davidseegert/if-ai/releases/latest/download/if-ai-freebsd-amd64.tar.gz) | FreeBSD desktops & MUD hosting servers |
| **FreeBSD (ARM64)** | [if-lang-freebsd-arm64.tar.gz](https://github.com/davidseegert/if-lang/releases/latest/download/if-lang-freebsd-arm64.tar.gz) | [if-ai-freebsd-arm64.tar.gz](https://github.com/davidseegert/if-ai/releases/latest/download/if-ai-freebsd-arm64.tar.gz) | FreeBSD on ARM64 hardware |
| **Linux (ARMv7 32-bit)** | [if-lang-linux-armv7.tar.gz](https://github.com/davidseegert/if-lang/releases/latest/download/if-lang-linux-armv7.tar.gz) | [if-ai-linux-armv7.tar.gz](https://github.com/davidseegert/if-ai/releases/latest/download/if-ai-linux-armv7.tar.gz) | 32-bit Raspberry Pi 2 / 3 & older ARM boards |
| **Linux (RISC-V 64-bit)** | [if-lang-linux-riscv64.tar.gz](https://github.com/davidseegert/if-lang/releases/latest/download/if-lang-linux-riscv64.tar.gz) | [if-ai-linux-riscv64.tar.gz](https://github.com/davidseegert/if-ai/releases/latest/download/if-ai-linux-riscv64.tar.gz) | RISC-V single-board computers & workstations |

### 32-bit x86, Other BSDs & Specialized Linux

| Platform | `if-lang` (Latest) | `if-ai` (Latest) | What it's for |
| :--- | :--- | :--- | :--- |
| **Linux (32-bit x86)** | [if-lang-linux-386.tar.gz](https://github.com/davidseegert/if-lang/releases/latest/download/if-lang-linux-386.tar.gz) | [if-ai-linux-386.tar.gz](https://github.com/davidseegert/if-ai/releases/latest/download/if-ai-linux-386.tar.gz) | Older 32-bit Linux PCs & VMs |
| **Windows (32-bit x86)** | [if-lang-windows-386.zip](https://github.com/davidseegert/if-lang/releases/latest/download/if-lang-windows-386.zip) | [if-ai-windows-386.zip](https://github.com/davidseegert/if-ai/releases/latest/download/if-ai-windows-386.zip) | Legacy 32-bit Windows systems |
| **OpenBSD (64-bit)** | [if-lang-openbsd-amd64.tar.gz](https://github.com/davidseegert/if-lang/releases/latest/download/if-lang-openbsd-amd64.tar.gz) | [if-ai-openbsd-amd64.tar.gz](https://github.com/davidseegert/if-ai/releases/latest/download/if-ai-openbsd-amd64.tar.gz) | OpenBSD servers (tied to Go's supported OpenBSD release) |
| **NetBSD (64-bit)** | [if-lang-netbsd-amd64.tar.gz](https://github.com/davidseegert/if-lang/releases/latest/download/if-lang-netbsd-amd64.tar.gz) | [if-ai-netbsd-amd64.tar.gz](https://github.com/davidseegert/if-ai/releases/latest/download/if-ai-netbsd-amd64.tar.gz) | NetBSD systems |
| **Linux (PowerPC64 LE)** | [if-lang-linux-ppc64le.tar.gz](https://github.com/davidseegert/if-lang/releases/latest/download/if-lang-linux-ppc64le.tar.gz) | [if-ai-linux-ppc64le.tar.gz](https://github.com/davidseegert/if-ai/releases/latest/download/if-ai-linux-ppc64le.tar.gz) | OpenPOWER workstations & servers |
| **Linux (IBM Z / s390x)** | [if-lang-linux-s390x.tar.gz](https://github.com/davidseegert/if-lang/releases/latest/download/if-lang-linux-s390x.tar.gz) | [if-ai-linux-s390x.tar.gz](https://github.com/davidseegert/if-ai/releases/latest/download/if-ai-linux-s390x.tar.gz) | IBM Z / LinuxONE mainframes |
| **Linux (LoongArch64)** | [if-lang-linux-loong64.tar.gz](https://github.com/davidseegert/if-lang/releases/latest/download/if-lang-linux-loong64.tar.gz) | [if-ai-linux-loong64.tar.gz](https://github.com/davidseegert/if-ai/releases/latest/download/if-ai-linux-loong64.tar.gz) | Loongson 64-bit Linux machines |
| **Linux (MIPS64)** | [if-lang-linux-mips64.tar.gz](https://github.com/davidseegert/if-lang/releases/latest/download/if-lang-linux-mips64.tar.gz) | [if-ai-linux-mips64.tar.gz](https://github.com/davidseegert/if-ai/releases/latest/download/if-ai-linux-mips64.tar.gz) | MIPS64 embedded / network devices |

> **Looking for mobile, browser, or retro computers?**
> You don't need a native Go binary for those — every archive above includes `if-js` (browser/mobile), `if-zcode` & `if-glulx` (retro computers & iOS/Android IF players like Frotz), and `if-c` (portable ANSI C89 for virtually any C compiler).

## Build from Source

Requires **Go ≥ 1.23** (standard library only — zero external dependencies):

```bash
git clone https://github.com/davidseegert/if-lang.git
cd if-lang
go build -tags dev -o if-lang ./cmd/if-lang
./if-lang --version
```

## Next Steps

* **[Getting Started Tutorial]({{< ref "docs/tutorial/getting-started.md" >}})**: Build your first escape-room game step by step.
* **[Installation Reference]({{< ref "docs/reference/installation.md" >}})**: Detailed setup notes and VS Code / Zed integration.
* **[Deployment Guides]({{< ref "docs/deployment/_index.md" >}})**: Export your game for terminal, browser (Web Server / WASM / ES5 JS), Z-Machine, Glulx, C89, or multiplayer MUD.
