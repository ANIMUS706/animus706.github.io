# شکارچی سایه / Shadow Hunter
Top-down stealth shooter (Hunter Assassin style) — **TypeScript + WebGL2**, no game engine.

## Run
```bash
npm install
npm run dev        # local dev server (open on your phone via the printed LAN URL)
npm run build      # output in dist/
```
## Deploy to GitHub Pages
Push to `main`; the workflow in `.github/workflows/deploy.yml` builds and publishes.
In the repo: **Settings → Pages → Source: GitHub Actions**.

## Structure
- `src/renderer.ts` – batched WebGL2 renderer + per-pixel light shader (up to 24 lights)
- `src/atlas.ts` – procedural placeholder sprite atlas (swap for a real spritesheet)
- `src/main.ts` – game: level generation, AI, bullets, boss phases, autosave, UI
- `public/sw.js`, `manifest.webmanifest` – offline PWA
- `legacy/shadow-hunter-canvas2d.html` – the full-featured Canvas 2D version (reference for features still to port: shop, skills, weapons, pickups, daily/endless modes, achievements…)
