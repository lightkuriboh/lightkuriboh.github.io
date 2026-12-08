// 27-Structure Anatomical Inspector & 3D Projected Callout Pin Overlay
import { t } from '../data/i18n.js';
import { STRUCTURES, STRUCTURE_BY_ID } from '../data/structures.js';
import { ORIGIN_GROUPS } from '../data/homology.js';

export class InspectorView {
  constructor(mountEl, pinOverlayEl, actions) {
    this.mountEl = mountEl;
    this.pinOverlayEl = pinOverlayEl;
    this.actions = actions;
    this.searchQuery = '';
    this.originFilter = 'all';
    this.pinNodes = new Map();
  }

  render(state) {
    const lang = state.lang;
    const selected = state.selectedStructure ? STRUCTURE_BY_ID[state.selectedStructure] : null;
    const q = this.searchQuery.trim().toLowerCase();

    const filtered = STRUCTURES.filter((s) => {
      if (this.originFilter !== 'all' && String(s.originId) !== this.originFilter) return false;
      if (!q) return true;
      return (
        s.en.toLowerCase().includes(q) ||
        s.vi.toLowerCase().includes(q) ||
        s.latin.toLowerCase().includes(q) ||
        String(s.id) === q
      );
    });

    const originFilters = [
      { id: 'all', label: t(lang, 'filterAll'), color: null },
      { id: '1', label: lang === 'vi' ? ORIGIN_GROUPS[1].vi : ORIGIN_GROUPS[1].en, color: ORIGIN_GROUPS[1].colorHex },
      { id: '2', label: lang === 'vi' ? ORIGIN_GROUPS[2].vi : ORIGIN_GROUPS[2].en, color: ORIGIN_GROUPS[2].colorHex },
      { id: '3', label: lang === 'vi' ? ORIGIN_GROUPS[3].vi : ORIGIN_GROUPS[3].en, color: ORIGIN_GROUPS[3].colorHex },
      { id: '4', label: lang === 'vi' ? ORIGIN_GROUPS[4].vi : ORIGIN_GROUPS[4].en, color: ORIGIN_GROUPS[4].colorHex },
      { id: '5', label: lang === 'vi' ? ORIGIN_GROUPS[5].vi : ORIGIN_GROUPS[5].en, color: ORIGIN_GROUPS[5].colorHex }
    ];

    this.mountEl.innerHTML = `
      <div class="inspector-toolbar">
        <label for="struct-search" class="visually-hidden">${t(lang, 'searchPlaceholder')}</label>
        <input
          type="search"
          id="struct-search"
          class="search-input"
          placeholder="${t(lang, 'searchPlaceholder')}"
          value="${this.searchQuery.replace(/"/g, '&quot;')}"
        >
        <div class="filter-pills" role="group" aria-label="${t(lang, 'fieldOrigin')}">
          ${originFilters.map((f) => `
            <button type="button" class="chip-btn" data-origin-filter="${f.id}" aria-pressed="${this.originFilter === f.id}">
              ${f.color ? `<span class="swatch" style="--sw:${f.color};display:inline-block;width:8px;height:8px;margin-right:4px;vertical-align:middle"></span>` : ''}${f.label}
            </button>
          `).join('')}
        </div>
      </div>

      ${selected ? this._renderDetailCard(selected, lang) : `<p class="slider-hint">${t(lang, 'inspectorPrompt')}</p>`}

      <ul class="structure-list" role="list">
        ${filtered.map((s) => {
          const og = ORIGIN_GROUPS[s.originId] || ORIGIN_GROUPS[0];
          const active = state.selectedStructure === s.id;
          return `
            <li>
              <button type="button" class="struct-item-btn" data-struct-id="${s.id}" aria-current="${active ? 'true' : 'false'}">
                <span class="struct-num">${String(s.id).padStart(2, '0')}</span>
                <span class="origin-dot" style="background:${og.colorHex}"></span>
                <span class="struct-main">
                  <span class="struct-name">${lang === 'vi' ? s.vi : s.en}</span>
                  <span class="struct-sub" lang="la">${s.latin}</span>
                </span>
                <span class="struct-tag">${s.internal ? t(lang, 'tagInternal') : t(lang, 'tagSurface')}</span>
              </button>
            </li>
          `;
        }).join('')}
      </ul>
    `;

    this._bindEvents(state);
    this._rebuildPins(state);
  }

  _renderDetailCard(s, lang) {
    const og = ORIGIN_GROUPS[s.originId] || ORIGIN_GROUPS[0];
    return `
      <article class="structure-detail" aria-live="polite">
        <div class="detail-header">
          <div>
            <h2 class="detail-title">${String(s.id).padStart(2, '0')}. ${lang === 'vi' ? s.vi : s.en}</h2>
            <span class="detail-latin" lang="la">${s.latin}</span>
          </div>
          <span class="origin-badge">
            <span class="origin-dot" style="background:${og.colorHex}"></span>
            ${lang === 'vi' ? og.vi : og.en}
          </span>
        </div>

        <dl class="detail-kv">
          <div>
            <dt>${t(lang, 'fieldHomologue')}</dt>
            <dd>${lang === 'vi' ? s.homologue.vi : s.homologue.en}</dd>
          </div>
          <div>
            <dt>${t(lang, 'fieldHistology')}</dt>
            <dd>${lang === 'vi' ? s.histology.vi : s.histology.en}</dd>
          </div>
          <div>
            <dt>${t(lang, 'fieldNeurovasc')}</dt>
            <dd>${lang === 'vi' ? s.neurovasc.vi : s.neurovasc.en}</dd>
          </div>
          <div>
            <dt>${t(lang, 'fieldClinical')}</dt>
            <dd>${lang === 'vi' ? s.clinical.vi : s.clinical.en}</dd>
          </div>
        </dl>

        <div class="btn-row">
          <button type="button" class="btn-primary" id="btn-focus-struct" data-id="${s.id}">${t(lang, 'btnFocus3D')}</button>
          ${s.internal ? `<button type="button" class="btn-subtle" id="btn-reveal-internal">${t(lang, 'btnRevealInternal')}</button>` : ''}
        </div>
      </article>
    `;
  }

