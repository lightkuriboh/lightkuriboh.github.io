/**
 * Chronological Cinema Timeline View (Newest -> Earliest).
 * Auto-groups memories into Year Chapters, picks varied editorial layouts,
 * renders interactive shufflable Polaroid stacks, drives atmospheric mood shifts,
 * manages the vertical Time Scrubber Rail, and applies Modern Web Guidance
 * scroll-animation fallbacks when native CSS scroll-driven animations are absent.
 */
(function () {
  window.MemoryApp = window.MemoryApp || {};

  function createTimelineView(siteConfig, callbacks) {
    const { template } = window.MemoryApp.ConfigLoader;
    const streamEl = document.getElementById("timeline-stream");
    const railEl = document.getElementById("timeline-rail");
    const railNodesEl = document.getElementById("timeline-rail-nodes");
    const railNeedleEl = document.getElementById("rail-needle");
    const originEl = document.getElementById("timeline-origin");

    let activeObserver = null;
    let fallbackRevealObserver = null;
    let railVisibilityObserver = null;
    let renderedMemories = [];
    let railButtons = [];

    const supportsNativeViewTimeline =
      window.CSS?.supports?.("(animation-timeline: view()) and (animation-range: entry)") ?? false;
    const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    function resolveLayout(memory, idx) {
      if (memory.layout && memory.layout !== "auto") {
        // Gracefully adapt multi-photo layouts if photo count doesn't match
        if (memory.layout === "polaroid-spread" && memory.photos.length < 2) {
          return idx % 2 === 0 ? "editorial-left" : "editorial-right";
        }
        if (memory.layout === "diptych" && memory.photos.length < 2) {
          return "cinema-wide";
        }
        return memory.layout;
      }
      if (memory.photos.length >= 3) return "polaroid-spread";
      if (memory.photos.length === 2) return "diptych";
      const cycle = ["cinema-wide", "editorial-left", "editorial-right"];
      return cycle[idx % cycle.length];
    }

    function attachSpecularTilt(frameEl) {
      if (!siteConfig.theme.enableTiltEffect) return;
      if (reducedMotionQuery.matches || window.matchMedia("(pointer: coarse)").matches) return;

      frameEl.addEventListener("pointermove", (e) => {
        if (document.body.classList.contains("is-motion-paused")) return;
        const rect = frameEl.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width;
        const y = (e.clientY - rect.top) / rect.height;
        const rx = (0.5 - y) * 5.5;
        const ry = (x - 0.5) * 6.5;
        frameEl.style.setProperty("--rx", `${rx.toFixed(2)}deg`);
        frameEl.style.setProperty("--ry", `${ry.toFixed(2)}deg`);
        frameEl.style.setProperty("--mx", `${(x * 100).toFixed(1)}%`);
        frameEl.style.setProperty("--my", `${(y * 100).toFixed(1)}%`);
      });

      frameEl.addEventListener("pointerleave", () => {
        frameEl.style.setProperty("--rx", "0deg");
        frameEl.style.setProperty("--ry", "0deg");
      });
    }

    function buildPhotoFrame(memory, photo, photoIdx, extraClass, isLcpCandidate = false) {
      const figure = document.createElement("figure");
      const portraitCls = photo.orientation === "portrait" ? " photo-frame--portrait" : "";
      figure.className = `photo-frame${extraClass ? ` ${extraClass}` : ""}${portraitCls}`;

      const trigger = document.createElement("button");
      trigger.type = "button";
      trigger.className = "photo-frame__trigger";
      trigger.setAttribute(
        "aria-label",
        `${siteConfig.timeline.openMemoryAction}: ${memory.title} (${photoIdx + 1}/${memory.photos.length})`
      );
      trigger.addEventListener("click", () => callbacks.onOpenLightbox(memory.id, photoIdx));

      const img = document.createElement("img");
      img.className = "photo-frame__img";
      img.src = photo.src;
      img.alt = photo.alt;
      if (isLcpCandidate) {
        img.fetchPriority = "high";
      } else {
        img.loading = "lazy";
      }
      img.decoding = "async";
      img.style.objectPosition = photo.focalPoint || "50% 50%";

      const sheen = document.createElement("span");
      sheen.className = "photo-frame__sheen";
      sheen.setAttribute("aria-hidden", "true");

      trigger.append(img, sheen);
      figure.appendChild(trigger);

      if (photo.caption || memory.photos.length >= 1) {
        const cap = document.createElement("figcaption");
        cap.className = "photo-frame__caption";

        const textSpan = document.createElement("span");
        textSpan.textContent = photo.caption || memory.location || memory.displayDate;

        const hintSpan = document.createElement("span");
        hintSpan.className = "photo-frame__inspect";
        hintSpan.textContent = siteConfig.timeline.openMemoryAction;

        cap.append(textSpan, hintSpan);
        figure.appendChild(cap);
      }

      attachSpecularTilt(figure);
      return figure;
    }

    function buildPolaroidDeck(memory) {
      const portraitCount = memory.photos.filter((p) => p.orientation === "portrait").length;
      const isPortraitDeck = portraitCount >= Math.ceil(memory.photos.length / 2);

      const deck = document.createElement("div");
      deck.className = `polaroid-deck${isPortraitDeck ? " polaroid-deck--portrait" : ""}`;

      let frontIdx = 0;
      const cards = [];
      const dotButtons = [];

      function updateDeckPositions() {
        const total = cards.length;
        cards.forEach((card, i) => {
          const stackPos = (i - frontIdx + total) % total;
          card.dataset.stackPos = String(stackPos);
          card.setAttribute("aria-hidden", stackPos === 0 ? "false" : "true");
          card.tabIndex = stackPos === 0 ? 0 : -1;
        });
        dotButtons.forEach((dot, i) => {
          const active = i === frontIdx;
          dot.classList.toggle("is-active", active);
          dot.setAttribute("aria-current", active ? "true" : "false");
        });
        counterEl.textContent = `${frontIdx + 1} / ${total}`;
      }

      function cycle(delta) {
        frontIdx = (frontIdx + delta + cards.length) % cards.length;
        updateDeckPositions();
      }

      memory.photos.forEach((photo, idx) => {
        const card = document.createElement("div");
        card.className = "polaroid-deck__card";
        card.setAttribute("role", "button");
        card.setAttribute(
          "aria-label",
          `${photo.caption || memory.title} — ${siteConfig.timeline.shuffleDeckHint}`
        );

        const imgWrap = document.createElement("div");
        imgWrap.className = `polaroid-deck__img-wrap${photo.orientation === "portrait" ? " is-portrait" : " is-landscape"}`;

        const img = document.createElement("img");
        img.src = photo.src;
        img.alt = photo.alt;
        img.loading = "lazy";
        img.decoding = "async";
        img.style.objectPosition = photo.focalPoint || "50% 50%";
        imgWrap.appendChild(img);

        const cap = document.createElement("p");
        cap.className = "polaroid-deck__caption";
        cap.textContent = photo.caption || `${memory.archivalDate} · ${memory.title}`;

        card.append(imgWrap, cap);

        card.addEventListener("click", () => {
          if (Number(card.dataset.stackPos) === 0) {
            cycle(1);
          } else {
            frontIdx = idx;
            updateDeckPositions();
          }
        });
        card.addEventListener("keydown", (e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            callbacks.onOpenLightbox(memory.id, frontIdx);
          } else if (e.key === " ") {
            e.preventDefault();
          } else if (e.key === "ArrowRight") {
            e.preventDefault();
            cycle(1);
          } else if (e.key === "ArrowLeft") {
            e.preventDefault();
            cycle(-1);
          }
        });
        card.addEventListener("keyup", (e) => {
          if (e.key === " ") {
            e.preventDefault();
            cycle(1);
          }
        });

        cards.push(card);
        deck.appendChild(card);
      });

      const controlsWrap = document.createElement("div");
      controlsWrap.className = "polaroid-deck__footer";

      if (memory.photos.length > 2) {
        const dots = document.createElement("div");
        dots.className = "polaroid-deck__dots";
        dots.setAttribute("role", "group");
        dots.setAttribute("aria-label", memory.title);
        memory.photos.forEach((p, idx) => {
          const dot = document.createElement("button");
          dot.type = "button";
          dot.className = "polaroid-deck__dot";
          dot.setAttribute("aria-label", `${idx + 1} / ${memory.photos.length}`);
          dot.addEventListener("click", () => {
            frontIdx = idx;
            updateDeckPositions();
          });
          dotButtons.push(dot);
          dots.appendChild(dot);
        });
        controlsWrap.appendChild(dots);
      }

      const controls = document.createElement("div");
      controls.className = "polaroid-deck__controls";

      const prevBtn = document.createElement("button");
      prevBtn.type = "button";
      prevBtn.className = "pill-btn pill-btn--sm";
      prevBtn.textContent = "←";
      prevBtn.setAttribute("aria-label", siteConfig.lightbox.prevPhotoLabel);
      prevBtn.addEventListener("click", () => cycle(-1));

      const counterEl = document.createElement("span");
      counterEl.className = "polaroid-deck__counter";

      const nextBtn = document.createElement("button");
      nextBtn.type = "button";
      nextBtn.className = "pill-btn pill-btn--sm";
      nextBtn.textContent = siteConfig.timeline.shuffleDeckAction;
      nextBtn.addEventListener("click", () => cycle(1));

      const openBtn = document.createElement("button");
      openBtn.type = "button";
      openBtn.className = "pill-btn pill-btn--sm pill-btn--accent";
      openBtn.textContent = siteConfig.timeline.openMemoryAction;
      openBtn.addEventListener("click", () => callbacks.onOpenLightbox(memory.id, frontIdx));

      controls.append(prevBtn, counterEl, nextBtn, openBtn);
      controlsWrap.appendChild(controls);
      deck.appendChild(controlsWrap);

      updateDeckPositions();
      return deck;
    }

    function buildStoryBox(memory, isFav) {
      const box = document.createElement("div");
      box.className = "memory-card__story-box";

      // Top metadata strip
      const metaTop = document.createElement("div");
      metaTop.className = "memory-card__meta-top";

      const timeEl = document.createElement("time");
      timeEl.className = "archival-date";
      timeEl.setAttribute("datetime", memory.parsedDate.iso || memory.date);
      timeEl.textContent = memory.displayDateOverride
        ? memory.displayDate
        : `${memory.archivalDate} · ${memory.displayDate}`;
      metaTop.appendChild(timeEl);

      if (memory.relativeDate) {
        const rel = document.createElement("span");
        rel.className = "memory-card__relative-date";
        rel.textContent = memory.relativeDate;
        metaTop.appendChild(rel);
      }

      if (memory.milestone) {
        const ms = document.createElement("span");
        ms.className = "milestone-tag";
        ms.textContent = `★ ${siteConfig.timeline.milestoneBadge}`;
        metaTop.appendChild(ms);
      }

      const moodBadge = document.createElement("span");
      moodBadge.className = "mood-pill";
      moodBadge.textContent = memory.moodMeta?.label || memory.mood;
      metaTop.appendChild(moodBadge);

      const favBtn = document.createElement("button");
      favBtn.type = "button";
      favBtn.className = `memory-card__fav-btn${isFav ? " is-favorited" : ""}`;
      favBtn.setAttribute("aria-pressed", String(isFav));
      favBtn.setAttribute(
        "aria-label",
        `${isFav ? siteConfig.timeline.favoriteRemoveLabel : siteConfig.timeline.favoriteAddLabel}: ${memory.title}`
      );
      favBtn.innerHTML = `<svg aria-hidden="true" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>`;
      favBtn.addEventListener("click", () => {
        const nowFav = callbacks.onToggleFavorite(memory.id);
        favBtn.classList.toggle("is-favorited", nowFav);
        favBtn.setAttribute("aria-pressed", String(nowFav));
        favBtn.setAttribute(
          "aria-label",
          `${nowFav ? siteConfig.timeline.favoriteRemoveLabel : siteConfig.timeline.favoriteAddLabel}: ${memory.title}`
        );
      });
      metaTop.appendChild(favBtn);

      box.appendChild(metaTop);

      // Heading & Location
      const title = document.createElement("h3");
      title.className = "memory-card__title";
      title.textContent = memory.title;
      box.appendChild(title);

      if (memory.location) {
        const loc = document.createElement("p");
        loc.className = "memory-card__location";
        loc.innerHTML = `<svg aria-hidden="true" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>`;
        const locSpan = document.createElement("span");
        locSpan.textContent = memory.location;
        loc.appendChild(locSpan);
        box.appendChild(loc);
      }

      if (memory.quote) {
        const bq = document.createElement("blockquote");
        bq.className = "memory-card__quote";
        bq.textContent = `“${memory.quote}”`;
        box.appendChild(bq);
      }

      if (memory.story.length) {
        const prose = document.createElement("div");
        prose.className = "memory-card__prose";
        for (const para of memory.story) {
          const p = document.createElement("p");
          p.textContent = para;
          prose.appendChild(p);
        }
        box.appendChild(prose);
      }

      // Footer: tags + frame count
      const foot = document.createElement("div");
      foot.className = "memory-card__footer";

      const tagUl = document.createElement("ul");
      tagUl.className = "tag-list";
      tagUl.setAttribute("role", "list");
      for (const tag of memory.tags) {
        const li = document.createElement("li");
        const tagBtn = document.createElement("button");
        tagBtn.type = "button";
        tagBtn.className = "tag-pill";
        tagBtn.textContent = `#${tag}`;
        tagBtn.addEventListener("click", () => callbacks.onSelectTag(tag));
        li.appendChild(tagBtn);
        tagUl.appendChild(li);
      }

      const frameCount = document.createElement("span");
      frameCount.className = "memory-card__frame-count";
      frameCount.textContent = template(
        memory.photos.length === 1
          ? siteConfig.timeline.photoCountSingular
          : siteConfig.timeline.photoCountPlural,
        { count: memory.photos.length }
      );

      foot.append(tagUl, frameCount);
      box.appendChild(foot);
      return box;
    }

    function buildMemoryArticle(memory, idx, favoritesSet) {
      const layout = resolveLayout(memory, idx);
      const article = document.createElement("article");
      article.id = `memory-${memory.id}`;
      article.className = `memory-card memory-card--${layout}${memory.milestone ? " is-milestone" : ""}`;
      article.dataset.memoryId = memory.id;
      article.dataset.mood = memory.mood;
      article.style.setProperty("--card-accent", memory.moodMeta?.accent || "var(--mood-accent)");

      const mediaWrap = document.createElement("div");
      mediaWrap.className = "memory-card__media";

      if (layout === "polaroid-spread" && memory.photos.length >= 2) {
        mediaWrap.appendChild(buildPolaroidDeck(memory));
      } else if (layout === "diptych" && memory.photos.length >= 2) {
        const bothLandscape =
          memory.photos[0].orientation !== "portrait" &&
          memory.photos[1].orientation !== "portrait";
        const diptych = document.createElement("div");
        diptych.className = `diptych-grid${bothLandscape ? " diptych-grid--both-landscape" : ""}`;
        diptych.appendChild(buildPhotoFrame(memory, memory.photos[0], 0, "", idx === 0));
        diptych.appendChild(buildPhotoFrame(memory, memory.photos[1], 1));
        mediaWrap.appendChild(diptych);
      } else if (memory.photos.length > 0) {
        mediaWrap.appendChild(
          buildPhotoFrame(memory, memory.photos[0], 0, "memory-media-single", idx === 0)
        );
      }

      const storyBox = buildStoryBox(memory, favoritesSet.has(memory.id));
      article.append(mediaWrap, storyBox);
      return article;
    }

    function teardownObservers() {
      if (activeObserver) activeObserver.disconnect();
      if (fallbackRevealObserver) fallbackRevealObserver.disconnect();
      if (railVisibilityObserver) railVisibilityObserver.disconnect();
      activeObserver = null;
      fallbackRevealObserver = null;
      railVisibilityObserver = null;
    }

    function setupObservers(articles) {
      teardownObservers();
      if (!articles.length) {
        railEl.classList.remove("is-visible");
        return;
      }

      // 1. Track active centered memory for Mood Atmosphere & Vertical Time Rail
      activeObserver = new IntersectionObserver(
        (entries) => {
          let best = null;
          for (const entry of entries) {
            if (entry.isIntersecting) {
              if (!best || entry.intersectionRatio > best.intersectionRatio) {
                best = entry;
              }
            }
          }
          if (best) {
            const memId = best.target.dataset.memoryId;
            const mood = best.target.dataset.mood;
            if (mood) callbacks.onMoodChange(mood);
            highlightRailNode(memId);
          }
        },
        { rootMargin: "-28% 0px -42% 0px", threshold: [0.1, 0.35, 0.65] }
      );

      articles.forEach((a) => activeObserver.observe(a));
      if (originEl && siteConfig.endingLetter?.paragraphs?.length) {
        originEl.dataset.memoryId = "__ending-letter__";
        originEl.dataset.mood = "ember";
        activeObserver.observe(originEl);
      }

      // 2. Show/hide floating Time Scrubber Rail only while timeline stream is in view
      railVisibilityObserver = new IntersectionObserver(
        (entries) => {
          const visible = entries.some((e) => e.isIntersecting);
          railEl.classList.toggle("is-visible", visible);
        },
        { threshold: 0.02 }
      );
      railVisibilityObserver.observe(streamEl);

      // 3. Fallback Scroll Reveal ONLY if browser lacks native CSS view-timeline
      //    AND user does NOT prefer reduced motion (per Modern Web Guidance)
      const useJsFallback = !supportsNativeViewTimeline && !reducedMotionQuery.matches;
      streamEl.classList.toggle("is-scroll-fallback", useJsFallback);
      if (useJsFallback) {
        fallbackRevealObserver = new IntersectionObserver(
          (entries) => {
            for (const entry of entries) {
              if (entry.isIntersecting) {
                entry.target.classList.add("is-in-view");
                fallbackRevealObserver.unobserve(entry.target);
              }
            }
          },
          { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
        );
        articles.forEach((a) => fallbackRevealObserver.observe(a));
      }
    }

    function highlightRailNode(memoryId) {
      let activeBtn = null;
      railButtons.forEach((btn) => {
        const match = btn.dataset.memoryId === memoryId;
        btn.classList.toggle("is-active", match);
        btn.setAttribute("aria-current", match ? "location" : "false");
        if (match) activeBtn = btn;
      });
      if (activeBtn) {
        const top = activeBtn.offsetTop + activeBtn.offsetHeight / 2 - 11;
        railNeedleEl.style.setProperty("--needle-y", `${top}px`);
      }
    }

    function renderRail(memories) {
      railNodesEl.replaceChildren();
      railButtons = [];
      memories.forEach((mem) => {
        const li = document.createElement("li");
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `rail-node__btn${mem.milestone ? " is-milestone" : ""}`;
        btn.dataset.memoryId = mem.id;
        btn.setAttribute("aria-label", `${mem.archivalDate} — ${mem.title}`);

        const dot = document.createElement("span");
        dot.className = "rail-node__dot";
        dot.setAttribute("aria-hidden", "true");

        const tip = document.createElement("span");
        tip.className = "rail-node__tooltip";
        tip.setAttribute("aria-hidden", "true");
        tip.textContent = `${mem.archivalDate} · ${mem.title}`;

        btn.append(dot, tip);
        btn.addEventListener("click", () => {
          const target = document.getElementById(`memory-${mem.id}`);
          target?.scrollIntoView({ behavior: reducedMotionQuery.matches ? "auto" : "smooth", block: "center" });
        });

        li.appendChild(btn);
        railNodesEl.appendChild(li);
        railButtons.push(btn);
      });

      if (siteConfig.endingLetter?.paragraphs?.length) {
        const li = document.createElement("li");
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "rail-node__btn is-milestone";
        btn.dataset.memoryId = "__ending-letter__";
        btn.setAttribute("aria-label", siteConfig.endingLetter.title || "Lời kết");

        const dot = document.createElement("span");
        dot.className = "rail-node__dot";
        dot.setAttribute("aria-hidden", "true");

        const tip = document.createElement("span");
        tip.className = "rail-node__tooltip";
        tip.setAttribute("aria-hidden", "true");
        tip.textContent = `♥ ${siteConfig.endingLetter.title || "Lời kết"}`;

        btn.append(dot, tip);
        btn.addEventListener("click", () => {
          originEl?.scrollIntoView({
            behavior: reducedMotionQuery.matches ? "auto" : "smooth",
            block: "center",
          });
        });

        li.appendChild(btn);
        railNodesEl.appendChild(li);
        railButtons.push(btn);
      }

      if (memories[0]) highlightRailNode(memories[0].id);
    }

    function renderEndingLetter() {
      const letter = siteConfig.endingLetter;
      const eyebrowEl = document.getElementById("origin-eyebrow");
      const titleEl = document.getElementById("origin-title");
      const bodyEl = document.getElementById("origin-letter-body");
      const sigEl = document.getElementById("origin-signature");
      const psEl = document.getElementById("origin-postscript");
      const subEl = document.getElementById("origin-subtitle");
      const cinemaLblEl = document.getElementById("btn-origin-cinema-label");

      if (letter && Array.isArray(letter.paragraphs) && letter.paragraphs.length) {
        if (eyebrowEl) {
          eyebrowEl.textContent = letter.eyebrow || "";
          eyebrowEl.hidden = !letter.eyebrow;
        }
        if (titleEl) titleEl.textContent = letter.title || siteConfig.timeline.beginningMarkerTitle;
        if (bodyEl) {
          bodyEl.replaceChildren();
          for (const para of letter.paragraphs) {
            const p = document.createElement("p");
            p.textContent = para;
            bodyEl.appendChild(p);
          }
          bodyEl.hidden = false;
        }
        if (sigEl) {
          sigEl.textContent = letter.signature || "";
          sigEl.hidden = !letter.signature;
        }
        if (psEl) {
          psEl.textContent = letter.postscript || "";
          psEl.hidden = !letter.postscript;
        }
        if (subEl) subEl.hidden = true;
        if (cinemaLblEl && letter.replayCinemaAction) {
          cinemaLblEl.textContent = letter.replayCinemaAction;
        }
      } else {
        if (eyebrowEl) eyebrowEl.hidden = true;
        if (bodyEl) bodyEl.hidden = true;
        if (sigEl) sigEl.hidden = true;
        if (psEl) psEl.hidden = true;
        if (titleEl) titleEl.textContent = siteConfig.timeline.beginningMarkerTitle;
        if (subEl) {
          subEl.textContent = siteConfig.timeline.beginningMarkerSubtitle;
          subEl.hidden = false;
        }
      }
    }

    function render(memories, favoritesSet, updatedConfig) {
      if (updatedConfig) siteConfig = updatedConfig;
      renderedMemories = memories;
      streamEl.replaceChildren();

      if (!memories.length) {
        teardownObservers();
        originEl.hidden = true;
        railEl.classList.remove("is-visible");
        return;
      }

      originEl.hidden = false;
      renderEndingLetter();

      // Group strictly in curated chapter order (or year order when groupBy === "year")
      const useChapters = siteConfig.data?.groupBy === "chapter";
      const groups = [];
      const groupMap = new Map();
      for (const mem of memories) {
        const key = useChapters ? mem.chapterKey : mem.yearKey;
        if (!groupMap.has(key)) {
          const g = { key, items: [] };
          groupMap.set(key, g);
          groups.push(g);
        }
        groupMap.get(key).items.push(mem);
      }

      const articles = [];
      let runningIndex = 0;

      for (const group of groups) {
        const chapter = document.createElement("section");
        chapter.className = "year-chapter";
        chapter.id = `chapter-${group.key}`;
        chapter.setAttribute("aria-labelledby", `chapter-heading-${group.key}`);

        const chapterMeta =
          (useChapters ? siteConfig.chapters?.items?.[group.key] : null) ||
          siteConfig.chapters?.years?.[group.key] ||
          {};
        const header = document.createElement("header");
        header.className = "year-chapter__header";

        const yearNum = document.createElement("h2");
        yearNum.className = `year-chapter__num${chapterMeta.badge ? " is-chapter-numeral" : ""}`;
        yearNum.id = `chapter-heading-${group.key}`;
        yearNum.textContent = chapterMeta.badge || group.key;

        const info = document.createElement("div");
        info.className = "year-chapter__info";

        if (chapterMeta.title) {
          const chTitle = document.createElement("p");
          chTitle.className = "year-chapter__title";
          chTitle.textContent = chapterMeta.title;
          info.appendChild(chTitle);
        }

        const chSub = document.createElement("p");
        chSub.className = "year-chapter__subtitle";
        chSub.textContent = chapterMeta.subtitle || siteConfig.chapters.defaultYearSubtitle;
        info.appendChild(chSub);

        const countBadge = document.createElement("span");
        countBadge.className = "year-chapter__count";
        countBadge.textContent = template(
          group.items.length === 1
            ? siteConfig.chapters.memoryCountSingular
            : siteConfig.chapters.memoryCountPlural,
          { count: group.items.length }
        );

        header.append(yearNum, info, countBadge);

        const listWrap = document.createElement("div");
        listWrap.className = "year-chapter__memories";

        for (const mem of group.items) {
          const article = buildMemoryArticle(mem, runningIndex, favoritesSet);
          articles.push(article);
          listWrap.appendChild(article);
          runningIndex += 1;
        }

        chapter.append(header, listWrap);
        streamEl.appendChild(chapter);
      }

      renderRail(memories);
      setupObservers(articles);
    }

    return {
      render,
      scrollToMemory(memoryId) {
        const el = document.getElementById(`memory-${memoryId}`);
        if (el) {
          el.scrollIntoView({
            behavior: reducedMotionQuery.matches ? "auto" : "smooth",
            block: "center",
          });
        }
      },
      hideRail() {
        railEl.classList.remove("is-visible");
      },
      destroy: teardownObservers,
    };
  }

  window.MemoryApp.createTimelineView = createTimelineView;
})();
