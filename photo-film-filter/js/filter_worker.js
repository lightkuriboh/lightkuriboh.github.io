/**
 * Web Worker for Asynchronous Background Image Processing
 *
 * Single-Source-of-Truth Architecture:
 *  1. Primary Engine: C++17 core compiled to WebAssembly (../wasm/film_engine.js),
 *     executing the fused 33^3 tetrahedral 3D-LUT + cached vignette + scratch halation
 *     live RGBA pipeline (`_film_engine_process_live_rgba`) and serving canonical
 *     localized/configurable filter catalog metadata directly from `cpp_core`.
 *  2. Fallback Engine: Data-driven 3D-LUT JavaScript parity engine consuming
 *     auto-generated `CORE_RECIPES` from `recipes_catalog.js` (exported directly
 *     from `cpp_core`), eliminating manual recipe duplication and visual drift.
 */

let wasmEngine = null;
let wasmCtx = null;
let isWasmReady = false;
let wasmBufPtr = 0;
let wasmBufSize = 0;
let wasmParamsPtr = 0;   // 48-byte film_live_frame_params_t struct on WASM heap
let wasmTimingsPtr = 0;  // 32-byte float[8] timings buffer on WASM heap
let currentLocale = 'en';

// Cached source image inside worker so slider ticks avoid cloning multi-MB buffers
let cachedSourcePixels = null;
let cachedSourceWidth = 0;
let cachedSourceHeight = 0;

// Caches for data-driven JS fallback engine (mirrors C++ film_engine_ctx caches)
const jsBaseLutCache = new Map(); // filterId -> { r: Uint8Array, g: Uint8Array, b: Uint8Array }
const jsLut3DCache = { key: '', N: 33, rgb: null };
const jsVigCache = { key: '', width: 0, height: 0, map: null };
const jsHalationScratch = { bufA: null, bufB: null, x0: null, x1: null, fx: null };

const IS_WORKER_SCOPE = (
  typeof WorkerGlobalScope !== 'undefined' &&
  typeof self !== 'undefined' &&
  self instanceof WorkerGlobalScope
);

// Resolve auto-generated cpp_core recipe catalog (Worker, Browser, or Node)
let coreCatalog = null;
if (typeof self !== 'undefined' && self.FilmCoreCatalog) {
  coreCatalog = self.FilmCoreCatalog;
} else if (IS_WORKER_SCOPE && typeof importScripts === 'function') {
  try {
    importScripts('./recipes_catalog.js');
    if (typeof self !== 'undefined' && self.FilmCoreCatalog) {
      coreCatalog = self.FilmCoreCatalog;
    }
  } catch (err) {
    console.warn('Failed to import recipes_catalog.js in worker:', err);
  }
} else if (typeof require === 'function') {
  try {
    coreCatalog = require('./recipes_catalog.js');
  } catch (_) {
    coreCatalog = null;
  }
}

function getCoreRecipes() {
  return (coreCatalog && coreCatalog.CORE_RECIPES) || {};
}

function getCorePresets() {
  return (coreCatalog && coreCatalog.CORE_PRESETS) || [];
}

function localizeFallbackCatalog(locale) {
  const presets = getCorePresets();
  const localize = coreCatalog && typeof coreCatalog.localizePreset === 'function'
    ? coreCatalog.localizePreset
    : (p) => p;
  return presets.map((p) => ({
    ...localize(p, locale),
    canonicalName: p.name,
    enabled: true,
    locked: false,
    visible: true,
    adjustable: true,
    tier: 'free',
  }));
}

/**
 * Helper to call a C string-taking function on the Emscripten module cleanly.
 */
function withWasmCString(engine, str, fn) {
  const text = String(str || '');
  if (typeof engine.lengthBytesUTF8 === 'function' && typeof engine.stringToUTF8 === 'function') {
    const len = engine.lengthBytesUTF8(text) + 1;
    const ptr = engine._malloc(len);
    if (!ptr) return null;
    try {
      engine.stringToUTF8(text, ptr, len);
      return fn(ptr);
    } finally {
      engine._free(ptr);
    }
  }
  const encoded = new TextEncoder().encode(text);
  const ptr = engine._malloc(encoded.length + 1);
  if (!ptr) return null;
  try {
    const heap = engine.HEAPU8;
    heap.set(encoded, ptr);
    heap[ptr + encoded.length] = 0;
    return fn(ptr);
  } finally {
    engine._free(ptr);
  }
}

/**
 * Reads the canonical, localized, config-aware filter catalog directly from cpp_core WASM.
 * Uses single-crossing `_film_engine_get_catalog_json` when exported, falling back to
 * per-filter queries for older WASM builds.
 */
function queryCatalogFromWasm(engine, locale = currentLocale) {
  if (!engine) return null;

  if (typeof engine._film_engine_get_catalog_json === 'function' && typeof engine.UTF8ToString === 'function') {
    const jsonStr = withWasmCString(engine, locale || 'en', (locPtr) => {
      const resPtr = engine._film_engine_get_catalog_json(locPtr);
      return resPtr ? engine.UTF8ToString(resPtr) : null;
    });
    if (jsonStr) {
      try {
        const parsed = JSON.parse(jsonStr);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      } catch (err) {
        console.warn('Failed to parse WASM catalog JSON:', err);
      }
    }
  }

  // Fallback for minimal WASM exports
  if (typeof engine._film_engine_get_filter_count !== 'function' || typeof engine.UTF8ToString !== 'function') {
    return null;
  }

  const count = engine._film_engine_get_filter_count();
  const catalog = [];
  for (let i = 0; i < count; ++i) {
    const canonicalName = engine.UTF8ToString(engine._film_engine_get_filter_name(i));
    const category = engine.UTF8ToString(engine._film_engine_get_filter_category(i));
    const canonicalDesc = engine.UTF8ToString(engine._film_engine_get_filter_description(i));
    let name = canonicalName;
    let desc = canonicalDesc;
    if (typeof engine._film_engine_get_filter_name_localized === 'function') {
      const locName = withWasmCString(engine, locale || 'en', (lp) => {
        const p = engine._film_engine_get_filter_name_localized(i, lp);
        return p ? engine.UTF8ToString(p) : '';
      });
      if (locName) name = locName;
    }
    if (typeof engine._film_engine_get_filter_description_localized === 'function') {
      const locDesc = withWasmCString(engine, locale || 'en', (lp) => {
        const p = engine._film_engine_get_filter_description_localized(i, lp);
        return p ? engine.UTF8ToString(p) : '';
      });
      if (locDesc) desc = locDesc;
    }
    let color = '#8E8E93';
    if (typeof engine._film_engine_get_filter_accent_color === 'function') {
      const argb = engine._film_engine_get_filter_accent_color(i) >>> 0;
      color = '#' + (argb & 0xFFFFFF).toString(16).toUpperCase().padStart(6, '0');
    }
    catalog.push({
      id: i,
      name,
      canonicalName,
      category,
      desc,
      color,
      enabled: typeof engine._film_engine_is_filter_enabled === 'function' ? engine._film_engine_is_filter_enabled(i) !== 0 : true,
      locked: typeof engine._film_engine_is_filter_locked === 'function' ? engine._film_engine_is_filter_locked(i) !== 0 : false,
      visible: typeof engine._film_engine_is_filter_visible === 'function' ? engine._film_engine_is_filter_visible(i) !== 0 : true,
      adjustable: typeof engine._film_engine_is_filter_adjustable === 'function' ? engine._film_engine_is_filter_adjustable(i) !== 0 : true,
      tier: typeof engine._film_engine_get_filter_tier === 'function'
        ? engine.UTF8ToString(engine._film_engine_get_filter_tier(i))
        : 'free',
    });
  }
  return catalog;
}

