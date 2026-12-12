# if-website

Hugo documentation and project website for **if-lang** (<https://if-lang.org/>).

## Prerequisites

- [Hugo](https://gohugo.io/)

## Development & Build

```bash
# Start local dev server (http://localhost:1313)
hugo server --disableFastRender

# Build static site into public/
hugo --minify
```

## Directory Structure

```text
├── hugo.toml           # Site configuration and navigation menus
├── content/
│   ├── _index.md       # Landing page
│   ├── blog/           # Blog posts
│   ├── download.md     # Download page
│   └── docs/
│       ├── reference/  # Language, CLI, Z-code, LSP, variables, words docs
│       ├── tutorial/   # Step-by-step getting started guide
│       └── deployment/ # CLI, Server, MUD, WASM, and build flags
├── layouts/            # Hugo templates and shortcodes
└── static/             # CSS, JS, images, and TextMate grammar
```

## Related Repositories

- **Engine & Compiler (`if-lang`)**: <https://github.com/davidseegert/if-lang>
- **VS Code Extension (`if-vscode`)**: <https://github.com/davidseegert/if-vscode>
- **Zed Extension (`if-zed`)**: <https://github.com/davidseegert/if-zed>
- **Agent Skills (`if-skill`)**: <https://github.com/davidseegert/if-skills>
