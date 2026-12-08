/**
 * Main Application Coordinator
 *
 * Modular architecture powered by cpp_core:
 *  - Filter catalog & recipes come from cpp_core via WebAssembly (`filter_worker.js`),
 *    with auto-generated `recipes_catalog.js` as the synchronous startup/fallback source.
 *  - Swatch SVG rendering delegated to `swatch_icons.js`.
 *  - Full-screen zoom/pan inspection delegated to `fullscreen_viewer.js`.
 *  - Interactive split compare delegated to `split_slider.js`.
 *  - Persistent IndexedDB gallery delegated to `library.js`.
 *  - Multi-language UI localization delegated to `i18n.js`.
 */

const _coreCatalogModule = (typeof window !== 'undefined' && window.FilmCoreCatalog)
  ? window.FilmCoreCatalog
  : (typeof require === 'function' ? require('./recipes_catalog.js') : null);

const _swatchModule = (typeof window !== 'undefined' && window.FilmSwatchIcons)
  ? window.FilmSwatchIcons
  : (typeof require === 'function' ? require('./swatch_icons.js') : null);

const _fsViewerModule = (typeof window !== 'undefined' && window.FullScreenViewer)
  ? { FullScreenViewer: window.FullScreenViewer }
  : (typeof require === 'function' ? require('./fullscreen_viewer.js') : null);

// Single source of truth exported directly from cpp_core (zero manual duplication)
const PRESETS = (_coreCatalogModule && _coreCatalogModule.CORE_PRESETS) || [];

function _localizeFallbackCatalog(locale) {
  const localize = (_coreCatalogModule && typeof _coreCatalogModule.localizePreset === 'function')
    ? _coreCatalogModule.localizePreset
    : (p) => p;
  return PRESETS.map((p) => ({
    ...localize(p, locale),
    canonicalName: p.name,
    enabled: true,
    locked: false,
    visible: true,
    adjustable: true,
    tier: 'free',
  }));
}

function _replaceElementChildren(el, nodes) {
  if (!el) return;
  if (typeof el.replaceChildren === 'function') {
    el.replaceChildren(...nodes);
  } else {
    el.innerHTML = '';
    for (const node of nodes) {
      el.appendChild(node);
    }
  }
}

async function _yieldToMain() {
  if (typeof window !== 'undefined' && window.scheduler && typeof window.scheduler.yield === 'function') {
    await window.scheduler.yield();
  } else if (typeof setTimeout === 'function') {
    await new Promise((resolve) => setTimeout(resolve, 0));
  }
}

function _blobToDataUrl(blob, fallbackFn) {
  if (blob && typeof FileReader !== 'undefined') {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result || (fallbackFn ? fallbackFn() : ''));
      reader.onerror = () => resolve(fallbackFn ? fallbackFn() : '');
      reader.readAsDataURL(blob);
    });
  }
  return Promise.resolve(fallbackFn ? fallbackFn() : '');
}

function _canvasToBlob(canvas, type = 'image/png', quality) {
  return new Promise((resolve) => {
    if (canvas && typeof canvas.toBlob === 'function') {
      canvas.toBlob((b) => resolve(b || null), type, quality);
    } else {
      resolve(null);
    }
  });
}

class FilmApp {
  constructor() {
    this.selectedFilterId = 1; // Default: Portra 400
    this.activeCategory = 'all';

    this.params = {
      intensity: 1.0,
      grainStrength: 1.0,
      vignetteStrength: 1.0,
      exposure: 0.0,
      temperature: 0.0
    };

    this.currentImgWidth = 0;
    this.currentImgHeight = 0;
    this.originalImageData = null;
    this.filteredImageData = null;

    this.jobCounter = 0;
    this.pendingJobId = null;
    this._imageGeneration = 0;
    this._isWorkerBusy = false;
    this._hasPendingJob = false;
    this._workerHasCachedSource = false;
    this._engineStatus = 'loading';
    this._catalogSource = 'core_export';

    // Favorites persistence
    try {
      const stored = localStorage.getItem('film_magic_favorites');
      this.favorites = stored ? new Set(JSON.parse(stored)) : new Set();
    } catch (_) {
      this.favorites = new Set();
    }

    this.i18n = typeof I18n !== 'undefined' ? new I18n() : null;
    this.libraryDb = typeof LibraryDB !== 'undefined' ? new LibraryDB() : null;

    const initialLocale = this.i18n ? this.i18n.locale : 'en';
    this.presets = _localizeFallbackCatalog(initialLocale);

    this.ensureFsState();
    this.initWorker();
    this.initSlider();
    this.initUI();
    this.updateActiveFilterHeader();
    this.loadSampleImage();
  }

  getPresetsCount() {
    return this.getVisibleCatalog().length;
  }

  getCatalog() {
    return Array.isArray(this.presets) && this.presets.length > 0 ? this.presets : PRESETS;
  }

  getVisibleCatalog() {
    return this.getCatalog().filter((p) => p.visible !== false);
  }

  applyCatalog(catalog, source = 'wasm') {
    if (!Array.isArray(catalog) || catalog.length === 0) return;
    this.presets = catalog;
    this._catalogSource = source;
    this.updateTabLabels();
    this.updateActiveFilterHeader();
    this.renderCarousel();
    this._refreshLibraryFilterOptions();
  }

  _refreshLibraryFilterOptions() {
    if (typeof document === 'undefined') return;
    const filterSelect = document.getElementById('libFilterSelect');
    if (!filterSelect) return;
    const prevValue = filterSelect.value || '';
    const firstOption = filterSelect.options ? filterSelect.options[0] : filterSelect.children[0];
    const nodes = [];
    if (firstOption) nodes.push(firstOption);
    for (const p of this.getVisibleCatalog()) {
      const opt = document.createElement('option');
      opt.value = p.id;
      opt.textContent = `${p.name} (${p.category})`;
      nodes.push(opt);
    }
    _replaceElementChildren(filterSelect, nodes);
    filterSelect.value = prevValue;
  }

