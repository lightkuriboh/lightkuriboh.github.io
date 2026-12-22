/**
 * Cinema Reel Fullscreen Autoplay Presentation (<dialog closedby="any">).
 * Cross-fades photos with Ken-Burns motion, poetic subtitles, adjustable pace,
 * reversible chronological direction, and accessible Play/Pause control.
 */
(function () {
  window.MemoryApp = window.MemoryApp || {};

  function createCinemaReel(siteConfig, callbacks) {
    const { template, enhanceDialog, closeDialogAnimated } = window.MemoryApp.ConfigLoader;
    const dialog = document.getElementById("cinema-dialog");
    const imgA = document.getElementById("cinema-img-a");
    const imgB = document.getElementById("cinema-img-b");
    const eyebrowEl = document.getElementById("cinema-eyebrow");
    const counterEl = document.getElementById("cinema-counter");
    const dateEl = document.getElementById("cinema-slide-date");
    const locEl = document.getElementById("cinema-slide-location");
    const titleEl = document.getElementById("cinema-slide-title");
    const quoteEl = document.getElementById("cinema-slide-quote");
    const photoCaptionEl = document.getElementById("cinema-slide-photo-caption");
    const progressEl = document.getElementById("cinema-progress-fill");

    const btnOrder = document.getElementById("cinema-btn-order");
    const btnSpeed = document.getElementById("cinema-btn-speed");
    const btnClose = document.getElementById("cinema-btn-close");
    const btnPrev = document.getElementById("cinema-btn-prev");
    const btnNext = document.getElementById("cinema-btn-next");
    const btnPlayPause = document.getElementById("cinema-btn-playpause");

    const SPEEDS = [
      { key: "speedMedium", ms: 6000 },
      { key: "speedSlow", ms: 9000 },
      { key: "speedBrisk", ms: 4000 },
    ];

    let slides = [];
    let currentIndex = 0;
    let activeBuffer = 0; // 0 = imgA, 1 = imgB
    let isPlaying = true;
    let newestFirst = true;
    let speedIndex = 0;
    let rafId = null;
    let slideStartTs = 0;
    let elapsedMs = 0;
    let sourceMemories = [];

    function buildSlides() {
      const ordered = newestFirst ? [...sourceMemories] : [...sourceMemories].reverse();
      slides = [];
      for (const mem of ordered) {
        const photos = mem.photos.length ? mem.photos : [{ src: "", alt: mem.title, caption: "" }];
        photos.forEach((photo, idx) => {
          slides.push({ memory: mem, photo, photoIdx: idx });
        });
      }
    }

    function applyConfigStrings(cfg) {
      siteConfig = cfg;
      const cr = cfg.cinemaReel;
      dialog.setAttribute("aria-label", cr.dialogLabel);
      eyebrowEl.textContent = cr.eyebrow;
      btnClose.textContent = cr.closeLabel;
      btnPrev.setAttribute("aria-label", cr.prevLabel);
      btnNext.setAttribute("aria-label", cr.nextLabel);
      syncHudLabels();
    }

    function syncHudLabels() {
      const cr = siteConfig.cinemaReel;
      // Per WCAG / Modern Web Guidance: button text toggles between Play/Pause, so no aria-pressed
      btnPlayPause.textContent = isPlaying ? cr.pauseLabel : cr.playLabel;
      btnOrder.textContent = newestFirst ? cr.orderNewestFirst : cr.orderEarliestFirst;
      const speed = SPEEDS[speedIndex];
      btnSpeed.textContent = `${cr.speedLabel}: ${cr[speed.key] || speed.ms + "ms"}`;
    }

    function stopTicker() {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    }

    function tick(now) {
      if (!isPlaying || !dialog.open) {
        rafId = null;
        return;
      }
      const duration = SPEEDS[speedIndex].ms;
      const currentElapsed = elapsedMs + (now - slideStartTs);
      const progress = Math.min(1, currentElapsed / duration);
      progressEl.style.transform = `scaleX(${progress})`;

      if (currentElapsed >= duration) {
        elapsedMs = 0;
        goToSlide((currentIndex + 1) % slides.length);
        return;
      }
      rafId = requestAnimationFrame(tick);
    }

    function startTicker() {
      stopTicker();
      if (!isPlaying || !dialog.open || slides.length <= 1) return;
      slideStartTs = performance.now();
      rafId = requestAnimationFrame(tick);
    }

    function goToSlide(index) {
      if (!slides.length) return;
      currentIndex = ((index % slides.length) + slides.length) % slides.length;
      elapsedMs = 0;
      progressEl.style.transform = "scaleX(0)";

      const slide = slides[currentIndex];
      const nextImg = activeBuffer === 0 ? imgB : imgA;
      const prevImg = activeBuffer === 0 ? imgA : imgB;
      activeBuffer = activeBuffer === 0 ? 1 : 0;

      nextImg.src = slide.photo.src;
      nextImg.alt = slide.photo.alt;
      nextImg.style.objectPosition = slide.photo.focalPoint || "50% 50%";

      // Restart Ken Burns cleanly
      nextImg.classList.remove("is-playing");
      void nextImg.offsetWidth;
      nextImg.classList.add("is-active");
      if (isPlaying) nextImg.classList.add("is-playing");
      prevImg.classList.remove("is-active", "is-playing");

      counterEl.textContent = template(siteConfig.cinemaReel.slideCounter, {
        current: currentIndex + 1,
        total: slides.length,
      });
      dateEl.textContent = `${slide.memory.archivalDate} · ${slide.memory.displayDate}`;
      dateEl.setAttribute("datetime", slide.memory.parsedDate.iso || slide.memory.date);
      locEl.textContent = slide.memory.location || "";
      locEl.hidden = !slide.memory.location;
      titleEl.textContent = slide.memory.title;
      quoteEl.textContent = slide.memory.quote
        ? `“${slide.memory.quote}”`
        : slide.memory.story[0] || "";
      photoCaptionEl.textContent = slide.photo.caption || "";
      photoCaptionEl.hidden = !slide.photo.caption;

      if (callbacks?.onMoodChange) {
        callbacks.onMoodChange(slide.memory.mood);
      }

      startTicker();
    }

    function togglePlay() {
      const activeImg = activeBuffer === 0 ? imgA : imgB;
      if (isPlaying) {
        elapsedMs += performance.now() - slideStartTs;
        isPlaying = false;
        stopTicker();
        activeImg.classList.remove("is-playing");
      } else {
        isPlaying = true;
        activeImg.classList.add("is-playing");
        startTicker();
      }
      syncHudLabels();
    }

    function cleanupOnClose() {
      stopTicker();
      imgA.classList.remove("is-playing");
      imgB.classList.remove("is-playing");
    }

    btnClose.addEventListener("click", () => {
      cleanupOnClose();
      closeDialogAnimated(dialog);
    });
    btnPlayPause.addEventListener("click", togglePlay);
    btnPrev.addEventListener("click", () => goToSlide(currentIndex - 1));
    btnNext.addEventListener("click", () => goToSlide(currentIndex + 1));

    btnOrder.addEventListener("click", () => {
      newestFirst = !newestFirst;
      buildSlides();
      syncHudLabels();
      goToSlide(0);
    });

    btnSpeed.addEventListener("click", () => {
      speedIndex = (speedIndex + 1) % SPEEDS.length;
      syncHudLabels();
      if (isPlaying) {
        slideStartTs = performance.now();
        startTicker();
      }
    });

    dialog.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") {
        e.preventDefault();
        goToSlide(currentIndex + 1);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        goToSlide(currentIndex - 1);
      } else if (e.key === " " && document.activeElement?.tagName !== "BUTTON") {
        e.preventDefault();
        togglePlay();
      }
    });

    dialog.addEventListener("close", cleanupOnClose);
    enhanceDialog(dialog, cleanupOnClose);
    applyConfigStrings(siteConfig);

    return {
      open(memoriesList, startMemoryId) {
        sourceMemories = (memoriesList || []).filter((m) => m.photos.length > 0);
        if (!sourceMemories.length) return;
        buildSlides();
        isPlaying = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        syncHudLabels();

        let startSlide = 0;
        if (startMemoryId) {
          const idx = slides.findIndex((s) => s.memory.id === startMemoryId);
          if (idx >= 0) startSlide = idx;
        }

        if (!dialog.open) {
          dialog.showModal();
        }
        goToSlide(startSlide);
      },
      updateConfig: applyConfigStrings,
    };
  }

  window.MemoryApp.createCinemaReel = createCinemaReel;
})();
