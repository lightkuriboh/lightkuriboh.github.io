/**
 * Pure SVG Swatch Icon Renderer for Film Stocks & Creative Effects
 */
(function (root) {
  'use strict';

  const FILM_CANISTER_STYLES = {
    1:  { body: '#FFC20E', stripe: '#1E1E1E', badge: '#1E1E1E', text: '#fff',    label: 'PORTRA' },
    2:  { body: '#181818', stripe: '#FFC20E', badge: '#E53935', text: '#fff',    label: 'TRI-X' },
    3:  { body: '#008542', stripe: '#ffffff', badge: '#8E44AD', text: '#fff',    label: 'VELVIA' },
    4:  { body: '#0076A8', stripe: '#008542', badge: '#0076A8', text: '#fff',    label: 'PROVIA' },
    5:  { body: '#0D1B2A', stripe: '#E63946', badge: '#E63946', text: '#00FFFF', label: '800T' },
    6:  { body: '#B71C1C', stripe: '#FFB300', badge: '#FFB300', text: '#B71C1C', label: 'K-64' },
    7:  { body: '#B0BEC5', stripe: '#263238', badge: '#263238', text: '#ECEFF1', label: 'HP5+' },
    8:  { body: '#1565C0', stripe: '#ffffff', badge: '#0D47A1', text: '#FFEB3B', label: 'E100' },
    10: { body: '#C62828', stripe: '#1976D2', badge: '#1976D2', text: '#fff',    label: 'VISTA' },
    11: { body: '#FFB300', stripe: '#D32F2F', badge: '#D32F2F', text: '#FFF9C4', label: 'GOLD' },
    12: { body: '#48C9B0', stripe: '#ffffff', badge: '#16A085', text: '#fff',    label: '400H' },
    13: { body: '#B71C1C', stripe: '#212121', badge: '#212121', text: '#FF5252', label: 'EKTAR' },
    14: { body: '#212121', stripe: '#D81B60', badge: '#D81B60', text: '#fff',    label: 'T-MAX' },
    15: { body: '#0288D1', stripe: '#CFD8DC', badge: '#ECEFF1', text: '#01579B', label: '50D' },
    24: { body: '#007E33', stripe: '#FFB300', badge: '#E65100', text: '#fff',    label: 'SENSIA' },
    25: { body: '#E65100', stripe: '#007E33', badge: '#1B5E20', text: '#FFF8E1', label: 'SEN200' },
    26: { body: '#4A148C', stripe: '#E1BEE7', badge: '#00BFA5', text: '#fff',    label: 'ASTIA' },
    27: { body: '#008542', stripe: '#E53935', badge: '#1E88E5', text: '#fff',    label: 'SUP200' },
    28: { body: '#1B5E20', stripe: '#E53935', badge: '#FFD600', text: '#1B5E20', label: 'SUP800' },
    29: { body: '#00796B', stripe: '#E0F2F1', badge: '#E65100', text: '#fff',    label: '160C' },
    30: { body: '#263238', stripe: '#80CBC4', badge: '#37474F', text: '#80CBC4', label: 'ETERNA' },
    31: { body: '#37474F', stripe: '#00BFA5', badge: '#00B0FF', text: '#fff',    label: 'F-64D' },
    32: { body: '#FFC20E', stripe: '#1E1E1E', badge: '#1976D2', text: '#fff',    label: '160' },
    33: { body: '#FFB300', stripe: '#E53935', badge: '#E65100', text: '#fff',    label: '800HC' },
    34: { body: '#0D47A1', stripe: '#FF6D00', badge: '#D50000', text: '#FFEB3B', label: '100VS' },
    35: { body: '#C62828', stripe: '#FFD600', badge: '#FFD600', text: '#C62828', label: 'KM 25' },
    36: { body: '#D32F2F', stripe: '#FFC107', badge: '#FFC107', text: '#D32F2F', label: 'CP 200' },
    37: { body: '#1A237E', stripe: '#FFD600', badge: '#0D47A1', text: '#FFD600', label: 'ELITE' },
    38: { body: '#ECEFF1', stripe: '#263238', badge: '#D32F2F', text: '#FFFFFF', label: 'DELTA' },
    39: { body: '#BF360C', stripe: '#558B2F', badge: '#D50000', text: '#FFFFFF', label: 'XR 200' },
    40: { body: '#0277BD', stripe: '#D50000', badge: '#00E5FF', text: '#FFFFFF', label: 'PRECISA' },
    41: { body: '#B71C1C', stripe: '#FFD600', badge: '#4A148C', text: '#FFD600', label: 'ULTRA' },
    42: { body: '#00838F', stripe: '#FF6D00', badge: '#F50057', text: '#FFFFFF', label: 'LOMO 100' },
    43: { body: '#004D40', stripe: '#FFD600', badge: '#E91E63', text: '#FFFFFF', label: 'LOMO 400' },
    44: { body: '#BF360C', stripe: '#FF6F00', badge: '#DD2C00', text: '#FFD54F', label: 'REDSCALE' },
    45: { body: '#4A148C', stripe: '#FF4081', badge: '#00E5FF', text: '#FFFFFF', label: 'NINOCO' },
    46: { body: '#263238', stripe: '#00B0FF', badge: '#80DEEA', text: '#FFFFFF', label: 'VIBE' },
    47: { body: '#B71C1C', stripe: '#FF1744', badge: '#FFD600', text: '#B71C1C', label: '800RED' },
  };

  function getSwatchIconSvg(p) {
    if (!p) return '<svg viewBox="0 0 50 50" width="100%" height="100%"></svg>';

    if (p.id === 0) {
      return `<svg viewBox="0 0 50 50" width="100%" height="100%">
        <circle cx="25" cy="25" r="24" fill="#242428"/>
        <circle cx="25" cy="25" r="22" fill="none" stroke="#4a4a52" stroke-width="1.5"/>
        <circle cx="25" cy="25" r="9" fill="#101014"/>
        <text x="25" y="28" font-size="8" font-weight="900" fill="#E6AF78" text-anchor="middle" letter-spacing="0.5">RAW</text>
      </svg>`;
    }

    if (p.id === 9) {
      return `<svg viewBox="0 0 50 50" width="100%" height="100%">
        <rect width="50" height="50" fill="#18181a"/>
        <rect x="9" y="7" width="32" height="36" rx="2" fill="#f5f5f5"/>
        <rect x="13" y="10" width="24" height="22" rx="1" fill="#1abc9c"/>
        <rect x="13" y="34" width="2.5" height="3" fill="#e74c3c"/>
        <rect x="15.5" y="34" width="2.5" height="3" fill="#e67e22"/>
        <rect x="18" y="34" width="2.5" height="3" fill="#f1c40f"/>
        <rect x="20.5" y="34" width="2.5" height="3" fill="#2ecc71"/>
        <rect x="23" y="34" width="2.5" height="3" fill="#3498db"/>
        <text x="32" y="36.5" font-size="6" font-weight="900" fill="#222" text-anchor="middle">600</text>
      </svg>`;
    }

    if (p.category === 'Film') {
      const info = FILM_CANISTER_STYLES[p.id] || {
        body: p.color || '#555',
        stripe: '#fff',
        badge: '#222',
        text: '#fff',
        label: 'FILM',
      };
      const fontSize = info.label.length > 5 ? 4.5 : (info.label.length > 4 ? 5.2 : 6.2);

      return `<svg viewBox="0 0 50 50" width="100%" height="100%">
        <rect width="50" height="50" fill="#161618"/>
        <path d="M24,15 L44,17 Q48,25 43,35 L24,37 Z" fill="#2b1d15"/>
        <rect x="30" y="17.5" width="3" height="2" rx="0.5" fill="#120c08"/>
        <rect x="36" y="18.5" width="3" height="2" rx="0.5" fill="#120c08"/>
        <rect x="30" y="32.5" width="3" height="2" rx="0.5" fill="#120c08"/>
        <rect x="36" y="33.5" width="3" height="2" rx="0.5" fill="#120c08"/>
        <rect x="13" y="6" width="8" height="4" rx="1" fill="#757575"/>
        <rect x="7" y="9.5" width="20" height="3" rx="1" fill="#9e9e9e"/>
        <rect x="7" y="37.5" width="20" height="3" rx="1" fill="#9e9e9e"/>
        <rect x="8" y="12" width="18" height="26" rx="2" fill="${info.body}"/>
        <rect x="8" y="15" width="18" height="4" fill="${info.stripe}"/>
        <rect x="9" y="22" width="16" height="11" rx="1.5" fill="${info.badge}"/>
        <text x="17" y="30" font-size="${fontSize}" font-weight="900" fill="${info.text}" text-anchor="middle" letter-spacing="0.2">${info.label}</text>
      </svg>`;
    }

    switch (p.id) {
      case 16:
        return `<svg viewBox="0 0 50 50" width="100%" height="100%">
          <circle cx="25" cy="25" r="25" fill="#0d2818"/>
          <path d="M25,8 Q38,15 36,31 Q30,42 25,42 Q20,42 14,31 Q12,15 25,8 Z" fill="#2ecc71"/>
          <line x1="25" y1="12" x2="25" y2="40" stroke="#e8f8f5" stroke-width="1.5" stroke-linecap="round"/>
          <line x1="25" y1="20" x2="32" y2="24" stroke="#e8f8f5" stroke-width="1"/>
          <line x1="25" y1="20" x2="18" y2="24" stroke="#e8f8f5" stroke-width="1"/>
          <line x1="25" y1="27" x2="31" y2="32" stroke="#e8f8f5" stroke-width="1"/>
          <line x1="25" y1="27" x2="19" y2="32" stroke="#e8f8f5" stroke-width="1"/>
        </svg>`;
      case 17:
        return `<svg viewBox="0 0 50 50" width="100%" height="100%">
          <circle cx="25" cy="25" r="25" fill="#2d114d"/>
          <path d="M25,7 A18,18 0 0,0 25,43 Z" fill="#0f0f12"/>
          <path d="M25,7 A18,18 0 0,1 25,43 Z" fill="#ffffff"/>
          <circle cx="25" cy="25" r="18" fill="none" stroke="#8e44ad" stroke-width="2"/>
          <circle cx="18" cy="25" r="2.5" fill="#ffffff"/>
          <circle cx="32" cy="25" r="2.5" fill="#0f0f12"/>
        </svg>`;
      case 18:
        return `<svg viewBox="0 0 50 50" width="100%" height="100%">
          <circle cx="25" cy="25" r="25" fill="#b34700"/>
          <line x1="25" y1="28" x2="25" y2="10" stroke="#ffe082" stroke-width="1.5"/>
          <line x1="25" y1="28" x2="11" y2="15" stroke="#ffe082" stroke-width="1.5"/>
          <line x1="25" y1="28" x2="39" y2="15" stroke="#ffe082" stroke-width="1.5"/>
          <path d="M15,28 A10,10 0 0,1 35,28 Z" fill="#ffb300"/>
          <line x1="7" y1="29" x2="43" y2="29" stroke="#4e2606" stroke-width="2"/>
          <line x1="14" y1="34" x2="36" y2="34" stroke="#ffd54f" stroke-width="1.2"/>
          <line x1="18" y1="38" x2="32" y2="38" stroke="#ffd54f" stroke-width="1.2"/>
        </svg>`;
      case 19:
        return `<svg viewBox="0 0 50 50" width="100%" height="100%">
          <circle cx="25" cy="25" r="25" fill="#0f141c"/>
          <circle cx="18" cy="25" r="12" fill="#00ced1" opacity="0.8"/>
          <circle cx="32" cy="25" r="12" fill="#ff7a00" opacity="0.8"/>
          <line x1="5" y1="25" x2="45" y2="25" stroke="#e0fbfc" stroke-width="1.5" opacity="0.9"/>
        </svg>`;
      case 20:
        return `<svg viewBox="0 0 50 50" width="100%" height="100%">
          <circle cx="25" cy="25" r="25" fill="#845070"/>
          <circle cx="25" cy="25" r="11" fill="#fff" opacity="0.3"/>
          <path d="M25,10 Q25,25 40,25 Q25,25 25,40 Q25,25 10,25 Q25,25 25,10 Z" fill="#ffffff"/>
          <circle cx="14" cy="15" r="1.5" fill="#fff0f5"/>
          <circle cx="36" cy="34" r="1.5" fill="#fff0f5"/>
        </svg>`;
      case 21:
        return `<svg viewBox="0 0 50 50" width="100%" height="100%">
          <circle cx="25" cy="25" r="25" fill="#0f051d"/>
          <line x1="8" y1="32" x2="42" y2="32" stroke="#ff007f" stroke-width="0.8" opacity="0.4"/>
          <line x1="12" y1="37" x2="38" y2="37" stroke="#ff007f" stroke-width="0.8" opacity="0.4"/>
          <polygon points="25,11 38,27 25,37 12,27" fill="none" stroke="#ff007f" stroke-width="3"/>
          <polygon points="25,11 38,27 25,37 12,27" fill="none" stroke="#00f0ff" stroke-width="1.5"/>
          <circle cx="25" cy="24" r="2" fill="#ffffff"/>
        </svg>`;
      case 22:
        return `<svg viewBox="0 0 50 50" width="100%" height="100%">
          <circle cx="25" cy="25" r="25" fill="#0a0a0e"/>
          <polygon points="40,8 8,40 40,40" fill="#e0e0e0" opacity="0.85"/>
          <line x1="8" y1="12" x2="42" y2="20" stroke="#0d0d11" stroke-width="3"/>
          <line x1="8" y1="18" x2="42" y2="26" stroke="#0d0d11" stroke-width="3"/>
          <line x1="8" y1="24" x2="42" y2="32" stroke="#0d0d11" stroke-width="3"/>
          <line x1="8" y1="30" x2="42" y2="38" stroke="#0d0d11" stroke-width="3"/>
          <line x1="8" y1="36" x2="42" y2="44" stroke="#0d0d11" stroke-width="3"/>
        </svg>`;
      case 23:
        return `<svg viewBox="0 0 50 50" width="100%" height="100%">
          <circle cx="25" cy="25" r="25" fill="#f7f1e1"/>
          <circle cx="25" cy="21" r="8" fill="#e59866"/>
          <path d="M9,30 Q25,27 41,30" fill="none" stroke="#c0392b" stroke-width="2.5"/>
          <path d="M9,33 Q25,30 41,33" fill="none" stroke="#d35400" stroke-width="2.5"/>
          <path d="M9,36 Q25,33 41,36" fill="none" stroke="#f39c12" stroke-width="2.5"/>
          <path d="M9,39 Q25,36 41,39" fill="none" stroke="#6e2c00" stroke-width="2.5"/>
        </svg>`;
      default:
        return `<svg viewBox="0 0 50 50" width="100%" height="100%">
          <circle cx="25" cy="25" r="20" fill="${p.color || '#888'}"/>
        </svg>`;
    }
  }

  const exported = { getSwatchIconSvg, FILM_CANISTER_STYLES };
  if (root) {
    root.getSwatchIconSvg = getSwatchIconSvg;
    root.FilmSwatchIcons = exported;
  }
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = exported;
  }
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this));
