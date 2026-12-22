/**
 * Interactive Falling & Popping Snow Engine for Christmas Tones.
 * Renders multi-depth 6-branch crystalline snowflakes and soft bokeh snow
 * that gently drift, spin, and POP into sparkling frost bursts when clicked,
 * brushed by the pointer, or occasionally mid-air.
 *
 * Respects `prefers-reduced-motion`, the user Pause Motion toggle,
 * `document.visibilitychange`, and cleanly stops when a non-Christmas tone
 * is selected.
 */
(function () {
  window.MemoryApp = window.MemoryApp || {};

  function createSnowEngine(canvasEl) {
    if (!canvasEl) {
      return {
        setActive() {},
        setPaused() {},
        setColors() {},
        popAt() {},
        getStats() {
          return { active: false, flakes: 0, pops: 0 };
        },
        destroy() {},
      };
    }

    const ctx = canvasEl.getContext("2d");
    const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    let isActive = false;
    let isUserPaused = false;
    let isTabHidden = document.hidden;
    let rafId = null;
    let width = 0;
    let height = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let palette = ["#ffffff", "#fff3dc", "#ffd5dc", "#f4d08a"];
    let lastTime = 0;
    let lastHoverPopTs = 0;
    let nextAmbientPopTs = 0;
    let totalPops = 0;

    const flakes = [];
    const bursts = []; // { x, y, ringR, maxR, alpha, color, sparks: [...] }

    function targetFlakeCount() {
      return width < 640 ? 38 : 66;
    }

    function spawnFlake(randomY = false) {
      const depth = 0.35 + Math.random() * 0.95;
      const isCrystal = depth > 0.72 && Math.random() > 0.35;
      return {
        x: Math.random() * width,
        y: randomY ? Math.random() * height : -14 - Math.random() * 40,
        r: isCrystal ? 4.8 + depth * 5.2 : 1.6 + depth * 3.1,
        vy: 18 + depth * 34,
        vx: (Math.random() - 0.5) * 14,
        swayPhase: Math.random() * Math.PI * 2,
        swaySpeed: 0.7 + Math.random() * 1.1,
        swayAmp: 10 + depth * 18,
        angle: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.9,
        alpha: 0.36 + depth * 0.52,
        depth,
        isCrystal,
        color: palette[Math.floor(Math.random() * palette.length)],
      };
    }

    function initFlakes() {
      flakes.length = 0;
      const count = targetFlakeCount();
      for (let i = 0; i < count; i++) {
        flakes.push(spawnFlake(true));
      }
    }

    function spawnBurst(x, y, baseColor, scale = 1) {
      totalPops += 1;
      const sparkCount = Math.round(9 + Math.random() * 5);
      const sparks = [];
      for (let i = 0; i < sparkCount; i++) {
        const theta = (Math.PI * 2 * i) / sparkCount + (Math.random() - 0.5) * 0.35;
        const speed = (36 + Math.random() * 68) * scale;
        sparks.push({
          x,
          y,
          vx: Math.cos(theta) * speed,
          vy: Math.sin(theta) * speed - 12,
          size: (1.4 + Math.random() * 2.2) * scale,
          life: 1,
          decay: 1.55 + Math.random() * 0.8,
          isStar: i % 3 === 0,
          color:
            i % 2 === 0
              ? baseColor
              : palette[Math.floor(Math.random() * palette.length)],
        });
      }
      bursts.push({
        x,
        y,
        ringR: 3,
        maxR: (24 + Math.random() * 14) * scale,
        alpha: 0.85,
        color: baseColor,
        sparks,
      });
    }

    function popNear(x, y, radius, alwaysSpawnBurst) {
      if (!isActive || isUserPaused || reducedMotionQuery.matches) return 0;
      let popped = 0;
      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        const dist = Math.hypot(f.x - x, f.y - y);
        if (dist <= radius + f.r) {
          spawnBurst(f.x, f.y, f.color, f.isCrystal ? 1.15 : 0.88);
          flakes[i] = spawnFlake(false);
          popped += 1;
        }
      }
      if (popped === 0 && alwaysSpawnBurst) {
        const pick = palette[Math.floor(Math.random() * palette.length)];
        spawnBurst(x, y, pick, 0.95);
        popped = 1;
      }
      return popped;
    }

    function drawCrystal(x, y, radius, angle, color, alpha, isLight) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle);
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = isLight ? "#9bb5cc" : color;
      ctx.lineWidth = Math.max(1, radius * 0.14);
      ctx.lineCap = "round";

      for (let b = 0; b < 6; b++) {
        ctx.rotate(Math.PI / 3);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, -radius);
        // Tiny crystalline side branches
        ctx.moveTo(0, -radius * 0.56);
        ctx.lineTo(-radius * 0.24, -radius * 0.76);
        ctx.moveTo(0, -radius * 0.56);
        ctx.lineTo(radius * 0.24, -radius * 0.76);
        ctx.stroke();
      }
      ctx.restore();
    }

    function drawFourPointStar(x, y, size, color, alpha) {
      ctx.save();
      ctx.translate(x, y);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = color;
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const r = i % 2 === 0 ? size * 1.9 : size * 0.45;
        const a = (i * Math.PI) / 4;
        if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
        else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    function renderFrame(dt, now) {
      ctx.clearRect(0, 0, width, height);
      if (!isActive) return;

      const isLight = document.documentElement.dataset.theme === "light";

      // Occasional gentle mid-air popping sparkle so the snowfall feels magical
      if (dt > 0 && now >= nextAmbientPopTs && flakes.length > 0) {
        nextAmbientPopTs = now + 2100 + Math.random() * 2000;
        const candidates = flakes.filter(
          (f) => f.depth > 0.7 && f.y > height * 0.14 && f.y < height * 0.82
        );
        if (candidates.length > 0) {
          const chosen = candidates[Math.floor(Math.random() * candidates.length)];
          const idx = flakes.indexOf(chosen);
          if (idx >= 0) {
            spawnBurst(chosen.x, chosen.y, chosen.color, 0.85);
            flakes[idx] = spawnFlake(false);
          }
        }
      }

      // Draw & update snowflakes
      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        if (dt > 0) {
          f.swayPhase += f.swaySpeed * dt;
          f.x += (f.vx + Math.sin(f.swayPhase) * f.swayAmp) * dt;
          f.y += f.vy * dt;
          f.angle += f.spin * dt;

          if (f.y > height + 24) {
            flakes[i] = spawnFlake(false);
            continue;
          }
          if (f.x < -24) f.x = width + 20;
          if (f.x > width + 24) f.x = -20;
        }

        if (f.isCrystal) {
          drawCrystal(f.x, f.y, f.r, f.angle, f.color, f.alpha * (isLight ? 0.65 : 0.9), isLight);
        } else {
          ctx.save();
          ctx.globalAlpha = f.alpha * (isLight ? 0.55 : 0.86);
          const grad = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r * 2.1);
          grad.addColorStop(0, isLight ? "#c4d6e6" : f.color);
          grad.addColorStop(1, "rgba(255, 255, 255, 0)");
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.r * 2.1, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

      // Draw & update popping bursts
      for (let b = bursts.length - 1; b >= 0; b--) {
        const burst = bursts[b];
        if (dt > 0) {
          burst.ringR += (burst.maxR - burst.ringR) * Math.min(1, dt * 8.5);
          burst.alpha -= dt * 2.1;
        }

        if (burst.alpha > 0.02) {
          ctx.save();
          ctx.globalAlpha = Math.max(0, burst.alpha * (isLight ? 0.55 : 0.78));
          ctx.strokeStyle = isLight ? "#c65a6e" : burst.color;
          ctx.lineWidth = 1.25;
          ctx.beginPath();
          ctx.arc(burst.x, burst.y, burst.ringR, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }

        let anyAlive = burst.alpha > 0.02;
        for (const s of burst.sparks) {
          if (dt > 0) {
            s.x += s.vx * dt;
            s.y += s.vy * dt;
            s.vx *= 0.94;
            s.vy = s.vy * 0.94 + 28 * dt;
            s.life -= s.decay * dt;
          }
          if (s.life > 0) {
            anyAlive = true;
            const sparkColor = isLight ? "#c47d38" : s.color;
            if (s.isStar) {
              drawFourPointStar(s.x, s.y, s.size, sparkColor, s.life * 0.95);
            } else {
              ctx.save();
              ctx.globalAlpha = s.life * 0.9;
              ctx.fillStyle = sparkColor;
              ctx.beginPath();
              ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
              ctx.fill();
              ctx.restore();
            }
          }
        }

        if (!anyAlive) {
          bursts.splice(b, 1);
        }
      }
    }

    function shouldAnimate() {
      return isActive && !isUserPaused && !isTabHidden && !reducedMotionQuery.matches;
    }

    function tick(now) {
      if (!shouldAnimate()) {
        rafId = null;
        return;
      }
      const dt = Math.min(0.05, Math.max(0, (now - (lastTime || now)) / 1000));
      lastTime = now;
      renderFrame(dt, now);
      rafId = requestAnimationFrame(tick);
    }

    function syncLoop() {
      canvasEl.classList.toggle("is-active", isActive);
      if (!isActive) {
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
        bursts.length = 0;
        ctx.clearRect(0, 0, width, height);
        return;
      }

      if (flakes.length === 0) initFlakes();

      if (shouldAnimate()) {
        if (!rafId) {
          lastTime = performance.now();
          if (!nextAmbientPopTs) nextAmbientPopTs = lastTime + 1800;
          rafId = requestAnimationFrame(tick);
        }
      } else {
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
        // Render one serene static winter snowfall frame under reduced motion / pause
        renderFrame(0, performance.now());
      }
    }

    function resize() {
      width = Math.max(1, window.innerWidth);
      height = Math.max(1, window.innerHeight);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvasEl.width = Math.floor(width * dpr);
      canvasEl.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (isActive) {
        if (flakes.length === 0) initFlakes();
        if (!shouldAnimate()) renderFrame(0, performance.now());
      }
    }

    // Pop snowflakes playfully on click/tap anywhere (never blocks underlying UI clicks!)
    function onPointerDown(e) {
      if (!shouldAnimate()) return;
      if (document.querySelector("dialog[open]")) return;
      popNear(e.clientX, e.clientY, 72, true);
    }

    // Gently pop large foreground snowflakes when brushing cursor directly across them
    function onPointerMove(e) {
      if (!shouldAnimate() || e.pointerType === "touch") return;
      if (document.querySelector("dialog[open]")) return;
      const now = performance.now();
      if (now - lastHoverPopTs < 95) return;
      const popped = popNear(e.clientX, e.clientY, 20, false);
      if (popped > 0) lastHoverPopTs = now;
    }

    function onVisibilityChange() {
      isTabHidden = document.hidden;
      syncLoop();
    }

    window.addEventListener("resize", resize, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("visibilitychange", onVisibilityChange);
    reducedMotionQuery.addEventListener("change", syncLoop);

    resize();

    return {
      setActive(active) {
        isActive = Boolean(active);
        if (isActive && flakes.length === 0) initFlakes();
        syncLoop();
      },
      setPaused(paused) {
        isUserPaused = Boolean(paused);
        syncLoop();
      },
      setColors(nextColors) {
        if (Array.isArray(nextColors) && nextColors.length) {
          palette = nextColors;
          flakes.forEach((f) => {
            f.color = palette[Math.floor(Math.random() * palette.length)];
          });
        }
        if (isActive && !shouldAnimate()) renderFrame(0, performance.now());
      },
      popAt(x, y) {
        return popNear(x, y, 76, true);
      },
      getStats() {
        return { active: isActive, flakes: flakes.length, bursts: bursts.length, pops: totalPops };
      },
      destroy() {
        if (rafId) cancelAnimationFrame(rafId);
        window.removeEventListener("resize", resize);
        window.removeEventListener("pointerdown", onPointerDown);
        window.removeEventListener("pointermove", onPointerMove);
        document.removeEventListener("visibilitychange", onVisibilityChange);
        reducedMotionQuery.removeEventListener("change", syncLoop);
      },
    };
  }

  window.MemoryApp.createSnowEngine = createSnowEngine;
})();
