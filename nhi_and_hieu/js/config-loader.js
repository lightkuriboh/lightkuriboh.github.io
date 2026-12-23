/**
 * Configuration Loader, Normalizer & Shared Dialog Top-Layer Utilities.
 * Deep-merges user configuration with resilient defaults and normalizes
 * memories into a strictly sorted chronological archive.
 */
(function () {
  window.MemoryApp = window.MemoryApp || {};

  function isPlainObject(val) {
    return val !== null && typeof val === "object" && !Array.isArray(val);
  }

  function deepMerge(target, source) {
    const out = { ...target };
    if (!isPlainObject(source)) return out;
    for (const [key, value] of Object.entries(source)) {
      if (isPlainObject(value) && isPlainObject(out[key])) {
        out[key] = deepMerge(out[key], value);
      } else if (value !== undefined) {
        out[key] = value;
      }
    }
    return out;
  }

  function slugify(str, fallbackIndex) {
    const base = String(str || "")
      .replace(/đ/g, "d")
      .replace(/Đ/g, "D")
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
    return base || `memory-${fallbackIndex + 1}`;
  }

  function template(str, vars) {
    let result = String(str ?? "");
    for (const [k, v] of Object.entries(vars || {})) {
      result = result.replaceAll(`{${k}}`, String(v));
    }
    return result;
  }

  function getSiteConfig(langOverride) {
    const userCfg = window.MEMORY_SITE_CONFIG || {};
    const defaults = {
      meta: {
        lang: "vi",
        locale: "vi-VN",
        enableLanguageToggle: true,
        pageTitle: "Đài Ký Ức",
        description: "Không gian lưu giữ kỷ niệm tương tác",
        author: "",
      },
      theme: {
        defaultMode: "dark",
        allowModeToggle: true,
        defaultTone: "christmas-eve",
        allowToneToggle: true,
        enableSeasonalEffects: true,
        defaultView: "timeline",
        enableAmbientParticles: true,
        enableFilmGrain: true,
        enableTiltEffect: true,
        tones: {},
        moods: {
          golden: {
            label: "Golden Hour",
            accent: "#e5c176",
            glowDark: "rgba(229, 188, 98, 0.24)",
            glowLight: "rgba(196, 154, 62, 0.16)",
          },
        },
      },
      audio: { enabled: true, src: "", trackTitle: "Ambient", volume: 0.35 },
      unlock: {
        enabled: false,
        date: "2026-12-24",
        time: "23:00:00",
        timeZone: "Asia/Taipei",
        timeZoneLabel: "GMT+8",
        previewParam: "preview",
      },
      data: {
        externalMemoriesJson: "",
        sortDirection: "desc",
        groupBy: "year",
        anniversaryStartDate: "",
        enableFavoritesStorage: true,
        favoritesStorageKey: "memory_observatory_favorites_v1",
      },
      endingLetter: null,
      studio: { enabled: true, showToolbarButton: true, allowUrlTrigger: true },
      brand: { monogram: "M", name: "Memories", tagline: "Archive" },
      hero: {
        eyebrow: "",
        titleLine1: "Moments Kept",
        titleLine2: "In Warm Light",
        subtitle: "",
        primaryCta: "Explore",
        secondaryCta: "Play Reel",
        playgroundCta: "Drift Table",
        scrollHint: "Scroll down",
        echoHintPrefix: "Jump to:",
        stats: {
          memoriesLabel: "Memories",
          photosLabel: "Frames",
          yearsLabel: "Chapters",
          spanLabel: "Days Spanned",
        },
      },
      chapters: {
        defaultYearSubtitle: "",
        directionBadge: "Newest → Earliest",
        memoryCountSingular: "{count} memory",
        memoryCountPlural: "{count} memories",
        items: {},
        years: {},
      },
      timeline: {
        sectionTitle: "Chronological Film Reel",
        railLabel: "Jump through memories by date",
        railNewestLabel: "Present",
        railEarliestLabel: "Beginning",
        milestoneBadge: "Milestone",
        photoCountSingular: "{count} frame",
        photoCountPlural: "{count} frames",
        openMemoryAction: "Inspect frame",
        shuffleDeckAction: "Next photo",
        shuffleDeckHint: "Click to cycle photos",
        favoriteAddLabel: "Keep in favorites",
        favoriteRemoveLabel: "Remove from favorites",
        favoriteSavedToast: "Saved to favorites",
        favoriteRemovedToast: "Removed from favorites",
        beginningMarkerTitle: "The Beginning",
        beginningMarkerSubtitle: "",
        backToTopAction: "Back to Top",
      },
      playground: {
        title: "Drift Table",
        subtitle: "",
        tidyAction: "Tidy Arc",
        scatterAction: "Scatter",
        resetZoomAction: "Reset",
        threadToggleOn: "Hide Thread",
        threadToggleOff: "Show Thread",
        newestTag: "Newest",
        earliestTag: "Earliest",
        dragHint: "Drag to rearrange",
        keyboardHint: "",
      },
      controls: {
        skipToContent: "Skip to memories",
        navLabel: "Navigation",
        viewModeLabel: "Display mode",
        timelineTab: "Timeline",
        playgroundTab: "Playground",
        cinemaButton: "Play Reel",
        searchLabel: "Search memories",
        searchPlaceholder: "Search...",
        clearSearchLabel: "Clear search",
        allYearsLabel: "All Years",
        allTagsLabel: "All Moments",
        favoritesOnlyLabel: "Favorites",
        themeToLightLabel: "Light theme",
        themeToDarkLabel: "Dark theme",
        motionPauseLabel: "Pause motion",
        motionResumeLabel: "Resume motion",
        soundOnLabel: "Play ambient sound",
        soundOffLabel: "Mute ambient sound",
        studioOpenLabel: "Open Studio",
        resultsCountSingular: "{count} memory",
        resultsCountPlural: "{count} memories",
        emptyTitle: "No memories found",
        emptyDescription: "",
        emptyResetAction: "Reset Filters",
      },
      lightbox: {
        dialogLabel: "Memory viewer",
        closeLabel: "Close",
        prevPhotoLabel: "Previous photo",
        nextPhotoLabel: "Next photo",
        prevMemoryLabel: "Newer memory",
        nextMemoryLabel: "Earlier memory",
        toggleZoomInLabel: "Zoom in",
        toggleZoomOutLabel: "Reset zoom",
        toggleStoryHideLabel: "Hide story",
        toggleStoryShowLabel: "Show story",
        frameCounter: "Frame {current} of {total}",
        keyboardHint: "",
      },
      cinemaReel: {
        dialogLabel: "Cinema reel",
        eyebrow: "Cinema Reel",
        pauseLabel: "Pause",
        playLabel: "Play",
        prevLabel: "Previous",
        nextLabel: "Next",
        orderNewestFirst: "Newest → Earliest",
        orderEarliestFirst: "Earliest → Newest",
        speedLabel: "Pace",
        speedSlow: "Slow (9s)",
        speedMedium: "Cinematic (6s)",
        speedBrisk: "Brisk (4s)",
        closeLabel: "Exit Cinema",
        slideCounter: "{current} / {total}",
      },
      studioUi: {},
      dates: {},
      footer: { dedication: "", shortcutSummary: "", copyrightPrefix: "" },
    };
    let merged = deepMerge(defaults, userCfg);
    if (langOverride === "en" && isPlainObject(window.MEMORY_SITE_EN_CONFIG)) {
      merged = deepMerge(merged, window.MEMORY_SITE_EN_CONFIG);
    }
    return merged;
  }

  function normalizeMemories(rawList, siteConfig) {
    const DateUtils = window.MemoryApp.DateUtils;
    const moods = siteConfig.theme.moods || {};
    const moodKeys = Object.keys(moods);
    const defaultMood = moodKeys[0] || "golden";
    const seenIds = new Set();

    const normalized = (Array.isArray(rawList) ? rawList : []).map((item, idx) => {
      const parsedDate = DateUtils.parseCalendarDate(item.date, item.time);
      let id = item.id ? String(item.id).trim() : slugify(`${item.date || ""}-${item.title || ""}`, idx);
      while (seenIds.has(id)) {
        id = `${id}-${idx + 1}`;
      }
      seenIds.add(id);

      const storyParagraphs = Array.isArray(item.story)
        ? item.story.filter(Boolean).map(String)
        : item.story
          ? String(item.story)
              .split(/\n\s*\n/)
              .map((s) => s.trim())
              .filter(Boolean)
          : [];

      const photos = (Array.isArray(item.photos) ? item.photos : [])
        .map((p, pIdx) => {
          if (typeof p === "string") {
            return {
              src: p,
              exportSrc: p,
              caption: "",
              alt: `${item.title || "Memory"} — photo ${pIdx + 1}`,
              focalPoint: "50% 50%",
              orientation: "landscape",
            };
          }
          return {
            src: p.src || "",
            exportSrc: p.exportSrc || p.src || "",
            caption: p.caption || "",
            alt: p.alt || p.caption || `${item.title || "Memory"} — photo ${pIdx + 1}`,
            focalPoint: p.focalPoint || "50% 50%",
            orientation: p.orientation || "landscape",
          };
        })
        .filter((p) => p.src);

      const moodKey = moods[item.mood] ? item.mood : defaultMood;
      const tags = Array.isArray(item.tags)
        ? item.tags.map((t) => String(t).trim()).filter(Boolean)
        : [];
      const yearKey = parsedDate.year ? String(parsedDate.year) : "Timeless";
      const isCurated =
        siteConfig.data.sortDirection === "curated" || siteConfig.data.sortDirection === "manual";
      const chapterKey =
        siteConfig.data.groupBy === "chapter" && item.chapter ? String(item.chapter) : yearKey;
      const displayDate = item.displayDateOverride
        ? String(item.displayDateOverride)
        : DateUtils.formatDisplayDate(parsedDate, siteConfig.meta.locale, siteConfig.dates);

      return {
        id,
        chapter: item.chapter || "",
        chapterKey,
        date: item.date || "",
        time: item.time || "",
        parsedDate,
        yearKey,
        displayDate,
        displayDateOverride: item.displayDateOverride || "",
        archivalDate: DateUtils.formatArchivalStamp(parsedDate),
        relativeDate: isCurated
          ? ""
          : DateUtils.formatRelativeDistance(parsedDate, siteConfig.dates),
        title: item.title || "Untitled Memory",
        location: item.location || "",
        mood: moodKey,
        moodMeta: moods[moodKey] || moods[defaultMood] || {
          label: "Golden",
          accent: "#e5c176",
          glowDark: "rgba(229,188,98,0.24)",
          glowLight: "rgba(196,154,62,0.16)",
        },
        layout: item.layout || "auto",
        milestone: Boolean(item.milestone),
        tags,
        quote: item.quote || "",
        story: storyParagraphs,
        photos,
        _originalOrder: idx,
      };
    });

    if (
      siteConfig.data.sortDirection !== "curated" &&
      siteConfig.data.sortDirection !== "manual"
    ) {
      const dir = siteConfig.data.sortDirection === "asc" ? 1 : -1;
      normalized.sort((a, b) => {
        if (a.parsedDate.sortKey !== b.parsedDate.sortKey) {
          return (a.parsedDate.sortKey - b.parsedDate.sortKey) * dir;
        }
        return a._originalOrder - b._originalOrder;
      });
    }

    return normalized;
  }

  async function loadAllData() {
    const siteConfig = getSiteConfig();
    let rawMemories = Array.isArray(window.MEMORIES_DATA) ? window.MEMORIES_DATA : [];

    // Optional external JSON source when served over HTTP/HTTPS (GitHub Pages)
    const externalUrl = siteConfig.data?.externalMemoriesJson;
    if (externalUrl && window.location.protocol !== "file:") {
      try {
        const res = await fetch(externalUrl, { cache: "no-store" });
        if (res.ok) {
          const json = await res.json();
          if (Array.isArray(json)) rawMemories = json;
        }
      } catch (err) {
        console.warn("[MemoryApp] Optional externalMemoriesJson unavailable; using memories.config.js.", err);
      }
    }

    return {
      siteConfig,
      rawMemories,
      memories: normalizeMemories(rawMemories, siteConfig),
    };
  }

  function computeStats(memories, siteConfig) {
    const DateUtils = window.MemoryApp.DateUtils;
    const totalMemories = memories.length;
    const totalPhotos = memories.reduce((sum, m) => sum + m.photos.length, 0);
    const useChapters = siteConfig?.data?.groupBy === "chapter";
    const groups = new Set(
      useChapters
        ? memories.map((m) => m.chapterKey).filter(Boolean)
        : memories.filter((m) => m.parsedDate.year > 0).map((m) => m.parsedDate.year)
    );

    let daysSpanned = 0;
    const startRaw = siteConfig?.data?.anniversaryStartDate;
    if (startRaw) {
      const startParsed = DateUtils.parseCalendarDate(startRaw);
      const now = new Date();
      const todayParsed = DateUtils.parseCalendarDate(
        `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`
      );
      if (startParsed.year > 0) {
        daysSpanned = Math.max(1, Math.abs(DateUtils.daysBetween(startParsed, todayParsed)));
      }
    }
    if (!daysSpanned) {
      const dated = memories.filter((m) => m.parsedDate.year > 0);
      if (dated.length >= 2) {
        const sortedAsc = [...dated].sort((a, b) => a.parsedDate.sortKey - b.parsedDate.sortKey);
        daysSpanned = Math.max(
          1,
          Math.abs(DateUtils.daysBetween(sortedAsc[0].parsedDate, sortedAsc[sortedAsc.length - 1].parsedDate))
        );
      } else if (dated.length === 1) {
        daysSpanned = 1;
      }
    }

    return {
      totalMemories,
      totalPhotos,
      totalYears: groups.size,
      daysSpanned,
    };
  }

  /* ── Modern Web Guidance: Native <dialog> Top-Layer Exit & closedby Fallbacks ── */
  let cachedSupportsDisplayTransition;
  function canTransitionDisplay() {
    if (cachedSupportsDisplayTransition !== undefined) return cachedSupportsDisplayTransition;
    if (!window.CSS?.supports?.("transition-behavior", "allow-discrete") || !document.body) {
      return false;
    }
    const probe = document.createElement("div");
    probe.style.cssText = "transition: display 1s allow-discrete !important; display: block;";
    document.body.appendChild(probe);
    getComputedStyle(probe).display;
    probe.style.display = "none";
    cachedSupportsDisplayTransition = getComputedStyle(probe).display === "block";
    probe.remove();
    return cachedSupportsDisplayTransition;
  }

  function supportsTopLayerExit() {
    return Boolean(window.CSS?.supports?.("overlay", "auto") && canTransitionDisplay());
  }

  async function closeDialogAnimated(dialog) {
    if (!dialog || !dialog.open) return;
    if (!supportsTopLayerExit()) {
      if (dialog.hasAttribute("data-closing")) return;
      dialog.setAttribute("data-closing", "");
      const animations = dialog.getAnimations({ subtree: true });
      if (animations.length > 0) {
        await Promise.race([
          Promise.allSettled(animations.map((a) => a.finished)),
          new Promise((resolve) => setTimeout(resolve, 650)),
        ]);
      }
      if (!dialog.hasAttribute("data-closing")) return;
      dialog.removeAttribute("data-closing");
    }
    dialog.close();
  }

  function enhanceDialog(dialog, onBeforeClose) {
    if (!dialog) return;

    // Fallback for Safari/browsers lacking <dialog closedby="any">
    if (!("closedBy" in HTMLDialogElement.prototype) && dialog.getAttribute("closedby") === "any") {
      const isOutside = (e) => {
        const r = dialog.getBoundingClientRect();
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      };
      let pressedOutside = false;
      dialog.addEventListener("pointerdown", (e) => {
        pressedOutside = isOutside(e);
      });
      dialog.addEventListener("pointerup", (e) => {
        if (pressedOutside && isOutside(e)) {
          if (onBeforeClose) onBeforeClose();
          closeDialogAnimated(dialog);
        }
        pressedOutside = false;
      });
    }

    // Intercept cancel (Esc) to play exit transition smoothly where native overlay exit isn't supported
    dialog.addEventListener("cancel", (e) => {
      if (!supportsTopLayerExit()) {
        e.preventDefault();
        if (onBeforeClose) onBeforeClose();
        closeDialogAnimated(dialog);
      } else if (onBeforeClose) {
        onBeforeClose();
      }
    });

    // Clear stale returnValue per Modern Web Guidance
    dialog.addEventListener("close", () => {
      dialog.removeAttribute("data-closing");
      dialog.returnValue = "";
    });
  }

  window.MemoryApp.ConfigLoader = {
    deepMerge,
    template,
    getSiteConfig,
    normalizeMemories,
    loadAllData,
    computeStats,
    closeDialogAnimated,
    enhanceDialog,
  };
})();
