/**
 * Location-agnostic calendar date utilities.
 * Uses native Temporal.PlainDate / Temporal.PlainYearMonth when supported,
 * and falls back to pure calendar-integer arithmetic (zero timezone drift).
 */
(function () {
  window.MemoryApp = window.MemoryApp || {};

  const hasTemporal =
    typeof window.Temporal !== "undefined" &&
    typeof window.Temporal.PlainDate === "function";

  function pad2(n) {
    return String(n).padStart(2, "0");
  }

  /**
   * Parse "YYYY-MM-DD", "YYYY-MM", or "YYYY" without timezone shift.
   */
  function parseCalendarDate(rawDate, rawTime) {
    const str = String(rawDate || "").trim();
    const match = /^(\d{4})(?:-(\d{1,2})(?:-(\d{1,2}))?)?$/.exec(str);
    if (!match) {
      return {
        raw: str,
        precision: "unknown",
        year: 0,
        month: 0,
        day: 0,
        minutes: 0,
        sortKey: -Infinity,
        iso: "",
        plainDate: null,
      };
    }

    const year = Number(match[1]);
    const hasMonth = match[2] !== undefined;
    const hasDay = match[3] !== undefined;
    const month = hasMonth ? Math.min(12, Math.max(1, Number(match[2]))) : 1;
    const day = hasDay ? Math.min(31, Math.max(1, Number(match[3]))) : 1;
    const precision = hasDay ? "day" : hasMonth ? "month" : "year";

    let minutes = 0;
    if (rawTime) {
      const tm = /^(\d{1,2}):(\d{2})/.exec(String(rawTime).trim());
      if (tm) {
        minutes = Number(tm[1]) * 60 + Number(tm[2]);
      }
    }

    let plainDate = null;
    if (hasTemporal) {
      try {
        plainDate = window.Temporal.PlainDate.from({
          year,
          month,
          day,
          calendar: "iso8601",
        });
      } catch (_) {
        plainDate = null;
      }
    }

    const iso =
      precision === "day"
        ? `${year}-${pad2(month)}-${pad2(day)}`
        : precision === "month"
          ? `${year}-${pad2(month)}`
          : String(year);

    // Pure numeric chronological sort key (YYYYMMDD * 1440 + minutes)
    const sortKey = (year * 10000 + month * 100 + day) * 1440 + minutes;

    return {
      raw: str,
      precision,
      year,
      month,
      day,
      minutes,
      sortKey,
      iso,
      plainDate,
    };
  }

  function getTodayPlain() {
    if (hasTemporal && window.Temporal.Now?.plainDateISO) {
      const t = window.Temporal.Now.plainDateISO();
      return { year: t.year, month: t.month, day: t.day, plainDate: t };
    }
    const now = new Date();
    return {
      year: now.getFullYear(),
      month: now.getMonth() + 1,
      day: now.getDate(),
      plainDate: null,
    };
  }

  /**
   * Pure Gregorian Julian Day Number for exact day difference without DST/TZ bugs.
   */
  function toDayNumber(year, month, day) {
    const a = Math.floor((14 - month) / 12);
    const y = year + 4800 - a;
    const m = month + 12 * a - 3;
    return (
      day +
      Math.floor((153 * m + 2) / 5) +
      365 * y +
      Math.floor(y / 4) -
      Math.floor(y / 100) +
      Math.floor(y / 400) -
      32045
    );
  }

  function daysBetween(parsedA, parsedB) {
    if (!parsedA?.year || !parsedB?.year) return 0;
    if (parsedA.plainDate && parsedB.plainDate) {
      try {
        return parsedB.plainDate.since(parsedA.plainDate, { largestUnit: "days" }).days;
      } catch (_) {
        // fall through to exact calendar arithmetic
      }
    }
    return (
      toDayNumber(parsedB.year, parsedB.month || 1, parsedB.day || 1) -
      toDayNumber(parsedA.year, parsedA.month || 1, parsedA.day || 1)
    );
  }

  function formatDisplayDate(parsed, locale, labels) {
    if (!parsed || parsed.precision === "unknown") {
      return labels?.unknownDate || "Timeless";
    }
    const loc = locale || "en-US";
    try {
      if (parsed.precision === "year") {
        return String(parsed.year);
      }
      if (parsed.plainDate) {
        const opts =
          parsed.precision === "month"
            ? { year: "numeric", month: "long" }
            : { year: "numeric", month: "long", day: "numeric" };
        return parsed.plainDate.toLocaleString(loc, opts);
      }
      // Fallback: anchor strictly in UTC noon so local TZ never rolls the calendar day
      const utcDate = new Date(Date.UTC(parsed.year, parsed.month - 1, parsed.day, 12, 0, 0));
      const opts =
        parsed.precision === "month"
          ? { year: "numeric", month: "long", timeZone: "UTC" }
          : { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" };
      return new Intl.DateTimeFormat(loc, opts).format(utcDate);
    } catch (_) {
      return parsed.iso || parsed.raw;
    }
  }

  function formatArchivalStamp(parsed) {
    if (!parsed || parsed.precision === "unknown") return "----.--.--";
    if (parsed.precision === "year") return String(parsed.year);
    if (parsed.precision === "month") return `${parsed.year}.${pad2(parsed.month)}`;
    return `${parsed.year}.${pad2(parsed.month)}.${pad2(parsed.day)}`;
  }

  function formatRelativeDistance(parsed, labels) {
    if (!parsed || parsed.precision === "unknown") return "";
    const today = getTodayPlain();
    const diff = daysBetween(parsed, today);
    const tpl = (str, count) => String(str || "").replace("{count}", String(count));

    if (diff < 0) return labels?.upcoming || "Upcoming";
    if (diff === 0) return labels?.today || "Today";
    if (diff === 1) return labels?.yesterday || "Yesterday";
    if (diff < 45) return tpl(labels?.daysAgo || "{count} days ago", diff);

    const months = Math.round(diff / 30.4375);
    if (months < 12) {
      return tpl(
        months === 1
          ? labels?.monthsAgoSingular || "{count} month ago"
          : labels?.monthsAgoPlural || "{count} months ago",
        months
      );
    }

    const years = Math.floor(diff / 365.25);
    return tpl(
      years === 1
        ? labels?.yearsAgoSingular || "{count} year ago"
        : labels?.yearsAgoPlural || "{count} years ago",
      years
    );
  }

  window.MemoryApp.DateUtils = {
    parseCalendarDate,
    daysBetween,
    formatDisplayDate,
    formatArchivalStamp,
    formatRelativeDistance,
  };
})();
