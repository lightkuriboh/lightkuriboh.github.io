/**
 * Interactive Ambient Starlight / Bokeh Firefly Canvas.
 * Conserves CPU/battery via `contentvisibilityautostatechange` (with
 * IntersectionObserver fallback), `visibilitychange`, reduced-motion media
 * query, and the user-visible Pause Motion toggle.
 */
(function () {
  window.MemoryApp = window.MemoryApp || {};

  function createAmbientCanvas(wrapEl, canvasEl) {
    if (!wrapEl || !canvasEl) {
      return { setPaused() {}, setAccent() {}, destroy() {} };
    }

    const ctx = canvasEl.getContext("2d");
    const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    let rafId = null;
    let isOffscreen = false;
    let isUserPaused = false;
    let isTabHidden = document.hidden;
    let accentColor = "#e5c176";
    let width = 0;
    let height = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const pointer = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5, active: false };
    const particles = [];
    const PARTICLE_COUNT = 54;

    function initParticles() {
      particles.length = 0;
      for (let i = 0; i < PARTICLE_COUNT; i++) {
        particles.push({
          x: Math.random(),
          y: Math.random(),
          r: 1.1 + Math.random() * 3.4,
          vx: (Math.random() - 0.5) * 0.00022,
          vy: -0.00008 - Math.random() * 0.00025,
          phase: Math.random() * Math.PI * 2,
          speed: 0.008 + Math.random() * 0.015,
          depth: 0.35 + Math.random() * 0.9,
          warm: Math.random() > 0.3,
        });
      }
    }

    function resize() {
      const rect = wrapEl.getBoundingClientRect();
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvasEl.width = Math.floor(width * dpr);
      canvasEl.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawStaticFrame();
    }

    function shouldAnimate() {
      return !isOffscreen && !isUserPaused && !isTabHidden && !reducedMotionQuery.matches;
    }

    function drawStaticFrame() {
      ctx.clearRect(0, 0, width, height);
      const isLight = document.documentElement.dataset.theme === "light";
      const baseAlpha = isLight ? 0.35 : 0.6;

      for (const p of particles) {
        const px = p.x * width + (pointer.x - 0.5) * -36 * p.depth;
        const py = p.y * height + (pointer.y - 0.5) * -28 * p.depth;
        const twinkle = 0.45 + 0.55 * Math.sin(p.phase);
        const radius = p.r * (0.85 + twinkle * 0.35);

        const grad = ctx.createRadialGradient(px, py, 0, px, py, radius * 4.5);
        if (p.warm) {
          grad.addColorStop(0, accentColor);
          grad.addColorStop(1, "rgba(229, 193, 118, 0)");
        } else {
          grad.addColorStop(0, isLight ? "rgba(110, 130, 175, 0.7)" : "rgba(245, 239, 230, 0.85)");
          grad.addColorStop(1, "rgba(245, 239, 230, 0)");
        }

        ctx.save();
        ctx.globalAlpha = baseAlpha * twinkle * (p.warm ? 0.88 : 0.55);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(px, py, radius * 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    function tick() {
      if (!shouldAnimate()) {
        rafId = null;
        return;
      }

      pointer.x += (pointer.tx - pointer.x) * 0.04;
      pointer.y += (pointer.ty - pointer.y) * 0.04;

      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.phase += p.speed;

        if (p.y < -0.06) {
          p.y = 1.06;
          p.x = Math.random();
        }
        if (p.x < -0.05) p.x = 1.05;
        if (p.x > 1.05) p.x = -0.05;
      }

      drawStaticFrame();
      rafId = requestAnimationFrame(tick);
    }

    function syncLoop() {
      if (shouldAnimate()) {
        if (!rafId) rafId = requestAnimationFrame(tick);
      } else {
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
        drawStaticFrame();
      }
    }

    function onPointerMove(e) {
      const rect = wrapEl.getBoundingClientRect();
      if (rect.height <= 0 || e.clientY > rect.bottom) return;
      pointer.tx = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
      pointer.ty = Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height));
      pointer.active = true;
    }

    function onVisibilityChange() {
      isTabHidden = document.hidden;
      syncLoop();
    }

    // Efficient Background Processing: native contentvisibilityautostatechange + IO fallback
    let ioFallback = null;
    if ("contentVisibility" in document.documentElement.style) {
      wrapEl.addEventListener("contentvisibilityautostatechange", (event) => {
        isOffscreen = Boolean(event.skipped);
        syncLoop();
      });
    } else if ("IntersectionObserver" in window) {
      ioFallback = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            isOffscreen = !entry.isIntersecting;
            syncLoop();
          }
        },
        { rootMargin: "150px" }
      );
      ioFallback.observe(wrapEl);
    }

    const resizeObserver =
      "ResizeObserver" in window ? new ResizeObserver(() => resize()) : null;
    if (resizeObserver) resizeObserver.observe(wrapEl);
    window.addEventListener("resize", resize, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("visibilitychange", onVisibilityChange);
    reducedMotionQuery.addEventListener("change", syncLoop);

    initParticles();
    resize();
    syncLoop();

    return {
      setPaused(paused) {
        isUserPaused = Boolean(paused);
        syncLoop();
      },
      setAccent(color) {
        if (color) accentColor = color;
        if (!shouldAnimate()) drawStaticFrame();
      },
      refreshTheme() {
        drawStaticFrame();
      },
      destroy() {
        if (rafId) cancelAnimationFrame(rafId);
        if (ioFallback) ioFallback.disconnect();
        if (resizeObserver) resizeObserver.disconnect();
        window.removeEventListener("resize", resize);
        window.removeEventListener("pointermove", onPointerMove);
        document.removeEventListener("visibilitychange", onVisibilityChange);
        reducedMotionQuery.removeEventListener("change", syncLoop);
      },
    };
  }

  window.MemoryApp.createAmbientCanvas = createAmbientCanvas;
})();
