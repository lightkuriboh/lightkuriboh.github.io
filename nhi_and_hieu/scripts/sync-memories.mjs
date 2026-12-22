#!/usr/bin/env node
/**
 * ============================================================================
 *  FOLDER-TO-CONFIG SYNC HELPER (Zero dependencies, Node 18+)
 * ============================================================================
 *  Drop subfolders into `memories/`, for example:
 *    memories/2026-11-02-autumn-trip/
 *      ├── 01-sunrise.jpg
 *      ├── 02-cafe.jpg
 *      └── memory.json     (or note.md / story.txt)
 *
 *  Then run:
 *    node scripts/sync-memories.mjs
 *
 *  It discovers every subfolder (ignoring `_template` and dot-folders),
 *  parses dates from `memory.json` or the folder name, sorts newest -> earliest,
 *  and writes `config/memories.config.js` ready to push to GitHub Pages.
 *
 *  Use `--merge` to append discovered folder memories into your existing
 *  `config/memories.config.js` without removing manually edited entries.
 */

import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const MEMORIES_DIR = path.join(ROOT, "memories");
const OUTPUT_FILE = path.join(ROOT, "config", "memories.config.js");
const IMAGE_EXTS = new Set([".jpg", ".jpeg", ".png", ".webp", ".avif", ".gif"]);
const MERGE_MODE = process.argv.includes("--merge");

function parseFolderName(name) {
  const m = /^(\d{4}(?:-\d{2}(?:-\d{2})?)?)[-_ ]*(.*)$/.exec(name);
  if (!m) {
    return { date: "", slugTitle: humanize(name) };
  }
  return {
    date: m[1],
    slugTitle: humanize(m[2] || m[1]),
  };
}

function humanize(str) {
  return String(str || "")
    .replace(/[-_]+/g, " ")
    .trim()
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

function parseNoteFile(content) {
  const trimmed = content.trim();
  const lines = trimmed.split(/\r?\n/);
  let title = "";
  let bodyLines = lines;

  if (lines[0]?.startsWith("# ")) {
    title = lines[0].slice(2).trim();
    bodyLines = lines.slice(1);
  }

  const paragraphs = bodyLines
    .join("\n")
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

  return { title, story: paragraphs };
}

function loadExistingMemories() {
  if (!fs.existsSync(OUTPUT_FILE)) return [];
  const code = fs.readFileSync(OUTPUT_FILE, "utf8");
  const sandbox = { window: {} };
  try {
    vm.runInNewContext(code, sandbox);
    return Array.isArray(sandbox.window.MEMORIES_DATA) ? sandbox.window.MEMORIES_DATA : [];
  } catch (err) {
    console.warn("Could not parse existing config/memories.config.js:", err.message);
    return [];
  }
}

function scanFolders() {
  if (!fs.existsSync(MEMORIES_DIR)) return [];
  const entries = fs.readdirSync(MEMORIES_DIR, { withFileTypes: true });
  const discovered = [];

  for (const dirent of entries) {
    if (!dirent.isDirectory()) continue;
    if (dirent.name.startsWith(".") || dirent.name.startsWith("_")) continue;

    const folderPath = path.join(MEMORIES_DIR, dirent.name);
    const files = fs.readdirSync(folderPath).sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));

    const imageFiles = files.filter((f) => IMAGE_EXTS.has(path.extname(f).toLowerCase()));
    if (!imageFiles.length) continue;

    const fromName = parseFolderName(dirent.name);
    let meta = {};

    const jsonPath = path.join(folderPath, "memory.json");
    if (fs.existsSync(jsonPath)) {
      try {
        meta = JSON.parse(fs.readFileSync(jsonPath, "utf8"));
      } catch (err) {
        console.warn(`Invalid JSON in ${jsonPath}:`, err.message);
      }
    }

    const notePath = ["note.md", "memory.md", "story.txt"]
      .map((f) => path.join(folderPath, f))
      .find((p) => fs.existsSync(p));
    let noteData = { title: "", story: [] };
    if (notePath) {
      noteData = parseNoteFile(fs.readFileSync(notePath, "utf8"));
    }

    const title = meta.title || noteData.title || fromName.slugTitle || dirent.name;
    const date = meta.date || fromName.date || new Date().toISOString().slice(0, 10);
    const captionsMap = meta.captions || {};

    const photos = imageFiles.map((file, idx) => ({
      src: `./memories/${dirent.name}/${file}`,
      caption: captionsMap[file] || "",
      alt: captionsMap[file] || `${title} — frame ${idx + 1}`,
      focalPoint: "50% 50%",
    }));

    const story = Array.isArray(meta.story)
      ? meta.story
      : meta.story
        ? [String(meta.story)]
        : noteData.story;

    discovered.push({
      id: meta.id || dirent.name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
      date,
      ...(meta.time ? { time: meta.time } : {}),
      title,
      ...(meta.location ? { location: meta.location } : {}),
      mood: meta.mood || "golden",
      layout: meta.layout || "auto",
      milestone: Boolean(meta.milestone),
      tags: Array.isArray(meta.tags) ? meta.tags : [],
      ...(meta.quote ? { quote: meta.quote } : {}),
      story,
      photos,
    });
  }

  return discovered;
}

function dateSortKey(entry) {
  const m = /^(\d{4})(?:-(\d{1,2})(?:-(\d{1,2}))?)?/.exec(String(entry.date || ""));
  if (!m) return -Infinity;
  const y = Number(m[1]);
  const mo = Number(m[2] || 1);
  const d = Number(m[3] || 1);
  return y * 10000 + mo * 100 + d;
}

const discovered = scanFolders();
if (!discovered.length) {
  console.log(
    "No memory folders found in memories/ (skipping _template). Copy memories/_template to e.g. memories/2026-12-25-winter-trip/ and add photos first."
  );
  process.exit(0);
}

let finalList = discovered;
if (MERGE_MODE) {
  const existing = loadExistingMemories();
  const byId = new Map(existing.map((item) => [item.id, item]));
  for (const item of discovered) {
    byId.set(item.id, item);
  }
  finalList = [...byId.values()];
}

finalList.sort((a, b) => dateSortKey(b) - dateSortKey(a));

const out = `/**
 * Auto-generated by scripts/sync-memories.mjs (${new Date().toISOString().slice(0, 10)})
 * Sorted chronologically: Newest -> Earliest.
 */
window.MEMORIES_DATA = ${JSON.stringify(finalList, null, 2)};
`;

fs.writeFileSync(OUTPUT_FILE, out, "utf8");
console.log(`Updated config/memories.config.js with ${finalList.length} memory entries.`);
