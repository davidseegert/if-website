---
title: "WebAssembly (WASM)"
weight: 30
description: "Compile and deploy your game as a standalone, serverless browser application."
---

# WebAssembly (WASM) Deployment

The WebAssembly (WASM) build target allows you to compile your entire game—both the engine interpreter and your encrypted story scripts—into a single `.wasm` binary. 

This enables players to experience your game completely client-side in their browsers. Save files and variables are persisted locally to the browser's `localStorage`, making your game **100% serverless**!

---

## 1. Quick Start: Building the Web Target
We provide a unified script to build, encrypt, and bundle your WASM web package automatically:

```bash
# Set executable permissions if needed
chmod +x ./wasm.sh

# Run the build script
./wasm.sh
```

### What does `wasm.sh` do?
1. Compiles the game encryptor tool (`if-encrypt`).
2. Encrypts your `data/` folder into `if/pkg/engine/assets.blob`.
3. Cross-compiles the engine to WebAssembly (`GOOS=js GOARCH=wasm`) with the `-tags embedded` tag to include your assets (and without `debug`, keeping production WASM bundles lean and developer shortcuts disabled).
4. Copies the Go WebAssembly JavaScript bridge (`wasm_exec.js`) from your local Go installation.
5. Packages everything neatly into a self-contained **`wasm-dist/`** directory.

---

## 2. Local Testing
Due to modern browser security policies, you cannot open `wasm-dist/index.html` directly using double-click (`file://` URLs). You must serve the folder using a local web server:

```bash
# Serve the folder on port 8080
python3 -m http.server -d wasm-dist 8080
```
Open your browser and navigate to `http://localhost:8080` to playtest your client-side game!

---

## 3. Server Configuration (MIME Types)
When uploading your game to a production server, it is **crucial** that the server serves `.wasm` files with the correct MIME header: `application/wasm`.

If the server sends the wrong MIME type, browsers will refuse to initialize the game and throw a console error:
> `TypeError: Failed to execute 'compile' on 'WebAssembly': Incorrect response MIME type`

### Web Server Configuration Examples:
- **Nginx**: Ensure your `mime.types` file includes:
  ```nginx
  types {
      application/wasm wasm;
  }
  ```
- **Apache**: Add this line to your virtual host configuration or `.htaccess` file:
  ```apache
  AddType application/wasm .wasm
  ```

---

## 4. Free Deployment Targets

Because the WASM game runs entirely client-side, you can host your game on any free static file host:

### GitHub Pages (Recommended)
1. Initialize git inside your `wasm-dist/` folder:
   ```bash
   cd wasm-dist
   git init
   git add .
   git commit -m "Deploy WebAssembly game"
   ```
2. Create a new repository on GitHub.
3. Add your remote and push your code:
   ```bash
   git remote add origin <your-repo-url>
   git branch -M main
   git push -u origin main
   ```
4. Navigate to your repository settings on GitHub, choose **Pages** from the sidebar, select your branch, and click save. Your game will be live in minutes!

### Netlify
1. Log into your [Netlify](https://www.netlify.com/) account.
2. Go to the "Deploys" dashboard.
3. Simply drag and drop the entire `wasm-dist/` folder into the upload box.
4. Your site will instantly go live with a secure HTTPS link.

### Vercel
1. Install the Vercel CLI tool:
   ```bash
   npm install -g vercel
   ```
2. Deploy the game directly from inside the build folder:
   ```bash
   cd wasm-dist
   vercel deploy --prod
   ```

---

## 5. Customizing the HTML5 Web Player
You can fully customize the look and feel of the web player by editing the template file: `if/pkg/wasm/index.html`. 

You can add custom fonts, background designs, split-screen settings, logos, and customize style rules inside the `<style>` block to match your game's narrative tone.
