/**
 * declination.js - Earth Magnetic Declination Engine
 *
 * Delegates directly to cpp_core's full degree-12 NOAA/BGS World Magnetic Model
 * (WMM-2025, epoch 2025.0–2030.0, WGS-84 ellipsoid with secular variation)
 * compiled to WebAssembly via wasm_bridge.js.
 *
 * Returns positive values for East declination and negative values for West declination.
 */

import { getWasmExports } from './wasm_bridge.js';

/**
 * Computes magnetic declination (degrees) at given geodetic latitude, longitude,
 * date/decimal year, and optional WGS-84 altitude in km.
 *
 * @param {number} latDeg - Geographic latitude (-90 to +90 degrees)
 * @param {number} lonDeg - Geographic longitude (-180 to +180 degrees, East positive)
 * @param {Date|number} [date] - Optional Date or decimal year (e.g. 2027.5)
 * @param {number} [altKm=0.0] - Altitude above WGS-84 ellipsoid in km
 * @returns {number} Magnetic declination in degrees [-180, +180]
 */
export function getDeclination(latDeg, lonDeg, date = new Date(), altKm = 0.0) {
    if (typeof latDeg !== 'number' || typeof lonDeg !== 'number' ||
        !Number.isFinite(latDeg) || !Number.isFinite(lonDeg) || !Number.isFinite(altKm)) {
        return 0.0;
    }

    let decimalYear = 2026.0;
    if (date instanceof Date && !isNaN(date.getTime())) {
        const y = date.getUTCFullYear();
        const startOfYear = Date.UTC(y, 0, 1);
        const startOfNext = Date.UTC(y + 1, 0, 1);
        decimalYear = y + (date.getTime() - startOfYear) / (startOfNext - startOfYear);
    } else if (typeof date === 'number' && Number.isFinite(date)) {
        decimalYear = date;
    }

    return getWasmExports().wasm_magnetic_declination(latDeg, lonDeg, decimalYear, altKm);
}