/**
 * Attaches an instantiated Emscripten FilmEngineModule (used by worker startup & Node tests).
 */
function attachWasmModule(module) {
  detachWasmModule();
  if (!module || typeof module._film_engine_create !== 'function') {
    return null;
  }
  wasmEngine = module;
  wasmCtx = wasmEngine._film_engine_create();
  if (!wasmCtx) {
    wasmEngine = null;
    return null;
  }
  wasmParamsPtr = wasmEngine._malloc(48);  // sizeof(film_live_frame_params_t)
  wasmTimingsPtr = wasmEngine._malloc(32); // 8 * sizeof(float)
  isWasmReady = true;
  return queryCatalogFromWasm(wasmEngine, currentLocale);
}

function detachWasmModule() {
  if (wasmEngine) {
    if (wasmBufPtr) { wasmEngine._free(wasmBufPtr); wasmBufPtr = 0; wasmBufSize = 0; }
    if (wasmParamsPtr) { wasmEngine._free(wasmParamsPtr); wasmParamsPtr = 0; }
    if (wasmTimingsPtr) { wasmEngine._free(wasmTimingsPtr); wasmTimingsPtr = 0; }
    if (wasmCtx && typeof wasmEngine._film_engine_destroy === 'function') {
      wasmEngine._film_engine_destroy(wasmCtx);
    }
  }
  wasmCtx = null;
  wasmEngine = null;
  isWasmReady = false;
}

// Attempt to load WASM module only inside an actual Web Worker
if (IS_WORKER_SCOPE) {
  try {
    if (typeof importScripts === 'function') {
      importScripts('../wasm/film_engine.js');
      if (typeof FilmEngineModule === 'function') {
        FilmEngineModule({
          locateFile: (file) => `../wasm/${file}`,
        }).then((module) => {
          const catalog = attachWasmModule(module);
          if (typeof postMessage === 'function') {
            postMessage({
              type: 'status',
              status: isWasmReady ? 'wasm_ready' : 'js_fallback',
              catalog: catalog || localizeFallbackCatalog(currentLocale),
              locale: currentLocale,
            });
          }
        }).catch(() => {
          if (typeof postMessage === 'function') {
            postMessage({
              type: 'status',
              status: 'js_fallback',
              catalog: localizeFallbackCatalog(currentLocale),
              locale: currentLocale,
            });
          }
        });
      }
    }
  } catch (_) {
    if (typeof postMessage === 'function') {
      postMessage({
        type: 'status',
        status: 'js_fallback',
        catalog: localizeFallbackCatalog(currentLocale),
        locale: currentLocale,
      });
    }
  }
}

// ============================================================================
// Bit-Exact Integer Hash & Noise (matching cpp_core/src/grain_generator.cpp)
// ============================================================================

function hash2dJS(x, y, seed) {
  let h = (seed ^ ((Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263)) >>> 0)) >>> 0;
  h = Math.imul((h ^ (h >>> 13)) >>> 0, 1274126177) >>> 0;
  return (h ^ (h >>> 16)) >>> 0;
}

function fastGaussianNoiseJS(x, y, seed) {
  const u1 = (hash2dJS(x, y, seed >>> 0) & 0xFFFF) / 65535.0;
  const u2 = (hash2dJS(x, y, (seed + 1013904223) >>> 0) & 0xFFFF) / 65535.0;
  const u3 = (hash2dJS(x, y, (seed + 2027808446) >>> 0) & 0xFFFF) / 65535.0;
  return (u1 + u2 + u3 - 1.5) * 1.633;
}

// ============================================================================
// Natural Cubic Spline Evaluator (matching cpp_core/src/color_curves.cpp)
// ============================================================================

class JSSpline {
  constructor(pts) {
    const raw = Array.isArray(pts) && pts.length >= 2 ? pts : [{ x: 0, y: 0 }, { x: 1, y: 1 }];
    this.pts = raw
      .map((p) => (Array.isArray(p) ? { x: p[0], y: p[1] } : { x: p.x, y: p.y }))
      .sort((a, b) => a.x - b.x);
    this.init();
  }

  init() {
    const n = this.pts.length;
    this.a = this.pts.map((p) => p.y);
    this.b = new Float32Array(n - 1);
    this.c = new Float32Array(n);
    this.d = new Float32Array(n - 1);

    const h = new Float32Array(n - 1);
    for (let i = 0; i < n - 1; ++i) {
      h[i] = Math.max(1e-5, this.pts[i + 1].x - this.pts[i].x);
    }

    const alpha = new Float32Array(n - 1);
    for (let i = 1; i < n - 1; ++i) {
      alpha[i] = (3 / h[i]) * (this.a[i + 1] - this.a[i]) - (3 / h[i - 1]) * (this.a[i] - this.a[i - 1]);
    }

    const l = new Float32Array(n);
    const mu = new Float32Array(n);
    const z = new Float32Array(n);
    l[0] = 1; mu[0] = 0; z[0] = 0;

    for (let i = 1; i < n - 1; ++i) {
      l[i] = 2 * (this.pts[i + 1].x - this.pts[i - 1].x) - h[i - 1] * mu[i - 1];
      mu[i] = h[i] / l[i];
      z[i] = (alpha[i] - h[i - 1] * z[i - 1]) / l[i];
    }
    l[n - 1] = 1; z[n - 1] = 0; this.c[n - 1] = 0;

    for (let j = n - 2; j >= 0; --j) {
      this.c[j] = z[j] - mu[j] * this.c[j + 1];
      this.b[j] = (this.a[j + 1] - this.a[j]) / h[j] - h[j] * (this.c[j + 1] + 2 * this.c[j]) / 3;
      this.d[j] = (this.c[j + 1] - this.c[j]) / (3 * h[j]);
    }
  }

