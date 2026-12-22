/**
 * ============================================================================
 *  SITE CONFIGURATION — Every static text, label, theme & behavior setting
 * ============================================================================
 *  Edit anything below to customize your memory observatory.
 *  Works directly on GitHub Pages AND when double-clicking index.html locally.
 *  You can write in English, Vietnamese, or any language — just update `lang`
 *  and `locale` to match.
 */
window.MEMORY_SITE_CONFIG = {
  // ── Document & Localization ──────────────────────────────────────────────
  meta: {
    lang: "en",
    locale: "en-US", // e.g. "vi-VN", "en-GB", "ja-JP" for automatic date formatting
    pageTitle: "Nhi & Hieu — An Archive of Light & Moments",
    description:
      "A cinematic interactive memory reel and playground, drifting from our newest days back to where it all began.",
    author: "Nhi & Hieu",
    ogImage: "./assets/samples/2026-12-winter-lanterns.jpg",
  },

  // ── Visual & Interactive Defaults ────────────────────────────────────────
  theme: {
    defaultMode: "dark", // "dark" (Cinema Velvet) | "light" (Sunlit Album Paper)
    allowModeToggle: true,
    defaultView: "timeline", // "timeline" | "playground"
    enableAmbientParticles: true,
    enableFilmGrain: true,
    enableTiltEffect: true,
    /**
     * Mood color washes applied smoothly as you scroll through each memory.
     * Add or customize moods here and reference their key in memories.config.js.
     */
    moods: {
      ember: {
        label: "Warm Lantern",
        accent: "#e8a86b",
        glowDark: "rgba(232, 146, 78, 0.24)",
        glowLight: "rgba(217, 134, 65, 0.16)",
      },
      forest: {
        label: "Misty Pine",
        accent: "#8ab89a",
        glowDark: "rgba(116, 178, 140, 0.22)",
        glowLight: "rgba(74, 135, 98, 0.14)",
      },
      ocean: {
        label: "Coastal Dusk",
        accent: "#7ba7cc",
        glowDark: "rgba(95, 152, 206, 0.24)",
        glowLight: "rgba(69, 124, 178, 0.15)",
      },
      amber: {
        label: "Rainy Vinyl",
        accent: "#d99d66",
        glowDark: "rgba(209, 134, 69, 0.23)",
        glowLight: "rgba(186, 114, 52, 0.15)",
      },
      sakura: {
        label: "Spring Petals",
        accent: "#e3a1b0",
        glowDark: "rgba(227, 151, 170, 0.22)",
        glowLight: "rgba(204, 115, 138, 0.15)",
      },
      midnight: {
        label: "Starlight",
        accent: "#9f9ae8",
        glowDark: "rgba(130, 124, 224, 0.24)",
        glowLight: "rgba(104, 96, 198, 0.14)",
      },
      golden: {
        label: "Golden Hour",
        accent: "#e5c176",
        glowDark: "rgba(229, 188, 98, 0.24)",
        glowLight: "rgba(196, 154, 62, 0.16)",
      },
    },
  },

  // ── Optional Soundtrack / Generative Ambience ────────────────────────────
  audio: {
    enabled: true,
    /**
     * Leave `src` empty ("") to use the built-in gentle Web Audio generative
     * ambient piano/chime pad (works offline, zero audio files needed!).
     * Or point to your own file, e.g. "./assets/audio/our-song.mp3".
     */
    src: "",
    trackTitle: "Starlight Drift (Ambient)",
    volume: 0.35,
  },

  // ── Optional External JSON Source (HTTP / GitHub Pages only) ─────────────
  data: {
    /**
     * Optional: if you prefer storing memories in a pure JSON file when served
     * over HTTP/GitHub Pages, set e.g. "./config/memories.json".
     * Leave empty ("") to read directly from config/memories.config.js
     * (recommended — works on both GitHub Pages and local file:// preview).
     */
    externalMemoriesJson: "",
    sortDirection: "desc", // "desc" = newest first, scroll down to earliest
    enableFavoritesStorage: true,
    favoritesStorageKey: "nhi_and_hieu_favorite_memories_v1",
  },

  // ── Built-in Curator Studio (Preview & Export Config Helper) ─────────────
  studio: {
    enabled: true,
    showToolbarButton: true,
    /**
     * Tip: Set `showToolbarButton: false` before sharing publicly if you want
     * a cleaner UI — you can still open Studio anytime via `?studio=1` in URL
     * or pressing Shift + E!
     */
    allowUrlTrigger: true,
  },

  // ── Brand & Header Bar ───────────────────────────────────────────────────
  brand: {
    monogram: "N & H",
    name: "Nhi & Hieu",
    tagline: "Memory Observatory",
  },

  // ── Hero Opening Section ─────────────────────────────────────────────────
  hero: {
    eyebrow: "A Living Film Reel · Present → Beginning",
    titleLine1: "Every quiet moment,",
    titleLine2: "kept in warm light.",
    subtitle:
      "Scroll gently backward through our shared chapters—from the newest lanterns of this winter down to the very first autumn afternoon where our story started.",
    primaryCta: "Begin the Journey",
    secondaryCta: "Play Cinema Reel",
    playgroundCta: "Open Drift Table",
    scrollHint: "Scroll downward through time",
    echoHintPrefix: "Jump to memory:",
    stats: {
      memoriesLabel: "Memories",
      photosLabel: "Frames",
      yearsLabel: "Chapters",
      spanLabel: "Days Spanned",
    },
  },

  // ── Optional Per-Year Chapter Poetic Notes ───────────────────────────────
  // Auto-generated chapters use the year number; add custom titles/notes for
  // any year here, or leave a year out to use `defaultYearSubtitle`.
  chapters: {
    defaultYearSubtitle: "Captured moments in chronological reverse",
    directionBadge: "Newest → Earliest",
    memoryCountSingular: "{count} memory",
    memoryCountPlural: "{count} memories",
    years: {
      "2026": {
        title: "Chasing Golden Light",
        subtitle: "Lantern nights, highland fog, and salt air along the coast.",
      },
      "2025": {
        title: "Slow Rain & Blossoms",
        subtitle: "Vinyl afternoons and petals drifting across quiet avenues.",
      },
      "2024": {
        title: "Beneath Open Skies",
        subtitle: "Late midnight conversations under summer constellations.",
      },
      "2023": {
        title: "Where It All Began",
        subtitle: "Amber leaves, a quiet bench, and the start of everything.",
      },
    },
  },

  // ── Timeline Section & Cards ─────────────────────────────────────────────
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
    shuffleDeckHint: "Click photo or arrows to cycle stack",
    favoriteAddLabel: "Keep in favorites",
    favoriteRemoveLabel: "Remove from favorites",
    favoriteSavedToast: "Kept in your favorites",
    favoriteRemovedToast: "Removed from favorites",
    beginningMarkerTitle: "The Beginning of the Reel",
    beginningMarkerSubtitle:
      "Every photograph above grew from this quiet start—and there are still endless frames left to capture.",
    backToTopAction: "Return to Present",
  },

  // ── Interactive Playground ("Drift Table") ───────────────────────────────
  playground: {
    title: "The Memory Drift Table",
    subtitle:
      "Drag polaroids freely across the desk, follow the golden chronological thread from newest to earliest, or click any frame to step inside.",
    tidyAction: "Tidy Arc",
    scatterAction: "Scatter Table",
    resetZoomAction: "Reset View",
    threadToggleOn: "Hide Thread",
    threadToggleOff: "Show Thread",
    newestTag: "Newest",
    earliestTag: "Earliest",
    dragHint: "Drag to rearrange · Click to open",
    keyboardHint: "Use Arrow keys on a focused card to nudge it, or Enter to open.",
  },

  // ── Filter, Search & Control Dock ────────────────────────────────────────
  controls: {
    skipToContent: "Skip to memories",
    navLabel: "Memory observatory navigation",
    viewModeLabel: "Display mode",
    timelineTab: "Timeline",
    playgroundTab: "Playground",
    cinemaButton: "Play Reel",
    searchLabel: "Search memories",
    searchPlaceholder: "Search stories, places, dates...",
    clearSearchLabel: "Clear search",
    allYearsLabel: "All Years",
    allTagsLabel: "All Moments",
    favoritesOnlyLabel: "Favorites",
    themeToLightLabel: "Switch to sunlit paper theme",
    themeToDarkLabel: "Switch to cinema dark theme",
    motionPauseLabel: "Pause motion",
    motionResumeLabel: "Resume motion",
    soundOnLabel: "Play ambient sound",
    soundOffLabel: "Mute ambient sound",
    studioOpenLabel: "Open Memory Studio",
    resultsCountSingular: "Showing {count} memory",
    resultsCountPlural: "Showing {count} memories",
    emptyTitle: "No memories match this lens",
    emptyDescription:
      "Try clearing your search words, switching years, or turning off the favorites filter to reveal the full reel.",
    emptyResetAction: "Reset All Filters",
  },

  // ── Lightbox Modal Viewer ────────────────────────────────────────────────
  lightbox: {
    dialogLabel: "Memory photo viewer",
    closeLabel: "Close viewer",
    prevPhotoLabel: "Previous photo",
    nextPhotoLabel: "Next photo",
    prevMemoryLabel: "Newer memory",
    nextMemoryLabel: "Earlier memory",
    toggleZoomInLabel: "Zoom in",
    toggleZoomOutLabel: "Reset zoom",
    toggleStoryHideLabel: "Hide story panel",
    toggleStoryShowLabel: "Show story panel",
    frameCounter: "Frame {current} of {total}",
    keyboardHint: "← / → navigate · Z zoom · I story · Esc close",
  },

  // ── Cinema Reel Autoplay Presentation ────────────────────────────────────
  cinemaReel: {
    dialogLabel: "Cinema reel autoplay",
    eyebrow: "Cinema Reel",
    pauseLabel: "Pause reel",
    playLabel: "Play reel",
    prevLabel: "Previous slide",
    nextLabel: "Next slide",
    orderNewestFirst: "Order: Newest → Earliest",
    orderEarliestFirst: "Order: Earliest → Newest",
    speedLabel: "Pace",
    speedSlow: "Slow (9s)",
    speedMedium: "Cinematic (6s)",
    speedBrisk: "Brisk (4s)",
    closeLabel: "Exit Cinema",
    slideCounter: "{current} / {total}",
  },

  // ── Built-in Memory Studio Modal ─────────────────────────────────────────
  studioUi: {
    title: "Memory Curator Studio",
    subtitle:
      "Add or test memories live with local photos, preview how they auto-sort and animate, then export your ready-to-save config files for GitHub Pages.",
    closeLabel: "Close Studio",
    tabAddMemory: "Add / Preview Memory",
    tabSiteTexts: "Quick Site Copy",
    tabExport: "Export Config Files",
    dateLabel: "Memory Date (YYYY-MM-DD, YYYY-MM, or YYYY)",
    titleLabel: "Memory Title",
    titlePlaceholder: "e.g., Midnight Ramen in Tokyo",
    locationLabel: "Location (optional)",
    locationPlaceholder: "e.g., Shinjuku, Tokyo",
    moodLabel: "Atmospheric Mood",
    layoutLabel: "Layout Style",
    layoutOptions: {
      auto: "Auto (Editorial Variety)",
      "cinema-wide": "Cinema Widescreen",
      "editorial-left": "Editorial Split (Photo Left)",
      "editorial-right": "Editorial Split (Photo Right)",
      "polaroid-spread": "Interactive Polaroid Stack",
      diptych: "Diptych Pair",
    },
    tagsLabel: "Tags (comma-separated)",
    tagsPlaceholder: "travel, food, milestone",
    milestoneLabel: "Mark as Milestone memory",
    quoteLabel: "Short Pull Quote (optional)",
    quotePlaceholder: "A single line you never want to forget...",
    storyLabel: "Memory Story",
    storyPlaceholder: "Write what happened, how the air felt, what made you laugh...",
    photosLabel: "Photos (drop files for live preview OR paste relative paths like ./memories/...)",
    photoDropHint: "Drop photos here or click to browse (local preview uses browser URLs; set folder path prefix below for export)",
    photoPathPrefixLabel: "Export Folder Prefix for dropped photos",
    photoPathPrefixDefault: "./memories/new-memory/",
    photoPathsTextareaLabel: "Or list photo paths (one per line)",
    addMemorySubmit: "Add to Live Preview",
    siteTitleLabel: "Site Name",
    heroLine1Label: "Hero Title Line 1",
    heroLine2Label: "Hero Title Line 2",
    heroSubtitleLabel: "Hero Subtitle",
    footerNoteLabel: "Footer Dedication",
    applySiteCopyAction: "Apply Live Copy",
    exportMemoriesBtn: "Download memories.config.js",
    copyMemoriesBtn: "Copy memories.config.js",
    exportSiteBtn: "Download site.config.js",
    copySiteBtn: "Copy site.config.js",
    resetSessionBtn: "Reset Live Preview Edits",
    copiedFeedback: "Copied to clipboard!",
    addedFeedback: "Memory added and auto-sorted into your reel!",
    siteAppliedFeedback: "Site copy updated live!",
    exportHelp:
      "Save downloaded files into your repository's `config/` folder (and copy any new photo files into your chosen photo folder), then commit & push to GitHub Pages.",
  },

  // ── Relative Date & Formatting Labels ────────────────────────────────────
  dates: {
    today: "Today",
    yesterday: "Yesterday",
    daysAgo: "{count} days ago",
    monthsAgoSingular: "{count} month ago",
    monthsAgoPlural: "{count} months ago",
    yearsAgoSingular: "{count} year ago",
    yearsAgoPlural: "{count} years ago",
    upcoming: "Upcoming",
    unknownDate: "Timeless",
  },

  // ── Footer Dedication ────────────────────────────────────────────────────
  footer: {
    dedication:
      "Made with warmth for Nhi & Hieu — built to hold every photograph, date, and small story we never want to lose.",
    shortcutSummary: "Shortcuts: / Search · T Timeline · P Playground · C Cinema · Esc Close",
    copyrightPrefix: "Archive curated by",
  },
};
