/**
 * AstronomyEngine - Web PWA Astronomical Engine
 *
 * Thin, modular JavaScript facade backed 1:1 by the compiled C++ core
 * (cpp_core -> web/wasm/landscape_engine.wasm) to eliminate algorithmic
 * duplication across native mobile and Web PWA.
 */

import { getWasmExports, getScratchView, isWasmReady } from './wasm_bridge.js';

const PHASE_META = [
    { name: 'New Moon', icon: '🌑' },
    { name: 'Waxing Crescent', icon: '🌒' },
    { name: 'First Quarter', icon: '🌓' },
    { name: 'Waxing Gibbous', icon: '🌔' },
    { name: 'Full Moon', icon: '🌕' },
    { name: 'Waning Gibbous', icon: '🌖' },
    { name: 'Third Quarter', icon: '🌗' },
    { name: 'Waning Crescent', icon: '🌘' },
];

export class AstronomyEngine {
    static PI = Math.PI;
    static RAD2DEG = 180.0 / Math.PI;
    static DEG2RAD = Math.PI / 180.0;
    static SYNODIC_MONTH = 29.530588853;

    static isNativeCoreActive() {
        return isWasmReady();
    }

    static normalizeDegrees(deg) {
        deg = deg % 360.0;
        if (deg < 0.0) deg += 360.0;
        return deg;
    }

    static calculateJulianDate(year, month, day, hour, minute, second, utcOffsetHours = 0) {
        return getWasmExports().wasm_julian_date(year, month, day, hour, minute, second, utcOffsetHours);
    }

    static atmosphericRefraction(altDeg) {
        return getWasmExports().wasm_atmospheric_refraction(altDeg);
    }

    static raDecToHorizontal(raDeg, decDeg, jd, lat, lon) {
        const wasm = getWasmExports();
        wasm.wasm_ra_dec_to_horizontal(raDeg, decDeg, jd, lat, lon);
        const buf = getScratchView();
        return { azimuth: buf[0], altitude: buf[1] };
    }

    /**
     * Batch transforms an array of { raDeg, decDeg } celestial objects into
     * horizontal { azimuth, altitude } coordinates in a single WASM call.
     */
    static raDecBatchToHorizontal(items, jd, lat, lon) {
        const n = items ? items.length : 0;
        if (n === 0) return [];
        const wasm = getWasmExports();
        const buf = getScratchView();
        for (let i = 0; i < n; ++i) {
            buf[i * 2] = items[i].raDeg;
            buf[i * 2 + 1] = items[i].decDeg;
        }
        const count = wasm.wasm_ra_dec_batch_to_horizontal(n, jd, lat, lon);
        const outBuf = getScratchView();
        const results = new Array(count);
        for (let i = 0; i < count; ++i) {
            results[i] = {
                azimuth: outBuf[i * 2],
                altitude: outBuf[i * 2 + 1],
            };
        }
        return results;
    }

    static calculateSunPosition(jd, lat, lon) {
        getWasmExports().wasm_sun_position(jd, lat, lon);
        const buf = getScratchView();
        return {
            azimuth: buf[0],
            altitude: buf[1],
            trueAltitude: buf[2],
            distanceAU: buf[3],
            rightAscension: buf[4],
            declination: buf[5],
            isAboveHorizon: buf[6] !== 0,
        };
    }

    static calculateMoonPosition(jd, lat, lon) {
        getWasmExports().wasm_moon_position(jd, lat, lon);
        const buf = getScratchView();
        return {
            azimuth: buf[0],
            altitude: buf[1],
            trueAltitude: buf[2],
            distanceKm: buf[3],
            rightAscension: buf[4],
            declination: buf[5],
            isAboveHorizon: buf[6] !== 0,
        };
    }

    static calculateMoonPhase(jd) {
        getWasmExports().wasm_moon_phase(jd);
        const buf = getScratchView();
        const phaseType = Math.max(0, Math.min(7, buf[0] | 0));
        const meta = PHASE_META[phaseType];
        const illumination = buf[1];
        return {
            phaseType,
            name: meta.name,
            icon: meta.icon,
            illuminationFraction: illumination,
            illuminationPercent: Math.round(illumination * 100),
            ageDays: Math.round(buf[2] * 10) / 10,
            phaseFraction: buf[3],
            daysToFullMoon: Math.round(buf[5] * 10) / 10,
            daysToNewMoon: Math.round(buf[6] * 10) / 10,
        };
    }

    static formatTime(hoursLocal) {
        if (hoursLocal === null || hoursLocal === undefined || !Number.isFinite(hoursLocal)) {
            return '--:--';
        }
        let h = Math.floor(hoursLocal);
        let m = Math.floor((hoursLocal - h) * 60);
        if (m >= 60) {
            m = 0;
            h = (h + 1) % 24;
        }
        while (h < 0) h += 24;
        h = h % 24;
        return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
    }