  eval(x) {
    if (x <= this.pts[0].x) return Math.max(0, Math.min(1, this.pts[0].y));
    const last = this.pts[this.pts.length - 1];
    if (x >= last.x) return Math.max(0, Math.min(1, last.y));
    let i = 0;
    while (i < this.pts.length - 1 && x > this.pts[i + 1].x) i++;
    const dx = x - this.pts[i].x;
    const val = this.a[i] + this.b[i] * dx + this.c[i] * dx * dx + this.d[i] * dx * dx * dx;
    return Math.max(0, Math.min(1, val));
  }

  getLUT() {
    const lut = new Uint8Array(256);
    for (let i = 0; i < 256; i++) {
      lut[i] = Math.round(this.eval(i / 255) * 255);
    }
    return lut;
  }
}

function clamp01(v) {
  return v < 0 ? 0 : (v > 1 ? 1 : v);
}

function combineCurveLUT(masterSpline, channelPts) {
  const hasChannel = Array.isArray(channelPts) && channelPts.length >= 2;
  const chSpline = hasChannel ? new JSSpline(channelPts) : null;
  const out = new Uint8Array(256);
  for (let i = 0; i < 256; ++i) {
    const x = i / 255.0;
    // Match cpp_core ColorCurve::CombineCurves: channel curve first, then master curve
    const chVal = chSpline ? chSpline.eval(x) : x;
    const v = masterSpline.eval(chVal);
    out[i] = Math.round(clamp01(v) * 255);
  }
  return out;
}

function getBaseToneLuts(filterId, recipe) {
  let cached = jsBaseLutCache.get(filterId);
  if (cached) return cached;

  const masterSpline = new JSSpline(recipe.masterCurve);
  const masterLut = masterSpline.getLUT();
  cached = {
    r: recipe.redCurve ? combineCurveLUT(masterSpline, recipe.redCurve) : masterLut,
    g: recipe.greenCurve ? combineCurveLUT(masterSpline, recipe.greenCurve) : masterLut,
    b: recipe.blueCurve ? combineCurveLUT(masterSpline, recipe.blueCurve) : masterLut,
  };
  jsBaseLutCache.set(filterId, cached);
  return cached;
}

function lerp1D(lut, v) {
  const f = clamp01(v) * 255.0;
  const i = f | 0;
  const j = i < 255 ? i + 1 : 255;
  const t = f - i;
  return (lut[i] + (lut[j] - lut[i]) * t) / 255.0;
}

// Exact port of cpp_core ColorMatrix::ApplySelectiveHSL (with soft saturation gate)
function applySelectiveHslJS(r, g, b, recipe) {
  const maxC = r > g ? (r > b ? r : b) : (g > b ? g : b);
  const minC = r < g ? (r < b ? r : b) : (g < b ? g : b);
  const delta = maxC - minC;
  const l = (maxC + minC) * 0.5;
  if (delta < 1e-5) return [r, g, b];

  const s = l < 0.5 ? delta / (maxC + minC) : delta / (2.0 - maxC - minC);
  let h;
  if (Math.abs(maxC - r) < 1e-5) {
    h = (g - b) / delta;
    if (h < 0) h += 6.0;
  } else if (Math.abs(maxC - g) < 1e-5) {
    h = (b - r) / delta + 2.0;
  } else {
    h = (r - g) / delta + 4.0;
  }
  h *= 60.0;

  let diff = Math.abs(h - recipe.targetHueCenter);
  if (diff > 180.0) diff = 360.0 - diff;

  const halfWidth = recipe.targetHueWidth * 0.5;
  const satT = clamp01((s - 0.06) / 0.08);
  const satGate = satT * satT * (3.0 - 2.0 * satT);
  if (diff >= halfWidth || satGate <= 0.0) return [r, g, b];

  let weight = 1.0 - diff / halfWidth;
  weight = weight * weight * satGate;

  let newH = h + recipe.hueShift * weight;
  if (newH < 0.0) newH += 360.0;
  if (newH >= 360.0) newH -= 360.0;

  const newS = clamp01(s * (1.0 + (recipe.satMult - 1.0) * weight));
  const newL = clamp01(l * (1.0 + (recipe.lumMult - 1.0) * weight));

  if (newS <= 1e-5) return [newL, newL, newL];
  const q = newL < 0.5 ? newL * (1.0 + newS) : newL + newS - newL * newS;
  const p = 2.0 * newL - q;
  const hk = newH / 360.0;

  const hue2rgb = (t) => {
    if (t < 0) t += 1;
    if (t > 1) t -= 1;
    if (t < 1 / 6) return p + (q - p) * 6 * t;
    if (t < 1 / 2) return q;
    if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
    return p;
  };
  return [
    clamp01(hue2rgb(hk + 1 / 3)),
    clamp01(hue2rgb(hk)),
    clamp01(hue2rgb(hk - 1 / 3)),
  ];
}

/**
 * Bakes steps 1..7 of the canonical cpp_core pipeline into a 33^3 12-bit 3D LUT.
 * Cached across grain/vignette/intensity drags (matching cpp_core/src/lut3d.cpp).
 */
