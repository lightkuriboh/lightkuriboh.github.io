# Nhi & Hieu — Cinematic Memory Observatory

A static, zero-dependency HTML/CSS/JS interactive memory playground ready to serve on **GitHub Pages** (`github.io`) or open directly locally by double-clicking `index.html`.

## Features

- **Automatic Reverse-Chronological Organization**: Add memories in any order; the page automatically sorts **newest first at the top, scrolling down to earliest** and groups them into Year Chapters without timezone drift.
- **100% Configurable Copy & Styling**: Every visible text, title, button label, chapter note, tooltip, theme, mood palette, date locale, and audio setting lives in [`config/site.config.js`](./config/site.config.js).
- **Three Ways to Visit Your Memories**:
  1. **Chronological Cinema Timeline**: Dynamic atmospheric mood color washes, scroll-driven reveals, vertical Time Scrubber Rail, 3D specular frame tilt, varied editorial layouts (`cinema-wide`, `editorial-left`, `editorial-right`, `diptych`, and interactive shufflable `polaroid-spread` stacks), and favorite keepsakes.
  2. **Interactive Drift Table (Playground)**: Drag polaroid memories freely across a constellation desk linked by a live golden chronological thread (`Tidy Arc` / `Scatter Table` / keyboard nudging).
  3. **Cinema Reel Mode**: Fullscreen Ken-Burns autoplay presentation with poetic captions, adjustable pace, reversible order, and opt-in ambient soundscape.
- **Cinematic Native `<dialog>` Lightbox**: Multi-photo filmstrip, zoom toggle, story sidebar toggle, swipe and keyboard navigation (`←`/`→`, `Z`, `I`, `Esc`).

---

## Three Convenient Ways to Add Photos & Memories

### Option 1 — Edit Config Files Directly (Fastest, Zero Tools)
1. Drop your photos anywhere inside `memories/` (or `assets/`).
2. Add an entry anywhere in [`config/memories.config.js`](./config/memories.config.js) with `date` (`"YYYY-MM-DD"`, `"YYYY-MM"`, or `"YYYY"`), `title`, `story`, and `photos`.
3. Customize any static page text, language/locale, mood colors, or chapter descriptions in [`config/site.config.js`](./config/site.config.js).
4. Commit & push to GitHub Pages!

### Option 2 — Visual In-Browser Memory Studio
1. Click the **Pencil icon** in the top-right header (or open `index.html?studio=1` or press `Shift + E`).
2. Drag-and-drop local photos, type your date/story, and see it auto-sort and animate live.
3. Click **Download `memories.config.js`** (or `site.config.js`) in the **Export** tab and replace the file in `config/`.
4. Tip: Set `studio.showToolbarButton: false` in `config/site.config.js` before sharing publicly to hide the pencil icon while keeping `?studio=1` working for yourself.

### Option 3 — Folder Auto-Sync Script
1. Duplicate `memories/_template/` into a new dated folder, e.g. `memories/2026-12-25-winter-trip/`.
2. Drop your photos into that folder and edit `memory.json` (or write a plain `note.md`).
3. Run:
   ```bash
   node scripts/sync-memories.mjs --merge
   ```
   (Omit `--merge` to build `config/memories.config.js` solely from your `memories/` folders.)

---

## Deploying to GitHub Pages

All asset paths are relative (`./...`), so simply commit this folder and push to your `github.io` repository. No build step or bundler is required.
