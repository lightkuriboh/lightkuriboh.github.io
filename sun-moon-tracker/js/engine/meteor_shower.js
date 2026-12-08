/**
 * Meteor Shower Catalog and Calculation Engine for Web
 * Delegates Julian Date and equatorial-to-horizontal transforms to cpp_core via AstronomyEngine.
 */

import { AstronomyEngine } from './astronomy.js';

export const MAJOR_METEOR_SHOWERS = [
    {
        id: 'quadrantids',
        name: 'Quadrantids',
        radiantRaDeg: 229.5,
        radiantDecDeg: 49.7,
        peakZhr: 120,
        peakMonth: 1,
        peakDay: 4,
        activeStartMonth: 12,
        activeStartDay: 28,
        activeEndMonth: 1,
        activeEndDay: 12,
        parentBody: '2003 EH1 (Asteroid)'
    },
    {
        id: 'lyrids',
        name: 'Lyrids',
        radiantRaDeg: 271.0,
        radiantDecDeg: 33.3,
        peakZhr: 18,
        peakMonth: 4,
        peakDay: 22,
        activeStartMonth: 4,
        activeStartDay: 14,
        activeEndMonth: 4,
        activeEndDay: 30,
        parentBody: 'C/1861 G1 Thatcher'
    },
    {
        id: 'eta_aquariids',
        name: 'Eta Aquariids',
        radiantRaDeg: 338.0,
        radiantDecDeg: -1.0,
        peakZhr: 50,
        peakMonth: 5,
        peakDay: 6,
        activeStartMonth: 4,
        activeStartDay: 19,
        activeEndMonth: 5,
        activeEndDay: 28,
        parentBody: '1P/Halley'
    },
    {
        id: 'delta_aquariids',
        name: 'Southern Delta Aquariids',
        radiantRaDeg: 340.0,
        radiantDecDeg: -16.3,
        peakZhr: 25,
        peakMonth: 7,
        peakDay: 30,
        activeStartMonth: 7,
        activeStartDay: 12,
        activeEndMonth: 8,
        activeEndDay: 23,
        parentBody: '96P/Machholz'
    },
    {
        id: 'perseids',
        name: 'Perseids',
        radiantRaDeg: 48.25,
        radiantDecDeg: 58.0,
        peakZhr: 100,
        peakMonth: 8,
        peakDay: 13,
        activeStartMonth: 7,
        activeStartDay: 17,
        activeEndMonth: 8,
        activeEndDay: 24,
        parentBody: '109P/Swift-Tuttle'
    },
    {
        id: 'draconids',
        name: 'Draconids',
        radiantRaDeg: 262.0,
        radiantDecDeg: 54.0,
        peakZhr: 10,
        peakMonth: 10,
        peakDay: 8,
        activeStartMonth: 10,
        activeStartDay: 6,
        activeEndMonth: 10,
        activeEndDay: 10,
        parentBody: '21P/Giacobini-Zinner'
    },
    {
        id: 'orionids',
        name: 'Orionids',
        radiantRaDeg: 95.0,
        radiantDecDeg: 15.6,
        peakZhr: 20,
        peakMonth: 10,
        peakDay: 21,
        activeStartMonth: 10,
        activeStartDay: 2,
        activeEndMonth: 11,
        activeEndDay: 7,
        parentBody: '1P/Halley'
    },
    {
        id: 'taurids_south',
        name: 'Southern Taurids',
        radiantRaDeg: 52.0,
        radiantDecDeg: 14.0,
        peakZhr: 5,
        peakMonth: 11,
        peakDay: 5,
        activeStartMonth: 9,
        activeStartDay: 10,
        activeEndMonth: 11,
        activeEndDay: 20,
        parentBody: '2P/Encke'
    },
    {
        id: 'taurids_north',
        name: 'Northern Taurids',
        radiantRaDeg: 58.0,
        radiantDecDeg: 22.0,
        peakZhr: 5,
        peakMonth: 11,
        peakDay: 12,
        activeStartMonth: 10,
        activeStartDay: 20,
        activeEndMonth: 12,
        activeEndDay: 10,
        parentBody: '2P/Encke'
    },
    {
        id: 'leonids',
        name: 'Leonids',
        radiantRaDeg: 153.0,
        radiantDecDeg: 21.6,
        peakZhr: 15,
        peakMonth: 11,
        peakDay: 17,
        activeStartMonth: 11,
        activeStartDay: 6,
        activeEndMonth: 11,
        activeEndDay: 30,
        parentBody: '55P/Tempel-Tuttle'
    },
    {
        id: 'geminids',
        name: 'Geminids',
        radiantRaDeg: 112.0,
        radiantDecDeg: 32.2,
        peakZhr: 150,
        peakMonth: 12,
        peakDay: 14,
        activeStartMonth: 12,
        activeStartDay: 4,
        activeEndMonth: 12,
        activeEndDay: 17,
        parentBody: '3200 Phaethon'
    },
    {
        id: 'ursids',
        name: 'Ursids',
        radiantRaDeg: 217.0,
        radiantDecDeg: 75.9,
        peakZhr: 10,
        peakMonth: 12,
        peakDay: 22,
        activeStartMonth: 12,
        activeStartDay: 17,
        activeEndMonth: 12,
        activeEndDay: 26,
        parentBody: '8P/Tuttle'
    }
];

