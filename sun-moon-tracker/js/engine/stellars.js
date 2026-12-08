/**
 * stellars.js - Bright Photographic & Navigational Stars Catalog & Ephemeris Engine
 * Delegates Julian Date and equatorial-to-horizontal transforms to cpp_core via AstronomyEngine.
 */

import { AstronomyEngine } from './astronomy.js';

export const BRIGHT_STARS_CATALOG = [
    {
        id: 'sirius',
        name: 'Sirius (Alpha Canis Majoris)',
        constellation: 'Canis Major',
        raHours: 6.752,
        decDeg: -16.716,
        magnitude: -1.46,
        description: 'Brightest star in Earth\'s night sky; primary vertex of the Winter Triangle.'
    },
    {
        id: 'betelgeuse',
        name: 'Betelgeuse (Alpha Orionis)',
        constellation: 'Orion',
        raHours: 5.919,
        decDeg: 7.407,
        magnitude: 0.50,
        description: 'Red supergiant marking Orion\'s eastern shoulder; pulsating variable.'
    },
    {
        id: 'rigel',
        name: 'Rigel (Beta Orionis)',
        constellation: 'Orion',
        raHours: 5.242,
        decDeg: -8.201,
        magnitude: 0.13,
        description: 'Luminous blue supergiant opposing Betelgeuse in Orion.'
    },
    {
        id: 'polaris',
        name: 'Polaris (North Star)',
        constellation: 'Ursa Minor',
        raHours: 2.530,
        decDeg: 89.264,
        magnitude: 1.98,
        description: 'Northern pole star aligning almost directly with Earth\'s rotation axis.'
    },
    {
        id: 'vega',
        name: 'Vega (Alpha Lyrae)',
        constellation: 'Lyra',
        raHours: 18.615,
        decDeg: 38.783,
        magnitude: 0.03,
        description: 'Brilliant sapphire-blue vertex of the Summer Triangle.'
    },
    {
        id: 'antares',
        name: 'Antares (Alpha Scorpii)',
        constellation: 'Scorpius',
        raHours: 16.490,
        decDeg: -26.432,
        magnitude: 0.96,
        description: 'Heart of the Scorpion; deep crimson beacon near the Milky Way Galactic Core.'
    }
];

export class StellarEngine {
    static getJulianDate(year, month, day, hour, minute, utcOffset) {
        return AstronomyEngine.calculateJulianDate(year, month, day, hour, minute, 0, utcOffset);
    }

    static raHoursToDeg(raHours) {
        return (raHours * 15.0) % 360.0;
    }

    static raDecToHorizontal(raDeg, decDeg, jd, latDeg, lonDeg) {
        return AstronomyEngine.raDecToHorizontal(raDeg, decDeg, jd, latDeg, lonDeg);
    }

    static calculateAll(date, hour, minute, utcOffset, lat, lon) {
        const year = date.getFullYear();
        const month = date.getMonth() + 1;
        const day = date.getDate();
        const jd = this.getJulianDate(year, month, day, hour, minute, utcOffset);
        const coords = AstronomyEngine.raDecBatchToHorizontal(
            BRIGHT_STARS_CATALOG.map((s) => ({ raDeg: this.raHoursToDeg(s.raHours), decDeg: s.decDeg })),
            jd,
            lat,
            lon
        );

        return BRIGHT_STARS_CATALOG.map((star, idx) => {
            const horiz = coords[idx];
            return {
                info: star,
                azimuth: horiz.azimuth,
                altitude: horiz.altitude,
                isAboveHorizon: horiz.altitude > 0
            };
        });
    }
}
