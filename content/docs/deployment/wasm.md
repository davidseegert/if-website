---
title: "WebAssembly (WASM)"
weight: 30
description: "Compile and deploy your game as a standalone, serverless browser application."
---

# WebAssembly (WASM) Deployment

The **WebAssembly (WASM)** target compiles both the IF engine and your encrypted `.if` story into a single `.wasm` file that runs **100% inside the player's browser**—no backend server required.

Player progress and variables are saved locally in the browser's `localStorage`, so you can host your game for free on any static site host.

---

## 1. Quick Start: Building the WASM Package

Run the automated build script from the repository root:

```bash
# Set executable permissions if needed
chmod +x ./wasm.sh

# Build the WASM bundle
./wasm.sh
```

### What `wasm.sh` Does

1. Compiles the asset encryptor (`if-encrypt`).
2. Encrypts your game folder into `if-lang/pkg/engine/assets.blob`.
3. Cross-compiles the engine to WebAssembly (`GOOS=js GOARCH=wasm`) with `-tags embedded` (and without `dev`, so developer shortcuts stay disabled).
4. Copies Go's WebAssembly bridge (`wasm_exec.js`), the unified web shell (`if-lang/pkg/web/static/if.js`), and the HTML player (`if-lang/pkg/wasm/index.html`) into **`wasm-dist/`**.

---

## 2. Testing Locally

Because browsers restrict WebAssembly loading over `file://` URLs, serve `wasm-dist/` using a local HTTP server instead of double-clicking `index.html`:

```bash
python3 -m http.server -d wasm-dist 8080
```

Then visit `http://localhost:8080` in your browser to playtest.

---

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

---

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

---

## 5. Customizing the Web Player

To customize the fonts, colors, layout, or canvas styling of your WASM player, edit the HTML template at `if-lang/pkg/wasm/index.html` (and shared behavior in `if-lang/pkg/web/static/if.js`) and re-run `./wasm.sh`.
