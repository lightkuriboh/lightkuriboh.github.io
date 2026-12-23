/**
 * Accessible Cinematic Lightbox Modal (<dialog closedby="any">).
 * Supports multi-photo filmstrip, zoom toggle, story sidebar toggle,
 * keyboard shortcuts (←/→/Z/I), touch swipe, and jumping between memories.
 */
(function () {
  window.MemoryApp = window.MemoryApp || {};

  function createLightbox(siteConfig, callbacks) {
    const { template, enhanceDialog, closeDialogAnimated } = window.MemoryApp.ConfigLoader;
    const dialog = document.getElementById("lightbox-dialog");
    const shell = dialog.querySelector(".lightbox__shell");
    const mediaWrap = document.getElementById("lightbox-media-wrap");
    const imgEl = document.getElementById("lightbox-img");
    const captionEl = document.getElementById("lightbox-caption");
    const counterEl = document.getElementById("lightbox-counter");
    const filmstripEl = document.getElementById("lightbox-filmstrip");
    const dateEl = document.getElementById("lightbox-date");
    const moodEl = document.getElementById("lightbox-mood");
    const titleEl = document.getElementById("lightbox-title");
    const locationEl = document.getElementById("lightbox-location");
    const quoteEl = document.getElementById("lightbox-quote");
    const storyEl = document.getElementById("lightbox-story");
    const tagsEl = document.getElementById("lightbox-tags");
    const keysEl = document.getElementById("lightbox-keys");

    const btnClose = document.getElementById("lb-btn-close");
    const btnZoom = document.getElementById("lb-btn-zoom");
    const btnStory = document.getElementById("lb-btn-toggle-story");
    const btnPrev = document.getElementById("lb-btn-prev");
    const btnNext = document.getElementById("lb-btn-next");
    const btnPrevMem = document.getElementById("lb-btn-prev-memory");
    const btnNextMem = document.getElementById("lb-btn-next-memory");

    let list = [];
    let memIndex = 0;
    let photoIndex = 0;
    let isZoomed = false;
    let isStoryVisible = true;
    let touchStartX = null;

    function applyConfigStrings(cfg) {
      siteConfig = cfg;
      const lb = cfg.lightbox;
      dialog.setAttribute("aria-label", lb.dialogLabel);
      btnClose.setAttribute("aria-label", lb.closeLabel);
      btnPrev.setAttribute("aria-label", lb.prevPhotoLabel);
      btnNext.setAttribute("aria-label", lb.nextPhotoLabel);
      btnPrevMem.textContent = `← ${lb.prevMemoryLabel}`;
      btnNextMem.textContent = `${lb.nextMemoryLabel} →`;
      keysEl.textContent = lb.keyboardHint;
      syncToggleLabels();
    }

    function syncToggleLabels() {
      const lb = siteConfig.lightbox;
      btnZoom.setAttribute("aria-label", isZoomed ? lb.toggleZoomOutLabel : lb.toggleZoomInLabel);
      btnStory.setAttribute("aria-pressed", String(isStoryVisible));
      btnStory.setAttribute(
        "aria-label",
        isStoryVisible ? lb.toggleStoryHideLabel : lb.toggleStoryShowLabel
      );
    }

    function setZoom(nextZoom) {
      isZoomed = Boolean(nextZoom);
      imgEl.classList.toggle("is-zoomed", isZoomed);
      mediaWrap.classList.toggle("is-zoomed-wrap", isZoomed);
      syncToggleLabels();
    }

    function renderCurrent() {
      const memory = list[memIndex];
      if (!memory) return;
      const photos = memory.photos;
      const photo = photos[photoIndex] || photos[0];
      if (!photo) return;

      setZoom(false);
      imgEl.src = photo.src;
      imgEl.alt = photo.alt;
      imgEl.style.objectPosition = photo.focalPoint || "50% 50%";
      captionEl.textContent = photo.caption || "";
      captionEl.hidden = !photo.caption;

      counterEl.textContent = template(siteConfig.lightbox.frameCounter, {
        current: photoIndex + 1,
        total: photos.length,
      });

      dateEl.textContent = memory.displayDateOverride
        ? memory.displayDate
        : `${memory.archivalDate} · ${memory.displayDate}`;
      dateEl.setAttribute("datetime", memory.parsedDate.iso || memory.date);
      moodEl.textContent = memory.moodMeta?.label || memory.mood;
      moodEl.style.setProperty("--card-accent", memory.moodMeta?.accent || "var(--mood-accent)");
      titleEl.textContent = memory.title;
      locationEl.textContent = memory.location || "";
      locationEl.hidden = !memory.location;

      if (memory.quote) {
        quoteEl.textContent = `“${memory.quote}”`;
        quoteEl.hidden = false;
      } else {
        quoteEl.textContent = "";
        quoteEl.hidden = true;
      }

      storyEl.replaceChildren();
      for (const paragraph of memory.story) {
        const p = document.createElement("p");
        p.textContent = paragraph;
        storyEl.appendChild(p);
      }

      tagsEl.replaceChildren();
      for (const tag of memory.tags) {
        const li = document.createElement("li");
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "tag-pill";
        btn.textContent = `#${tag}`;
        btn.addEventListener("click", () => {
          closeDialogAnimated(dialog);
          callbacks?.onSelectTag?.(tag);
        });
        li.appendChild(btn);
        tagsEl.appendChild(li);
      }

      // Filmstrip
      filmstripEl.replaceChildren();
      if (photos.length > 1) {
        photos.forEach((p, idx) => {
          const thumbBtn = document.createElement("button");
          thumbBtn.type = "button";
          thumbBtn.className = `filmstrip-thumb${idx === photoIndex ? " is-active" : ""}`;
          thumbBtn.setAttribute("aria-label", `${p.alt} (${idx + 1}/${photos.length})`);
          thumbBtn.setAttribute("aria-current", idx === photoIndex ? "true" : "false");
          const img = document.createElement("img");
          img.src = p.src;
          img.alt = "";
          img.loading = "lazy";
          thumbBtn.appendChild(img);
          thumbBtn.addEventListener("click", () => {
            photoIndex = idx;
            renderCurrent();
          });
          filmstripEl.appendChild(thumbBtn);
        });
      }

      const hasPrev = photoIndex > 0 || memIndex > 0;
      const hasNext = photoIndex < photos.length - 1 || memIndex < list.length - 1;
      btnPrev.hidden = !hasPrev;
      btnNext.hidden = !hasNext;
      btnPrevMem.disabled = memIndex <= 0;
      btnNextMem.disabled = memIndex >= list.length - 1;
      btnPrevMem.style.opacity = btnPrevMem.disabled ? "0.4" : "1";
      btnNextMem.style.opacity = btnNextMem.disabled ? "0.4" : "1";

      if (callbacks?.onMoodChange) {
        callbacks.onMoodChange(memory.mood);
      }
    }

    function stepPhoto(delta) {
      const memory = list[memIndex];
      if (!memory) return;
      const targetPhoto = photoIndex + delta;
      if (targetPhoto >= 0 && targetPhoto < memory.photos.length) {
        photoIndex = targetPhoto;
        renderCurrent();
      } else if (delta > 0 && memIndex < list.length - 1) {
        memIndex += 1;
        photoIndex = 0;
        renderCurrent();
      } else if (delta < 0 && memIndex > 0) {
        memIndex -= 1;
        photoIndex = Math.max(0, list[memIndex].photos.length - 1);
        renderCurrent();
      }
    }

    function jumpMemory(delta) {
      const next = memIndex + delta;
      if (next >= 0 && next < list.length) {
        memIndex = next;
        photoIndex = 0;
        renderCurrent();
      }
    }

    btnClose.addEventListener("click", () => closeDialogAnimated(dialog));
    btnZoom.addEventListener("click", () => setZoom(!isZoomed));
    imgEl.addEventListener("click", () => setZoom(!isZoomed));
    btnStory.addEventListener("click", () => {
      isStoryVisible = !isStoryVisible;
      shell.classList.toggle("is-story-hidden", !isStoryVisible);
      syncToggleLabels();
    });
    btnPrev.addEventListener("click", () => stepPhoto(-1));
    btnNext.addEventListener("click", () => stepPhoto(1));
    btnPrevMem.addEventListener("click", () => jumpMemory(-1));
    btnNextMem.addEventListener("click", () => jumpMemory(1));

    // Keyboard navigation while lightbox is open
    dialog.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") {
        e.preventDefault();
        stepPhoto(1);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        stepPhoto(-1);
      } else if (e.key === "z" || e.key === "Z") {
        e.preventDefault();
        setZoom(!isZoomed);
      } else if (e.key === "i" || e.key === "I") {
        e.preventDefault();
        isStoryVisible = !isStoryVisible;
        shell.classList.toggle("is-story-hidden", !isStoryVisible);
        syncToggleLabels();
      }
    });

    // Horizontal touch swipe inside photo area
    mediaWrap.addEventListener(
      "pointerdown",
      (e) => {
        if (isZoomed || e.pointerType === "mouse") return;
        touchStartX = e.clientX;
      },
      { passive: true }
    );
    mediaWrap.addEventListener(
      "pointerup",
      (e) => {
        if (touchStartX === null) return;
        const dx = e.clientX - touchStartX;
        touchStartX = null;
        if (Math.abs(dx) > 48) {
          stepPhoto(dx < 0 ? 1 : -1);
        }
      },
      { passive: true }
    );

    enhanceDialog(dialog);
    applyConfigStrings(siteConfig);

    return {
      open(memoriesList, memoryId, startPhotoIndex = 0) {
        list = memoriesList || [];
        const foundIndex = list.findIndex((m) => m.id === memoryId);
        if (foundIndex === -1) return;
        memIndex = foundIndex;
        photoIndex = Math.min(
          Math.max(0, startPhotoIndex),
          Math.max(0, list[memIndex].photos.length - 1)
        );
        renderCurrent();
        if (!dialog.open) {
          dialog.showModal();
        }
      },
      updateConfig: applyConfigStrings,
    };
  }

  window.MemoryApp.createLightbox = createLightbox;
})();
