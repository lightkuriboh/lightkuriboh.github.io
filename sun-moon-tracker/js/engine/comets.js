/**
 * comets.js - Observable & Periodic Comets Ephemeris Catalog
 * Delegates Julian Date and equatorial-to-horizontal transforms to cpp_core via AstronomyEngine.
 */

import { AstronomyEngine } from './astronomy.js';

export const COMETS_CATALOG = [
    {
        id: 'c2023_a3',
        name: 'C/2023 A3 (Tsuchinshan-ATLAS)',
        type: 'Non-periodic / Oort Cloud',
        perihelionDate: '2024-09-27',
        perihelionDistAu: 0.39,
        peakMagnitude: 1.5,
        constellation: 'Serpens / Ophiuchus',
        observabilityWindow: 'Evening twilight post-sunset',
        notes: 'Spectacular forward-scattering dust tail and anti-tail structure.',
        raDeg: 232.5,
        decDeg: 2.1
    },
    {
        id: '12p_pons_brooks',
        name: '12P/Pons-Brooks',
        type: 'Halley-type Periodic (71 yr)',
        perihelionDate: '2024-04-21',
        perihelionDistAu: 0.78,
        peakMagnitude: 4.2,
        constellation: 'Aries / Taurus',
        observabilityWindow: 'Early spring dusk',
        notes: 'Famous "Devil Comet" known for explosive cryovolcanic outbursts.',
        raDeg: 46.8,
        decDeg: 18.5
    },
    {
        id: '1p_halley',
        name: '1P/Halley',
        type: 'Periodic (76 yr)',
        perihelionDate: '2061-07-28',
        perihelionDistAu: 0.59,
        peakMagnitude: 0.5,
        constellation: 'Hydra / Canis Major',
        observabilityWindow: 'Historic return 2061',
        notes: 'Parent comet of Orionids and Eta Aquariids meteor showers.',
        raDeg: 125.0,
        decDeg: -15.0
    },
    {
        id: 'c2020_f3',
        name: 'C/2020 F3 (NEOWISE)',
        type: 'Long-period (6,800 yr)',
        perihelionDate: '2020-07-03',
        perihelionDistAu: 0.29,
        peakMagnitude: 1.0,
        constellation: 'Ursa Major',
        observabilityWindow: 'Northern summer twilight',
        notes: 'Pristine twin ion and curved dust tails visible to naked eye.',
        raDeg: 155.2,
        decDeg: 41.5
    }
];

export class CometEngine {
    static getJulianDate(year, month, day, hour, minute, utcOffset) {
        return AstronomyEngine.calculateJulianDate(year, month, day, hour, minute, 0, utcOffset);
    }

    static raDecToHorizontal(raDeg, decDeg, jd, latDeg, lonDeg) {
        return AstronomyEngine.raDecToHorizontal(raDeg, decDeg, jd, latDeg, lonDeg);
    }

    static calculateAll(date, hour, minute, utcOffset, lat, lon) {
        const year = date.getFullYear();
        const month = date.getMonth() + 1;
        const day = date.getDate();
        const jd = this.getJulianDate(year, month, day, hour, minute, utcOffset);
        const coords = AstronomyEngine.raDecBatchToHorizontal(COMETS_CATALOG, jd, lat, lon);

        return COMETS_CATALOG.map((comet, idx) => {
            const horiz = coords[idx];
            return {
                info: comet,
                azimuth: horiz.azimuth,
                altitude: horiz.altitude,
                isAboveHorizon: horiz.altitude > 0
            };
        });
    }
}
