---
title: "WebAssembly (WASM)"
weight: 30
description: "Compile and deploy your game as a standalone, serverless browser application."
keywords:
  - wasm
  - webassembly
  - browser
  - serverless
  - static hosting
  - github pages
  - netlify
  - vercel
  - wasm-dist
  - mime types
  - localstorage
  - offline
  - standalone
  - encrypt
---

# WebAssembly (WASM) Deployment

If you want the simplest way for someone to play your game (send a link, click it, start reading), **WebAssembly (WASM)** is usually the best option. Instead of running a backend server or asking players to download an app, this target compiles the if-lang engine and your encrypted `.if` story into a single `.wasm` bundle that runs **100% inside the browser**. You can host it for free on any static host like GitHub Pages, Netlify, or Vercel. Your story stays protected from casual spoilers, and progress saves in `localStorage` under your game's `$ _id` namespace.

## 1. Quick Start: Building the WASM Package

Run the following commands from the repository root. Only the Go toolchain is required.

### Step 1: Build the Encryptor

```bash
go build -C if-lang -o if-encrypt ./cmd/if-encrypt
```

### Step 2: Encrypt Your Game

The encrypted archive must be written to `if-lang/pkg/engine/assets.blob` so Go's `go:embed` directive finds it. Pass your own game folder as `-input` (for a scaffolded project that is the project directory itself; for a demo under `if-demos/`, its `data/` folder):

```bash
./if-lang/if-encrypt -input my_story -output if-lang/pkg/engine/assets.blob
```

Only the engine-readable story files (`.if` files in `rooms/`, `objects/`, `commands/`, `words/`, `aliases/`, `ignore/`, `config/`, root story files, and `ai/prompt.if`) are embedded in the encrypted archive. Browser assets in `data/server/` are not embedded because the WASM player loads them by URL, so copy them separately in Step 4.

### Step 3: Compile the WASM Binary

Cross-compile the engine with `-tags embedded` (and without `dev`, so developer shortcuts stay disabled):

```bash
GOOS=js GOARCH=wasm go build -C if-lang -tags embedded -o if-wasm.wasm ./cmd/if-wasm
```

*(On Windows PowerShell, set the environment variables first: `$env:GOOS="js"; $env:GOARCH="wasm"`.)*

### Step 4: Assemble the Distribution Folder

Create the output folder and copy in the compiled binary, Go's WebAssembly bridge (`wasm_exec.js`), the HTML player, and the unified web shell:

```bash
mkdir -p wasm-dist
cp if-lang/if-wasm.wasm wasm-dist/
cp "$(go env GOROOT)/misc/wasm/wasm_exec.js" wasm-dist/
cp if-lang/pkg/wasm/index.html wasm-dist/
cp if-lang/pkg/web/static/if.js wasm-dist/
```

On older Go versions, `wasm_exec.js` lives in `lib/wasm/` instead of `misc/wasm/`.

If your game has static server assets (images, audio, custom HTML/CSS) in its `server/` folder, copy them into `wasm-dist/` as well:

```bash
cp -R my_story/server/* wasm-dist/
```

Your completed bundle in `wasm-dist/` contains:

| File | Purpose |
| :--- | :--- |
| `if-wasm.wasm` | Engine + encrypted story files (no `server/` assets) |
| `wasm_exec.js` | Go's WebAssembly JavaScript bridge |
| `index.html` | WASM player page |
| `if.js` | Shared browser shell (input, choices, canvas, audio) |

## 2. Testing Locally

Because browsers restrict WebAssembly loading over `file://` URLs, serve `wasm-dist/` using a local HTTP server instead of double-clicking `index.html`:

```bash
python3 -m http.server -d wasm-dist 8080
```

Then visit `http://localhost:8080` in your browser to playtest.

## 3. Server Configuration (MIME Types)

If you host `wasm-dist/` on your own web server, ensure `.wasm` files are served with the `application/wasm` MIME type; otherwise browsers will reject startup with:
> `TypeError: Failed to execute 'compile' on 'WebAssembly': Incorrect response MIME type`

* **Nginx:** Ensure `mime.types` includes:
  ```nginx
  types {
      application/wasm wasm;
  }
  ```
* **Apache:** Add to your site config or `.htaccess`:
  ```apache
  AddType application/wasm .wasm
  ```

## 4. Free Static Hosting Options

### GitHub Pages (Recommended)

1. Push the contents of `wasm-dist/` to a GitHub repository:
   ```bash
   cd wasm-dist
   git init
   git add .
   git commit -m "Deploy WebAssembly game"
   git remote add origin <your-repo-url>
   git branch -M main
   git push -u origin main
   ```
2. Open your repository **Settings → Pages**, pick the `main` branch, and click **Save**.

### Netlify

1. Log in to [Netlify](https://www.netlify.com/) and open the **Deploys** tab.
2. Drag and drop the `wasm-dist/` folder into the deploy box.

### Vercel

1. Install the Vercel CLI (`npm install -g vercel`).
2. Deploy directly from `wasm-dist/`:
   ```bash
   cd wasm-dist
   vercel deploy --prod
   ```

## 5. Customizing the Web Player

To customize the fonts, colors, layout, or canvas styling of your WASM player, edit the HTML template at `if-lang/pkg/wasm/index.html` (and shared behavior in `if-lang/pkg/web/static/if.js`), then re-run Step 4 above to copy the updated files into `wasm-dist/`.