    static calculateSolarTimes(year, month, day, utcOffset, lat, lon) {
        getWasmExports().wasm_solar_times(year, month, day, utcOffset, lat, lon);
        const b = getScratchView();
        const valid = (v) => Number.isFinite(v);

        return {
            solarNoon: this.formatTime(b[0]),
            solarNoonAltitude: Math.round(b[1] * 10) / 10,
            sunrise: this.formatTime(b[2]),
            sunset: this.formatTime(b[3]),
            dayLengthHours: Math.round(b[4] * 10) / 10,

            goldenHourMorning: {
                start: this.formatTime(b[5]),
                end: this.formatTime(b[6]),
                valid: valid(b[5]) && valid(b[6]),
            },
            goldenHourEvening: {
                start: this.formatTime(b[7]),
                end: this.formatTime(b[8]),
                valid: valid(b[7]) && valid(b[8]),
            },

            blueHourMorning: {
                start: this.formatTime(b[9]),
                end: this.formatTime(b[10]),
                valid: valid(b[9]) && valid(b[10]),
            },
            blueHourEvening: {
                start: this.formatTime(b[11]),
                end: this.formatTime(b[12]),
                valid: valid(b[11]) && valid(b[12]),
            },

            civilDawn: this.formatTime(b[13]),
            civilDusk: this.formatTime(b[14]),
            nauticalDawn: this.formatTime(b[15]),
            nauticalDusk: this.formatTime(b[16]),
            astroDawn: this.formatTime(b[17]),
            astroDusk: this.formatTime(b[18]),
        };
    }

    static calculateLunarTimes(year, month, day, utcOffset, lat, lon) {
        getWasmExports().wasm_lunar_times(year, month, day, utcOffset, lat, lon);
        const b = getScratchView();
        return {
            moonrise: this.formatTime(b[0]),
            moonset: this.formatTime(b[1]),
            transit: this.formatTime(b[2]),
            transitAltitude: Math.round(b[3] * 10) / 10,
            alwaysUp: b[4] !== 0,
            alwaysDown: b[5] !== 0,
        };
    }

    static _unpackTrajectory(count) {
        const buf = getScratchView();
        const total = 24 * 60;
        const points = new Array(count);
        for (let i = 0; i < count; ++i) {
            const base = i * 5;
            const h = buf[base] | 0;
            const min = buf[base + 1] | 0;
            const m = h * 60 + min;
            points[i] = {
                hour: h,
                minute: min,
                timeStr: `${String(h).padStart(2, '0')}:${String(min).padStart(2, '0')}`,
                fractionOfDay: m / total,
                azimuth: buf[base + 2],
                altitude: buf[base + 3],
                isAboveHorizon: buf[base + 4] !== 0,
            };
        }
        return points;
    }

    static calculateSunTrajectory(year, month, day, utcOffset, lat, lon, stepMins = 15) {
        const count = getWasmExports().wasm_sun_trajectory(
            year, month, day, utcOffset, lat, lon, stepMins, 1
        );
        return this._unpackTrajectory(count);
    }

    static calculateMoonTrajectory(year, month, day, utcOffset, lat, lon, stepMins = 15) {
        const count = getWasmExports().wasm_moon_trajectory(
            year, month, day, utcOffset, lat, lon, stepMins, 1
        );
        return this._unpackTrajectory(count);
    }

    static getPhotographyTip(sunAlt, moonIllum, moonUp) {
        if (sunAlt >= -4.0 && sunAlt <= 6.0) {
            return {
                title: '✨ Prime Golden Hour',
                desc: 'Warm directional amber rays with soft, long cinematic shadows. Perfect for landscape panoramas and back-lit portraits.',
            };
        } else if (sunAlt >= -6.0 && sunAlt < -4.0) {
            return {
                title: '🌌 Magic Blue Hour',
                desc: 'Vibrant saturated indigo sky balancing electric artificial city lights and silky long exposures of moving water.',
            };
        } else if (sunAlt > 6.0 && sunAlt < 20.0) {
            return {
                title: '🌤️ Warm Low Sun',
                desc: 'Gentle natural contrast and rich textures before midday harshness. Great for mountain ridges and coastal cliffs.',
            };
        } else if (sunAlt >= 20.0) {
            return {
                title: '☀️ Overhead Harsh Sun',
                desc: 'High dynamic range with deep shadows. Recommended: use Circular Polarizers (CPL) to cut water glare or 6-10 stop ND filters.',
            };
        } else if (moonUp && moonIllum > 0.65) {
            return {
                title: '🌕 Moonlit Landscape',
                desc: 'The bright moon illuminates foreground mountains, sand dunes, and lakes. Fast shutter (f/2.8, ISO 800) yields crisp nightscapes.',
            };
        } else {
            return {
                title: '✨ Dark Sky Astrophotography',
                desc: 'Dark moonless skies provide optimal contrast for capturing the Milky Way core, meteors, and pinpoint star fields.',
            };
        }
    }
}
