// Seven Interactive Clinical Correlates Panel
import { t } from '../data/i18n.js';
import { CLINICAL_CORRELATES } from '../data/clinical.js';

export class ClinicalView {
  constructor(mountEl, actions) {
    this.mountEl = mountEl;
    this.actions = actions;
  }

  render(state) {
    const lang = state.lang;

    this.mountEl.innerHTML = `
      <p class="slider-hint">${t(lang, 'clinicalIntro')}</p>

      <div class="clinical-list">
        ${CLINICAL_CORRELATES.map((c) => {
          const isActive = state.clinicalId === c.id;
          return `
            <article class="clinical-card ${isActive ? 'active' : ''}">
              <div class="clinical-card-head">
                <h3>${lang === 'vi' ? c.titleVi : c.titleEn}</h3>
              </div>

              <div class="clinical-meta">
                <span class="meta-pill">${t(lang, 'labelKaryotype')}: ${c.karyotype}</span>
                <span class="meta-pill">${t(lang, 'labelTiming')}: ${lang === 'vi' ? c.windowVi : c.windowEn}</span>
              </div>

              <p class="clinical-summary">${lang === 'vi' ? c.summaryVi : c.summaryEn}</p>
              <p class="clinical-mech">${lang === 'vi' ? c.mechanismVi : c.mechanismEn}</p>

              <div class="btn-row">
                <button type="button" class="${isActive ? 'btn-subtle' : 'btn-primary'}" data-clin-id="${c.id}">
                  ${isActive ? t(lang, 'btnActiveSim') : t(lang, 'btnSimulate3D')}
                </button>
                ${isActive && c.hasVariants ? c.variants.map((v) => `
                  <button
                    type="button"
                    class="chip-btn"
                    data-clin-variant="${v.id}"
                    data-clin-parent="${c.id}"
                    aria-pressed="${(state.clinicalVariant || c.variants[0].id) === v.id}"
                  >${t(lang, v.labelKey)}</button>
                `).join('') : ''}
                ${isActive ? `<button type="button" class="btn-subtle" data-clin-exit="1">${t(lang, 'exitClinical')}</button>` : ''}
              </div>
            </article>
          `;
        }).join('')}
      </div>
    `;

    this._bindEvents();
  }

  _bindEvents() {
    this.mountEl.querySelectorAll('[data-clin-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.actions.activateClinical(btn.dataset.clinId);
      });
    });

    this.mountEl.querySelectorAll('[data-clin-variant]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.actions.setClinicalVariant(btn.dataset.clinParent, btn.dataset.clinVariant);
      });
    });

    this.mountEl.querySelectorAll('[data-clin-exit]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.actions.exitClinical();
      });
    });
  }
}