function ensureJsLut3D(filterId, recipe, exposure, temperature, tint, contrast) {
  const N = 33;
  const key = `${filterId}|${exposure.toFixed(4)}|${temperature.toFixed(4)}|${tint.toFixed(4)}|${contrast.toFixed(4)}|${N}`;
  if (jsLut3DCache.key === key && jsLut3DCache.rgb) {
    return jsLut3DCache;
  }

  const baseLuts = getBaseToneLuts(filterId, recipe);
  let lutR = baseLuts.r;
  let lutG = baseLuts.g;
  let lutB = baseLuts.b;

  if (Math.abs(contrast) > 1e-4) {
    const cFactor = (1.0 + contrast) / (1.0 - contrast * 0.5);
    lutR = new Uint8Array(256);
    lutG = new Uint8Array(256);
    lutB = new Uint8Array(256);
    for (let i = 0; i < 256; ++i) {
      lutR[i] = Math.round(clamp01((baseLuts.r[i] / 255.0 - 0.5) * cFactor + 0.5) * 255);
      lutG[i] = Math.round(clamp01((baseLuts.g[i] / 255.0 - 0.5) * cFactor + 0.5) * 255);
      lutB[i] = Math.round(clamp01((baseLuts.b[i] / 255.0 - 0.5) * cFactor + 0.5) * 255);
    }
  }

  const total = N * N * N * 3;
  if (!jsLut3DCache.rgb || jsLut3DCache.rgb.length !== total) {
    jsLut3DCache.rgb = new Uint16Array(total);
  }
  const out = jsLut3DCache.rgb;

  const hasExposure = Math.abs(exposure) > 1e-4;
  const expMult = Math.pow(2.0, exposure);
  const hasWb = Math.abs(temperature) > 1e-4 || Math.abs(tint) > 1e-4;
  const wbR = 1.0 + temperature * 0.20 + tint * 0.10;
  const wbG = 1.0 - tint * 0.15;
  const wbB = 1.0 - temperature * 0.20 + tint * 0.05;
  const isMono = !!recipe.isMonochrome;
  const monoW = recipe.monoWeights || [0.299, 0.587, 0.114];
  const hasHsl = !!recipe.enableSelectiveHsl;
  const sTint = recipe.shadowTint || [0, 0, 0];
  const hTint = recipe.highlightTint || [0, 0, 0];
  const hasSplit = (
    Math.abs(sTint[0]) > 1e-4 || Math.abs(sTint[1]) > 1e-4 || Math.abs(sTint[2]) > 1e-4 ||
    Math.abs(hTint[0]) > 1e-4 || Math.abs(hTint[1]) > 1e-4 || Math.abs(hTint[2]) > 1e-4
  );
  const pivot = recipe.splitPivot ?? 0.5;
  const edge0 = Math.max(0.0, pivot - 0.25);
  const edge1 = Math.min(1.0, pivot + 0.25);
  const invSplitSpan = 1.0 / (edge1 - edge0 + 1e-5);
  const sat = recipe.saturation || 0.0;
  const vib = recipe.vibrance || 0.0;
  const hasSatVib = !isMono && (Math.abs(sat) > 1e-4 || Math.abs(vib) > 1e-4);
  const hasVib = Math.abs(vib) > 1e-4;
  const invN1 = 1.0 / (N - 1);

  for (let b = 0; b < N; ++b) {
    const bIn = b * invN1;
    for (let g = 0; g < N; ++g) {
      const gIn = g * invN1;
      let idx = ((b * N + g) * N) * 3;
      for (let r = 0; r < N; ++r) {
        let R = r * invN1;
        let G = gIn;
        let B = bIn;

        if (hasExposure) {
          R = R * expMult; if (R > 1) R = 1;
          G = G * expMult; if (G > 1) G = 1;
          B = B * expMult; if (B > 1) B = 1;
        }
        if (hasWb) {
          R = clamp01(R * wbR);
          G = clamp01(G * wbG);
          B = clamp01(B * wbB);
        }
        if (isMono) {
          R = G = B = clamp01(monoW[0] * R + monoW[1] * G + monoW[2] * B);
        }

        R = lerp1D(lutR, R);
        G = lerp1D(lutG, G);
        B = lerp1D(lutB, B);

        if (hasHsl) {
          const hsl = applySelectiveHslJS(R, G, B, recipe);
          R = hsl[0]; G = hsl[1]; B = hsl[2];
        }
        if (hasSplit) {
          const lum = 0.299 * R + 0.587 * G + 0.114 * B;
          const t = clamp01((lum - edge0) * invSplitSpan);
          const hw = t * t * (3.0 - 2.0 * t);
          const sw = 1.0 - hw;
          R = clamp01(R + sTint[0] * sw + hTint[0] * hw);
          G = clamp01(G + sTint[1] * sw + hTint[1] * hw);
          B = clamp01(B + sTint[2] * sw + hTint[2] * hw);
        }
        if (hasSatVib) {
          const l = 0.299 * R + 0.587 * G + 0.114 * B;
          let satFactor = 1.0 + sat;
          if (hasVib) {
            const maxV = R > G ? (R > B ? R : B) : (G > B ? G : B);
            const minV = R < G ? (R < B ? R : B) : (G < B ? G : B);
            const curSat = maxV > 1e-5 ? (maxV - minV) / maxV : 0.0;
            satFactor *= 1.0 + vib * (1.0 - curSat);
          }
          R = clamp01(l + (R - l) * satFactor);
          G = clamp01(l + (G - l) * satFactor);
          B = clamp01(l + (B - l) * satFactor);
        }

        out[idx + 0] = (clamp01(R) * 4095.0 + 0.5) | 0;
        out[idx + 1] = (clamp01(G) * 4095.0 + 0.5) | 0;
        out[idx + 2] = (clamp01(B) * 4095.0 + 0.5) | 0;
        idx += 3;
      }
    }
  }

  jsLut3DCache.key = key;
  jsLut3DCache.N = N;
  return jsLut3DCache;
}

function ensureJsVignetteMap(width, height, effVig, midpoint, feather) {
  const key = `${width}x${height}|${effVig.toFixed(4)}|${midpoint.toFixed(4)}|${feather.toFixed(4)}`;
  if (jsVigCache.key === key && jsVigCache.map) {
    return jsVigCache.map;
  }

  const size = width * height;
  if (!jsVigCache.map || jsVigCache.map.length < size) {
    jsVigCache.map = new Uint16Array(size);
  }
  const map = jsVigCache.map;
  const invHalfW = 2.0 / width;
  const invHalfH = 2.0 / height;
  const invSpan = 1.0 / (feather + 1e-5);

  for (let y = 0; y < height; ++y) {
    const ny = y * invHalfH - 1.0;
    const ny2 = ny * ny;
    const rowOff = y * width;
    for (let x = 0; x < width; ++x) {
      const nx = x * invHalfW - 1.0;
      const dist = Math.sqrt(nx * nx + ny2) * 0.7071;
      const t = dist <= midpoint ? 0.0 : clamp01((dist - midpoint) * invSpan);
      const factor = clamp01(1.0 - effVig * t * t);
      map[rowOff + x] = (factor * 32768.0 + 0.5) | 0;
    }
  }

  jsVigCache.key = key;
  jsVigCache.width = width;
  jsVigCache.height = height;
  return map;
}

