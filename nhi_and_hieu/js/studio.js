/**
 * Built-in Memory Curator Studio (<dialog closedby="any">).
 * Allows adding/previewing new memories with drag-and-drop local photos,
 * tweaking site copy live, and downloading/copying ready-to-save
 * `config/memories.config.js` and `config/site.config.js` files.
 */
(function () {
  window.MemoryApp = window.MemoryApp || {};

  function createStudio(siteConfig, callbacks) {
    const { enhanceDialog, closeDialogAnimated } = window.MemoryApp.ConfigLoader;
    const dialog = document.getElementById("studio-dialog");
    const btnClose = document.getElementById("studio-btn-close");
    const tabs = Array.from(dialog.querySelectorAll('[role="tab"]'));
    const panels = Array.from(dialog.querySelectorAll('[role="tabpanel"]'));

    const addForm = document.getElementById("studio-add-form");
    const siteForm = document.getElementById("studio-site-form");
    const dropzone = document.getElementById("st-dropzone");
    const fileInput = document.getElementById("st-photo-files");
    const previewWrap = document.getElementById("st-photo-previews");
    const prefixInput = document.getElementById("st-photo-prefix");
    const pathsTextarea = document.getElementById("st-photo-paths");
    const exportCodeEl = document.getElementById("st-export-preview");

    const btnDlMem = document.getElementById("st-btn-dl-memories");
    const btnCopyMem = document.getElementById("st-btn-copy-memories");
    const btnDlSite = document.getElementById("st-btn-dl-site");
    const btnCopySite = document.getElementById("st-btn-copy-site");
    const btnResetSession = document.getElementById("st-btn-reset-session");

    let stagedDroppedFiles = []; // [{ name, blobUrl }]

    function setLabel(id, text) {
      const el = document.getElementById(id);
      if (el && text !== undefined) el.textContent = text;
    }

    function applyConfigStrings(cfg) {
      siteConfig = cfg;
      const ui = cfg.studioUi || {};
      setLabel("studio-title", ui.title || "Memory Curator Studio");
      setLabel("studio-subtitle", ui.subtitle || "");
      btnClose.setAttribute("aria-label", ui.closeLabel || "Close Studio");

      setLabel("studio-tab-add", ui.tabAddMemory || "Add / Preview Memory");
      setLabel("studio-tab-site", ui.tabSiteTexts || "Quick Site Copy");
      setLabel("studio-tab-export", ui.tabExport || "Export Config Files");

      setLabel("lbl-st-date", ui.dateLabel || "Date");
      setLabel("lbl-st-title", ui.titleLabel || "Title");
      document.getElementById("st-title").placeholder = ui.titlePlaceholder || "";
      setLabel("lbl-st-location", ui.locationLabel || "Location");
      document.getElementById("st-location").placeholder = ui.locationPlaceholder || "";
      setLabel("lbl-st-mood", ui.moodLabel || "Mood");
      setLabel("lbl-st-layout", ui.layoutLabel || "Layout");
      setLabel("lbl-st-tags", ui.tagsLabel || "Tags");
      document.getElementById("st-tags").placeholder = ui.tagsPlaceholder || "";
      setLabel("lbl-st-milestone", ui.milestoneLabel || "Milestone");
      setLabel("lbl-st-quote", ui.quoteLabel || "Quote");
      document.getElementById("st-quote").placeholder = ui.quotePlaceholder || "";
      setLabel("lbl-st-story", ui.storyLabel || "Story");
      document.getElementById("st-story").placeholder = ui.storyPlaceholder || "";
      setLabel("lbl-st-photos", ui.photosLabel || "Photos");
      setLabel("st-drop-hint", ui.photoDropHint || "Drop photos here");
      setLabel("lbl-st-photo-prefix", ui.photoPathPrefixLabel || "Folder prefix");
      if (!prefixInput.value) prefixInput.value = ui.photoPathPrefixDefault || "./memories/new-memory/";
      setLabel("lbl-st-photo-paths", ui.photoPathsTextareaLabel || "Photo paths");
      setLabel("st-btn-submit", ui.addMemorySubmit || "Add to Live Preview");

      setLabel("lbl-st-site-name", ui.siteTitleLabel || "Tên trang");
      setLabel("lbl-st-default-tone", ui.defaultToneLabel || "Tông màu mặc định");
      setLabel("lbl-st-hero-1", ui.heroLine1Label || "Hero Line 1");
      setLabel("lbl-st-hero-2", ui.heroLine2Label || "Hero Line 2");
      setLabel("lbl-st-hero-sub", ui.heroSubtitleLabel || "Hero Subtitle");
      setLabel("lbl-st-footer-note", ui.footerNoteLabel || "Footer Note");
      setLabel("st-btn-apply-site", ui.applySiteCopyAction || "Apply Live Copy");

      setLabel("st-export-help", ui.exportHelp || "");
      setLabel("st-btn-dl-memories", ui.exportMemoriesBtn || "Download memories.config.js");
      setLabel("st-btn-copy-memories", ui.copyMemoriesBtn || "Copy memories.config.js");
      setLabel("st-btn-dl-site", ui.exportSiteBtn || "Download site.config.js");
      setLabel("st-btn-copy-site", ui.copySiteBtn || "Copy site.config.js");
      setLabel("st-btn-reset-session", ui.resetSessionBtn || "Reset Preview Edits");

      // Populate mood, tone & layout selects
      const toneSelect = document.getElementById("st-default-tone");
      if (toneSelect) {
        toneSelect.replaceChildren();
        for (const [key, tone] of Object.entries(cfg.theme.tones || {})) {
          const opt = document.createElement("option");
          opt.value = key;
          opt.textContent = tone.label || key;
          toneSelect.appendChild(opt);
        }
      }

      const moodSelect = document.getElementById("st-mood");
      moodSelect.replaceChildren();
      for (const [key, mood] of Object.entries(cfg.theme.moods || {})) {
        const opt = document.createElement("option");
        opt.value = key;
        opt.textContent = mood.label || key;
        moodSelect.appendChild(opt);
      }

      const layoutSelect = document.getElementById("st-layout");
      layoutSelect.replaceChildren();
      const layoutOpts = ui.layoutOptions || {
        auto: "Auto",
        "cinema-wide": "Cinema Wide",
        "editorial-left": "Editorial Left",
        "editorial-right": "Editorial Right",
        "polaroid-spread": "Polaroid Spread",
        diptych: "Diptych",
      };
      for (const [key, label] of Object.entries(layoutOpts)) {
        const opt = document.createElement("option");
        opt.value = key;
        opt.textContent = label;
        layoutSelect.appendChild(opt);
      }
    }

    function syncSiteFormFields() {
      document.getElementById("st-site-name").value = siteConfig.brand.name || "";
      const toneSelect = document.getElementById("st-default-tone");
      if (toneSelect) {
        toneSelect.value = siteConfig.theme.defaultTone || Object.keys(siteConfig.theme.tones || {})[0] || "";
      }
      document.getElementById("st-hero-1").value = siteConfig.hero.titleLine1 || "";
      document.getElementById("st-hero-2").value = siteConfig.hero.titleLine2 || "";
      document.getElementById("st-hero-sub").value = siteConfig.hero.subtitle || "";
      document.getElementById("st-footer-note").value = siteConfig.footer.dedication || "";
    }

    function selectTab(index) {
      tabs.forEach((tab, i) => {
        const active = i === index;
        tab.classList.toggle("is-active", active);
        tab.setAttribute("aria-selected", String(active));
        tab.tabIndex = active ? 0 : -1;
        panels[i].hidden = !active;
      });
      if (index === 2) refreshExportPreview();
    }

    tabs.forEach((tab, i) => {
      tab.addEventListener("click", () => selectTab(i));
      tab.addEventListener("keydown", (e) => {
        if (e.key === "ArrowRight") {
          e.preventDefault();
          const next = (i + 1) % tabs.length;
          selectTab(next);
          tabs[next].focus();
        } else if (e.key === "ArrowLeft") {
          e.preventDefault();
          const prev = (i - 1 + tabs.length) % tabs.length;
          selectTab(prev);
          tabs[prev].focus();
        }
      });
    });

    function handleFiles(fileList) {
      for (const file of Array.from(fileList || [])) {
        if (!file.type.startsWith("image/")) continue;
        const blobUrl = URL.createObjectURL(file);
        stagedDroppedFiles.push({ name: file.name, blobUrl });
      }
      renderFilePreviews();
    }

    function renderFilePreviews() {
      previewWrap.replaceChildren();
      stagedDroppedFiles.forEach((item) => {
        const img = document.createElement("img");
        img.src = item.blobUrl;
        img.alt = item.name;
        img.className = "dropzone__thumb";
        previewWrap.appendChild(img);
      });
    }

    fileInput.addEventListener("change", () => handleFiles(fileInput.files));
    dropzone.addEventListener("dragover", (e) => {
      e.preventDefault();
      dropzone.classList.add("is-dragover");
    });
    dropzone.addEventListener("dragleave", () => dropzone.classList.remove("is-dragover"));
    dropzone.addEventListener("drop", (e) => {
      e.preventDefault();
      dropzone.classList.remove("is-dragover");
      handleFiles(e.dataTransfer?.files);
    });

    addForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const date = document.getElementById("st-date").value.trim();
      const title = document.getElementById("st-title").value.trim();
      const location = document.getElementById("st-location").value.trim();
      const mood = document.getElementById("st-mood").value;
      const layout = document.getElementById("st-layout").value;
      const tags = document
        .getElementById("st-tags")
        .value.split(",")
        .map((t) => t.trim())
        .filter(Boolean);
      const milestone = document.getElementById("st-milestone").checked;
      const quote = document.getElementById("st-quote").value.trim();
      const story = document
        .getElementById("st-story")
        .value.split(/\n\s*\n/)
        .map((s) => s.trim())
        .filter(Boolean);

      const prefix = (prefixInput.value.trim() || "./memories/new-memory/").replace(/\/?$/, "/");
      const manualPaths = pathsTextarea.value
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean);

      const photos = [];
      stagedDroppedFiles.forEach((f) => {
        photos.push({
          src: f.blobUrl,
          exportSrc: `${prefix}${f.name}`,
          caption: "",
          alt: `${title} — ${f.name}`,
          focalPoint: "50% 50%",
        });
      });
      manualPaths.forEach((p, idx) => {
        photos.push({
          src: p,
          exportSrc: p,
          caption: "",
          alt: `${title} — photo ${idx + 1}`,
          focalPoint: "50% 50%",
        });
      });

      if (!photos.length) {
        // Fallback to first existing sample photo so preview is never empty
        photos.push({
          src: "./assets/samples/2026-12-winter-lanterns.jpg",
          exportSrc: "./assets/samples/2026-12-winter-lanterns.jpg",
          caption: "",
          alt: title,
          focalPoint: "50% 50%",
        });
      }

      callbacks.onAddMemory({
        date,
        title,
        location,
        mood,
        layout,
        milestone,
        tags,
        quote,
        story,
        photos,
      });

      addForm.reset();
      stagedDroppedFiles = [];
      renderFilePreviews();
      prefixInput.value = siteConfig.studioUi?.photoPathPrefixDefault || "./memories/new-memory/";
      callbacks.onToast(siteConfig.studioUi?.addedFeedback || "Memory added!");
      selectTab(2);
    });

    siteForm.addEventListener("submit", (e) => {
      e.preventDefault();
      callbacks.onUpdateSiteCopy({
        brandName: document.getElementById("st-site-name").value.trim(),
        defaultTone: document.getElementById("st-default-tone")?.value || "",
        heroLine1: document.getElementById("st-hero-1").value.trim(),
        heroLine2: document.getElementById("st-hero-2").value.trim(),
        heroSubtitle: document.getElementById("st-hero-sub").value.trim(),
        footerDedication: document.getElementById("st-footer-note").value.trim(),
      });
      callbacks.onToast(siteConfig.studioUi?.siteAppliedFeedback || "Site copy updated!");
      refreshExportPreview();
    });

    function buildMemoriesFileContent() {
      const cleanEntries = callbacks.getExportableMemories();
      return `/**\n * Generated by Memory Curator Studio — save into config/memories.config.js\n */\nwindow.MEMORIES_DATA = ${JSON.stringify(cleanEntries, null, 2)};\n`;
    }

    function buildSiteFileContent() {
      const cfg = callbacks.getExportableSiteConfig();
      return `/**\n * Generated by Memory Curator Studio — save into config/site.config.js\n */\nwindow.MEMORY_SITE_CONFIG = ${JSON.stringify(cfg, null, 2)};\n`;
    }

    function refreshExportPreview() {
      exportCodeEl.textContent = buildMemoriesFileContent();
    }

    function downloadTextFile(filename, content) {
      const blob = new Blob([content], { type: "application/javascript;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }

    async function copyText(content) {
      try {
        await navigator.clipboard.writeText(content);
        callbacks.onToast(siteConfig.studioUi?.copiedFeedback || "Đã sao chép!");
      } catch (_) {
        callbacks.onToast(
          siteConfig.studioUi?.clipboardErrorFeedback ||
            "Không thể sao chép tự động — hãy dùng nút Tải file."
        );
      }
    }

    btnDlMem.addEventListener("click", () =>
      downloadTextFile("memories.config.js", buildMemoriesFileContent())
    );
    btnCopyMem.addEventListener("click", () => copyText(buildMemoriesFileContent()));
    btnDlSite.addEventListener("click", () =>
      downloadTextFile("site.config.js", buildSiteFileContent())
    );
    btnCopySite.addEventListener("click", () => copyText(buildSiteFileContent()));
    btnResetSession.addEventListener("click", () => {
      callbacks.onResetSession();
      syncSiteFormFields();
      refreshExportPreview();
    });
    btnClose.addEventListener("click", () => closeDialogAnimated(dialog));

    enhanceDialog(dialog);
    applyConfigStrings(siteConfig);

    return {
      open() {
        const today = new Date();
        const pad = (n) => String(n).padStart(2, "0");
        const dateInput = document.getElementById("st-date");
        if (!dateInput.value) {
          dateInput.value = `${today.getFullYear()}-${pad(today.getMonth() + 1)}-${pad(today.getDate())}`;
        }
        syncSiteFormFields();
        refreshExportPreview();
        selectTab(0);
        if (!dialog.open) dialog.showModal();
      },
      updateConfig: applyConfigStrings,
    };
  }

  window.MemoryApp.createStudio = createStudio;
})();
