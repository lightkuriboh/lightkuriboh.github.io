// MorphoGen 3D Biomedical Atlas — Application Bootstrap & Reactive Coordinator
import { t } from './data/i18n.js';
import { ORIGIN_GROUPS, getMilestoneForStage } from './data/homology.js';
import { STRUCTURE_BY_ID } from './data/structures.js';
import { CLINICAL_CORRELATES } from './data/clinical.js';
import { AnatomyMorphEngine } from './engine/geometry.js';
import { AtlasRenderer } from './engine/renderer.js';
import { ControlsView } from './ui/controls.js';
import { InspectorView } from './ui/inspector.js';
import { HomologyView } from './ui/homologyView.js';
import { EndocrineView } from './ui/endocrineView.js';
import { ClinicalView } from './ui/clinicalView.js';

const CLINICAL_BY_ID = Object.fromEntries(CLINICAL_CORRELATES.map((c) => [c.id, c]));

const state = {
  lang: localStorage.getItem('morphogen-lang') === 'vi' ? 'vi' : 'en',
  theme: localStorage.getItem('morphogen-theme') === 'light' ? 'light' : 'dark',
  renderMode: 'tissue', // 'tissue' | 'clay'
  phototype: 0,         // 0 | 1 | 2
  sexMorph: 1.0,        // 0.0 (46,XX) .. 1.0 (46,XY)
  stage: 1.0,           // 0.0 (Week 7) .. 1.0 (Adult)
  arousal: 0.12,        // 0.0 .. 1.0 (NO-cGMP vasocongestion)
  opacity: 1.0,         // 0.0 .. 1.0 (Scrotal / Superficial opacity)
  cutaway: 0.0,         // 0.0 .. 1.0 (Anatomical surgical cutaway window)
  cutawayMode: 'anterior', // 'anterior' | 'hemi' | 'deep'
  selectedStructure: 0,
  highlightOrigin: 0,
  showLabels: false,
  panelHidden: false,
  uiHidden: false,
  clinicalId: null,
  clinicalVariant: null,
  animMode: null        // null | 'sex' | 'stage' | 'arousal'
};

let engine;
let renderer;
let currentGeometry;
let controlsView;
let inspectorView;
let homologyView;
let endocrineView;
let clinicalView;
let geomDirty = true;

const announcer = document.getElementById('sr-announcer');
function announce(msg) {
  if (!announcer) return;
  announcer.textContent = '';
  requestAnimationFrame(() => {
    announcer.textContent = msg;
  });
}

function applyStaticI18n() {
  const lang = state.lang;
  document.documentElement.lang = lang;
  document.title = t(lang, 'pageTitle');

  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.dataset.i18n;
    el.textContent = t(lang, key);
  });
  document.querySelectorAll('[data-i18n-aria]').forEach((el) => {
    el.setAttribute('aria-label', t(lang, el.dataset.i18nAria));
  });
  document.querySelectorAll('[data-i18n-title]').forEach((el) => {
    el.setAttribute('title', t(lang, el.dataset.i18nTitle));
  });

  const guideBody = document.getElementById('guide-dialog-body');
  if (guideBody) guideBody.innerHTML = t(lang, 'guideHtml');

  document.getElementById('btn-lang-en')?.setAttribute('aria-pressed', String(lang === 'en'));
  document.getElementById('btn-lang-vi')?.setAttribute('aria-pressed', String(lang === 'vi'));
}

function applyTheme() {
  document.documentElement.dataset.theme = state.theme;
  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) metaTheme.content = state.theme === 'dark' ? '#0b0f17' : '#e7edf5';
  document.getElementById('btn-theme-toggle')?.setAttribute('aria-pressed', String(state.theme === 'light'));
}

function applyUiVisibility() {
  document.documentElement.dataset.panelHidden = String(state.panelHidden);
  document.documentElement.dataset.uiHidden = String(state.uiHidden);

  const panelBtn = document.getElementById('btn-panel-toggle');
  if (panelBtn) panelBtn.setAttribute('aria-pressed', String(state.panelHidden));

  const uiBtn = document.getElementById('btn-ui-toggle');
  if (uiBtn) uiBtn.setAttribute('aria-pressed', String(state.uiHidden));

  const restoreBtn = document.getElementById('btn-ui-restore');
  if (restoreBtn) restoreBtn.hidden = !state.uiHidden;

  if (renderer) {
    requestAnimationFrame(() => renderer.resize());
  }
}