// Separable running-sum 1D box blur (mirrors cpp_core/src/halation.cpp)
function boxBlur1DJS(src, dst, w, h, radius, horizontal) {
  if (w <= 0 || h <= 0) return;
  if (radius <= 0) {
    dst.set(src.subarray(0, w * h * 3));
    return;
  }
  const invK = 1.0 / (2.0 * radius + 1.0);
  if (horizontal) {
    for (let y = 0; y < h; ++y) {
      const row = y * w * 3;
      const f0 = src[row], f1 = src[row + 1], f2 = src[row + 2];
      const lIdx = row + (w - 1) * 3;
      const l0 = src[lIdx], l1 = src[lIdx + 1], l2 = src[lIdx + 2];
      let sr = f0 * (radius + 1), sg = f1 * (radius + 1), sb = f2 * (radius + 1);
      for (let i = 1; i <= radius; ++i) {
        const c = row + (i < w ? i : w - 1) * 3;
        sr += src[c]; sg += src[c + 1]; sb += src[c + 2];
      }
      for (let x = 0; x < w; ++x) {
        const d = row + x * 3;
        dst[d] = sr * invK; dst[d + 1] = sg * invK; dst[d + 2] = sb * invK;
        const xr = x - radius;
        const xa = x + radius + 1;
        const rr = xr >= 0 ? src[row + xr * 3] : f0;
        const rg = xr >= 0 ? src[row + xr * 3 + 1] : f1;
        const rb = xr >= 0 ? src[row + xr * 3 + 2] : f2;
        const ar = xa < w ? src[row + xa * 3] : l0;
        const ag = xa < w ? src[row + xa * 3 + 1] : l1;
        const ab = xa < w ? src[row + xa * 3 + 2] : l2;
        sr += ar - rr; sg += ag - rg; sb += ab - rb;
      }
    }
  } else {
    const rowFloats = w * 3;
    const acc = new Float32Array(rowFloats);
    const lastRowOff = (h - 1) * rowFloats;
    const initMult = radius + 1;
    for (let k = 0; k < rowFloats; ++k) acc[k] = src[k] * initMult;
    for (let i = 1; i <= radius; ++i) {
      const rOff = (i < h ? i : h - 1) * rowFloats;
      for (let k = 0; k < rowFloats; ++k) acc[k] += src[rOff + k];
    }
    for (let y = 0; y < h; ++y) {
      const dOff = y * rowFloats;
      for (let k = 0; k < rowFloats; ++k) dst[dOff + k] = acc[k] * invK;
      const yr = y - radius;
      const ya = y + radius + 1;
      const remOff = yr >= 0 ? yr * rowFloats : 0;
      const addOff = ya < h ? ya * rowFloats : lastRowOff;
      for (let k = 0; k < rowFloats; ++k) acc[k] += src[addOff + k] - src[remOff + k];
    }
  }
}

function applyHalationBloomJS(pixels, width, height, threshold, radius, tint, intensity, isBloom) {
  if (!pixels || width <= 0 || height <= 0 || intensity <= 1e-4 || radius <= 0) return;

  const downscale = Math.max(1, (radius / 4) | 0);
  const dw = Math.max(1, (width / downscale) | 0);
  const dh = Math.max(1, (height / downscale) | 0);
  const reqSize = dw * dh * 3;

  if (!jsHalationScratch.bufA || jsHalationScratch.bufA.length < reqSize) {
    jsHalationScratch.bufA = new Float32Array(reqSize);
    jsHalationScratch.bufB = new Float32Array(reqSize);
  }
  if (!jsHalationScratch.x0 || jsHalationScratch.x0.length < width) {
    jsHalationScratch.x0 = new Int32Array(width);
    jsHalationScratch.x1 = new Int32Array(width);
    jsHalationScratch.fx = new Float32Array(width);
  }

  const bufA = jsHalationScratch.bufA;
  const bufB = jsHalationScratch.bufB;
  const x0Lut = jsHalationScratch.x0;
  const x1Lut = jsHalationScratch.x1;
  const fxLut = jsHalationScratch.fx;

  const invThrSpan = 1.0 / (1.0 - threshold + 1e-5);
  const t0 = tint[0], t1 = tint[1], t2 = tint[2];

  for (let dy = 0; dy < dh; ++dy) {
    const sy0 = dy * downscale;
    const sy1 = Math.min(height, (dy + 1) * downscale);
    for (let dx = 0; dx < dw; ++dx) {
      const sx0 = dx * downscale;
      const sx1 = Math.min(width, (dx + 1) * downscale);
      let sr = 0, sg = 0, sb = 0;
      const count = (sy1 - sy0) * (sx1 - sx0);
      for (let sy = sy0; sy < sy1; ++sy) {
        const rOff = sy * width * 4;
        for (let sx = sx0; sx < sx1; ++sx) {
          const p = rOff + sx * 4;
          sr += pixels[p]; sg += pixels[p + 1]; sb += pixels[p + 2];
        }
      }
      const invCnt = count > 0 ? 1.0 / (count * 255.0) : 0.0;
      const lum = 0.299 * sr * invCnt + 0.587 * sg * invCnt + 0.114 * sb * invCnt;
      let excess = 0.0;
      if (lum > threshold) {
        excess = (lum - threshold) * invThrSpan;
        if (isBloom) excess *= excess;
      }
      const idx = (dy * dw + dx) * 3;
      bufA[idx] = excess * t0;
      bufA[idx + 1] = excess * t1;
      bufA[idx + 2] = excess * t2;
    }
  }

  const effRadius = Math.max(1, (radius / downscale) | 0);
  boxBlur1DJS(bufA, bufB, dw, dh, effRadius, true);
  boxBlur1DJS(bufB, bufA, dw, dh, effRadius, false);
  boxBlur1DJS(bufA, bufB, dw, dh, effRadius, true);
  boxBlur1DJS(bufB, bufA, dw, dh, effRadius, false);

  const invDs = 1.0 / downscale;
  const maxU = dw - 1;
  const maxV = dh - 1;
  for (let x = 0; x < width; ++x) {
    const u = Math.max(0.0, Math.min(maxU, (x + 0.5) * invDs - 0.5));
    const x0 = u | 0;
    x0Lut[x] = x0 * 3;
    x1Lut[x] = (x0 + 1 < dw ? x0 + 1 : dw - 1) * 3;
    fxLut[x] = u - x0;
  }

  const inv255 = 1.0 / 255.0;
  for (let y = 0; y < height; ++y) {
    const v = Math.max(0.0, Math.min(maxV, (y + 0.5) * invDs - 0.5));
    const y0 = v | 0;
    const y1 = y0 + 1 < dh ? y0 + 1 : dh - 1;
    const fy = v - y0;
    const invFy = 1.0 - fy;
    const b0 = y0 * dw * 3;
    const b1 = y1 * dw * 3;
    const rowOff = y * width * 4;

    for (let x = 0; x < width; ++x) {
      const o0 = x0Lut[x];
      const o1 = x1Lut[x];
      const fx = fxLut[x];
      const invFx = 1.0 - fx;
      const w00 = invFx * invFy;
      const w10 = fx * invFy;
      const w01 = invFx * fy;
      const w11 = fx * fy;

      const gr = Math.max(0.0, bufA[b0 + o0] * w00 + bufA[b0 + o1] * w10 + bufA[b1 + o0] * w01 + bufA[b1 + o1] * w11) * intensity;
      const gg = Math.max(0.0, bufA[b0 + o0 + 1] * w00 + bufA[b0 + o1 + 1] * w10 + bufA[b1 + o0 + 1] * w01 + bufA[b1 + o1 + 1] * w11) * intensity;
      const gb = Math.max(0.0, bufA[b0 + o0 + 2] * w00 + bufA[b0 + o1 + 2] * w10 + bufA[b1 + o0 + 2] * w01 + bufA[b1 + o1 + 2] * w11) * intensity;

      const p = rowOff + x * 4;
      const br = pixels[p] * inv255;
      const bg = pixels[p + 1] * inv255;
      const bb = pixels[p + 2] * inv255;

      const fr = br + gr - br * gr;
      const fg = bg + gg - bg * gg;
      const fb = bb + gb - bb * gb;

      pixels[p] = (clamp01(fr) * 255.0) | 0;
      pixels[p + 1] = (clamp01(fg) * 255.0) | 0;
      pixels[p + 2] = (clamp01(fb) * 255.0) | 0;
    }
  }
}