  _bindEvents(state) {
    const searchEl = this.mountEl.querySelector('#struct-search');
    if (searchEl) {
      searchEl.addEventListener('input', (e) => {
        this.searchQuery = e.target.value;
        const pos = e.target.selectionStart;
        this.render(state);
        const nextSearch = this.mountEl.querySelector('#struct-search');
        if (nextSearch) {
          nextSearch.focus();
          nextSearch.setSelectionRange(pos, pos);
        }
      });
    }

    this.mountEl.querySelectorAll('[data-origin-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.originFilter = btn.dataset.originFilter;
        this.render(state);
      });
    });

    this.mountEl.querySelectorAll('[data-struct-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.actions.selectStructure(Number(btn.dataset.structId), { focusCamera: true });
      });
    });

    const focusBtn = this.mountEl.querySelector('#btn-focus-struct');
    if (focusBtn) {
      focusBtn.addEventListener('click', () => {
        this.actions.focusStructure(Number(focusBtn.dataset.id));
      });
    }

    const revealBtn = this.mountEl.querySelector('#btn-reveal-internal');
    if (revealBtn) {
      revealBtn.addEventListener('click', () => {
        this.actions.revealInternal();
      });
    }
  }

  _rebuildPins(state) {
    this.pinOverlayEl.innerHTML = '';
    this.pinNodes.clear();
    if (!state.showLabels) return;

    const lang = state.lang;
    // Show clean high-yield pins depending on superficial vs cutaway state so pins never clutter
    for (const s of STRUCTURES) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'pin-marker' + (state.selectedStructure === s.id ? ' selected' : '');
      const og = ORIGIN_GROUPS[s.originId] || ORIGIN_GROUPS[0];
      const shortName = (lang === 'vi' ? s.vi : s.en).split('(')[0].split('/')[0].trim();
      btn.innerHTML = `<span class="pin-dot" style="--pin-color:${og.colorHex}"></span><span>${s.id}. ${shortName}</span>`;
      btn.addEventListener('click', () => this.actions.selectStructure(s.id, { focusCamera: true }));
      this.pinOverlayEl.appendChild(btn);
      this.pinNodes.set(s.id, { btn, structure: s });
    }
  }

  updatePinPositions(state, anchors, renderer) {
    if (!state.showLabels) {
      if (this.pinOverlayEl.childElementCount > 0) this.pinOverlayEl.innerHTML = '';
      return;
    }
    if (this.pinNodes.size === 0) {
      this._rebuildPins(state);
    }

    const internalExposed = state.opacity < 0.72 || state.cutaway > 0.25;
    // Curated clear non-overlapping primary callouts (always include selected structure!)
    const coreVisibleIds = new Set([1, 3, 5, 7, 10, 12, 13, 15, 16, 18, 22, 23, 24, 25, 26, 4, 9, 20]);

    const projected = [];
    for (const [id, entry] of this.pinNodes.entries()) {
      const s = entry.structure;
      const isSel = state.selectedStructure === id;
      const visible = isSel || (coreVisibleIds.has(id) && (!s.internal || internalExposed));
      if (!visible || !anchors[id]) {
        entry.btn.hidden = true;
        continue;
      }

      if (!isSel && id === 18 && state.sexMorph > 0.75) {
        entry.btn.hidden = true;
        continue;
      }
      if (!isSel && id === 7 && state.sexMorph > 0.85) {
        entry.btn.hidden = true;
        continue;
      }

      const pt = renderer.projectToScreen(anchors[id]);
      if (!pt) {
        entry.btn.hidden = true;
        continue;
      }
      projected.push({ id, entry, x: pt.x, y: pt.y, isSel });
    }

    // Light screen-space vertical de-overlap so callout badges never stack on top of each other
    projected.sort((a, b) => a.y - b.y);
    for (let i = 1; i < projected.length; i++) {
      for (let j = 0; j < i; j++) {
        const dx = Math.abs(projected[i].x - projected[j].x);
        const dy = projected[i].y - projected[j].y;
        if (dx < 115 && dy < 24) {
          projected[i].y = projected[j].y + 24;
        }
      }
    }

    for (const p of projected) {
      p.entry.btn.hidden = false;
      p.entry.btn.style.left = `${p.x}px`;
      p.entry.btn.style.top = `${p.y}px`;
      p.entry.btn.classList.toggle('selected', p.isSel);
    }
  }
}