function rebuildGeometry() {
  currentGeometry = engine.update(state);
  renderer.uploadMeshes(currentGeometry.meshes, currentGeometry.cutBounds);
  geomDirty = false;
  updateHud();
}

function updateHud() {
  const lang = state.lang;
  const ms = getMilestoneForStage(state.stage);
  const tel = currentGeometry.telemetry;

  const sexPct = Math.round(state.sexMorph * 100);
  const sexLabel = state.stage < 0.05
    ? (lang === 'vi' ? 'Bất định (Tuần 7)' : 'Indifferent (Wk 7)')
    : sexPct <= 5 ? '46,XX (0%)' : sexPct >= 95 ? '46,XY (100%)' : `${sexPct}% XY`;

  document.getElementById('hud-sex-val').textContent = sexLabel;
  document.getElementById('hud-stage-val').textContent = lang === 'vi' ? ms.shortVi : ms.shortEn;
  document.getElementById('hud-arousal-val').textContent = `${Math.round(state.arousal * 100)}% · ${tel.icpMmHg} mmHg`;
  document.getElementById('hud-asym-val').textContent = tel.leftLowerMm > 0.5
    ? `−${tel.leftLowerMm.toFixed(1)} mm (L)`
    : (lang === 'vi' ? 'Trong chậu' : 'Intrapelvic');

  // Header & Overlay toggles
  document.getElementById('btn-mode-tissue').setAttribute('aria-pressed', String(state.renderMode === 'tissue'));
  document.getElementById('btn-mode-clay').setAttribute('aria-pressed', String(state.renderMode === 'clay'));
  document.getElementById('clay-legend').hidden = state.renderMode !== 'clay';
  document.getElementById('btn-labels-toggle').setAttribute('aria-pressed', String(state.showLabels));

  // Quick preset highlight
  document.querySelectorAll('[data-preset]').forEach((btn) => {
    const p = btn.dataset.preset;
    const isAct =
      (p === 'wk7' && state.stage < 0.05) ||
      (p === 'xx' && state.stage > 0.95 && state.sexMorph < 0.05 && !state.clinicalId) ||
      (p === 'mid' && state.stage > 0.95 && Math.abs(state.sexMorph - 0.5) < 0.06 && !state.clinicalId) ||
      (p === 'xy' && state.stage > 0.95 && state.sexMorph > 0.95 && !state.clinicalId);
    btn.classList.toggle('active', isAct);
  });

  // Clinical banner
  const banner = document.getElementById('clinical-banner');
  if (state.clinicalId && CLINICAL_BY_ID[state.clinicalId]) {
    const c = CLINICAL_BY_ID[state.clinicalId];
    banner.hidden = false;
    document.getElementById('clinical-banner-title').textContent = lang === 'vi' ? c.titleVi : c.titleEn;
    document.getElementById('clinical-banner-sub').textContent = lang === 'vi' ? c.shortVi : c.shortEn;
  } else {
    banner.hidden = true;
  }
}

function renderAllPanels() {
  controlsView.render(state, currentGeometry.telemetry);
  inspectorView.render(state);
  homologyView.render(state);
  endocrineView.render(state);
  clinicalView.render(state);
}