/**
 * Data-driven 3D-LUT JS parity engine executing canonical cpp_core recipes
 * exported in `recipes_catalog.js`. Matches C++ `film_engine_process_live_rgba`.
 */
function processImageJS(pixels, width, height, filterId, params) {
  const p = params || {};
  const intensity = clamp01(p.intensity ?? 1.0);
  const grainMult = p.grainStrength ?? 1.0;
  const vignetteMult = p.vignetteStrength ?? 1.0;
  const exposure = p.exposure ?? 0.0;
  const temperature = p.temperature ?? 0.0;
  const tint = p.tint ?? 0.0;
  const contrast = p.contrast ?? 0.0;
  const grainSeed = (p.grainSeed && p.grainSeed !== 0) ? (p.grainSeed >>> 0) : 42;

  // Fast exit when zero intensity or unmodified Original baseline
  if (intensity <= 1e-4) return;
  if (
    filterId === 0 &&
    Math.abs(exposure) < 1e-4 &&
    Math.abs(temperature) < 1e-4 &&
    Math.abs(tint) < 1e-4 &&
    Math.abs(contrast) < 1e-4
  ) {
    return;
  }

  const recipes = getCoreRecipes();
  const recipe = recipes[String(filterId)] || recipes['0'] || {
    masterCurve: [[0, 0], [1, 1]],
    isMonochrome: false,
    saturation: 0,
    vibrance: 0,
    shadowTint: [0, 0, 0],
    highlightTint: [0, 0, 0],
    splitPivot: 0.5,
    enableSelectiveHsl: false,
    grainIntensity: 0,
    grainSize: 1.0,
    enableHalation: false,
    enableBloom: false,
    vignetteAmount: 0,
    vignetteMidpoint: 0.5,
    vignetteFeather: 0.5,
  };

  // 1. Cached 33^3 tetrahedral 3D LUT (steps 1..7)
  const lut = ensureJsLut3D(filterId, recipe, exposure, temperature, tint, contrast);
  const lutRgb = lut.rgb;
  const N = lut.N;
  const sc = ((N - 1) << 16) / 255 | 0;
  const strideG = N * 3;
  const strideB = N * N * 3;
  const inv4095 = 1.0 / 4095.0;
  const inv255 = 1.0 / 255.0;

  // 2. Cached Q15 vignette map
  const effVig = (recipe.vignetteAmount || 0) * vignetteMult;
  const hasVig = effVig > 1e-4;
  const vigMap = hasVig
    ? ensureJsVignetteMap(width, height, effVig, recipe.vignetteMidpoint ?? 0.5, recipe.vignetteFeather ?? 0.5)
    : null;

  // 3. Resolution-independent grain parameters (two-way resScale matching cpp_core)
  const maxDim = Math.max(width, height);
  const resScale = maxDim / 1080.0;
  const grainSize = recipe.grainSize || 1.0;
  const grainCellPx = Math.max(1.0, grainSize * resScale);
  const grainAmpScale = Math.min(1.0, grainSize * resScale);
  const effGrain = (recipe.grainIntensity || 0) * grainMult * grainAmpScale;
  const invGrainCell = 1.0 / grainCellPx;
  const grainAmp = effGrain * 0.12;
  const hasGrain = effGrain > 1e-4;
  const hasMix = intensity < 0.999;

  for (let y = 0; y < height; ++y) {
    const rowOff = y * width * 4;
    const vigRowOff = y * width;
    const sampleY = hasGrain ? ((y * invGrainCell) | 0) : 0;
    let lastSampleX = -1;
    let cachedNoise = 0.0;

    for (let x = 0; x < width; ++x) {
      const idx = rowOff + x * 4;
      const r8 = pixels[idx];
      const g8 = pixels[idx + 1];
      const b8 = pixels[idx + 2];

      // Tetrahedral 3D LUT interpolation (exact port of cpp_core/src/lut3d.h)
      let fr = r8 * sc;
      let fg = g8 * sc;
      let fb = b8 * sc;
      let ri = fr >>> 16;
      let gi = fg >>> 16;
      let bi = fb >>> 16;
      if (ri >= N - 1) { ri = N - 2; fr = (N - 1) << 16; }
      if (gi >= N - 1) { gi = N - 2; fg = (N - 1) << 16; }
      if (bi >= N - 1) { bi = N - 2; fb = (N - 1) << 16; }

      const dr = fr & 0xFFFF;
      const dg = fg & 0xFFFF;
      const db = fb & 0xFFFF;

      const o000 = bi * strideB + gi * strideG + ri * 3;
      const o111 = o000 + strideB + strideG + 3;
      let o1, o2, d1, d2, d3;

      if (dr >= dg) {
        if (dg >= db) {
          o1 = o000 + 3; o2 = o000 + strideG + 3; d1 = dr; d2 = dg; d3 = db;
        } else if (dr >= db) {
          o1 = o000 + 3; o2 = o000 + strideB + 3; d1 = dr; d2 = db; d3 = dg;
        } else {
          o1 = o000 + strideB; o2 = o000 + strideB + 3; d1 = db; d2 = dr; d3 = dg;
        }
      } else {
        if (db >= dg) {
          o1 = o000 + strideB; o2 = o000 + strideB + strideG; d1 = db; d2 = dg; d3 = dr;
        } else if (db >= dr) {
          o1 = o000 + strideG; o2 = o000 + strideB + strideG; d1 = dg; d2 = db; d3 = dr;
        } else {
          o1 = o000 + strideG; o2 = o000 + strideG + 3; d1 = dg; d2 = dr; d3 = db;
        }
      }

      const v0r = lutRgb[o000],     v1r = lutRgb[o1],     v2r = lutRgb[o2],     v3r = lutRgb[o111];
      const v0g = lutRgb[o000 + 1], v1g = lutRgb[o1 + 1], v2g = lutRgb[o2 + 1], v3g = lutRgb[o111 + 1];
      const v0b = lutRgb[o000 + 2], v1b = lutRgb[o1 + 2], v2b = lutRgb[o2 + 2], v3b = lutRgb[o111 + 2];

      let outR12 = v0r + ((d1 * (v1r - v0r) + d2 * (v2r - v1r) + d3 * (v3r - v2r)) >> 16);
      let outG12 = v0g + ((d1 * (v1g - v0g) + d2 * (v2g - v1g) + d3 * (v3g - v2g)) >> 16);
      let outB12 = v0b + ((d1 * (v1b - v0b) + d2 * (v2b - v1b) + d3 * (v3b - v2b)) >> 16);
      if (outR12 < 0) outR12 = 0; else if (outR12 > 4095) outR12 = 4095;
      if (outG12 < 0) outG12 = 0; else if (outG12 > 4095) outG12 = 4095;
      if (outB12 < 0) outB12 = 0; else if (outB12 > 4095) outB12 = 4095;

      let r = outR12 * inv4095;
      let g = outG12 * inv4095;
      let b = outB12 * inv4095;

      if (hasVig) {
        const vf = vigMap[vigRowOff + x] * (1.0 / 32768.0);
        r *= vf; g *= vf; b *= vf;
      }

      if (hasGrain) {
        const sampleX = (x * invGrainCell) | 0;
        if (sampleX !== lastSampleX) {
          lastSampleX = sampleX;
          cachedNoise = fastGaussianNoiseJS(sampleX, sampleY, grainSeed);
        }
        const curLum = clamp01(0.299 * r + 0.587 * g + 0.114 * b);
        const lumWeight = clamp01(4.0 * curLum * (1.0 - curLum));
        const gOff = cachedNoise * grainAmp * lumWeight;
        r = clamp01(r + gOff);
        g = clamp01(g + gOff);
        b = clamp01(b + gOff);
      }

      if (hasMix) {
        const oR = r8 * inv255;
        const oG = g8 * inv255;
        const oB = b8 * inv255;
        r = oR + intensity * (r - oR);
        g = oG + intensity * (g - oG);
        b = oB + intensity * (b - oB);
      }

      pixels[idx]     = (clamp01(r) * 255.0 + 0.5) | 0;
      pixels[idx + 1] = (clamp01(g) * 255.0 + 0.5) | 0;
      pixels[idx + 2] = (clamp01(b) * 255.0 + 0.5) | 0;
    }
  }

  // 4. Halation / Bloom diffusion post-pass
  if (intensity > 0.05) {
    if (recipe.enableHalation) {
      const scaledRad = Math.max(1, Math.round((recipe.halationRadius || 8) * resScale));
      applyHalationBloomJS(
        pixels, width, height,
        recipe.halationThreshold ?? 0.85,
        scaledRad,
        recipe.halationColor || [1.0, 0.22, 0.05],
        (recipe.halationIntensity ?? 0.4) * intensity,
        false
      );
    } else if (recipe.enableBloom) {
      const scaledRad = Math.max(1, Math.round((recipe.bloomRadius || 10) * resScale));
      applyHalationBloomJS(
        pixels, width, height,
        0.60,
        scaledRad,
        [1.0, 0.95, 0.90],
        (recipe.bloomIntensity ?? 0.35) * intensity,
        true
      );
    }
  }
}

