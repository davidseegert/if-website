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

## Deployment (GitHub Pages)

`.github/workflows/hugo.yaml` builds the site with the pinned Hugo version on every push to `main` and deploys it to GitHub Pages. It is safe to commit while this repo is still private: the build job validates the site, and the deploy job is skipped until the repo is public (or a manual *workflow_dispatch* run with `deploy` checked, on a plan that allows publishing private Pages sites).

One-time launch steps when the project goes public:

1. **Settings → Pages**: source is set to *GitHub Actions* automatically by the workflow (`enablement: true`); set the custom domain to `if-lang.org` there. Do not add `static/CNAME` before this — `if-lang.org` still points at the old Kasserver hosting, and a `CNAME` in the artifact would make Pages claim the domain prematurely.
2. **DNS** (at the registrar/DNS host for `if-lang.org`): remove the Kasserver records, then point the apex at GitHub Pages (`A` records `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`) and `www` as a `CNAME` to `davidseegert.github.io`.
3. Push to `main` (or re-run the workflow); the deploy job publishes to `https://if-lang.org/`, and GitHub provisions HTTPS once DNS resolves to it.

Until step 2, the site is previewable at `https://davidseegert.github.io/if-website/` after a manual deploy — the workflow passes that URL as `--baseURL`, overriding `baseURL` in `hugo.toml` (which stays `https://if-lang.org/` for non-Pages builds).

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

## Docs Search

Search is a vanilla-JS full-text index generated at build time to `search-index.json` (`layouts/index.search.json`, using the custom `Search` output format in `hugo.toml`). The header search bar loads the index lazily and ranks `title`, `keywords`, headings, description, and full page text.

Add search terms and synonyms to a docs page with frontmatter `keywords`:

```yaml
keywords:
  - aliases
  - synonym
  - shorthand
```

## Blog Posts

Each post is a Hugo page bundle in its own folder:

```text
content/blog/my-post/
├── index.md        # frontmatter (title, date, description) + article text
├── featured.jxl    # main image (also .jpg/.png/.webp): shown at the top of the
│                   # article and as the card image on /blog/ and the homepage
└── diagram.png     # any other images, referenced relatively: ![Diagram](diagram.png)
```

The main image must be named `featured` (any image extension). Posts without one render without an image, as before.

## Demos

Playable demos (WASM and direct JavaScript builds) live under `/demos/`:

- Source demo projects live in the sibling `../if-demos/` repository
  ([davidseegert/if-demos](https://github.com/davidseegert/if-demos)).
- `content/demos/_index.md` — `/demos/` overview page.
- `content/demos/<slug>/index.md` — demo metadata page bundle (`title`, `description`, `cover_alt`, `target`, `weight`). `target` renders as a compiled-to badge on the demo card (e.g. `WASM`, `JS`).
- `content/demos/<slug>/cover.jxl` — cover image shown on the demo grid. Any of `cover.jxl`, `cover.jpg`, `cover.jpeg`, `cover.png`, or `cover.webp` works; use one file per demo (16:9 recommended). The current files are placeholders cut from the game art — replace them with final cover images.
- `static/demos/<slug>/play/` — packaged browser build (`index.html` plus compiled `game.js`/`story.js`, or the WASM runtime for Neon Rain, and the game's images/assets). The `/demos/<slug>/` player page embeds this folder in a full-height iframe.

The URL slug is the folder name under `content/demos/`. Current demos:

| URL | Content bundle | Browser build |
| :--- | :--- | :--- |
| `/demos/kontor/` | `content/demos/kontor/` | `static/demos/kontor/play/` (direct JS + Three.js) |
| `/demos/duskhollow/` | `content/demos/duskhollow/` | `static/demos/duskhollow/play/` (direct JS + pure canvas) |
| `/demos/batavia/` | `content/demos/batavia/` | `static/demos/batavia/play/` (direct JS) |
| `/demos/neon-rain/` | `content/demos/neon-rain/` | `static/demos/neon-rain/play/` (WASM) |
| `/demos/rabenstein/` | `content/demos/rabenstein/` | `static/demos/rabenstein/play/` (direct JS + illustrated scenes) |
| `/demos/visual-novel/` | `content/demos/visual-novel/` | `static/demos/visual-novel/play/` (direct JS + custom canvas UI) |
| `/demos/cloak-of-darkness/` | `content/demos/cloak-of-darkness/` | `static/demos/cloak-of-darkness/play/` (Z-machine `.z5` + `z-machine.js`) |
| `/demos/oregon/` | `content/demos/oregon/` | `static/demos/oregon/play/` (direct JS) |

The browser `file://` base64 fallback (`if-wasm.b64.js`) is intentionally not copied — the site serves the build over HTTP(S) and loads `if-wasm.wasm` directly. Neon Rain is the only WASM demo; Cloak of Darkness runs a compiled Z-machine story (`story.z5`) in the dependency-free `z-machine.js` interpreter, and the other demos ship compiled ES5 JavaScript.

## License

Copyright © 2025-2026 David Seegert. All rights reserved. See [LICENSE](LICENSE).

## Ecosystem

| Repository | Description |
| :--- | :--- |
| [**if-lang**](https://github.com/davidseegert/if-lang) | Core Interactive Fiction (`.if`) engine, compilers (C, JS, Z-code, Glulx, WASM), CLI/Web/MUD servers, linter, and LSP |
| [**if-demos**](https://github.com/davidseegert/if-demos) | Playable demo games built with IF (Kontor, Duskhollow, Batavia, Neon Rain, Rabenstein, Visual Novel, Shadow of Eldermere) |
| [**if-ai**](https://github.com/davidseegert/if-ai) | Optional zero-dependency AI intent-resolution sidecar for native `if-lang` hosts |
| [**if-vscode**](https://github.com/davidseegert/if-vscode) | VS Code extension with syntax highlighting and `if-lsp` language server support |
| [**if-zed**](https://github.com/davidseegert/if-zed) | Zed editor extension with tree-sitter grammar and syntax highlighting |
| [**if-skills**](https://github.com/davidseegert/if-skills) | Agent / LLM skills for authoring `.if` games and contributing to the engine |
| [**if-website**](https://github.com/davidseegert/if-website) | Documentation website ([if-lang.org](https://if-lang.org/)) |
