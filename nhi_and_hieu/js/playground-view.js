/**
 * Interactive Draggable Constellation Playground ("The Memory Drift Table").
 * Displays memories as tactile polaroid prints connected by a live golden
 * chronological thread (Newest -> Earliest). Supports pointer drag, keyboard
 * nudging, Tidy Arc layout, and playful Scatter layout.
 */
(function () {
  window.MemoryApp = window.MemoryApp || {};

  function createPlaygroundView(siteConfig, callbacks) {
    const deskEl = document.getElementById("playground-desk");
    const cardsLayer = document.getElementById("playground-cards");
    const svgEl = document.getElementById("playground-threads");

    const btnTidy = document.getElementById("btn-pg-tidy");
    const btnScatter = document.getElementById("btn-pg-scatter");
    const btnThread = document.getElementById("btn-pg-thread");
    const btnReset = document.getElementById("btn-pg-reset");

    let items = [];
    let cardNodes = [];
    let positions = new Map(); // id -> { x, y, rot, z }
    let zCounter = 10;
    let showThread = true;
    let currentLayout = "tidy";

    function applyConfigStrings(cfg) {
      siteConfig = cfg;
      const pg = cfg.playground;
      document.getElementById("playground-heading").textContent = pg.title;
      document.getElementById("playground-subtitle").textContent = pg.subtitle;
      btnTidy.textContent = pg.tidyAction;
      btnScatter.textContent = pg.scatterAction;
      btnReset.textContent = pg.resetZoomAction;
      btnThread.textContent = showThread ? pg.threadToggleOn : pg.threadToggleOff;
      btnThread.setAttribute("aria-pressed", String(showThread));
      document.getElementById("pg-legend-newest").textContent = pg.newestTag;
      document.getElementById("pg-legend-earliest").textContent = pg.earliestTag;
      document.getElementById("playground-keyboard-hint").textContent = pg.keyboardHint;
    }

    function getDeskBounds() {
      const rect = deskEl.getBoundingClientRect();
      return {
        w: Math.max(320, rect.width || deskEl.clientWidth || 960),
        h: Math.max(540, rect.height || deskEl.clientHeight || 660),
      };
    }

    function computeTidyPositions(memories) {
      const n = memories.length;
      const baseW = Math.max(320, deskEl.getBoundingClientRect().width || deskEl.clientWidth || 960);
      const cardW = Math.min(234, Math.max(178, baseW * 0.19));
      const cardH = Math.max(296, cardW * 1.32);
      const cols = baseW < 640 ? 2 : Math.min(4, Math.max(2, Math.ceil(Math.sqrt(n * 1.35))));
      const totalRows = Math.max(1, Math.ceil(n / cols));
      const desiredH = Math.max(660, totalRows * (cardH + 54) + 110);
      deskEl.style.minHeight = `${desiredH}px`;

      const { w, h } = getDeskBounds();
      const padX = 34;
      const padY = 44;
      const bottomSafe = 74;
      const usableW = Math.max(120, w - cardW - padX * 2);
      const usableH = Math.max(120, h - cardH - padY - bottomSafe);

      memories.forEach((mem, i) => {
        const t = n <= 1 ? 0.5 : i / (n - 1);
        const row = Math.floor(i / cols);
        const colInRow = i % cols;
        // Serpentine winding path so adjacent dates stay connected smoothly
        const col = row % 2 === 0 ? colInRow : cols - 1 - colInRow;

        const xFrac = cols <= 1 ? 0.5 : col / (cols - 1);
        const yFrac = totalRows <= 1 ? 0.42 : row / (totalRows - 1);
        const wave = Math.sin(t * Math.PI * 2) * 14;

        const x = padX + xFrac * usableW;
        const y = Math.min(h - cardH - bottomSafe, Math.max(26, padY + yFrac * usableH + wave));
        const rot = ((i % 2 === 0 ? -1 : 1) * (2.2 + (i % 3) * 1.2));

        positions.set(mem.id, { x, y, rot, z: n - i + 2 });
      });
    }

    function computeScatterPositions(memories) {
      const { w, h } = getDeskBounds();
      const cardW = Math.min(234, Math.max(178, w * 0.19));
      const cardH = Math.max(296, cardW * 1.32);
      const padX = 28;
      const padY = 36;
      const bottomSafe = 74;
      const usableW = Math.max(80, w - cardW - padX * 2);
      const usableH = Math.max(120, h - cardH - padY - bottomSafe);

      memories.forEach((mem, i) => {
        const x = padX + Math.random() * usableW;
        const y = padY + Math.random() * usableH;
        const rot = (Math.random() - 0.5) * 20;
        positions.set(mem.id, { x, y, rot, z: i + 2 });
      });
    }

    function applyCardTransform(el, pos) {
      el.style.setProperty("--dx", `${Math.round(pos.x)}px`);
      el.style.setProperty("--dy", `${Math.round(pos.y)}px`);
      el.style.setProperty("--dr", `${pos.rot.toFixed(1)}deg`);
      el.style.zIndex = String(pos.z);
    }

    function drawThreads() {
      svgEl.replaceChildren();
      if (!showThread || cardNodes.length < 2) return;

      const { w, h } = getDeskBounds();
      svgEl.setAttribute("viewBox", `0 0 ${w} ${h}`);

      const points = items
        .map((mem, idx) => {
          const pos = positions.get(mem.id);
          const el = cardNodes[idx];
          if (!pos || !el) return null;
          return {
            x: pos.x + el.offsetWidth / 2,
            y: pos.y + 6,
          };
        })
        .filter(Boolean);

      if (points.length < 2) return;

      const ns = "http://www.w3.org/2000/svg";
      const defs = document.createElementNS(ns, "defs");
      const grad = document.createElementNS(ns, "linearGradient");
      grad.id = "pg-thread-grad";
      grad.setAttribute("x1", "0%");
      grad.setAttribute("y1", "0%");
      grad.setAttribute("x2", "100%");
      grad.setAttribute("y2", "100%");

      const stop1 = document.createElementNS(ns, "stop");
      stop1.setAttribute("offset", "0%");
      stop1.setAttribute("stop-color", "var(--mood-accent)");
      stop1.setAttribute("stop-opacity", "0.9");

      const stop2 = document.createElementNS(ns, "stop");
      stop2.setAttribute("offset", "100%");
      stop2.setAttribute("stop-color", "var(--mood-accent)");
      stop2.setAttribute("stop-opacity", "0.28");

      grad.append(stop1, stop2);
      defs.appendChild(grad);
      svgEl.appendChild(defs);

      // Build smooth quadratic Bezier thread passing through every pin
      let d = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
      for (let i = 1; i < points.length; i++) {
        const prev = points[i - 1];
        const curr = points[i];
        const midX = (prev.x + curr.x) / 2;
        const midY = (prev.y + curr.y) / 2 + 24;
        d += ` Q ${midX.toFixed(1)} ${midY.toFixed(1)} ${curr.x.toFixed(1)} ${curr.y.toFixed(1)}`;
      }

      const path = document.createElementNS(ns, "path");
      path.setAttribute("d", d);
      path.setAttribute("fill", "none");
      path.setAttribute("stroke", "url(#pg-thread-grad)");
      path.setAttribute("stroke-width", "2");
      path.setAttribute("stroke-dasharray", "6 6");
      path.setAttribute("stroke-linecap", "round");
      svgEl.appendChild(path);

      // Draw luminous pin markers
      points.forEach((pt, idx) => {
        const circle = document.createElementNS(ns, "circle");
        circle.setAttribute("cx", pt.x.toFixed(1));
        circle.setAttribute("cy", pt.y.toFixed(1));
        circle.setAttribute("r", idx === 0 ? "5.5" : "3.5");
        circle.setAttribute("fill", "var(--mood-accent)");
        circle.setAttribute("opacity", idx === 0 ? "1" : "0.65");
        svgEl.appendChild(circle);
      });
    }

    function attachDragAndKeyboard(card, memory) {
      let dragging = false;
      let moved = false;
      let startX = 0;
      let startY = 0;
      let originX = 0;
      let originY = 0;

      card.addEventListener("pointerdown", (e) => {
        if (e.target.closest("button")) return;
        dragging = true;
        moved = false;
        card.setPointerCapture(e.pointerId);
        card.classList.add("is-dragging");

        const pos = positions.get(memory.id);
        zCounter += 1;
        pos.z = zCounter;
        originX = pos.x;
        originY = pos.y;
        startX = e.clientX;
        startY = e.clientY;
        applyCardTransform(card, pos);
      });

      card.addEventListener("pointermove", (e) => {
        if (!dragging) return;
        const dx = e.clientX - startX;
        const dy = e.clientY - startY;
        if (Math.abs(dx) > 4 || Math.abs(dy) > 4) moved = true;

        const { w, h } = getDeskBounds();
        const pos = positions.get(memory.id);
        pos.x = Math.min(Math.max(8, originX + dx), Math.max(8, w - card.offsetWidth - 8));
        pos.y = Math.min(Math.max(12, originY + dy), Math.max(12, h - card.offsetHeight - 12));
        applyCardTransform(card, pos);
        drawThreads();
      });

      function endDrag(e) {
        if (!dragging) return;
        dragging = false;
        card.classList.remove("is-dragging");
        try {
          card.releasePointerCapture(e.pointerId);
        } catch (_) {}
        if (!moved) {
          callbacks.onOpenLightbox(memory.id, 0);
        }
      }

      card.addEventListener("pointerup", endDrag);
      card.addEventListener("pointercancel", endDrag);

      // Accessible keyboard nudging & Enter to open
      card.addEventListener("keydown", (e) => {
        if (e.target.closest("button")) return;
        const step = e.shiftKey ? 40 : 18;
        const pos = positions.get(memory.id);
        const { w, h } = getDeskBounds();
        let nudged = false;

        if (e.key === "ArrowLeft") {
          pos.x = Math.max(8, pos.x - step);
          nudged = true;
        } else if (e.key === "ArrowRight") {
          pos.x = Math.min(w - card.offsetWidth - 8, pos.x + step);
          nudged = true;
        } else if (e.key === "ArrowUp") {
          pos.y = Math.max(12, pos.y - step);
          nudged = true;
        } else if (e.key === "ArrowDown") {
          pos.y = Math.min(h - card.offsetHeight - 12, pos.y + step);
          nudged = true;
        } else if (e.key === "Enter") {
          e.preventDefault();
          callbacks.onOpenLightbox(memory.id, 0);
        }

        if (nudged) {
          e.preventDefault();
          zCounter += 1;
          pos.z = zCounter;
          applyCardTransform(card, pos);
          drawThreads();
        }
      });
    }

    function applyLayout(mode) {
      currentLayout = mode;
      if (mode === "scatter") {
        computeScatterPositions(items);
      } else {
        computeTidyPositions(items);
      }
      items.forEach((mem, idx) => {
        const pos = positions.get(mem.id);
        if (pos && cardNodes[idx]) {
          applyCardTransform(cardNodes[idx], pos);
        }
      });
      requestAnimationFrame(drawThreads);
    }

    function render(memories, updatedConfig) {
      if (updatedConfig) applyConfigStrings(updatedConfig);
      items = memories;
      cardsLayer.replaceChildren();
      cardNodes = [];
      positions.clear();

      if (!memories.length) {
        svgEl.replaceChildren();
        return;
      }

      // Dynamically expand desk height cleanly for large collections
      const minHeight = Math.max(600, Math.ceil(memories.length / 3) * 285);
      deskEl.style.minHeight = `${minHeight}px`;

      memories.forEach((mem, idx) => {
        const card = document.createElement("article");
        card.className = "drift-card";
        card.tabIndex = 0;
        card.dataset.memoryId = mem.id;
        card.style.setProperty("--card-accent", mem.moodMeta?.accent || "var(--mood-accent)");
        card.setAttribute(
          "aria-label",
          `${mem.archivalDate} — ${mem.title}. ${siteConfig.playground.dragHint}`
        );

        const pin = document.createElement("span");
        pin.className = "drift-card__pin";
        pin.setAttribute("aria-hidden", "true");

        const thumb = document.createElement("div");
        thumb.className = "drift-card__thumb";
        if (mem.photos[0]) {
          const img = document.createElement("img");
          img.src = mem.photos[0].src;
          img.alt = mem.photos[0].alt;
          img.loading = "lazy";
          img.draggable = false;
          img.style.objectPosition = mem.photos[0].focalPoint || "50% 42%";
          thumb.appendChild(img);
        }

        const body = document.createElement("div");
        body.className = "drift-card__body";

        const dateRow = document.createElement("div");
        dateRow.className = "drift-card__date";
        const stamp = document.createElement("span");
        stamp.textContent = mem.archivalDate;
        const seq = document.createElement("span");
        seq.textContent = `#${idx + 1}`;
        dateRow.append(stamp, seq);

        const title = document.createElement("h3");
        title.className = "drift-card__title";
        title.textContent = mem.title;

        const openBtn = document.createElement("button");
        openBtn.type = "button";
        openBtn.className = "drift-card__open";
        openBtn.textContent = siteConfig.timeline.openMemoryAction;
        openBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          callbacks.onOpenLightbox(mem.id, 0);
        });

        body.append(dateRow, title, openBtn);
        card.append(pin, thumb, body);
        attachDragAndKeyboard(card, mem);

        cardsLayer.appendChild(card);
        cardNodes.push(card);
      });

      applyLayout(currentLayout);
    }

    btnTidy.addEventListener("click", () => applyLayout("tidy"));
    btnScatter.addEventListener("click", () => applyLayout("scatter"));
    btnReset.addEventListener("click", () => applyLayout("tidy"));
    btnThread.addEventListener("click", () => {
      showThread = !showThread;
      svgEl.classList.toggle("is-hidden", !showThread);
      btnThread.textContent = showThread
        ? siteConfig.playground.threadToggleOn
        : siteConfig.playground.threadToggleOff;
      btnThread.setAttribute("aria-pressed", String(showThread));
      drawThreads();
    });

    window.addEventListener(
      "resize",
      () => {
        if (!document.getElementById("playground-stage").hidden && items.length) {
          applyLayout(currentLayout);
        }
      },
      { passive: true }
    );

    applyConfigStrings(siteConfig);

    return {
      render,
      refreshLayout() {
        if (items.length) applyLayout(currentLayout);
      },
      updateConfig: applyConfigStrings,
    };
  }

  window.MemoryApp.createPlaygroundView = createPlaygroundView;
})();