// Accessible Tab Controller (roving arrow keys + hidden="until-found" + beforematch)
function setupAccessibleTabs() {
  const tablist = document.querySelector('[role="tablist"]');
  const tabs = [...tablist.querySelectorAll('[role="tab"]')];
  const panels = tabs.map((tab) => document.getElementById(tab.dataset.panel));

  function activateTab(tab, { focus = false } = {}) {
    tabs.forEach((tb, idx) => {
      const selected = tb === tab;
      tb.setAttribute('aria-selected', String(selected));
      tb.tabIndex = selected ? 0 : -1;
      const panel = panels[idx];
      if (selected) {
        panel.removeAttribute('hidden');
      } else {
        panel.hidden = 'until-found';
      }
    });
    tab.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    if (focus) tab.focus();
  }

  tabs.forEach((tab, idx) => {
    tab.addEventListener('click', () => activateTab(tab));
    tab.addEventListener('keydown', (e) => {
      let nextIdx = -1;
      if (e.key === 'ArrowRight') nextIdx = (idx + 1) % tabs.length;
      else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + tabs.length) % tabs.length;
      else if (e.key === 'Home') nextIdx = 0;
      else if (e.key === 'End') nextIdx = tabs.length - 1;
      if (nextIdx >= 0) {
        e.preventDefault();
        activateTab(tabs[nextIdx], { focus: true });
      }
    });
  });

  // Sync tab selection if browser Find-in-Page matches hidden="until-found" panel
  panels.forEach((panel, idx) => {
    panel.addEventListener('beforematch', () => activateTab(tabs[idx]));
  });

  return {
    switchToPanel(panelId) {
      const targetTab = tabs.find((tb) => tb.dataset.panel === panelId);
      if (targetTab) activateTab(targetTab);
    }
  };
}

const actions = {
  setParam(key, val, opts = {}) {
    state[key] = val;
    if (key === 'sexMorph' || key === 'stage' || key === 'arousal') {
      geomDirty = true;
    }
    if (geomDirty) rebuildGeometry();
    else updateHud();

    if (opts.fromSlider) {
      controlsView.syncLive(state, currentGeometry.telemetry);
      endocrineView.render(state);
    } else {
      controlsView.render(state, currentGeometry.telemetry);
      endocrineView.render(state);
    }
  },

  setCutawayMode(mode) {
    state.cutawayMode = mode;
    if (state.cutaway < 0.35) state.cutaway = 0.65;
    updateHud();
    controlsView.render(state, currentGeometry.telemetry);
  },

  setRenderMode(mode) {
    state.renderMode = mode;
    updateHud();
    announce(mode === 'clay' ? t(state.lang, 'modeClay') : t(state.lang, 'modeTissue'));
  },

  setHighlightOrigin(oid) {
    state.highlightOrigin = oid;
    homologyView.render(state);
  },

  ensureInternalVisible() {
    if (state.cutaway < 0.5 && state.opacity > 0.55) {
      state.cutaway = 0.68;
      state.opacity = 0.45;
      controlsView.render(state, currentGeometry.telemetry);
    }
  },

  toggleAnim(mode) {
    state.animMode = state.animMode === mode ? null : mode;
    controlsView.render(state, currentGeometry.telemetry);
  },

  selectStructure(id, { focusCamera = false, switchTab = false } = {}) {
    state.selectedStructure = id;
    const s = STRUCTURE_BY_ID[id];
    if (s) {
      if (s.internal && state.cutaway < 0.45 && state.opacity > 0.6) {
        state.cutaway = 0.68;
        state.opacity = 0.42;
        if (id === 4 || id === 8 || id === 9 || id === 20 || id === 21 || id === 27) {
          state.cutawayMode = 'deep';
        } else {
          state.cutawayMode = 'anterior';
        }
        controlsView.render(state, currentGeometry.telemetry);
      }
      if (focusCamera) {
        this.focusStructure(id);
      }
      if (switchTab && tabController) {
        if (state.panelHidden && !state.uiHidden) {
          state.panelHidden = false;
          applyUiVisibility();
        }
        tabController.switchToPanel('panel-inspector');
      }
      announce(state.lang === 'vi' ? s.vi : s.en);
    }
    inspectorView.render(state);
  },

  focusStructure(id) {
    const s = STRUCTURE_BY_ID[id];
    const anchor = currentGeometry.anchors[id];
    if (!s || !anchor) return;
    renderer.setCameraPreset({
      yaw: s.camera.yaw,
      pitch: s.camera.pitch,
      dist: s.camera.dist,
      target: anchor
    });
  },

  revealInternal() {
    state.opacity = 0.36;
    state.cutaway = 0.72;
    controlsView.render(state, currentGeometry.telemetry);
    updateHud();
  },

  activateClinical(clinId) {
    const c = CLINICAL_BY_ID[clinId];
    if (!c) return;
    state.animMode = null;
    state.clinicalId = clinId;
    state.clinicalVariant = c.hasVariants ? c.variants[0].id : null;
    Object.assign(state, {
      sexMorph: c.simState.sexMorph,
      stage: c.simState.stage,
      arousal: c.simState.arousal,
      opacity: c.simState.opacity,
      cutaway: c.simState.cutaway,
      cutawayMode: c.simState.cutawayMode,
      selectedStructure: c.simState.highlightStructure || 0,
      highlightOrigin: 0
    });
    rebuildGeometry();
    if (c.simState.camera) {
      renderer.setCameraPreset({ ...c.simState.camera, target: [0, -1.5, 0.8] });
    }
    renderAllPanels();
    announce(state.lang === 'vi' ? c.titleVi : c.titleEn);
  },

  setClinicalVariant(clinId, variantId) {
    const c = CLINICAL_BY_ID[clinId];
    if (!c || !c.variants) return;
    const v = c.variants.find((item) => item.id === variantId);
    if (!v) return;
    state.clinicalId = clinId;
    state.clinicalVariant = variantId;
    state.stage = v.stage;
    state.sexMorph = v.sexMorph;
    state.arousal = v.arousal;
    rebuildGeometry();
    renderAllPanels();
  },

  exitClinical() {
    state.clinicalId = null;
    state.clinicalVariant = null;
    state.opacity = 1.0;
    state.cutaway = 0.0;
    state.cutawayMode = 'anterior';
    state.arousal = 0.12;
    state.stage = 1.0;
    state.sexMorph = 1.0;
    rebuildGeometry();
    renderer.setCameraPreset('anterior');
    renderAllPanels();
  }
};

