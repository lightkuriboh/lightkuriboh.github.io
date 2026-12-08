// Five-Row Interactive Homology Matrix (Responsive Semantic Table)
import { t } from '../data/i18n.js';
import { HOMOLOGY_MATRIX, ORIGIN_GROUPS } from '../data/homology.js';

export class HomologyView {
  constructor(mountEl, actions) {
    this.mountEl = mountEl;
    this.actions = actions;
  }

  render(state) {
    const lang = state.lang;
    const colXX = t(lang, 'colXX').replace(/"/g, '');
    const colXY = t(lang, 'colXY').replace(/"/g, '');
    const colSignal = t(lang, 'colSignal').replace(/"/g, '');

    this.mountEl.innerHTML = `
      <p class="slider-hint">${t(lang, 'homologyIntro')}</p>

      <div class="btn-row">
        <button type="button" class="btn-primary" id="btn-hom-clay">${t(lang, 'btnClayPreview')}</button>
        <button type="button" class="btn-subtle" id="btn-hom-sweep">${t(lang, 'btnSweepHomology')}</button>
        ${state.highlightOrigin > 0 ? `<button type="button" class="btn-subtle" id="btn-hom-clear">${t(lang, 'btnClearHighlight')}</button>` : ''}
      </div>

      <div tabindex="0" role="region" aria-labelledby="homology-table-caption" class="table-wrapper">
        <table
          class="homology-table"
          style="--col-xx:'${colXX}';--col-xy:'${colXY}';--col-signal:'${colSignal}';"
        >
          <caption id="homology-table-caption">${t(lang, 'homologyCaption')}</caption>
          <thead>
            <tr>
              <th scope="col">${t(lang, 'colPrimordium')}</th>
              <th scope="col">${t(lang, 'colXX')}</th>
              <th scope="col">${t(lang, 'colXY')}</th>
              <th scope="col">${t(lang, 'colSignal')}</th>
            </tr>
          </thead>
          <tbody>
            ${HOMOLOGY_MATRIX.map((row) => {
              const og = ORIGIN_GROUPS[row.originId];
              const isActive = state.highlightOrigin === row.originId;
              return `
                <tr data-origin-row="${row.originId}" class="${isActive ? 'active-row' : ''}" tabindex="0" aria-selected="${isActive}">
                  <th scope="row">
                    <div class="primordium-cell">
                      <span class="swatch" style="--sw:${og.colorHex};margin-top:3px"></span>
                      <div>
                        <div>${lang === 'vi' ? row.primordium.vi : row.primordium.en}</div>
                        <div class="struct-sub" lang="la">${row.primordium.latin}</div>
                      </div>
                    </div>
                  </th>
                  <td>${lang === 'vi' ? row.xx.vi : row.xx.en}</td>
                  <td>${lang === 'vi' ? row.xy.vi : row.xy.en}</td>
                  <td>${lang === 'vi' ? row.signal.vi : row.signal.en}</td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
      </div>
    `;

    this._bindEvents(state);
  }

  _bindEvents(state) {
    const clayBtn = this.mountEl.querySelector('#btn-hom-clay');
    if (clayBtn) {
      clayBtn.addEventListener('click', () => this.actions.setRenderMode('clay'));
    }

    const sweepBtn = this.mountEl.querySelector('#btn-hom-sweep');
    if (sweepBtn) {
      sweepBtn.addEventListener('click', () => this.actions.toggleAnim('sex'));
    }

    const clearBtn = this.mountEl.querySelector('#btn-hom-clear');
    if (clearBtn) {
      clearBtn.addEventListener('click', () => this.actions.setHighlightOrigin(0));
    }

    this.mountEl.querySelectorAll('[data-origin-row]').forEach((tr) => {
      const activate = () => {
        const oid = Number(tr.dataset.originRow);
        const next = state.highlightOrigin === oid ? 0 : oid;
        this.actions.setHighlightOrigin(next);
        if (next === 5 || next === 4) {
          this.actions.ensureInternalVisible();
        }
      };
      tr.addEventListener('click', activate);
      tr.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          activate();
        }
      });
    });
  }
}