/**
 * Executes pixel processing via the attached cpp_core WebAssembly engine.
 * Re-reads HEAP views fresh after any allocation/call to remain safe under
 * -sALLOW_MEMORY_GROWTH buffer detachment.
 */
function processImageWasm(pixels, imgW, imgH, filterId, params) {
  const p = params || {};
  const byteLen = imgW * imgH * 4;
  if (!wasmBufPtr || wasmBufSize < byteLen) {
    if (wasmBufPtr) {
      wasmEngine._free(wasmBufPtr);
      wasmBufPtr = 0;
      wasmBufSize = 0;
    }
    wasmBufPtr = wasmEngine._malloc(byteLen);
    if (!wasmBufPtr) throw new Error('WASM _malloc failed');
    wasmBufSize = byteLen;
  }

  // Write source pixels into persistent WASM linear memory buffer
  wasmEngine.HEAPU8.set(pixels, wasmBufPtr);

  let timings = null;
  let pipeline = 'scalar';

  if (
    !p.exactReference &&
    wasmParamsPtr &&
    typeof wasmEngine._film_engine_process_live_rgba === 'function'
  ) {
    pipeline = 'lut3d';
    const baseI32 = wasmParamsPtr >> 2;
    const heap32 = wasmEngine.HEAP32;
    const heapF32 = wasmEngine.HEAPF32;

    // Exact layout of film_live_frame_params_t (12 x 4-byte fields = 48 bytes)
    heap32[baseI32 + 0] = filterId | 0;
    heapF32[baseI32 + 1] = p.intensity ?? 1.0;
    heapF32[baseI32 + 2] = p.grainStrength ?? 1.0;
    heapF32[baseI32 + 3] = p.vignetteStrength ?? 1.0;
    heapF32[baseI32 + 4] = p.exposure ?? 0.0;
    heapF32[baseI32 + 5] = p.temperature ?? 0.0;
    heapF32[baseI32 + 6] = p.tint ?? 0.0;
    heapF32[baseI32 + 7] = p.contrast ?? 0.0;
    heap32[baseI32 + 8] = (p.grainSeed ?? 0) | 0;
    heap32[baseI32 + 9] = 0;  // rotation_degrees
    heap32[baseI32 + 10] = 0; // mirror
    heap32[baseI32 + 11] = 0; // out_max_long_edge

    const rc = wasmEngine._film_engine_process_live_rgba(
      wasmCtx,
      wasmBufPtr,
      imgW,
      imgH,
      imgW * 4,
      wasmParamsPtr
    );
    if (rc !== 0) {
      throw new Error(`film_engine_process_live_rgba returned ${rc}`);
    }

    if (wasmTimingsPtr && typeof wasmEngine._film_engine_get_last_timings === 'function') {
      wasmEngine._film_engine_get_last_timings(wasmCtx, wasmTimingsPtr);
      const tBase = wasmTimingsPtr >> 2;
      const tHeap = wasmEngine.HEAPF32;
      timings = {
        totalMs: tHeap[tBase + 0],
        pixelMs: tHeap[tBase + 1],
        vigMapMs: tHeap[tBase + 2],
        halationMs: tHeap[tBase + 5],
        lutBakeMs: tHeap[tBase + 6],
      };
    }
  } else {
    const rc = wasmEngine._film_engine_process_rgba(
      wasmCtx,
      wasmBufPtr,
      imgW,
      imgH,
      imgW * 4,
      filterId,
      p.intensity ?? 1.0,
      p.grainStrength ?? 1.0,
      p.vignetteStrength ?? 1.0,
      p.exposure ?? 0.0,
      p.temperature ?? 0.0
    );
    if (rc !== 0) {
      throw new Error(`film_engine_process_rgba returned ${rc}`);
    }
  }

  // Re-read wasmEngine.HEAPU8 fresh after C++ call (handles ALLOW_MEMORY_GROWTH)
  pixels.set(wasmEngine.HEAPU8.subarray(wasmBufPtr, wasmBufPtr + byteLen));
  return { pipeline, timings };
}