let tabController;

function registerPwa() {
  const badge = document.getElementById('pwa-status-badge');
  const syncOnline = () => {
    if (!badge) return;
    const online = navigator.onLine;
    badge.dataset.status = online ? 'online' : 'offline';
    badge.textContent = online ? t(state.lang, 'pwaReady') : t(state.lang, 'pwaOffline');
  };
  window.addEventListener('online', syncOnline);
  window.addEventListener('offline', syncOnline);
  syncOnline();

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js').catch(() => {
      // Service worker registration gracefully skipped on non-HTTP contexts
    });
  }
}

function applyUrlParams() {
  const params = new URLSearchParams(window.location.search);
  if (params.get('lang') === 'vi' || params.get('lang') === 'en') {
    state.lang = params.get('lang');
  }
  if (params.get('theme') === 'light' || params.get('theme') === 'dark') {
    state.theme = params.get('theme');
  }
  if (params.get('mode') === 'clay' || params.get('mode') === 'tissue') {
    state.renderMode = params.get('mode');
  }
  const numParam = (k, field) => {
    if (params.has(k)) {
      const v = Number(params.get(k));
      if (Number.isFinite(v)) state[field] = Math.max(0, Math.min(1, v));
    }
  };
  numParam('sex', 'sexMorph');
  numParam('stage', 'stage');
  numParam('arousal', 'arousal');
  numParam('opacity', 'opacity');
  numParam('cutaway', 'cutaway');
  if (['anterior', 'hemi', 'deep'].includes(params.get('cutMode'))) {
    state.cutawayMode = params.get('cutMode');
  }
  if (params.has('tone')) {
    const tone = Number(params.get('tone'));
    if ([0, 1, 2].includes(tone)) state.phototype = tone;
  }
  if (params.get('pins') === '1') state.showLabels = true;
  if (params.get('panel') === '0') state.panelHidden = true;
  if (params.get('ui') === '0') state.uiHidden = true;
}

