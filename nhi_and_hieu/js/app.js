/**
 * Main Application Orchestrator — Nhi & Hieu Memory Observatory.
 * Hydrates all configurable copy from site.config.js, manages search/filter/
 * favorite state, View Transitions between Timeline & Playground, mood atmosphere,
 * theme/motion/sound controls, scroll-progress fallback, and keyboard shortcuts.
 */
(function () {
  window.MemoryApp = window.MemoryApp || {};

  async function boot() {
    const { loadAllData, getSiteConfig, normalizeMemories, computeStats, template } =
      window.MemoryApp.ConfigLoader;

    const loaded = await loadAllData();
    let currentLang = loaded.siteConfig.meta?.lang || "vi";
    try {
      const savedLang = localStorage.getItem("memory_observatory_lang_v1");
      if (
        loaded.siteConfig.meta?.enableLanguageToggle &&
        (savedLang === "vi" || savedLang === "en")
      ) {
        currentLang = savedLang;
      }
    } catch (_) {}

    let siteConfig = getSiteConfig(currentLang);
    const initialSiteSnapshot = JSON.parse(JSON.stringify(siteConfig));
    const initialRawSnapshot = JSON.parse(JSON.stringify(loaded.rawMemories));

    let rawMemories = [...loaded.rawMemories];
    let allMemories = normalizeMemories(rawMemories, siteConfig);
    let filteredMemories = [...allMemories];

    function normalizeSearchText(str) {
      return String(str || "")
        .replace(/đ/g, "d")
        .replace(/Đ/g, "D")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase();
    }

    const toneKeys = Object.keys(siteConfig.theme.tones || {});
    const defaultToneKey = siteConfig.theme.tones?.[siteConfig.theme.defaultTone]
      ? siteConfig.theme.defaultTone
      : toneKeys[0] || "christmas-eve";

    const state = {
      view: siteConfig.theme.defaultView === "playground" ? "playground" : "timeline",
      theme: siteConfig.theme.defaultMode === "light" ? "light" : "dark",
      tone: defaultToneKey,
      motionPaused: false,
      activeMood: allMemories[0]?.mood || Object.keys(siteConfig.theme.moods)[0] || "golden",
      yearFilter: "all",
      tagFilter: "all",
      favoritesOnly: false,
      searchQuery: "",
      favorites: new Set(),
    };

    // Restore persisted theme, tone & favorites
    try {
      const savedTheme = localStorage.getItem("memory_observatory_theme_v1");
      if (savedTheme === "dark" || savedTheme === "light") state.theme = savedTheme;
      const savedTone = localStorage.getItem("memory_observatory_tone_v1");
      if (siteConfig.theme.allowToneToggle && savedTone && siteConfig.theme.tones?.[savedTone]) {
        state.tone = savedTone;
      }
      if (siteConfig.data.enableFavoritesStorage) {
        const savedFavs = JSON.parse(
          localStorage.getItem(siteConfig.data.favoritesStorageKey) || "[]"
        );
        if (Array.isArray(savedFavs)) savedFavs.forEach((id) => state.favorites.add(id));
      }
    } catch (_) {}

    // DOM references
    const headerEl = document.getElementById("site-header");
    const mainEl = document.getElementById("top");
    const footerEl = document.getElementById("site-footer");
    const heroEchoesEl = document.getElementById("hero-echoes");
    const heroStatsEl = document.getElementById("hero-stats");
    const searchInput = document.getElementById("memory-search-input");
    const searchClearBtn = document.getElementById("memory-search-clear");
    const yearStripEl = document.getElementById("year-filter-strip");
    const tagStripEl = document.getElementById("tag-filter-strip");
    const favFilterBtn = document.getElementById("btn-filter-favorites");
    const favCountBadge = document.getElementById("favorites-count-badge");
    const statusTextEl = document.getElementById("results-status-text");
    const timelineStage = document.getElementById("timeline-stage");
    const playgroundStage = document.getElementById("playground-stage");
    const emptyStateEl = document.getElementById("empty-state");
    const btnModeTimeline = document.getElementById("btn-mode-timeline");
    const btnModePlayground = document.getElementById("btn-mode-playground");
    const btnOpenCinema = document.getElementById("btn-open-cinema");
    const btnToggleLang = document.getElementById("btn-toggle-lang");
    const btnToggleTone = document.getElementById("btn-toggle-tone");
    const tonePopoverEl = document.getElementById("tone-popover");
    const toneListEl = document.getElementById("tone-popover-list");
    const btnToggleSound = document.getElementById("btn-toggle-sound");
    const btnToggleMotion = document.getElementById("btn-toggle-motion");
    const btnToggleTheme = document.getElementById("btn-toggle-theme");
    const btnOpenStudio = document.getElementById("btn-open-studio");
    const toastEl = document.getElementById("toast-banner");
    const announcerEl = document.getElementById("sr-announcer");

    let toastTimer = null;
    function showToast(msg) {
      if (!msg) return;
      toastEl.textContent = msg;
      toastEl.classList.add("is-visible");
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => toastEl.classList.remove("is-visible"), 2600);
    }

    function announce(msg) {
      if (!msg) return;
      announcerEl.textContent = "";
      requestAnimationFrame(() => {
        announcerEl.textContent = msg;
      });
    }

    function getPath(obj, path) {
      return path.split(".").reduce((acc, part) => (acc ? acc[part] : undefined), obj);
    }

    // Apply chosen primary Tone (canvas, glass, ink, primary accent & glows)
    function applyTone(toneKey, persist = false) {
      const tones = siteConfig.theme.tones || {};
      const resolvedKey = tones[toneKey]
        ? toneKey
        : tones[siteConfig.theme.defaultTone]
          ? siteConfig.theme.defaultTone
          : Object.keys(tones)[0];
      const tone = tones[resolvedKey];
      if (!tone) return;

      state.tone = resolvedKey;
      const palette = tone[state.theme] || tone.dark;
      const root = document.documentElement;
      root.dataset.tone = resolvedKey;

      if (palette) {
        const tokenMap = {
          "--bg-canvas": palette.bgCanvas,
          "--bg-elevated": palette.bgElevated,
          "--bg-surface": palette.bgSurface,
          "--bg-surface-strong": palette.bgSurfaceStrong,
          "--bg-glass": palette.bgGlass,
          "--ink-primary": palette.inkPrimary,
          "--ink-secondary": palette.inkSecondary,
          "--ink-muted": palette.inkMuted,
          "--border-subtle": palette.borderSubtle,
          "--border-strong": palette.borderStrong,
          "--mood-accent": palette.accent,
          "--accent-ink": palette.accentInk,
          "--focus-ring": palette.focusRing,
          "--mood-glow": palette.glow,
          "--mood-glow-secondary": palette.glowSecondary,
        };
        for (const [cssVar, val] of Object.entries(tokenMap)) {
          if (val) root.style.setProperty(cssVar, val);
        }
        ambientCanvas.setAccent(palette.accent);
      }

      const swatches = tone.swatches || [palette?.bgElevated, palette?.accent, palette?.focusRing];
      root.style.setProperty("--tone-swatch-a", swatches[1] || palette?.accent || "#ef6c7c");
      root.style.setProperty("--tone-swatch-b", swatches[2] || swatches[1] || "#f2ca78");
      ambientCanvas.refreshTheme();

      // Activate or cleanly disable seasonal Christmas popping snow & fairy-light garland
      const seasonalEffect =
        siteConfig.theme.enableSeasonalEffects !== false ? tone.effects || "" : "";
      if (seasonalEffect) {
        root.dataset.toneEffects = seasonalEffect;
      } else {
        delete root.dataset.toneEffects;
      }
      if (snowEngine) {
        snowEngine.setColors(tone.snowColors);
        snowEngine.setActive(seasonalEffect === "christmas");
      }

      if (persist) {
        try {
          localStorage.setItem("memory_observatory_tone_v1", resolvedKey);
        } catch (_) {}
      }

      syncToneOptionStates();
    }

    // Gently tint secondary ambient aura on scroll without overriding user's chosen romantic tone
    function applyMood(moodKey) {
      const moods = siteConfig.theme.moods || {};
      const mood = moods[moodKey] || Object.values(moods)[0];
      if (!mood) return;
      state.activeMood = moodKey;
      const root = document.documentElement;
      const tones = siteConfig.theme.tones || {};
      if (tones[state.tone]) {
        root.style.setProperty(
          "--mood-glow-secondary",
          state.theme === "light" ? mood.glowLight || mood.glowDark : mood.glowDark
        );
      } else {
        root.style.setProperty("--mood-accent", mood.accent);
        root.style.setProperty(
          "--mood-glow",
          state.theme === "light" ? mood.glowLight || mood.glowDark : mood.glowDark
        );
        ambientCanvas.setAccent(mood.accent);
      }
    }

    function applyTheme(nextTheme) {
      state.theme = nextTheme === "light" ? "light" : "dark";
      document.documentElement.dataset.theme = state.theme;
      btnToggleTheme.setAttribute(
        "aria-label",
        state.theme === "dark"
          ? siteConfig.controls.themeToLightLabel
          : siteConfig.controls.themeToDarkLabel
      );
      applyTone(state.tone, false);
      applyMood(state.activeMood);
      try {
        localStorage.setItem("memory_observatory_theme_v1", state.theme);
      } catch (_) {}
    }

    function syncToneOptionStates() {
      if (!toneListEl) return;
      toneListEl.querySelectorAll(".tone-option").forEach((btn) => {
        const active = btn.dataset.toneKey === state.tone;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-pressed", String(active));
      });
    }

    function positionTonePopover() {
      if (!tonePopoverEl || !btnToggleTone) return;
      const rect = btnToggleTone.getBoundingClientRect();
      const top = Math.min(window.innerHeight - 120, Math.round(rect.bottom + 10));
      const right = Math.max(12, Math.round(window.innerWidth - rect.right));
      tonePopoverEl.style.setProperty("--popover-top", `${top}px`);
      tonePopoverEl.style.setProperty("--popover-right", `${right}px`);
    }

    function closeTonePopover() {
      if (!tonePopoverEl) return;
      if (Object.hasOwn(HTMLElement.prototype, "popover") && tonePopoverEl.matches(":popover-open")) {
        tonePopoverEl.hidePopover();
      } else {
        tonePopoverEl.classList.remove("is-popover-fallback-open");
      }
    }

    function renderTonePicker() {
      if (!toneListEl || !btnToggleTone) return;
      const tones = siteConfig.theme.tones || {};
      const keys = Object.keys(tones);
      const showPicker = Boolean(siteConfig.theme.allowToneToggle && keys.length > 1);
      btnToggleTone.hidden = !showPicker;
      btnToggleTone.setAttribute(
        "aria-label",
        siteConfig.controls.tonePickerOpenLabel || "Chọn tông màu"
      );

      const titleEl = document.getElementById("tone-popover-title");
      const subEl = document.getElementById("tone-popover-subtitle");
      if (titleEl) titleEl.textContent = siteConfig.controls.tonePickerTitle || "Sắc Màu Không Gian";
      if (subEl) subEl.textContent = siteConfig.controls.tonePickerSubtitle || "";

      toneListEl.replaceChildren();
      keys.forEach((key) => {
        const tone = tones[key];
        const sw = tone.swatches || [tone.dark?.bgElevated, tone.dark?.accent, tone.dark?.focusRing];
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `tone-option${key === state.tone ? " is-active" : ""}`;
        btn.dataset.toneKey = key;
        btn.setAttribute("aria-pressed", String(key === state.tone));

        const swatch = document.createElement("span");
        swatch.className = "tone-option__swatch";
        swatch.setAttribute("aria-hidden", "true");
        swatch.style.setProperty("--sw-a", sw[0] || "#1a0e16");
        swatch.style.setProperty("--sw-b", sw[1] || "#ee98ac");
        swatch.style.setProperty("--sw-c", sw[2] || "#f3c7a2");

        const textWrap = document.createElement("span");
        textWrap.className = "tone-option__text";
        const nameEl = document.createElement("span");
        nameEl.className = "tone-option__name";
        nameEl.textContent = tone.label || key;
        if (tone.effects === "christmas") {
          const badge = document.createElement("span");
          badge.className = "tone-option__badge";
          badge.setAttribute("aria-hidden", "true");
          badge.textContent = "❄";
          nameEl.appendChild(badge);
        }
        const descEl = document.createElement("span");
        descEl.className = "tone-option__desc";
        descEl.textContent = tone.description || "";
        textWrap.append(nameEl, descEl);

        const check = document.createElement("span");
        check.className = "tone-option__check";
        check.setAttribute("aria-hidden", "true");
        check.innerHTML = `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`;

        btn.append(swatch, textWrap, check);
        btn.addEventListener("click", () => {
          applyTone(key, true);
          closeTonePopover();
          showToast(
            template(siteConfig.controls.toneChangedToast || "{tone}", {
              tone: tone.label || key,
            })
          );
        });
        toneListEl.appendChild(btn);
      });
    }

    function hydrateStaticTexts() {
      const cfg = siteConfig;
      document.documentElement.lang = cfg.meta.lang || "en";
      document.title = cfg.meta.pageTitle || cfg.brand.name;
      const metaDesc = document.querySelector('meta[name="description"]');
      if (metaDesc) metaDesc.setAttribute("content", cfg.meta.description || "");
      const ogTitle = document.querySelector('meta[property="og:title"]');
      if (ogTitle) ogTitle.setAttribute("content", cfg.meta.pageTitle || "");
      const ogDesc = document.querySelector('meta[property="og:description"]');
      if (ogDesc) ogDesc.setAttribute("content", cfg.meta.description || "");

      // Auto-hydrate all [data-i18n] nodes
      document.querySelectorAll("[data-i18n]").forEach((el) => {
        const value = getPath(cfg, el.dataset.i18n);
        if (typeof value === "string") el.textContent = value;
      });

      // Brand
      document.getElementById("brand-monogram").textContent = cfg.brand.monogram;
      document.getElementById("brand-name").textContent = cfg.brand.name;
      document.getElementById("brand-tagline").textContent = cfg.brand.tagline;
      document.getElementById("header-nav").setAttribute("aria-label", cfg.controls.navLabel);
      document
        .getElementById("mode-switch-group")
        .setAttribute("aria-label", cfg.controls.viewModeLabel);

      // Hero
      document.getElementById("hero-eyebrow").textContent = cfg.hero.eyebrow;
      document.getElementById("hero-title-1").textContent = cfg.hero.titleLine1;
      document.getElementById("hero-title-2").textContent = cfg.hero.titleLine2;
      document.getElementById("hero-subtitle").textContent = cfg.hero.subtitle;
      document.getElementById("hero-scroll-hint").textContent = cfg.hero.scrollHint;

      // Search & Controls
      searchInput.placeholder = cfg.controls.searchPlaceholder;
      searchClearBtn.setAttribute("aria-label", cfg.controls.clearSearchLabel);
      btnToggleMotion.setAttribute(
        "aria-label",
        state.motionPaused ? cfg.controls.motionResumeLabel : cfg.controls.motionPauseLabel
      );
      btnToggleSound.setAttribute(
        "aria-label",
        audioEngine.isPlaying() ? cfg.controls.soundOffLabel : cfg.controls.soundOnLabel
      );
      btnToggleSound.hidden = !cfg.audio.enabled;
      btnToggleTheme.hidden = !cfg.theme.allowModeToggle;
      btnOpenStudio.hidden = !(cfg.studio.enabled && cfg.studio.showToolbarButton);
      btnOpenStudio.setAttribute("aria-label", cfg.controls.studioOpenLabel);

      if (btnToggleLang) {
        const showLangBtn = Boolean(
          cfg.meta.enableLanguageToggle && window.MEMORY_SITE_EN_CONFIG
        );
        btnToggleLang.hidden = !showLangBtn;
        btnToggleLang.textContent = currentLang === "en" ? "EN" : "VI";
        btnToggleLang.setAttribute(
          "aria-label",
          currentLang === "en"
            ? cfg.controls.languageSwitchToViLabel || "Chuyển sang Tiếng Việt"
            : cfg.controls.languageSwitchToEnLabel || "Switch to English"
        );
      }

      // Timeline static labels
      document.getElementById("timeline-stage-heading").textContent = cfg.timeline.sectionTitle;
      document.getElementById("timeline-rail").setAttribute("aria-label", cfg.timeline.railLabel);
      document.getElementById("rail-cap-newest").textContent = cfg.timeline.railNewestLabel;
      document.getElementById("rail-cap-earliest").textContent = cfg.timeline.railEarliestLabel;
      document.getElementById("origin-title").textContent = cfg.timeline.beginningMarkerTitle;
      document.getElementById("origin-subtitle").textContent = cfg.timeline.beginningMarkerSubtitle;

      // Empty state & Footer
      document.getElementById("empty-title").textContent = cfg.controls.emptyTitle;
      document.getElementById("empty-desc").textContent = cfg.controls.emptyDescription;
      document.getElementById("btn-empty-reset").textContent = cfg.controls.emptyResetAction;
      document.getElementById("footer-dedication").textContent = cfg.footer.dedication;
      document.getElementById("footer-shortcuts").textContent = cfg.footer.shortcutSummary;
      document.getElementById("footer-copyright").textContent =
        `${cfg.footer.copyrightPrefix} ${cfg.meta.author || cfg.brand.name}`.trim();

      document.body.classList.toggle("is-grain-off", !cfg.theme.enableFilmGrain);
      renderTonePicker();
    }

    function renderHeroStatsAndEchoes() {
      const stats = computeStats(allMemories, siteConfig);
      const labels = siteConfig.hero.stats;
      const entries = [
        [labels.memoriesLabel, stats.totalMemories],
        [labels.photosLabel, stats.totalPhotos],
        [labels.yearsLabel, stats.totalYears],
        [labels.spanLabel, stats.daysSpanned.toLocaleString(siteConfig.meta.locale)],
      ];

      heroStatsEl.replaceChildren();
      for (const [label, value] of entries) {
        const wrap = document.createElement("div");
        wrap.className = "hero-stat";
        const dt = document.createElement("dt");
        dt.textContent = label;
        const dd = document.createElement("dd");
        dd.textContent = String(value);
        wrap.append(dt, dd);
        heroStatsEl.appendChild(wrap);
      }

      // Floating Echo Polaroids positioned artfully in the hero perimeter
      heroEchoesEl.replaceChildren();
      const echoSlots = [
        { top: "16%", left: "5%", rot: "-8deg", dur: "7.5s", delay: "0s" },
        { top: "58%", left: "4%", rot: "7deg", dur: "8.8s", delay: "-2s" },
        { top: "17%", right: "5%", rot: "9deg", dur: "8.1s", delay: "-1.1s" },
        { top: "56%", right: "4.5%", rot: "-6deg", dur: "7.2s", delay: "-3.1s" },
      ];

      // Pick 4 iconic highlight echoes spread across the story arc
      const candidatesWithPhotos = allMemories.filter((m) => m.photos.length > 0);
      const preferredIds = ["first-date", "japan", "shopping", "om-em-va-ngu-tren-dui"];
      const preferredEchoes = preferredIds
        .map((id) => candidatesWithPhotos.find((m) => m.id === id))
        .filter(Boolean);
      const echoCandidates =
        preferredEchoes.length >= echoSlots.length
          ? preferredEchoes.slice(0, echoSlots.length)
          : candidatesWithPhotos.slice(0, echoSlots.length);

      echoCandidates.forEach((mem, idx) => {
        const slot = echoSlots[idx];
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "hero-echo";
        btn.setAttribute(
          "aria-label",
          `${siteConfig.hero.echoHintPrefix} ${mem.title} (${mem.archivalDate})`
        );
        btn.style.top = slot.top;
        if (slot.left) btn.style.left = slot.left;
        if (slot.right) btn.style.right = slot.right;
        btn.style.setProperty("--echo-rot", slot.rot);
        btn.style.setProperty("--echo-dur", slot.dur);
        btn.style.setProperty("--echo-delay", slot.delay);

        const img = document.createElement("img");
        img.src = mem.photos[0].src;
        img.alt = "";
        img.loading = "eager";
        img.decoding = "async";
        img.style.objectPosition = mem.photos[0].focalPoint || "50% 40%";

        const yearLabel = document.createElement("span");
        yearLabel.className = "hero-echo__year";
        yearLabel.textContent = mem.archivalDate;

        btn.append(img, yearLabel);
        btn.addEventListener("click", () => {
          if (state.view !== "timeline") switchView("timeline", false);
          resetFiltersIfHidden(mem.id);
          requestAnimationFrame(() => timelineView.scrollToMemory(mem.id));
        });
        heroEchoesEl.appendChild(btn);
      });
    }

    function resetFiltersIfHidden(memoryId) {
      if (!filteredMemories.some((m) => m.id === memoryId)) {
        state.yearFilter = "all";
        state.tagFilter = "all";
        state.favoritesOnly = false;
        state.searchQuery = "";
        searchInput.value = "";
        searchClearBtn.hidden = true;
        applyFiltersAndRender(false);
      }
    }

    function renderFilterChips() {
      // Chapters (or Years when groupBy !== "chapter")
      const useChapters = siteConfig.data?.groupBy === "chapter";
      const groupKeys = [
        ...new Set(allMemories.map((m) => (useChapters ? m.chapterKey : m.yearKey))),
      ];
      yearStripEl.replaceChildren();

      const addChip = (container, label, isActive, onClick) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `filter-chip${isActive ? " is-active" : ""}`;
        btn.setAttribute("aria-pressed", String(isActive));
        btn.textContent = label;
        btn.addEventListener("click", onClick);
        container.appendChild(btn);
      };

      addChip(yearStripEl, siteConfig.controls.allYearsLabel, state.yearFilter === "all", () => {
        state.yearFilter = "all";
        applyFiltersAndRender(true);
      });
      groupKeys.forEach((key) => {
        const label =
          (useChapters && siteConfig.chapters?.items?.[key]?.shortLabel) ||
          (useChapters && siteConfig.chapters?.items?.[key]?.title) ||
          key;
        addChip(yearStripEl, label, state.yearFilter === key, () => {
          state.yearFilter = state.yearFilter === key ? "all" : key;
          applyFiltersAndRender(true);
        });
      });

      // Tags (sorted by frequency, top 10)
      const tagCounts = new Map();
      allMemories.forEach((m) =>
        m.tags.forEach((t) => tagCounts.set(t, (tagCounts.get(t) || 0) + 1))
      );
      const topTags = [...tagCounts.entries()]
        .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
        .slice(0, 10)
        .map(([t]) => t);

      tagStripEl.replaceChildren();
      addChip(tagStripEl, siteConfig.controls.allTagsLabel, state.tagFilter === "all", () => {
        state.tagFilter = "all";
        applyFiltersAndRender(true);
      });
      topTags.forEach((tag) => {
        addChip(tagStripEl, `#${tag}`, state.tagFilter === tag, () => {
          state.tagFilter = state.tagFilter === tag ? "all" : tag;
          applyFiltersAndRender(true);
        });
      });

      favFilterBtn.classList.toggle("is-active", state.favoritesOnly);
      favFilterBtn.setAttribute("aria-pressed", String(state.favoritesOnly));
      favCountBadge.textContent = String(state.favorites.size);
    }

    function computeFilteredMemories() {
      const q = normalizeSearchText(state.searchQuery.trim());
      const useChapters = siteConfig.data?.groupBy === "chapter";
      return allMemories.filter((mem) => {
        const groupKey = useChapters ? mem.chapterKey : mem.yearKey;
        if (state.yearFilter !== "all" && groupKey !== state.yearFilter) return false;
        if (state.tagFilter !== "all" && !mem.tags.includes(state.tagFilter)) return false;
        if (state.favoritesOnly && !state.favorites.has(mem.id)) return false;
        if (q) {
          const haystack = normalizeSearchText(
            [
              mem.title,
              mem.location,
              mem.date,
              mem.displayDate,
              mem.quote,
              ...mem.story,
              ...mem.tags,
              ...mem.photos.map((p) => p.caption),
            ].join(" ")
          );
          if (!haystack.includes(q)) return false;
        }
        return true;
      });
    }

    function applyFiltersAndRender(announceCount) {
      filteredMemories = computeFilteredMemories();
      renderFilterChips();

      const countMsg = template(
        filteredMemories.length === 1
          ? siteConfig.controls.resultsCountSingular
          : siteConfig.controls.resultsCountPlural,
        { count: filteredMemories.length }
      );
      statusTextEl.textContent = countMsg;
      if (announceCount) announce(countMsg);

      const isEmpty = filteredMemories.length === 0;
      emptyStateEl.hidden = !isEmpty;

      if (isEmpty) {
        timelineStage.hidden = true;
        playgroundStage.hidden = true;
        timelineView.hideRail();
      } else {
        timelineStage.hidden = state.view !== "timeline";
        playgroundStage.hidden = state.view !== "playground";
      }

      timelineView.render(filteredMemories, state.favorites, siteConfig);
      playgroundView.render(filteredMemories, siteConfig);

      if (state.view === "playground") {
        timelineView.hideRail();
        requestAnimationFrame(() => playgroundView.refreshLayout());
      }
      if (filteredMemories[0]) {
        applyMood(filteredMemories[0].mood);
      }
    }

    function switchView(nextView, manageFocus = true) {
      if (nextView !== "timeline" && nextView !== "playground") return;
      const update = () => {
        state.view = nextView;
        btnModeTimeline.classList.toggle("is-active", nextView === "timeline");
        btnModeTimeline.setAttribute("aria-pressed", String(nextView === "timeline"));
        btnModePlayground.classList.toggle("is-active", nextView === "playground");
        btnModePlayground.setAttribute("aria-pressed", String(nextView === "playground"));

        if (filteredMemories.length > 0) {
          timelineStage.hidden = nextView !== "timeline";
          playgroundStage.hidden = nextView !== "playground";
        }
        if (nextView === "playground") {
          timelineView.hideRail();
          requestAnimationFrame(() => playgroundView.refreshLayout());
        }
      };

      const focusTarget = () => {
        if (!manageFocus) return;
        const heading =
          nextView === "playground"
            ? document.getElementById("playground-heading")
            : document.getElementById("timeline-stage-heading");
        heading?.focus({ preventScroll: true });
      };

      // Same-Document View Transition with progressive enhancement fallback
      if (
        document.startViewTransition &&
        !window.matchMedia("(prefers-reduced-motion: reduce)").matches &&
        !state.motionPaused
      ) {
        const vt = document.startViewTransition(update);
        vt.finished.finally(focusTarget);
      } else {
        update();
        focusTarget();
      }
    }

    function persistFavorites() {
      if (!siteConfig.data.enableFavoritesStorage) return;
      try {
        localStorage.setItem(
          siteConfig.data.favoritesStorageKey,
          JSON.stringify([...state.favorites])
        );
      } catch (_) {}
    }

    // Initialize Subsystems
    const ambientCanvas = window.MemoryApp.createAmbientCanvas(
      document.getElementById("ambient-canvas-wrap"),
      document.getElementById("ambient-canvas")
    );
    if (!siteConfig.theme.enableAmbientParticles) {
      ambientCanvas.setPaused(true);
    }

    const snowEngine = window.MemoryApp.createSnowEngine
      ? window.MemoryApp.createSnowEngine(document.getElementById("snow-canvas"))
      : null;
    window.MemoryApp.snowEngine = snowEngine;

    const audioEngine = window.MemoryApp.createAudioEngine(siteConfig.audio);

    const lightbox = window.MemoryApp.createLightbox(siteConfig, {
      onMoodChange: applyMood,
      onSelectTag(tag) {
        state.tagFilter = tag;
        applyFiltersAndRender(true);
        document.getElementById("main-content")?.scrollIntoView({ behavior: "smooth" });
      },
    });

    const cinemaReel = window.MemoryApp.createCinemaReel(siteConfig, {
      onMoodChange: applyMood,
    });

    const timelineView = window.MemoryApp.createTimelineView(siteConfig, {
      onOpenLightbox(memoryId, photoIdx) {
        lightbox.open(filteredMemories, memoryId, photoIdx);
      },
      onMoodChange: applyMood,
      onSelectTag(tag) {
        state.tagFilter = state.tagFilter === tag ? "all" : tag;
        applyFiltersAndRender(true);
      },
      onToggleFavorite(memoryId) {
        let nowFav;
        if (state.favorites.has(memoryId)) {
          state.favorites.delete(memoryId);
          nowFav = false;
          showToast(siteConfig.timeline.favoriteRemovedToast);
        } else {
          state.favorites.add(memoryId);
          nowFav = true;
          showToast(siteConfig.timeline.favoriteSavedToast);
        }
        persistFavorites();
        favCountBadge.textContent = String(state.favorites.size);
        if (state.favoritesOnly) applyFiltersAndRender(true);
        return nowFav;
      },
    });

    const playgroundView = window.MemoryApp.createPlaygroundView(siteConfig, {
      onOpenLightbox(memoryId, photoIdx) {
        lightbox.open(filteredMemories, memoryId, photoIdx);
      },
    });

    const studio = window.MemoryApp.createStudio(siteConfig, {
      onAddMemory(newRawEntry) {
        rawMemories.push(newRawEntry);
        allMemories = normalizeMemories(rawMemories, siteConfig);
        renderHeroStatsAndEchoes();
        applyFiltersAndRender(true);
      },
      onUpdateSiteCopy(updates) {
        if (updates.brandName) {
          siteConfig.brand.name = updates.brandName;
          siteConfig.meta.pageTitle = `${updates.brandName} — ${siteConfig.brand.tagline}`;
        }
        if (updates.defaultTone && siteConfig.theme.tones?.[updates.defaultTone]) {
          siteConfig.theme.defaultTone = updates.defaultTone;
          applyTone(updates.defaultTone, true);
        }
        if (updates.heroLine1) siteConfig.hero.titleLine1 = updates.heroLine1;
        if (updates.heroLine2) siteConfig.hero.titleLine2 = updates.heroLine2;
        if (updates.heroSubtitle) siteConfig.hero.subtitle = updates.heroSubtitle;
        if (updates.footerDedication) siteConfig.footer.dedication = updates.footerDedication;
        hydrateStaticTexts();
        lightbox.updateConfig(siteConfig);
        cinemaReel.updateConfig(siteConfig);
        playgroundView.updateConfig(siteConfig);
      },
      getExportableMemories() {
        return allMemories.map((m) => ({
          id: m.id,
          ...(m.chapter ? { chapter: m.chapter } : {}),
          date: m.date,
          ...(m.time ? { time: m.time } : {}),
          ...(m.displayDateOverride ? { displayDateOverride: m.displayDateOverride } : {}),
          title: m.title,
          ...(m.location ? { location: m.location } : {}),
          mood: m.mood,
          layout: m.layout,
          milestone: m.milestone,
          tags: m.tags,
          ...(m.quote ? { quote: m.quote } : {}),
          story: m.story,
          photos: m.photos.map((p) => ({
            src: p.exportSrc || p.src,
            ...(p.orientation ? { orientation: p.orientation } : {}),
            ...(p.caption ? { caption: p.caption } : {}),
            alt: p.alt,
            focalPoint: p.focalPoint || "50% 50%",
          })),
        }));
      },
      getExportableSiteConfig() {
        return siteConfig;
      },
      onResetSession() {
        siteConfig = getSiteConfig(currentLang);
        rawMemories = JSON.parse(JSON.stringify(initialRawSnapshot));
        allMemories = normalizeMemories(rawMemories, siteConfig);
        state.tone = siteConfig.theme.defaultTone || state.tone;
        hydrateStaticTexts();
        applyTone(state.tone, true);
        renderHeroStatsAndEchoes();
        applyFiltersAndRender(true);
        showToast(siteConfig.studioUi?.resetFeedback || "Đã khôi phục cấu hình ban đầu.");
      },
      onToast: showToast,
    });

    // Wire Header & Hero Actions
    btnModeTimeline.addEventListener("click", () => switchView("timeline"));
    btnModePlayground.addEventListener("click", () => switchView("playground"));
    btnOpenCinema.addEventListener("click", () => cinemaReel.open(filteredMemories));
    document.getElementById("hero-cta-begin").addEventListener("click", () => {
      document
        .getElementById("main-content")
        .scrollIntoView({
          behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
        });
    });
    document.getElementById("hero-cta-cinema").addEventListener("click", () => {
      cinemaReel.open(filteredMemories.length ? filteredMemories : allMemories);
    });
    document.getElementById("hero-cta-playground").addEventListener("click", () => {
      switchView("playground");
      document
        .getElementById("main-content")
        .scrollIntoView({
          behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
        });
    });

    document.getElementById("btn-back-to-top").addEventListener("click", () => {
      window.scrollTo({
        top: 0,
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
      });
    });

    const btnOriginCinema = document.getElementById("btn-origin-cinema");
    if (btnOriginCinema) {
      btnOriginCinema.addEventListener("click", () => {
        cinemaReel.open(filteredMemories.length ? filteredMemories : allMemories);
      });
    }

    btnToggleTheme.addEventListener("click", () => {
      applyTheme(state.theme === "dark" ? "light" : "dark");
    });

    // Tone Picker Popover positioning + fallback for older browsers without Popover API
    if (tonePopoverEl && btnToggleTone) {
      if (Object.hasOwn(HTMLElement.prototype, "popover")) {
        tonePopoverEl.addEventListener("beforetoggle", (e) => {
          if (e.newState === "open") positionTonePopover();
        });
      } else {
        btnToggleTone.addEventListener("click", (e) => {
          e.stopPropagation();
          positionTonePopover();
          tonePopoverEl.classList.toggle("is-popover-fallback-open");
        });
        document.addEventListener("click", (e) => {
          if (!tonePopoverEl.contains(e.target) && e.target !== btnToggleTone) {
            tonePopoverEl.classList.remove("is-popover-fallback-open");
          }
        });
      }
      window.addEventListener("resize", positionTonePopover, { passive: true });
    }

    let memorypadRendered = false;

    function toggleLanguage() {
      currentLang = currentLang === "en" ? "vi" : "en";
      try {
        localStorage.setItem("memory_observatory_lang_v1", currentLang);
      } catch (_) {}
      siteConfig = getSiteConfig(currentLang);
      allMemories = normalizeMemories(rawMemories, siteConfig);
      hydrateStaticTexts();
      applyTheme(state.theme);
      if (unlockGate) {
        unlockGate.updateConfig(siteConfig);
        unlockGate.syncLangLabel(currentLang);
      }
      if (memorypadRendered) {
        renderHeroStatsAndEchoes();
        lightbox.updateConfig(siteConfig);
        cinemaReel.updateConfig(siteConfig);
        playgroundView.updateConfig(siteConfig);
        studio.updateConfig(siteConfig);
        applyFiltersAndRender(false);
      }
      showToast(currentLang === "vi" ? "Tiếng Việt" : "English");
    }

    async function toggleAudio() {
      const playing = await audioEngine.toggle();
      btnToggleSound.classList.toggle("is-playing", playing);
      btnToggleSound.classList.toggle("is-active", playing);
      btnToggleSound.setAttribute(
        "aria-label",
        playing ? siteConfig.controls.soundOffLabel : siteConfig.controls.soundOnLabel
      );
      if (unlockGate) unlockGate.syncAudioState(playing);
      showToast(
        playing
          ? `♪ ${siteConfig.audio.trackTitle}`
          : siteConfig.controls.soundOffLabel
      );
    }

    if (btnToggleLang) {
      btnToggleLang.addEventListener("click", toggleLanguage);
    }

    btnToggleMotion.addEventListener("click", () => {
      state.motionPaused = !state.motionPaused;
      document.body.classList.toggle("is-motion-paused", state.motionPaused);
      ambientCanvas.setPaused(state.motionPaused || !siteConfig.theme.enableAmbientParticles);
      if (snowEngine) snowEngine.setPaused(state.motionPaused);
      // Label toggles Pause <-> Resume so we intentionally omit aria-pressed
      btnToggleMotion.setAttribute(
        "aria-label",
        state.motionPaused
          ? siteConfig.controls.motionResumeLabel
          : siteConfig.controls.motionPauseLabel
      );
      showToast(
        state.motionPaused
          ? siteConfig.controls.motionPauseLabel
          : siteConfig.controls.motionResumeLabel
      );
    });

    btnToggleSound.addEventListener("click", toggleAudio);

    btnOpenStudio.addEventListener("click", () => studio.open());

    // Search & Favorites Filtering (debounced live announcement)
    let searchTimer = null;
    searchInput.addEventListener("input", () => {
      state.searchQuery = searchInput.value;
      searchClearBtn.hidden = !state.searchQuery;
      clearTimeout(searchTimer);
      searchTimer = setTimeout(() => applyFiltersAndRender(true), 160);
    });

    searchClearBtn.addEventListener("click", () => {
      state.searchQuery = "";
      searchInput.value = "";
      searchClearBtn.hidden = true;
      searchInput.focus();
      applyFiltersAndRender(true);
    });

    favFilterBtn.addEventListener("click", () => {
      state.favoritesOnly = !state.favoritesOnly;
      applyFiltersAndRender(true);
    });

    document.getElementById("btn-empty-reset").addEventListener("click", () => {
      state.yearFilter = "all";
      state.tagFilter = "all";
      state.favoritesOnly = false;
      state.searchQuery = "";
      searchInput.value = "";
      searchClearBtn.hidden = true;
      applyFiltersAndRender(true);
    });

    // Subtle pointer parallax for hero floating echoes
    const heroSection = document.getElementById("hero-section");
    heroSection.addEventListener(
      "pointermove",
      (e) => {
        if (
          state.motionPaused ||
          window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ) {
          return;
        }
        const rect = heroSection.getBoundingClientRect();
        const nx = (e.clientX - rect.left) / rect.width - 0.5;
        const ny = (e.clientY - rect.top) / rect.height - 0.5;
        heroEchoesEl.querySelectorAll(".hero-echo").forEach((el, idx) => {
          const factor = (idx % 2 === 0 ? 1 : -1) * (14 + idx * 4);
          el.style.setProperty("--px", `${(nx * factor).toFixed(1)}px`);
          el.style.setProperty("--py", `${(ny * factor).toFixed(1)}px`);
        });
      },
      { passive: true }
    );

    // Header glass background on scroll + Modern Web Guidance scroll progress fallback
    const progressEl = document.getElementById("scroll-progress");
    const needsProgressFallback = !window.CSS?.supports?.("animation-timeline", "scroll()");

    function onScroll() {
      headerEl.classList.toggle("is-scrolled", window.scrollY > 24);
      if (needsProgressFallback) {
        const scrollable = Math.max(
          1,
          document.documentElement.scrollHeight - window.innerHeight
        );
        const pct = Math.min(1, Math.max(0, window.scrollY / scrollable));
        progressEl.style.transform = `scaleX(${pct})`;
      }
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    // Global Keyboard Shortcuts (ignored when locked, inside inputs, or open dialogs)
    document.addEventListener("keydown", (e) => {
      if (!memorypadRendered) return;
      if (document.querySelector("dialog[open]")) return;
      const tag = document.activeElement?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      if (e.key === "/") {
        e.preventDefault();
        searchInput.focus();
      } else if (e.key === "t" || e.key === "T") {
        switchView("timeline");
      } else if (e.key === "p" || e.key === "P") {
        switchView("playground");
      } else if (e.key === "c" || e.key === "C") {
        cinemaReel.open(filteredMemories.length ? filteredMemories : allMemories);
      } else if (e.shiftKey && (e.key === "E" || e.key === "e") && siteConfig.studio.enabled) {
        e.preventDefault();
        studio.open();
      }
    });

    function revealMemorypad(isPreview = false) {
      if (memorypadRendered) return;
      memorypadRendered = true;
      headerEl.hidden = false;
      mainEl.hidden = false;
      footerEl.hidden = false;

      renderHeroStatsAndEchoes();
      applyFiltersAndRender(false);
      switchView(state.view, false);
      onScroll();

      if (isPreview && siteConfig.unlock?.previewToast) {
        showToast(siteConfig.unlock.previewToast);
      }

      // Optional `?studio=1` URL trigger
      try {
        const params = new URLSearchParams(window.location.search);
        if (
          siteConfig.studio.enabled &&
          siteConfig.studio.allowUrlTrigger &&
          (params.get("studio") === "1" || params.get("edit") === "1")
        ) {
          studio.open();
        }
      } catch (_) {}
    }

    // Initial Theme & Christmas Eve Timed Unlock Gate
    hydrateStaticTexts();
    applyTheme(state.theme);

    const unlockGate = window.MemoryApp.createUnlockGate
      ? window.MemoryApp.createUnlockGate(siteConfig, {
          onToggleSound: toggleAudio,
          onToggleLang: toggleLanguage,
          onCelebrateBurst() {
            if (!snowEngine) return;
            const w = window.innerWidth;
            const h = window.innerHeight;
            const spots = [
              [w * 0.5, h * 0.36],
              [w * 0.28, h * 0.44],
              [w * 0.72, h * 0.44],
              [w * 0.38, h * 0.28],
              [w * 0.62, h * 0.28],
            ];
            spots.forEach(([x, y], i) => {
              window.setTimeout(() => snowEngine.popAt(x, y), i * 160);
            });
          },
          onUnlock() {
            revealMemorypad(false);
            window.scrollTo({ top: 0, behavior: "auto" });
          },
        })
      : null;

    if (unlockGate) {
      unlockGate.syncLangLabel(currentLang);
      unlockGate.syncAudioState(audioEngine.isPlaying());
    }

    if (!unlockGate || !unlockGate.isLocked()) {
      revealMemorypad(Boolean(unlockGate?.isPreviewMode?.()));
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