function handleWorkerMessage(data, postMessageFn) {
  if (!data) return;

  // Cache source pixels inside worker so repeated slider/filter edits avoid 16MB clones
  if (data.type === 'set_image') {
    cachedSourcePixels = new Uint8Array(data.rgbaBuffer);
    cachedSourceWidth = data.width;
    cachedSourceHeight = data.height;
    return;
  }

  if (data.type === 'set_locale' || data.type === 'get_catalog') {
    if (data.locale) currentLocale = data.locale;
    const wasmCat = isWasmReady ? queryCatalogFromWasm(wasmEngine, currentLocale) : null;
    if (typeof postMessageFn === 'function') {
      postMessageFn({
        type: 'catalog',
        locale: currentLocale,
        catalog: wasmCat || localizeFallbackCatalog(currentLocale),
        source: wasmCat ? 'wasm' : 'core_export',
      });
    }
    return;
  }

  if (data.type === 'apply_config') {
    let applied = false;
    if (isWasmReady && wasmEngine && typeof wasmEngine._film_engine_apply_config_json === 'function') {
      const rc = withWasmCString(wasmEngine, data.configJson || '', (ptr) =>
        wasmEngine._film_engine_apply_config_json(ptr)
      );
      applied = rc === 0;
    }
    if (data.locale) currentLocale = data.locale;
    const wasmCat = isWasmReady ? queryCatalogFromWasm(wasmEngine, currentLocale) : null;
    if (typeof postMessageFn === 'function') {
      postMessageFn({
        type: 'catalog',
        locale: currentLocale,
        applied,
        catalog: wasmCat || localizeFallbackCatalog(currentLocale),
        source: wasmCat ? 'wasm' : 'core_export',
      });
    }
    return;
  }

  const { id, generation, rgbaBuffer, useCachedSource, width, height, filterId, params } = data;
  const startTime = performance.now();

  let engineType = 'javascript';
  let pipeline = 'lut3d';
  let timings = null;
  let pixels;
  let imgW = width;
  let imgH = height;

  if (useCachedSource && cachedSourcePixels) {
    pixels = cachedSourcePixels.slice();
    imgW = cachedSourceWidth;
    imgH = cachedSourceHeight;
  } else {
    pixels = new Uint8Array(rgbaBuffer);
  }

  if (isWasmReady && wasmEngine && wasmCtx) {
    try {
      engineType = 'wasm';
      const meta = processImageWasm(pixels, imgW, imgH, filterId, params);
      pipeline = meta.pipeline;
      timings = meta.timings;
    } catch (err) {
      console.warn('WASM execution failed, falling back to JS:', err);
      processImageJS(pixels, imgW, imgH, filterId, params);
      engineType = 'javascript_fallback';
      pipeline = 'lut3d';
    }
  } else {
    processImageJS(pixels, imgW, imgH, filterId, params);
  }

  const latencyMs = performance.now() - startTime;

  if (typeof postMessageFn === 'function') {
    postMessageFn({
      id,
      generation,
      rgbaBuffer: pixels.buffer,
      width: imgW,
      height: imgH,
      filterId,
      latencyMs,
      engineType,
      pipeline,
      timings,
    }, [pixels.buffer]); // Zero-copy transfer
  }
}

// Processing dispatcher (strictly restricted to Web Worker scope)
if (IS_WORKER_SCOPE) {
  self.onmessage = function(e) {
    handleWorkerMessage(e.data, (payload, transfer) => self.postMessage(payload, transfer));
  };
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    JSSpline,
    processImageJS,
    handleWorkerMessage,
    hash2dJS,
    fastGaussianNoiseJS,
    attachWasmModule,
    detachWasmModule,
    queryCatalogFromWasm,
  };
}
