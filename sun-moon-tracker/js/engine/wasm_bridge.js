/**
 * wasm_bridge.js - Zero-Dependency WebAssembly Loader for cpp_core
 *
 * Instantiates the compiled C++ LandscapeEngine core (web/wasm/landscape_engine.wasm)
 * once at ES module evaluation time (via top-level await), giving all PWA engine
 * modules synchronous access to the exact same C++ astronomical & WMM-2025 math
 * used by the native mobile FFI library.
 */

const WASM_URL = new URL('../../wasm/landscape_engine.wasm', import.meta.url);

const WASM_IMPORTS = {
    env: {
        sin: Math.sin,
        cos: Math.cos,
        tan: Math.tan,
        asin: Math.asin,
        acos: Math.acos,
        atan2: Math.atan2,
        hypot: Math.hypot,
        fmod: (x, y) => x % y,
    },
};

async function instantiateWasmCore() {
    const isNode = typeof process !== 'undefined' && Boolean(process.versions?.node);
    if (isNode) {
        const fs = await import('node:fs');
        const bytes = fs.readFileSync(WASM_URL);
        const mod = new WebAssembly.Module(bytes);
        const instance = new WebAssembly.Instance(mod, WASM_IMPORTS);
        return { instance, byteLength: bytes.byteLength };
    }

    // Browser / Web Worker: prefer streaming compilation, with ArrayBuffer fallback
    // for hosts serving .wasm without application/wasm MIME type or offline edge cases.
    if (typeof WebAssembly.instantiateStreaming === 'function') {
        try {
            const resp = await fetch(WASM_URL);
            if (!resp.ok) {
                throw new Error(`HTTP ${resp.status} loading ${WASM_URL}`);
            }
            const contentType = resp.headers.get('content-type') || '';
            if (contentType.includes('application/wasm')) {
                const { instance } = await WebAssembly.instantiateStreaming(resp, WASM_IMPORTS);
                const len = Number(resp.headers.get('content-length') || 0);
                return { instance, byteLength: len };
            }
            const buf = await resp.arrayBuffer();
            const { instance } = await WebAssembly.instantiate(buf, WASM_IMPORTS);
            return { instance, byteLength: buf.byteLength };
        } catch (_) {
            // Fallback to explicit ArrayBuffer fetch below
        }
    }

    const resp = await fetch(WASM_URL);
    if (!resp.ok) {
        throw new Error(`Failed to fetch cpp_core WebAssembly module: HTTP ${resp.status}`);
    }
    const buf = await resp.arrayBuffer();
    const { instance } = await WebAssembly.instantiate(buf, WASM_IMPORTS);
    return { instance, byteLength: buf.byteLength };
}

const { instance: _instance, byteLength: _byteLength } = await instantiateWasmCore();
const _exports = _instance.exports;
const _memory = _exports.memory;
const _scratchByteOffset = _exports.wasm_get_scratch_ptr();
const _scratchCapacity = _exports.wasm_get_scratch_capacity();
const _abiVersion = _exports.wasm_get_abi_version();

let _cachedBuffer = _memory.buffer;
let _scratchF64 = new Float64Array(_cachedBuffer, _scratchByteOffset, _scratchCapacity);

export function isWasmReady() {
    return Boolean(_exports && _memory && _abiVersion === 1);
}

export function getWasmMetadata() {
    return {
        abiVersion: _abiVersion,
        scratchCapacity: _scratchCapacity,
        byteLength: _byteLength,
    };
}

export function getWasmExports() {
    return _exports;
}

/**
 * Returns a Float64Array view over the static cpp_core WASM scratch buffer.
 * Automatically refreshes if linear memory ever resizes.
 */
export function getScratchView() {
    if (_memory.buffer !== _cachedBuffer) {
        _cachedBuffer = _memory.buffer;
        _scratchF64 = new Float64Array(_cachedBuffer, _scratchByteOffset, _scratchCapacity);
    }
    return _scratchF64;
}