  _updateEngineBadge() {
    if (typeof document === 'undefined') return;
    const badge = document.getElementById('engineBadge');
    if (!badge) return;
    if (this._engineStatus === 'wasm_ready') {
      badge.textContent = this.i18n ? this.i18n.t('wasmReady') : 'WASM Ready';
      badge.style.color = '#2ecc71';
    } else if (this._engineStatus === 'js_fallback') {
      badge.textContent = this.i18n ? this.i18n.t('jsEngine') : 'JS Engine';
      badge.style.color = '#e6af78';
    }
  }

  initWorker() {
    this.worker = new Worker('js/filter_worker.js');

    this.worker.onmessage = (e) => {
      const data = e.data;
      if (!data) return;

      if (data.type === 'status') {
        this._engineStatus = data.status === 'wasm_ready' ? 'wasm_ready' : 'js_fallback';
        this._updateEngineBadge();

        // Hydrate canonical catalog from cpp_core WASM when available
        if (Array.isArray(data.catalog) && data.catalog.length > 0) {
          this.applyCatalog(data.catalog, this._engineStatus === 'wasm_ready' ? 'wasm' : 'core_export');
        }
        // Sync active locale with worker if non-English on startup
        if (this.i18n && this.i18n.locale && this.i18n.locale !== 'en' && typeof this.worker.postMessage === 'function') {
          this.worker.postMessage({ type: 'set_locale', locale: this.i18n.locale });
        }
        // Re-render current image with WASM once WASM finishes async startup
        if (this._engineStatus === 'wasm_ready' && this.originalImageData) {
          this.triggerProcessing();
        }
        return;
      }

      if (data.type === 'catalog') {
        if (Array.isArray(data.catalog) && data.catalog.length > 0) {
          this.applyCatalog(data.catalog, data.source || 'wasm');
        }
        return;
      }

      // Filter processing complete
      this._isWorkerBusy = false;

      // Discard stale responses from an earlier image generation
      const isCurrentGeneration = (
        data.generation === undefined ||
        this._imageGeneration === undefined ||
        data.generation === this._imageGeneration
      );

      if (isCurrentGeneration && data.id === this.pendingJobId) {
        const uint8 = new Uint8ClampedArray(data.rgbaBuffer);
        this.filteredImageData = new ImageData(uint8, data.width, data.height);
        this.slider.renderAfter(this.filteredImageData);

        const latencyBadge = document.getElementById('latencyBadge');
        if (latencyBadge) {
          latencyBadge.textContent = `⚡ ${data.latencyMs.toFixed(1)} ms (${data.engineType})`;
        }

        if (!this._hasPendingJob) {
          const statusIndicator = document.querySelector('.status-indicator');
          if (statusIndicator) {
            statusIndicator.classList.remove('is-processing');
          }
        }
      }

      if (this._hasPendingJob) {
        this._hasPendingJob = false;
        this.triggerProcessing();
      }
    };

    this.worker.onerror = (err) => {
      console.error('Filter worker error:', err);
      this._isWorkerBusy = false;
      this._hasPendingJob = false;
      const statusIndicator = document.querySelector('.status-indicator');
      if (statusIndicator) {
        statusIndicator.classList.remove('is-processing');
      }
    };
  }

  initSlider() {
    this.slider = new SplitSlider(
      'dropZone',
      'canvasBefore',
      'canvasAfter',
      'splitDivider'
    );
  }

  updateTabLabels() {
    const catalog = this.getVisibleCatalog();
    const filmCount = catalog.filter(p => p.category === 'Film').length;
    const effectCount = catalog.filter(p => p.category === 'Effect').length;
    const allCount = catalog.length;
    const favCount = this.favorites ? this.favorites.size : 0;

    const btnAll = document.querySelector('.tab-btn[data-category="all"]');
    if (btnAll) btnAll.textContent = this.i18n ? this.i18n.t('allPresets', { count: allCount }) : `All Presets (${allCount})`;
    const btnFav = document.getElementById('tabFavorites') || document.querySelector('.tab-btn[data-category="Favorites"]');
    if (btnFav) btnFav.textContent = this.i18n ? this.i18n.t('favorites', { count: favCount }) : `Favorites (${favCount})`;
    const btnFilm = document.querySelector('.tab-btn[data-category="Film"]');
    if (btnFilm) btnFilm.textContent = this.i18n ? this.i18n.t('historicFilms', { count: filmCount }) : `Historic Films (${filmCount})`;
    const btnEffect = document.querySelector('.tab-btn[data-category="Effect"]');
    if (btnEffect) btnEffect.textContent = this.i18n ? this.i18n.t('creativeEffects', { count: effectCount }) : `Creative Effects (${effectCount})`;
    const favCountEl = document.getElementById('favCount');
    if (favCountEl) favCountEl.textContent = favCount;
  }