function init() {
  applyUrlParams();
  applyTheme();
  applyUiVisibility();
  applyStaticI18n();
  tabController = setupAccessibleTabs();

  const canvas = document.getElementById('webgl-canvas');
  const hoverEl = document.getElementById('hover-readout');
  const hoverDot = document.getElementById('hover-dot');
  const hoverName = document.getElementById('hover-name');
  const hoverLatin = document.getElementById('hover-latin');

  try {
    engine = new AnatomyMorphEngine();
    renderer = new AtlasRenderer(canvas, {
      getState: () => state,
      onPick: (id) => {
        actions.selectStructure(id, { focusCamera: false, switchTab: true });
      },
      onHover: (id, clientX, clientY) => {
        if (!id || !STRUCTURE_BY_ID[id]) {
          hoverEl.hidden = true;
          return;
        }
        const s = STRUCTURE_BY_ID[id];
        const og = ORIGIN_GROUPS[s.originId] || ORIGIN_GROUPS[0];
        const rect = canvas.getBoundingClientRect();
        hoverEl.hidden = false;
        hoverEl.style.left = `${clientX - rect.left}px`;
        hoverEl.style.top = `${clientY - rect.top}px`;
        hoverDot.style.background = og.colorHex;
        hoverName.textContent = `${s.id}. ${state.lang === 'vi' ? s.vi : s.en}`;
        hoverLatin.textContent = s.latin;
      }
    });
  } catch (err) {
    console.error(err);
    document.getElementById('webgl-error').hidden = false;
    return;
  }

  controlsView = new ControlsView(document.getElementById('mount-controls'), actions);
  inspectorView = new InspectorView(
    document.getElementById('mount-inspector'),
    document.getElementById('pin-overlay'),
    actions
  );
  homologyView = new HomologyView(document.getElementById('mount-homology'), actions);
  endocrineView = new EndocrineView(document.getElementById('mount-endocrine'), actions);
  clinicalView = new ClinicalView(document.getElementById('mount-clinical'), actions);

  rebuildGeometry();
  renderAllPanels();

  // Apply post-init URL params that target renderer/tabs/clinical presets
  const initParams = new URLSearchParams(window.location.search);
  if (initParams.has('clin') && CLINICAL_BY_ID[initParams.get('clin')]) {
    actions.activateClinical(initParams.get('clin'));
  }
  if (initParams.has('tab')) {
    tabController.switchToPanel(`panel-${initParams.get('tab')}`);
  }
  if (initParams.has('cam')) {
    renderer.setCameraPreset(initParams.get('cam'));
    // Snap immediately when deep-linked
    renderer.camera.yaw = renderer.camera.goalYaw;
    renderer.camera.pitch = renderer.camera.goalPitch;
    renderer.camera.dist = renderer.camera.goalDist;
    renderer.camera.target = [...renderer.camera.goalTarget];
  }

  // Header controls
  document.getElementById('btn-mode-tissue').addEventListener('click', () => actions.setRenderMode('tissue'));
  document.getElementById('btn-mode-clay').addEventListener('click', () => actions.setRenderMode('clay'));

  document.getElementById('btn-lang-en').addEventListener('click', () => {
    state.lang = 'en';
    localStorage.setItem('morphogen-lang', 'en');
    applyStaticI18n();
    updateHud();
    renderAllPanels();
  });

  document.getElementById('btn-lang-vi').addEventListener('click', () => {
    state.lang = 'vi';
    localStorage.setItem('morphogen-lang', 'vi');
    applyStaticI18n();
    updateHud();
    renderAllPanels();
  });

  document.getElementById('btn-labels-toggle').addEventListener('click', () => {
    state.showLabels = !state.showLabels;
    updateHud();
    inspectorView._rebuildPins(state);
  });

  document.getElementById('btn-panel-toggle').addEventListener('click', () => {
    state.panelHidden = !state.panelHidden;
    applyUiVisibility();
  });

  document.getElementById('btn-ui-toggle').addEventListener('click', () => {
    state.uiHidden = !state.uiHidden;
    applyUiVisibility();
    announce(t(state.lang, state.uiHidden ? 'uiHiddenAnnounce' : 'uiShownAnnounce'));
  });

  document.getElementById('btn-ui-restore').addEventListener('click', () => {
    state.uiHidden = false;
    applyUiVisibility();
    announce(t(state.lang, 'uiShownAnnounce'));
    document.getElementById('btn-ui-toggle')?.focus();
  });

  document.getElementById('btn-theme-toggle').addEventListener('click', () => {
    state.theme = state.theme === 'dark' ? 'light' : 'dark';
    localStorage.setItem('morphogen-theme', state.theme);
    applyTheme();
  });

  // Native <dialog> guide modal
  const dialog = document.getElementById('guide-dialog');
  document.getElementById('btn-info-modal').addEventListener('click', () => dialog.showModal());
  document.getElementById('btn-close-dialog').addEventListener('click', () => dialog.close());
  document.getElementById('btn-ok-dialog').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog) dialog.close();
  });

  document.getElementById('btn-exit-clinical').addEventListener('click', () => actions.exitClinical());

  // Quick developmental presets
  document.querySelectorAll('[data-preset]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.animMode = null;
      state.clinicalId = null;
      state.clinicalVariant = null;
      const p = btn.dataset.preset;
      if (p === 'wk7') {
        state.stage = 0.0;
        state.sexMorph = 0.5;
        state.arousal = 0.0;
        state.opacity = 1.0;
        state.cutaway = 0.0;
      } else if (p === 'xx') {
        state.stage = 1.0;
        state.sexMorph = 0.0;
        state.arousal = 0.14;
      } else if (p === 'mid') {
        state.stage = 1.0;
        state.sexMorph = 0.5;
        state.arousal = 0.15;
      } else if (p === 'xy') {
        state.stage = 1.0;
        state.sexMorph = 1.0;
        state.arousal = 0.12;
      }
      rebuildGeometry();
      renderAllPanels();
    });
  });

  // Camera buttons
  document.querySelectorAll('[data-cam]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const c = btn.dataset.cam;
      if (c === 'gonads' && state.cutaway < 0.45 && state.opacity > 0.55) {
        state.cutaway = 0.72;
        state.opacity = 0.42;
        state.cutawayMode = 'anterior';
        controlsView.render(state, currentGeometry.telemetry);
      }
      renderer.setCameraPreset(c);
    });
  });

  document.getElementById('btn-cam-reset').addEventListener('click', () => {
    renderer.setCameraPreset('anterior');
  });

  // Global keyboard shortcuts (ignore when typing in search input)
  window.addEventListener('keydown', (e) => {
    if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
    if (e.key === 'c' || e.key === 'C') {
      actions.setRenderMode(state.renderMode === 'clay' ? 'tissue' : 'clay');
    } else if (e.key === 'l' || e.key === 'L') {
      state.showLabels = !state.showLabels;
      updateHud();
      inspectorView._rebuildPins(state);
    } else if (e.key === 'r' || e.key === 'R') {
      renderer.setCameraPreset('anterior');
    } else if (e.key === 'p' || e.key === 'P') {
      if (!state.uiHidden) {
        state.panelHidden = !state.panelHidden;
        applyUiVisibility();
      }
    } else if (e.key === 'h' || e.key === 'H') {
      state.uiHidden = !state.uiHidden;
      applyUiVisibility();
      announce(t(state.lang, state.uiHidden ? 'uiHiddenAnnounce' : 'uiShownAnnounce'));
    } else if (e.key === 'Escape' && state.uiHidden) {
      state.uiHidden = false;
      applyUiVisibility();
      announce(t(state.lang, 'uiShownAnnounce'));
    }
  });

  registerPwa();

  // Main 60 FPS Render & Morph Loop
  let lastFrame = performance.now();
  let animPhase = 0;

  function frame(now) {
    const dt = Math.min(0.05, (now - lastFrame) * 0.001);
    lastFrame = now;

    if (state.animMode) {
      animPhase += dt;
      if (state.animMode === 'sex') {
        state.sexMorph = 0.5 + 0.5 * Math.sin(animPhase * 0.9);
        if (state.stage < 0.85) state.stage = 1.0;
        geomDirty = true;
      } else if (state.animMode === 'stage') {
        state.stage = (state.stage + dt * 0.14) % 1.02;
        if (state.stage > 1.0) state.stage = 0.0;
        geomDirty = true;
      } else if (state.animMode === 'arousal') {
        state.arousal = 0.5 - 0.5 * Math.cos(animPhase * 1.1);
        geomDirty = true;
      }
    }

    if (geomDirty) {
      rebuildGeometry();
      controlsView.syncLive(state, currentGeometry.telemetry);
    }

    renderer.render(state);
    inspectorView.updatePinPositions(state, currentGeometry.anchors, renderer);
    requestAnimationFrame(frame);
  }

  requestAnimationFrame(frame);
}

init();