export class MeteorShowerEngine {
    static getJulianDate(year, month, day, hour, minute, utcOffset) {
        return AstronomyEngine.calculateJulianDate(year, month, day, hour, minute, 0, utcOffset);
    }

    static raDecToHorizontal(raDeg, decDeg, jd, latDeg, lonDeg) {
        return AstronomyEngine.raDecToHorizontal(raDeg, decDeg, jd, latDeg, lonDeg);
    }

    static isDateInWindow(month, day, startMonth, startDay, endMonth, endDay) {
        const getDoy = (m, d) => {
            const start = new Date(2024, 0, 1);
            const current = new Date(2024, m - 1, d);
            return Math.floor((current - start) / 86400000) + 1;
        };

        const currentDoy = getDoy(month, day);
        const startDoy = getDoy(startMonth, startDay);
        const endDoy = getDoy(endMonth, endDay);

        if (startDoy <= endDoy) {
            return currentDoy >= startDoy && currentDoy <= endDoy;
        } else {
            return currentDoy >= startDoy || currentDoy <= endDoy;
        }
    }

    static calculateAll(date, hour, minute, utcOffset, lat, lon, moonIlluminationFraction = 0.0) {
        const year = date.getFullYear();
        const month = date.getMonth() + 1;
        const day = date.getDate();
        const jd = this.getJulianDate(year, month, day, hour, minute, utcOffset);

        const coords = AstronomyEngine.raDecBatchToHorizontal(
            MAJOR_METEOR_SHOWERS.map((s) => ({ raDeg: s.radiantRaDeg, decDeg: s.radiantDecDeg })),
            jd,
            lat,
            lon
        );

        const curDate = new Date(year, month - 1, day);
        const moonDarknessFactor = 1.0 - (Math.max(0, Math.min(1, moonIlluminationFraction)) * 0.8);

        return MAJOR_METEOR_SHOWERS.map((shower, idx) => {
            const horiz = coords[idx];
            const isAbove = horiz.altitude > 0;
            const isActive = this.isDateInWindow(month, day, shower.activeStartMonth, shower.activeStartDay, shower.activeEndMonth, shower.activeEndDay);
            const peakDate = new Date(year, shower.peakMonth - 1, shower.peakDay);
            const daysDiff = Math.abs(Math.round((curDate - peakDate) / 86400000));
            const isPeak = daysDiff <= 1;

            let visibleRate = 0;
            if (isAbove && isActive) {
                const altRad = horiz.altitude * Math.PI / 180.0;
                visibleRate = shower.peakZhr * Math.sin(altRad) * moonDarknessFactor;
                if (!isPeak) {
                    visibleRate *= 0.35;
                }
            }

            return {
                info: shower,
                radiantAzimuth: horiz.azimuth,
                radiantAltitude: horiz.altitude,
                isRadiantAboveHorizon: isAbove,
                isCurrentlyActive: isActive,
                isPeakToday: isPeak,
                estimatedVisibleRate: Math.max(0, visibleRate)
            };
        });
    }
}