  initUI() {
    if (this.i18n) {
      this.i18n.applyToDOM();
      const langSelect = document.getElementById('langSelect');
      if (langSelect) {
        let stored = null;
        try {
          stored = localStorage.getItem('film_magic_locale');
        } catch (_) {}
        langSelect.value = (stored === 'auto' || !stored) ? 'auto' : this.i18n.locale;
        langSelect.addEventListener('change', async (e) => {
          await this.i18n.setLocale(e.target.value);
        });
      }

      if (typeof document !== 'undefined' && typeof document.addEventListener === 'function') {
        document.addEventListener('localechange', () => {
          // Immediately update localized fallback metadata and request canonical WASM catalog
          this.presets = _localizeFallbackCatalog(this.i18n.locale);
          if (this.worker && typeof this.worker.postMessage === 'function') {
            this.worker.postMessage({ type: 'set_locale', locale: this.i18n.locale });
          }
          this._updateEngineBadge();
          this.updateTabLabels();
          this.updateActiveFilterHeader();
          this.renderCarousel();
          const libModal = document.getElementById('libraryModal');
          if (libModal && libModal.style.display !== 'none') {
            this.renderLibraryGrid();
          }
        });
      }
    }

    this.updateTabLabels();
    this.renderCarousel();

    // Category tab buttons
    document.querySelectorAll('.tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        this.activeCategory = btn.dataset.category;
        this.renderCarousel();
      });
    });

    // Favorite toggle button in active filter bar
    const btnFav = document.getElementById('btnFavorite');
    if (btnFav) {
      btnFav.addEventListener('click', () => {
        this.toggleFavorite(this.selectedFilterId);
      });
    }

    // Header actions
    const btnSample = document.getElementById('btnSample');
    if (btnSample) {
      btnSample.addEventListener('click', () => this.loadSampleImage());
    }
    document.getElementById('btnUpload').addEventListener('click', () => document.getElementById('fileInput').click());
    document.getElementById('fileInput').addEventListener('change', (e) => this.handleFileSelect(e));
    document.getElementById('btnDownload').addEventListener('click', () => this.exportImage());

    // Library Modal Toggle
    const btnLib = document.getElementById('btnLibrary');
    if (btnLib) btnLib.addEventListener('click', () => this.openLibraryModal());
    const btnCloseLib = document.getElementById('btnCloseLibrary');
    if (btnCloseLib) btnCloseLib.addEventListener('click', () => this.closeLibraryModal());
    const libSort = document.getElementById('libSortSelect');
    if (libSort) libSort.addEventListener('change', () => this.renderLibraryGrid());
    const libFilter = document.getElementById('libFilterSelect');
    if (libFilter) libFilter.addEventListener('change', () => this.renderLibraryGrid());
    document.querySelectorAll('.lib-chip').forEach(chip => {
      chip.addEventListener('click', (e) => {
        document.querySelectorAll('.lib-chip').forEach(c => c.classList.remove('active'));
        e.target.classList.add('active');
        this.renderLibraryGrid();
      });
    });

    // Save Photo Modal Toggle
    const btnCloseSave = document.getElementById('btnCloseSavePhotoModal');
    if (btnCloseSave) btnCloseSave.addEventListener('click', () => this.closeSavePhotoModal());
    const btnDoneSave = document.getElementById('btnDoneSavePhotoModal');
    if (btnDoneSave) btnDoneSave.addEventListener('click', () => this.closeSavePhotoModal());
    const savePhotoModal = document.getElementById('savePhotoModal');
    if (savePhotoModal) {
      savePhotoModal.addEventListener('click', (e) => {
        if (e.target === savePhotoModal) this.closeSavePhotoModal();
      });
    }

    // PWA Install Prompt Handling
    const btnInstall = document.getElementById('btnInstall');
    if (btnInstall) {
      window.addEventListener('beforeinstallprompt', (e) => {
        e.preventDefault();
        this.deferredPrompt = e;
        btnInstall.style.display = 'inline-flex';
      });

      btnInstall.addEventListener('click', async () => {
        if (!this.deferredPrompt) return;
        this.deferredPrompt.prompt();
        const { outcome } = await this.deferredPrompt.userChoice;
        if (outcome === 'accepted') {
          this.showToast('Film Magic installation accepted');
        }
        this.deferredPrompt = null;
        btnInstall.style.display = 'none';
      });

      window.addEventListener('appinstalled', () => {
        this.showToast('Film Magic installed successfully!');
        if (btnInstall) btnInstall.style.display = 'none';
      });
    }

    // Tune Drawer Toggle
    const tuneDrawer = document.getElementById('tuneDrawer');
    document.getElementById('btnTune').addEventListener('click', () => {
      tuneDrawer.classList.toggle('open');
    });

    document.getElementById('btnResetTune').addEventListener('click', () => {
      this.params = { intensity: 1.0, grainStrength: 1.0, vignetteStrength: 1.0, exposure: 0.0, temperature: 0.0 };
      this.syncSliders();
      this.triggerProcessing();
    });

    // Sliders
    this.bindSlider('sliderIntensity', 'valIntensity', (v) => { this.params.intensity = v / 100; return `${v}%`; });
    this.bindSlider('sliderGrain', 'valGrain', (v) => { this.params.grainStrength = v / 100; return `${v}%`; });
    this.bindSlider('sliderVignette', 'valVignette', (v) => { this.params.vignetteStrength = v / 100; return `${v}%`; });
    this.bindSlider('sliderExposure', 'valExposure', (v) => { this.params.exposure = v / 10; return `${v >= 0 ? '+' : ''}${(v / 10).toFixed(1)} EV`; });
    this.bindSlider('sliderWarmth', 'valWarmth', (v) => { this.params.temperature = v / 10; return `${v >= 0 ? '+' : ''}${(v / 10).toFixed(1)}`; });

    // Drag & Drop
    const dropZone = document.getElementById('dropZone');
    window.addEventListener('dragover', (e) => { e.preventDefault(); dropZone.classList.add('drag-over'); });
    window.addEventListener('dragleave', (e) => { if (e.relatedTarget === null) dropZone.classList.remove('drag-over'); });
    window.addEventListener('drop', (e) => {
      e.preventDefault();
      dropZone.classList.remove('drag-over');
      if (e.dataTransfer.files.length > 0) {
        this.loadFile(e.dataTransfer.files[0]);
      }
    });

    this.initFullScreenViewer();
  }

  bindSlider(id, valId, formatFn) {
    const input = document.getElementById(id);
    const label = document.getElementById(valId);
    input.addEventListener('input', () => {
      label.textContent = formatFn(parseFloat(input.value));
      this.triggerProcessing();
    });
  }

  syncSliders() {
    document.getElementById('sliderIntensity').value = this.params.intensity * 100;
    document.getElementById('valIntensity').textContent = `${Math.round(this.params.intensity * 100)}%`;

    document.getElementById('sliderGrain').value = this.params.grainStrength * 100;
    document.getElementById('valGrain').textContent = `${Math.round(this.params.grainStrength * 100)}%`;

    document.getElementById('sliderVignette').value = this.params.vignetteStrength * 100;
    document.getElementById('valVignette').textContent = `${Math.round(this.params.vignetteStrength * 100)}%`;

    document.getElementById('sliderExposure').value = this.params.exposure * 10;
    document.getElementById('valExposure').textContent = `${this.params.exposure >= 0 ? '+' : ''}${this.params.exposure.toFixed(1)} EV`;

    document.getElementById('sliderWarmth').value = this.params.temperature * 10;
    document.getElementById('valWarmth').textContent = `${this.params.temperature >= 0 ? '+' : ''}${this.params.temperature.toFixed(1)}`;
  }

  renderCarousel() {
    const track = document.getElementById('carouselTrack');
    if (!track) return;

    const catalog = this.getVisibleCatalog();
    const items = catalog.filter(p => {
      if (this.activeCategory === 'all') return true;
      if (this.activeCategory === 'Favorites') return this.favorites.has(p.id);
      return p.category === this.activeCategory;
    });

    if (this.activeCategory === 'Favorites' && items.length === 0) {
      const title = this.i18n ? this.i18n.t('noFavoritesTitle') : 'No favorite films yet';
      const desc = this.i18n ? this.i18n.t('noFavoritesYet') : 'Click the star button on any film stock to pin it to your quick-access favorites.';
      track.innerHTML = `
        <div class="empty-favorites-msg">
          <span class="empty-star">★</span>
          <div><strong>${title}</strong></div>
          <div>${desc}</div>
        </div>
      `;
      return;
    }

    const cards = items.map((p) => {
      const isFav = this.favorites.has(p.id);
      const isDisabled = p.enabled === false;
      const isLocked = p.locked === true;
      const card = document.createElement('div');
      card.className = `filter-card${p.id === this.selectedFilterId ? ' active' : ''}${isDisabled ? ' is-disabled' : ''}${isLocked ? ' is-locked' : ''}`;
      card.dataset.filterId = p.id;
      card.innerHTML = `
        <div class="swatch-ring">
          <div class="swatch-fill">
            ${this.getSwatchIconSvg(p)}
          </div>
          ${isFav ? '<span class="card-fav-badge" title="Favorite">★</span>' : ''}
          ${isLocked ? '<span class="card-lock-badge" title="Locked">🔒</span>' : ''}
        </div>
      `;
      const nameEl = document.createElement('div');
      nameEl.className = 'filter-card-name';
      nameEl.textContent = p.name;
      card.appendChild(nameEl);

      card.addEventListener('click', () => {
        if (isDisabled) return;
        document.querySelectorAll('.filter-card').forEach(c => c.classList.remove('active'));
        card.classList.add('active');
        this.selectFilter(p.id);
      });

      return card;
    });

    _replaceElementChildren(track, cards);
  }

  getSwatchIconSvg(p) {
    if (_swatchModule && typeof _swatchModule.getSwatchIconSvg === 'function') {
      return _swatchModule.getSwatchIconSvg(p);
    }
    return `<svg viewBox="0 0 50 50" width="100%" height="100%"><circle cx="25" cy="25" r="20" fill="${(p && p.color) || '#888'}"/></svg>`;
  }

  getPreset(id) {
    const catalog = this.getCatalog();
    return catalog.find(p => p.id === id) || catalog[0] || PRESETS[0];
  }

  updateActiveFilterHeader(id = this.selectedFilterId) {
    const p = this.getPreset(id);
    if (!p) return;
    const filterNameEl = document.getElementById('filterName');
    if (filterNameEl) filterNameEl.textContent = p.name;
    const filterCatEl = document.getElementById('filterCategory');
    if (filterCatEl) {
      const catKey = p.category === 'Film' ? 'categoryFilm' : (p.category === 'Effect' ? 'categoryEffect' : 'categoryBaseline');
      const catLabel = this.i18n ? this.i18n.t(catKey) : p.category;
      filterCatEl.textContent = `(${catLabel})`;
    }
    const filterDescEl = document.getElementById('filterDesc');
    if (filterDescEl) filterDescEl.textContent = p.desc;
    const filterDotEl = document.getElementById('filterDot');
    if (filterDotEl) filterDotEl.style.backgroundColor = p.color;

    this.updateFavoriteButton();
  }

  selectFilter(id) {
    this.selectedFilterId = id;
    this.updateActiveFilterHeader(id);
    if (typeof document !== 'undefined' && typeof document.querySelectorAll === 'function') {
      document.querySelectorAll('.filter-card').forEach((c) => {
        if (c.dataset && String(c.dataset.filterId) === String(id)) {
          c.classList.add('active');
        } else {
          c.classList.remove('active');
        }
      });
    }
    this.triggerProcessing();
  }

  isFavorite(id) {
    return this.favorites.has(id);
  }

  updateFavoriteButton() {
    const btn = document.getElementById('btnFavorite');
    if (btn) {
      const isFav = this.favorites.has(this.selectedFilterId);
      const favTitle = this.i18n ? this.i18n.t('toggleFavorite') : (isFav ? 'Remove from Favorites' : 'Add to Favorites');
      if (isFav) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }
      btn.title = favTitle;
      btn.setAttribute('aria-label', favTitle);
    }
    const favCountEl = document.getElementById('favCount');
    if (favCountEl) favCountEl.textContent = this.favorites.size;
  }

  toggleFavorite(id = this.selectedFilterId) {
    const p = this.getPreset(id);
    let isFav;
    if (this.favorites.has(id)) {
      this.favorites.delete(id);
      isFav = false;
      this.showToast(this.i18n ? this.i18n.t('removedFromFavorites', { name: p.name }) : `Removed "${p.name}" from Favorites`);
    } else {
      this.favorites.add(id);
      isFav = true;
      this.showToast(this.i18n ? this.i18n.t('addedToFavorites', { name: p.name }) : `Added "${p.name}" to Favorites`);
    }

    try {
      localStorage.setItem('film_magic_favorites', JSON.stringify(Array.from(this.favorites)));
    } catch (_) {}

    this.updateFavoriteButton();
    this.updateTabLabels();
    this.renderCarousel();
    return isFav;
  }

  loadSampleImage() {
    const img = new Image();
    img.onload = () => {
      this.handleLoadedImage(img, 1200);
    };
    img.onerror = () => {
      this.generateSyntheticTarget();
    };
    img.src = 'sample.jpg';
  }

  generateSyntheticTarget() {
    const w = 900;
    const h = 675;
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');

    const skyGrad = ctx.createLinearGradient(0, 0, 0, h * 0.4);
    skyGrad.addColorStop(0, '#5ea3e8');
    skyGrad.addColorStop(1, '#d8eafc');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, w, h * 0.4);

    const sunGrad = ctx.createRadialGradient(w * 0.7, h * 0.15, 5, w * 0.7, h * 0.15, 80);
    sunGrad.addColorStop(0, 'rgba(255, 255, 240, 1.0)');
    sunGrad.addColorStop(0.5, 'rgba(255, 235, 180, 0.5)');
    sunGrad.addColorStop(1, 'rgba(255, 220, 150, 0)');
    ctx.fillStyle = sunGrad;
    ctx.fillRect(0, 0, w, h * 0.4);

    ctx.fillStyle = '#2f6d2f';
    ctx.beginPath();
    ctx.moveTo(0, h * 0.4);
    ctx.bezierCurveTo(w * 0.25, h * 0.32, w * 0.7, h * 0.45, w, h * 0.35);
    ctx.lineTo(w, h * 0.75);
    ctx.lineTo(0, h * 0.75);
    ctx.fill();

    const swatches = [
      { x: w * 0.2, color: '#f2c1a2' },
      { x: w * 0.45, color: '#c98a5e' },
      { x: w * 0.7, color: '#7a452a' },
    ];
    swatches.forEach(s => {
      ctx.fillStyle = s.color;
      ctx.fillRect(s.x, h * 0.48, 100, 70);
    });

    ctx.fillStyle = '#1c1c22';
    ctx.fillRect(0, h * 0.75, w, h * 0.25);

    const neon1 = ctx.createRadialGradient(w * 0.25, h * 0.88, 2, w * 0.25, h * 0.88, 50);
    neon1.addColorStop(0, '#ffffff');
    neon1.addColorStop(0.3, '#ffcc44');
    neon1.addColorStop(1, 'rgba(255, 100, 0, 0)');
    ctx.fillStyle = neon1;
    ctx.fillRect(0, h * 0.75, w * 0.5, h * 0.25);

    const neon2 = ctx.createRadialGradient(w * 0.75, h * 0.88, 2, w * 0.75, h * 0.88, 50);
    neon2.addColorStop(0, '#ffffff');
    neon2.addColorStop(0.3, '#66ccff');
    neon2.addColorStop(1, 'rgba(0, 100, 255, 0)');
    ctx.fillStyle = neon2;
    ctx.fillRect(w * 0.5, h * 0.75, w * 0.5, h * 0.25);

    const imgData = ctx.getImageData(0, 0, w, h);
    this.setImageData(imgData);
  }

  handleFileSelect(e) {
    const file = e.target.files[0];
    if (file) this.loadFile(file);
  }

  handleLoadedImage(img, maxDim = 2048) {
    let w = img.width;
    let h = img.height;
    if (w > maxDim || h > maxDim) {
      if (w > h) {
        h = Math.round((h * maxDim) / w);
        w = maxDim;
      } else {
        w = Math.round((w * maxDim) / h);
        h = maxDim;
      }
    }

    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(img, 0, 0, w, h);

    const imgData = ctx.getImageData(0, 0, w, h);
    this.setImageData(imgData);
  }

  loadFile(file) {
    // Off-thread image decode via createImageBitmap when available for real Blobs/Files
    if (typeof createImageBitmap === 'function' && typeof Blob !== 'undefined' && file instanceof Blob) {
      createImageBitmap(file).then((bitmap) => {
        try {
          this.handleLoadedImage(bitmap, 2048);
        } finally {
          if (typeof bitmap.close === 'function') bitmap.close();
        }
      }).catch(() => {
        this._loadFileViaReader(file);
      });
      return;
    }
    this._loadFileViaReader(file);
  }

  _loadFileViaReader(file) {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        this.handleLoadedImage(img, 2048);
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  }

  setImageData(imgData) {
    this._imageGeneration = (this._imageGeneration || 0) + 1;
    this.currentImgWidth = imgData.width;
    this.currentImgHeight = imgData.height;
    this.originalImageData = imgData;
    this._isWorkerBusy = false;
    this._hasPendingJob = false;

    this.slider.setDimensions(imgData.width, imgData.height);
    this.slider.renderBefore(imgData);

    // Transfer source pixels to worker once so slider ticks send zero-byte params
    if (this.worker && typeof this.worker.postMessage === 'function') {
      const sourceCopy = imgData.data.slice().buffer;
      this.worker.postMessage({
        type: 'set_image',
        rgbaBuffer: sourceCopy,
        width: imgData.width,
        height: imgData.height,
      }, [sourceCopy]);
      this._workerHasCachedSource = true;
    }

    this.triggerProcessing();
  }

  triggerProcessing() {
    if (!this.originalImageData) return;

    // Latest-wins coalescing: keep at most 1 job in flight + 1 pending re-run
    if (this._isWorkerBusy) {
      this._hasPendingJob = true;
      return;
    }

    this._isWorkerBusy = true;
    this._hasPendingJob = false;
    this.jobCounter = (this.jobCounter || 0) + 1;
    this.pendingJobId = this.jobCounter;
    const generation = this._imageGeneration || 0;

    const statusIndicator = document.querySelector('.status-indicator');
    if (statusIndicator) {
      statusIndicator.classList.add('is-processing');
    }

    if (this._workerHasCachedSource) {
      this.worker.postMessage({
        id: this.pendingJobId,
        generation,
        useCachedSource: true,
        width: this.currentImgWidth,
        height: this.currentImgHeight,
        filterId: this.selectedFilterId,
        params: { ...this.params }
      });
    } else {
      const bufferCopy = this.originalImageData.data.slice().buffer;
      this.worker.postMessage({
        id: this.pendingJobId,
        generation,
        rgbaBuffer: bufferCopy,
        width: this.currentImgWidth,
        height: this.currentImgHeight,
        filterId: this.selectedFilterId,
        params: { ...this.params }
      }, [bufferCopy]);
    }
  }

  showToast(message) {
    if (typeof document === 'undefined') return;
    let toast = document.getElementById('appToast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'appToast';
      toast.className = 'app-toast';
      document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.classList.add('visible');
    clearTimeout(this._toastTimeout);
    this._toastTimeout = setTimeout(() => {
      toast.classList.remove('visible');
    }, 2800);
  }

  async exportImage() {
    if (!this.filteredImageData) return;

    const canvas = document.createElement('canvas');
    canvas.width = this.currentImgWidth;
    canvas.height = this.currentImgHeight;
    const ctx = canvas.getContext('2d');
    ctx.putImageData(this.filteredImageData, 0, 0);

    const preset = this.getPreset(this.selectedFilterId);
    const filterName = (preset ? (preset.canonicalName || preset.name) : 'preset').replace(/\s+/g, '_');
    const fileName = `film_magic_${filterName}.png`;

    const blob = await _canvasToBlob(canvas, 'image/png');

    const isIOS = typeof navigator !== 'undefined' && (
      /iPad|iPhone|iPod/.test(navigator.userAgent || '') ||
      (navigator.platform === 'MacIntel' && (navigator.maxTouchPoints || 0) > 1)
    );

    let exportCompleted = false;
    let userCancelled = false;

    // 1. Web Share API with Files (Primary for iOS PWA / Safari & Mobile browsers)
    if (blob && typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        const file = (typeof File !== 'undefined')
          ? new File([blob], fileName, { type: 'image/png' })
          : null;
        const canShare = file && (typeof navigator.canShare === 'function' ? navigator.canShare({ files: [file] }) : true);

        if (canShare) {
          await navigator.share({
            files: [file],
            title: fileName,
          });
          exportCompleted = true;
          this.showToast(this.i18n ? this.i18n.t('savedToDevice', { fileName }) : `Saved to device: ${fileName}`);
        }
      } catch (err) {
        if (err && err.name === 'AbortError') {
          userCancelled = true;
        } else {
          console.warn('navigator.share failed, checking fallbacks:', err);
        }
      }
    }

    // 2. Desktop Chromium: File System Access API
    if (!exportCompleted && !userCancelled && typeof window !== 'undefined' && 'showSaveFilePicker' in window && blob) {
      try {
        const handle = await window.showSaveFilePicker({
          suggestedName: fileName,
          types: [{
            description: 'PNG Image',
            accept: { 'image/png': ['.png'] }
          }]
        });
        const writable = await handle.createWritable();
        await writable.write(blob);
        await writable.close();
        exportCompleted = true;
        this.showToast(this.i18n ? this.i18n.t('savedToDevice', { fileName }) : `Saved to device: ${fileName}`);
      } catch (e) {
        if (e && e.name === 'AbortError') {
          userCancelled = true;
        }
      }
    }

    // 3. iOS Fallback: Show "Save to Photos" preview modal with instructions
    let cachedFullResDataUrl = null;
    if (!exportCompleted && !userCancelled && isIOS && typeof document !== 'undefined') {
      cachedFullResDataUrl = await _blobToDataUrl(blob, () => canvas.toDataURL('image/png'));
      this.openSavePhotoModal(cachedFullResDataUrl);
      exportCompleted = true;
    }

    // 4. Standard Browser <a download> fallback
    if (!exportCompleted && !userCancelled && typeof document !== 'undefined') {
      const link = document.createElement('a');
      link.download = fileName;
      if (blob && typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function') {
        const objectUrl = URL.createObjectURL(blob);
        link.href = objectUrl;
        link.click();
        setTimeout(() => URL.revokeObjectURL(objectUrl), 2000);
      } else {
        cachedFullResDataUrl = cachedFullResDataUrl || await _blobToDataUrl(blob, () => canvas.toDataURL('image/png'));
        link.href = cachedFullResDataUrl;
        link.click();
      }
      this.showToast(this.i18n ? this.i18n.t('savedToDevice', { fileName }) : `Saved to device: ${fileName}`);
    }

    // 5. Persist to internal LibraryDB without blocking the export interaction (yield + reuse PNG blob)
    if (this.libraryDb && typeof document !== 'undefined') {
      try {
        await _yieldToMain();
        const fullResDataUrl = cachedFullResDataUrl || await _blobToDataUrl(blob, () => canvas.toDataURL('image/png'));

        const thumbCanvas = document.createElement('canvas');
        const maxDim = 200;
        const scale = Math.min(maxDim / canvas.width, maxDim / canvas.height, 1);
        thumbCanvas.width = Math.max(1, Math.round(canvas.width * scale));
        thumbCanvas.height = Math.max(1, Math.round(canvas.height * scale));
        const thumbCtx = thumbCanvas.getContext('2d');
        thumbCtx.drawImage(canvas, 0, 0, thumbCanvas.width, thumbCanvas.height);
        const thumbBlob = await _canvasToBlob(thumbCanvas, 'image/jpeg', 0.8);
        const thumbDataUrl = await _blobToDataUrl(thumbBlob, () => thumbCanvas.toDataURL('image/jpeg', 0.8));

        let originalDataUrl = '';
        if (this.originalImageData) {
          const origCanvas = document.createElement('canvas');
          origCanvas.width = this.currentImgWidth;
          origCanvas.height = this.currentImgHeight;
          const origCtx = origCanvas.getContext('2d');
          origCtx.putImageData(this.originalImageData, 0, 0);
          const origBlob = await _canvasToBlob(origCanvas, 'image/jpeg', 0.92);
          originalDataUrl = await _blobToDataUrl(origBlob, () => origCanvas.toDataURL('image/jpeg', 0.92));
        }

        await this.libraryDb.saveEntry({
          filterId: this.selectedFilterId,
          filterName: preset ? preset.name : 'Unknown Filter',
          filterCategory: preset ? preset.category : 'Film',
          adjustments: { ...this.params },
          width: this.currentImgWidth,
          height: this.currentImgHeight,
          thumbnailDataUrl: thumbDataUrl,
          fullResDataUrl: fullResDataUrl,
          originalDataUrl: originalDataUrl,
        });
      } catch (err) {
        console.warn('Failed to save to LibraryDB:', err);
      }
    }
  }

  openSavePhotoModal(imageUrl) {
    const modal = document.getElementById('savePhotoModal');
    const img = document.getElementById('savePhotoModalImg');
    if (!modal || !img) return;
    img.src = imageUrl;
    modal.style.display = 'flex';
  }

  closeSavePhotoModal() {
    const modal = document.getElementById('savePhotoModal');
    if (modal) modal.style.display = 'none';
  }

  async openLibraryModal() {
    const modal = document.getElementById('libraryModal');
    if (!modal) return;
    modal.style.display = 'flex';
    await this.renderLibraryGrid();
  }

  closeLibraryModal() {
    const modal = document.getElementById('libraryModal');
    if (modal) modal.style.display = 'none';
  }

  async renderLibraryGrid() {
    const grid = document.getElementById('libraryGrid');
    if (!grid || !this.libraryDb) return;

    const activeChip = document.querySelector('.lib-chip.active');
    const category = activeChip ? activeChip.dataset.category : 'All';
    const sortSelect = document.getElementById('libSortSelect');
    const sortBy = sortSelect ? sortSelect.value : 'createdAt';
    const filterSelect = document.getElementById('libFilterSelect');
    const filterId = filterSelect && filterSelect.value !== '' ? filterSelect.value : null;

    // Populate filterSelect options once if empty
    const catalog = Array.isArray(this.filterPresets) ? this.filterPresets : this.getVisibleCatalog();
    if (filterSelect) {
      const optionsLen = filterSelect.options ? filterSelect.options.length : filterSelect.children.length;
      if (optionsLen <= 1 && Array.isArray(catalog)) {
        catalog.forEach((p) => {
          const opt = document.createElement('option');
          opt.value = p.id;
          opt.textContent = `${p.name} (${p.category})`;
          filterSelect.appendChild(opt);
        });
      }
    }

    grid.innerHTML = '<div style="color: #888; padding: 24px; text-align: center;">Loading...</div>';

    const entries = await this.libraryDb.getEntries({ sortBy, category, filterId });

    if (!entries || entries.length === 0) {
      const emptyMsg = this.i18n ? this.i18n.t('noSavedPhotos') : 'No saved photos yet. Export photos to save them here.';
      grid.innerHTML = `<div class="library-empty">${emptyMsg}</div>`;
      return;
    }

    const cards = entries.map((entry) => {
      const card = document.createElement('div');
      card.className = 'library-item';

      const thumbWrap = document.createElement('div');
      thumbWrap.className = 'library-thumb-wrap';

      const img = document.createElement('img');
      img.className = 'library-thumb';
      img.loading = 'lazy';
      img.alt = entry.filterName || '';
      if (entry.thumbnail) {
        img.src = entry.thumbnail;
      } else {
        this.libraryDb.getImage(entry.id).then((imgData) => {
          if (imgData && (imgData.thumbnail || imgData.fullRes)) {
            img.src = imgData.thumbnail || imgData.fullRes;
          }
        });
      }
      thumbWrap.appendChild(img);

      const zoomBadge = document.createElement('div');
      zoomBadge.className = 'library-zoom-badge';
      zoomBadge.innerHTML = `
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round">
          <circle cx="11" cy="11" r="8"></circle>
          <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
          <line x1="11" y1="8" x2="11" y2="14"></line>
          <line x1="8" y1="11" x2="14" y2="11"></line>
        </svg>
      `;
      const zoomText = document.createElement('span');
      zoomText.textContent = this.i18n ? this.i18n.t('clickToInspect') : 'Inspect';
      zoomBadge.appendChild(zoomText);
      thumbWrap.appendChild(zoomBadge);

      const info = document.createElement('div');
      info.className = 'library-info';
      const date = new Date(entry.createdAt);
      const dateStr = !isNaN(date.getTime()) ? `${date.getMonth() + 1}/${date.getDate()} ${date.getHours()}:${String(date.getMinutes()).padStart(2, '0')}` : '';
      const nameDiv = document.createElement('div');
      nameDiv.className = 'library-name';
      nameDiv.textContent = entry.filterName || '';
      const metaDiv = document.createElement('div');
      metaDiv.className = 'library-meta';
      metaDiv.textContent = `${entry.width}×${entry.height} • ${dateStr}`;
      info.appendChild(nameDiv);
      info.appendChild(metaDiv);

      const actions = document.createElement('div');
      actions.className = 'library-actions';
      const delBtn = document.createElement('button');
      delBtn.className = 'library-del-btn';
      delBtn.textContent = 'Delete';
      delBtn.addEventListener('click', async (e) => {
        e.stopPropagation();
        if (confirm('Delete this photo from library?')) {
          await this.libraryDb.deleteEntry(entry.id);
          this.renderLibraryGrid();
        }
      });
      actions.appendChild(delBtn);

      const editBtn = document.createElement('button');
      editBtn.className = 'library-del-btn';
      editBtn.style.color = 'var(--accent-gold)';
      editBtn.style.marginLeft = '8px';
      editBtn.textContent = 'Edit';
      editBtn.addEventListener('click', async (e) => {
        e.stopPropagation();
        await this.loadEntryIntoEditor(entry);
      });
      actions.appendChild(editBtn);

      card.appendChild(thumbWrap);
      card.appendChild(info);
      card.appendChild(actions);

      card.addEventListener('click', async () => {
        const imgData = await this.libraryDb.getImage(entry.id);
        if (imgData && (imgData.fullRes || imgData.thumbnail)) {
          this.openFullScreenViewer(entry, imgData.fullRes || imgData.thumbnail);
        }
      });

      return card;
    });

    _replaceElementChildren(grid, cards);
  }

  // --- Full Screen Photo Viewer delegation (fullscreen_viewer.js) ---
  ensureFsState() {
    if (!this.fullScreenViewer) {
      const ViewerCtor = _fsViewerModule && _fsViewerModule.FullScreenViewer;
      if (ViewerCtor) {
        this.fullScreenViewer = new ViewerCtor({
          onOpenInEditor: (entry) => this.loadEntryIntoEditor(entry),
          onDownload: (imageUrl, fileName) => this.saveImageUrlToDevice(imageUrl, fileName),
        });
        this.fsState = this.fullScreenViewer.state;
      } else {
        this.fsState = this.fsState || {
          active: false, scale: 1.0, minScale: 0.8, maxScale: 6.0,
          panX: 0, panY: 0, isDragging: false, startX: 0, startY: 0,
          currentEntry: null, currentImageUrl: null, lastTouchDist: 0,
        };
      }
    }
    return this.fsState;
  }

  initFullScreenViewer() {
    this.ensureFsState();
    if (this.fullScreenViewer) this.fullScreenViewer.init();
  }

  openFullScreenViewer(entry, imageUrl) {
    this.ensureFsState();
    if (this.fullScreenViewer) this.fullScreenViewer.open(entry, imageUrl);
  }

  closeFullScreenViewer(skipRestoreLibrary = false) {
    this.ensureFsState();
    if (this.fullScreenViewer) this.fullScreenViewer.close(skipRestoreLibrary);
  }

  setFsScale(newScale, focalX = 0, focalY = 0, smooth = false) {
    this.ensureFsState();
    if (this.fullScreenViewer) this.fullScreenViewer.setScale(newScale, focalX, focalY, smooth);
  }

  zoomFsBy(factor) {
    this.ensureFsState();
    if (this.fullScreenViewer) this.fullScreenViewer.zoomBy(factor);
  }

  resetFsZoom() {
    this.ensureFsState();
    if (this.fullScreenViewer) this.fullScreenViewer.resetZoom();
  }

  applyFsTransform(smooth = false) {
    this.ensureFsState();
    if (this.fullScreenViewer) this.fullScreenViewer.applyTransform(smooth);
  }

  async saveImageUrlToDevice(imageUrl, fileName) {
    const isIOS = typeof navigator !== 'undefined' && (
      /iPad|iPhone|iPod/.test(navigator.userAgent || '') ||
      (navigator.platform === 'MacIntel' && (navigator.maxTouchPoints || 0) > 1)
    );

    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function' && typeof fetch === 'function') {
      try {
        const res = await fetch(imageUrl);
        const blob = await res.blob();
        const file = (typeof File !== 'undefined') ? new File([blob], fileName, { type: blob.type || 'image/png' }) : null;
        const canShare = file && (typeof navigator.canShare === 'function' ? navigator.canShare({ files: [file] }) : true);
        if (canShare) {
          await navigator.share({ files: [file], title: fileName });
          this.showToast(this.i18n ? this.i18n.t('savedToDevice', { fileName }) : `Saved to device: ${fileName}`);
          return;
        }
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }

    if (isIOS && typeof document !== 'undefined') {
      this.openSavePhotoModal(imageUrl);
      return;
    }

    if (typeof document !== 'undefined') {
      const a = document.createElement('a');
      a.href = imageUrl;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      this.showToast(this.i18n ? this.i18n.t('savedToDevice', { fileName }) : `Downloaded ${fileName}`);
    }
  }

  async loadEntryIntoEditor(entry) {
    const imgData = await this.libraryDb.getImage(entry.id);
    const sourceUrl = imgData && (imgData.original || imgData.fullRes);
    if (sourceUrl) {
      const imageObj = new Image();
      imageObj.onload = () => {
        if (imgData.original && entry.adjustments) {
          this.params = { ...this.params, ...entry.adjustments };
          if (typeof this.syncSliders === 'function') {
            try { this.syncSliders(); } catch (_) {}
          }
        }
        this.handleLoadedImage(imageObj);
        this.selectFilter(entry.filterId);
        this.closeLibraryModal();
        this.showToast(`Loaded ${entry.filterName} from Library`);
      };
      imageObj.src = sourceUrl;
    }
  }

  // Alias for clarity
  saveImageToDevice() {
    return this.exportImage();
  }
}

// Bootstrap application on load
if (typeof window !== 'undefined') {
  window.addEventListener('DOMContentLoaded', () => {
    window.app = new FilmApp();

    // Register Service Worker for PWA offline capabilities
    if ('serviceWorker' in navigator && (window.location.protocol === 'https:' || window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')) {
      navigator.serviceWorker.register('./sw.js').then((registration) => {
        console.log('Film Magic SW registered:', registration.scope);
      }).catch((err) => {
        console.warn('Film Magic SW registration failed:', err);
      });
    }
  });
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { PRESETS, FilmApp };
}
