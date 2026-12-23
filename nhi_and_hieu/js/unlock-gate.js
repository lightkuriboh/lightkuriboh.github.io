/**
 * Christmas Eve Timed Unlock Gate (11:00 PM GMT+8 · Dec 24, 2026).
 * Follows Modern Web Guidance (`coordinate-global-events`, `calculate-event-differentials`):
 * - Uses Temporal.ZonedDateTime + Temporal.Now.zonedDateTimeISO(timeZone) +
 *   now.until(target, { largestUnit: "day", smallestUnit: "second" }) +
 *   Intl.DurationFormat when supported natively (or dynamically polyfilled online).
 * - Includes an immediate, offline-safe UTC+8 fallback so Safari and `file://`
 *   render at 0ms without blocking or timezone drift.
 */
(function () {
  window.MemoryApp = window.MemoryApp || {};

  function pad2(n) {
    return String(Math.max(0, Math.floor(n))).padStart(2, "0");
  }

  /**
   * Resolve an exact target epoch timestamp (ms) for a calendar date/time in an IANA zone.
   * For GMT+8 (Asia/Taipei, zero DST), `+08:00` is exact; also supports general IANA zones.
   */
  function resolveFallbackTargetMs(dateStr, timeStr, timeZone) {
    const cleanTime = /^\d{2}:\d{2}$/.test(timeStr) ? `${timeStr}:00` : timeStr || "23:00:00";
    if (
      timeZone === "Asia/Taipei" ||
      timeZone === "Asia/Singapore" ||
      timeZone === "Asia/Hong_Kong" ||
      timeZone === "Asia/Shanghai" ||
      timeZone === "Etc/GMT-8"
    ) {
      const parsed = Date.parse(`${dateStr}T${cleanTime}+08:00`);
      if (!Number.isNaN(parsed)) return parsed;
    }
    const utcGuess = Date.parse(`${dateStr}T${cleanTime}Z`);
    if (Number.isNaN(utcGuess)) return Date.now();
    try {
      const parts = new Intl.DateTimeFormat("en-CA", {
        timeZone,
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hourCycle: "h23",
      }).formatToParts(new Date(utcGuess));
      const map = Object.fromEntries(parts.map((p) => [p.type, p.value]));
      const zonedAsUtc = Date.parse(
        `${map.year}-${map.month}-${map.day}T${map.hour}:${map.minute}:${map.second}Z`
      );
      return utcGuess + (utcGuess - zonedAsUtc);
    } catch (_) {
      return Date.parse(`${dateStr}T${cleanTime}+08:00`);
    }
  }

  function hasNativeTemporal() {
    return (
      typeof globalThis.Temporal !== "undefined" &&
      typeof globalThis.Temporal.PlainDate?.from === "function" &&
      typeof globalThis.Temporal.Now?.zonedDateTimeISO === "function"
    );
  }

  function tryLoadTemporalPolyfill() {
    if (hasNativeTemporal()) return;
    if (window.location.protocol === "file:") return;
    // Progressive, non-blocking enhancement per Modern Web Guidance
    import("https://esm.sh/temporal-polyfill")
      .then((mod) => {
        if (mod?.Temporal && !globalThis.Temporal) {
          globalThis.Temporal = mod.Temporal;
        }
      })
      .catch(() => {
        // Offline or CSP blocked — deterministic UTC+8 fallback remains active
      });
  }

  function createUnlockGate(siteConfig, callbacks) {
    const gateEl = document.getElementById("unlock-gate");
    if (!gateEl) {
      return {
        isLocked: () => false,
        updateConfig() {},
        syncAudioState() {},
        syncLangLabel() {},
        destroy() {},
      };
    }

    const eyebrowEl = document.getElementById("unlock-eyebrow");
    const title1El = document.getElementById("unlock-title-1");
    const title2El = document.getElementById("unlock-title-2");
    const subtitleEl = document.getElementById("unlock-subtitle");
    const daysEl = document.getElementById("cd-days");
    const hoursEl = document.getElementById("cd-hours");
    const minutesEl = document.getElementById("cd-minutes");
    const secondsEl = document.getElementById("cd-seconds");
    const lblDaysEl = document.getElementById("cd-lbl-days");
    const lblHoursEl = document.getElementById("cd-lbl-hours");
    const lblMinutesEl = document.getElementById("cd-lbl-minutes");
    const lblSecondsEl = document.getElementById("cd-lbl-seconds");
    const targetBadgeEl = document.getElementById("unlock-target-badge");
    const localNoteEl = document.getElementById("unlock-local-note");
    const snowHintEl = document.getElementById("unlock-snow-hint");
    const countdownGridEl = document.getElementById("unlock-countdown");
    const readyWrapEl = document.getElementById("unlock-ready-wrap");
    const readyTitleEl = document.getElementById("unlock-ready-title");
    const readyBtnEl = document.getElementById("unlock-ready-btn");
    const srCountdownEl = document.getElementById("unlock-sr-status");
    const btnSound = document.getElementById("unlock-btn-sound");
    const btnLang = document.getElementById("unlock-btn-lang");

    let cfg = siteConfig;
    let tickTimer = null;
    let autoRevealTimer = null;
    let locked = false;
    let unlockedTriggered = false;
    let testOverrideTargetMs = null;

    // Parse URL parameters for preview mode (?preview=1) or testing (?testUnlockIn=4)
    let isPreviewMode = false;
    try {
      const params = new URLSearchParams(window.location.search);
      const previewKey = cfg.unlock?.previewParam || "preview";
      if (params.get(previewKey) === "1" || params.get(previewKey) === "true") {
        isPreviewMode = true;
      }
      const testSec = Number(params.get("testUnlockIn"));
      if (Number.isFinite(testSec) && testSec > 0 && testSec <= 3600) {
        testOverrideTargetMs = Date.now() + Math.round(testSec * 1000);
      }
    } catch (_) {}

    function getTargetInfo() {
      const u = cfg.unlock || {};
      const dateStr = u.date || "2026-12-24";
      const timeStr = u.time || "23:00:00";
      const timeZone = u.timeZone || "Asia/Taipei";
      const tzLabel = u.timeZoneLabel || "GMT+8";

      if (testOverrideTargetMs !== null) {
        return {
          mode: "override",
          epochMs: testOverrideTargetMs,
          timeZone,
          tzLabel,
          zdt: hasNativeTemporal()
            ? globalThis.Temporal.Instant.fromEpochMilliseconds(testOverrideTargetMs).toZonedDateTimeISO(timeZone)
            : null,
        };
      }

      if (hasNativeTemporal()) {
        try {
          const zdt = globalThis.Temporal.PlainDate.from(dateStr)
            .toPlainDateTime(timeStr)
            .toZonedDateTime(timeZone, { disambiguation: "compatible" });
          return {
            mode: "temporal",
            zdt,
            epochMs: zdt.epochMilliseconds,
            timeZone,
            tzLabel,
          };
        } catch (_) {
          // Fall through to deterministic fallback
        }
      }

      return {
        mode: "fallback",
        zdt: null,
        epochMs: resolveFallbackTargetMs(dateStr, timeStr, timeZone),
        timeZone,
        tzLabel,
      };
    }

    function computeRemaining() {
      const target = getTargetInfo();
      if (target.zdt && hasNativeTemporal()) {
        const nowZdt = globalThis.Temporal.Now.zonedDateTimeISO(target.timeZone);
        const diff = nowZdt.until(target.zdt, {
          largestUnit: "day",
          smallestUnit: "second",
        });
        if (diff.sign <= 0) {
          return { isUnlocked: true, days: 0, hours: 0, minutes: 0, seconds: 0, duration: diff, target };
        }
        return {
          isUnlocked: false,
          days: diff.days,
          hours: diff.hours,
          minutes: diff.minutes,
          seconds: diff.seconds,
          duration: diff,
          target,
        };
      }

      const diffMs = target.epochMs - Date.now();
      if (diffMs <= 0) {
        return { isUnlocked: true, days: 0, hours: 0, minutes: 0, seconds: 0, duration: null, target };
      }
      const totalSec = Math.ceil(diffMs / 1000);
      const days = Math.floor(totalSec / 86400);
      const hours = Math.floor((totalSec % 86400) / 3600);
      const minutes = Math.floor((totalSec % 3600) / 60);
      const seconds = totalSec % 60;
      return { isUnlocked: false, days, hours, minutes, seconds, duration: null, target };
    }

    function formatTargetDisplay(target) {
      const u = cfg.unlock || {};
      const locale = cfg.meta?.locale || "vi-VN";
      const prefix = u.targetPrefix || "Mở khóa lúc";

      const targetDate = new Date(target.epochMs);
      let gmt8Text = "";
      try {
        if (target.zdt) {
          gmt8Text = target.zdt.toLocaleString(locale, {
            hour: "2-digit",
            minute: "2-digit",
            day: "2-digit",
            month: "2-digit",
            year: "numeric",
            hourCycle: "h23",
          });
        } else {
          gmt8Text = new Intl.DateTimeFormat(locale, {
            timeZone: target.timeZone,
            hour: "2-digit",
            minute: "2-digit",
            day: "2-digit",
            month: "2-digit",
            year: "numeric",
            hourCycle: "h23",
          }).format(targetDate);
        }
      } catch (_) {
        gmt8Text = `23:00 · 24/12/2026`;
      }

      targetBadgeEl.textContent = `${prefix} ${gmt8Text} (${target.tzLabel})`;

      // If visitor's device timezone offset differs from GMT+8 (-480 mins), show local equivalent
      const userOffsetMinutes = targetDate.getTimezoneOffset(); // GMT+8 => -480
      if (userOffsetMinutes !== -480) {
        try {
          const localStr = new Intl.DateTimeFormat(locale, {
            hour: "2-digit",
            minute: "2-digit",
            day: "2-digit",
            month: "2-digit",
            hourCycle: "h23",
          }).format(targetDate);
          const tpl = u.localTimeNote || "({local})";
          localNoteEl.textContent = tpl.replace("{local}", localStr);
          localNoteEl.hidden = false;
        } catch (_) {
          localNoteEl.hidden = true;
        }
      } else {
        localNoteEl.hidden = true;
      }
    }

    function formatAccessibleDuration(rem) {
      const locale = cfg.meta?.locale || "vi-VN";
      try {
        if (rem.duration && typeof rem.duration.toLocaleString === "function") {
          return rem.duration.toLocaleString(locale, { style: "long" });
        }
        if (typeof Intl !== "undefined" && typeof Intl.DurationFormat === "function") {
          const fmt = new Intl.DurationFormat(locale, { style: "long" });
          return fmt.format({
            days: rem.days,
            hours: rem.hours,
            minutes: rem.minutes,
            seconds: rem.seconds,
          });
        }
      } catch (_) {}
      const units = cfg.unlock?.units || {};
      return `${rem.days} ${units.days || "d"} ${rem.hours} ${units.hours || "h"} ${rem.minutes} ${units.minutes || "m"} ${rem.seconds} ${units.seconds || "s"}`;
    }

    function applyConfigStrings(nextCfg) {
      cfg = nextCfg;
      const u = cfg.unlock || {};
      const units = u.units || {};

      eyebrowEl.textContent = unlockedTriggered
        ? u.readyEyebrow || "Đã đến khoảnh khắc rồi ✨"
        : u.eyebrow || "";
      title1El.textContent = u.titleLine1 || "Memorypad";
      title2El.textContent = u.titleLine2 || "";
      subtitleEl.textContent = u.subtitle || "";
      lblDaysEl.textContent = units.days || "Ngày";
      lblHoursEl.textContent = units.hours || "Giờ";
      lblMinutesEl.textContent = units.minutes || "Phút";
      lblSecondsEl.textContent = units.seconds || "Giây";
      snowHintEl.textContent = u.snowHint || "";
      readyTitleEl.textContent = u.readyTitle || "";
      readyBtnEl.textContent = u.readyButton || "Mở Memorypad";

      if (btnSound) {
        btnSound.hidden = !cfg.audio?.enabled;
      }
      if (btnLang) {
        btnLang.hidden = !(cfg.meta?.enableLanguageToggle && window.MEMORY_SITE_EN_CONFIG);
      }

      formatTargetDisplay(getTargetInfo());
    }

    function celebrateAndUnlock() {
      if (unlockedTriggered) return;
      unlockedTriggered = true;
      stopTicking();

      const u = cfg.unlock || {};
      eyebrowEl.textContent = u.readyEyebrow || "Đã đến khoảnh khắc rồi ✨";
      countdownGridEl.hidden = true;
      readyWrapEl.hidden = false;
      gateEl.classList.add("is-ready");

      // Festive snowflake burst celebration!
      if (callbacks?.onCelebrateBurst) {
        callbacks.onCelebrateBurst();
      }

      // Gently auto-open after 3.2s if user doesn't click the wax-seal button first
      autoRevealTimer = window.setTimeout(() => {
        finishUnlockTransition();
      }, 3200);
    }

    function finishUnlockTransition() {
      if (!locked) return;
      if (autoRevealTimer) {
        clearTimeout(autoRevealTimer);
        autoRevealTimer = null;
      }
      locked = false;
      gateEl.classList.add("is-opening");
      document.body.classList.remove("is-gate-locked");
      callbacks?.onUnlock?.(false);

      window.setTimeout(() => {
        gateEl.hidden = true;
        gateEl.classList.remove("is-opening");
      }, 650);
    }

    let lastAnnouncedMinute = -1;
    function renderTick() {
      const rem = computeRemaining();
      if (rem.isUnlocked) {
        daysEl.textContent = "00";
        hoursEl.textContent = "00";
        minutesEl.textContent = "00";
        secondsEl.textContent = "00";
        celebrateAndUnlock();
        return;
      }

      daysEl.textContent = pad2(rem.days);
      hoursEl.textContent = pad2(rem.hours);
      minutesEl.textContent = pad2(rem.minutes);
      secondsEl.textContent = pad2(rem.seconds);

      // Update screen reader live status gently once per minute
      const minuteBucket = rem.days * 1440 + rem.hours * 60 + rem.minutes;
      if (minuteBucket !== lastAnnouncedMinute) {
        lastAnnouncedMinute = minuteBucket;
        srCountdownEl.textContent = formatAccessibleDuration(rem);
      }
    }

    function stopTicking() {
      if (tickTimer) {
        clearInterval(tickTimer);
        tickTimer = null;
      }
    }

    if (readyBtnEl) {
      readyBtnEl.addEventListener("click", finishUnlockTransition);
    }
    if (btnSound) {
      btnSound.addEventListener("click", () => callbacks?.onToggleSound?.());
    }
    if (btnLang) {
      btnLang.addEventListener("click", () => callbacks?.onToggleLang?.());
    }

    // Determine initial lock state
    const enabled = Boolean(cfg.unlock?.enabled);
    const initialRem = computeRemaining();
    const shouldLock = enabled && !isPreviewMode && !initialRem.isUnlocked;

    applyConfigStrings(cfg);

    if (shouldLock) {
      locked = true;
      gateEl.hidden = false;
      document.body.classList.add("is-gate-locked");
      tryLoadTemporalPolyfill();
      renderTick();
      tickTimer = window.setInterval(renderTick, 250);
    } else {
      locked = false;
      gateEl.hidden = true;
      document.body.classList.remove("is-gate-locked");
    }

    return {
      isLocked: () => locked,
      isPreviewMode: () => isPreviewMode,
      updateConfig: applyConfigStrings,
      syncAudioState(playing) {
        if (!btnSound) return;
        btnSound.classList.toggle("is-playing", playing);
        btnSound.classList.toggle("is-active", playing);
        btnSound.setAttribute(
          "aria-label",
          playing ? cfg.controls.soundOffLabel : cfg.controls.soundOnLabel
        );
      },
      syncLangLabel(lang) {
        if (!btnLang) return;
        btnLang.textContent = lang === "en" ? "EN" : "VI";
        btnLang.setAttribute(
          "aria-label",
          lang === "en"
            ? cfg.controls.languageSwitchToViLabel || "Chuyển sang Tiếng Việt"
            : cfg.controls.languageSwitchToEnLabel || "Switch to English"
        );
      },
      destroy() {
        stopTicking();
        if (autoRevealTimer) clearTimeout(autoRevealTimer);
      },
    };
  }

  window.MemoryApp.createUnlockGate = createUnlockGate;
})();
