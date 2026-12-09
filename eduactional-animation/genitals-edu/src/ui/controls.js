// Morph Lab & Dissection Controls Panel
import { t } from '../data/i18n.js';
import { DEVELOPMENT_MILESTONES, getMilestoneForStage } from '../data/homology.js';

function syncRangeCss(input) {
  input.style.setProperty('--attr-min', input.min || '0');
  input.style.setProperty('--attr-max', input.max || '100');
  input.style.setProperty('--control-value', input.value);
}

export class ControlsView {
  constructor(mountEl, actions) {
    this.mountEl = mountEl;
    this.actions = actions;
    this.els = {};
  }

  render(state, telemetry) {
    const lang = state.lang;
    const ms = getMilestoneForStage(state.stage);
    const sexPct = Math.round(state.sexMorph * 100);
    const arousalPct = Math.round(state.arousal * 100);
    const opacityPct = Math.round(state.opacity * 100);
    const cutPct = Math.round(state.cutaway * 100);

    const toneKey = state.arousal < 0.25 ? 'toneBasal' : state.arousal < 0.72 ? 'toneTumescent' : 'tonePeak';

    this.mountEl.innerHTML = `
      <section class="control-card">
        <h2 class="card-heading">
          <span>${t(lang, 'ctrlMorphTitle')}</span>
          <button type="button" class="btn-subtle" id="btn-anim-sex" aria-pressed="${state.animMode === 'sex'}">
            ${state.animMode === 'sex' ? t(lang, 'ctrlStopAnim') : t(lang, 'ctrlAnimateMorph')}
          </button>
        </h2>

        <div class="slider-field">
          <div class="slider-header">
            <label for="slider-sex">${t(lang, 'ctrlSexLabel')}</label>
            <output id="val-sex" class="slider-readout" for="slider-sex">${sexPct}% XY</output>
          </div>
          <p class="slider-hint" id="hint-sex">${t(lang, 'ctrlSexHint')}</p>
          <input
            type="range"
            id="slider-sex"
            class="atlas-range"
            min="0"
            max="100"
            step="1"
            value="${sexPct}"
            aria-describedby="hint-sex"
            aria-valuetext="${sexPct}% XY differentiation"
          >
          <div class="slider-axis">
            <span>${t(lang, 'ctrlSexLeft')}</span>
            <span>${t(lang, 'ctrlSexMid')}</span>
            <span>${t(lang, 'ctrlSexRight')}</span>
          </div>
        </div>
      </section>

      <section class="control-card">
        <h2 class="card-heading">
          <span>${t(lang, 'ctrlStageTitle')}</span>
          <button type="button" class="btn-subtle" id="btn-anim-stage" aria-pressed="${state.animMode === 'stage'}">
            ${state.animMode === 'stage' ? t(lang, 'ctrlStopAnim') : t(lang, 'ctrlPlayTimeline')}
          </button>
        </h2>

        <div class="slider-field">
          <div class="slider-header">
            <label for="slider-stage">${t(lang, 'ctrlStageLabel')}</label>
            <output id="val-stage" class="slider-readout" for="slider-stage">${lang === 'vi' ? ms.labelVi : ms.labelEn}</output>
          </div>
          <input
            type="range"
            id="slider-stage"
            class="atlas-range amber"
            min="0"
            max="100"
            step="1"
            value="${Math.round(state.stage * 100)}"
            aria-valuetext="${lang === 'vi' ? ms.labelVi : ms.labelEn}"
          >
        </div>

        <div class="milestone-grid" role="group" aria-label="${t(lang, 'ctrlStageLabel')}">
          ${DEVELOPMENT_MILESTONES.map((m) => `
            <button
              type="button"
              class="chip-btn"
              data-stage-t="${m.t}"
              aria-pressed="${m.id === ms.id}"
            >${lang === 'vi' ? m.shortVi : m.shortEn}</button>
          `).join('')}
        </div>

        <p class="milestone-note" id="milestone-note">
          <strong>${lang === 'vi' ? ms.crlVi : ms.crlEn}:</strong>
          ${state.stage < 0.05 ? t(lang, 'ctrlIndifferentNotice') : (lang === 'vi' ? ms.noteVi : ms.noteEn)}
        </p>
      </section>

      <section class="control-card">
        <h2 class="card-heading">
          <span>${t(lang, 'ctrlHemoTitle')}</span>
          <button type="button" class="btn-subtle" id="btn-anim-arousal" aria-pressed="${state.animMode === 'arousal'}">
            ${state.animMode === 'arousal' ? t(lang, 'ctrlStopAnim') : t(lang, 'ctrlPulseWave')}
          </button>
        </h2>

        <div class="slider-field">
          <div class="slider-header">
            <label for="slider-arousal">${t(lang, 'ctrlArousalLabel')}</label>
            <output id="val-arousal" class="slider-readout" for="slider-arousal">${arousalPct}%</output>
          </div>
          <input
            type="range"
            id="slider-arousal"
            class="atlas-range crimson"
            min="0"
            max="100"
            step="1"
            value="${arousalPct}"
            aria-valuetext="${arousalPct}% vasocongestion"
          >
          <div class="slider-axis">
            <span>${t(lang, 'ctrlArousalLeft')}</span>
            <span>${t(lang, 'ctrlArousalRight')}</span>
          </div>
        </div>

        <div class="hemo-grid">
          <div class="hemo-cell">
            <span>${t(lang, 'hemoFlow')}</span>
            <strong id="hemo-flow">${telemetry.arterialFlowMlMin} mL/min</strong>
          </div>
          <div class="hemo-cell">
            <span>${t(lang, 'hemoICP')}</span>
            <strong id="hemo-icp">${telemetry.icpMmHg} mmHg</strong>
          </div>
          <div class="hemo-cell">
            <span>${t(lang, 'hemoNO')}</span>
            <strong id="hemo-cgmp">${telemetry.cGmpIndex}×</strong>
          </div>
          <div class="hemo-cell">
            <span>${t(lang, 'hemoTone')}</span>
            <strong id="hemo-tone">${t(lang, toneKey)}</strong>
          </div>
        </div>
      </section>

      <section class="control-card">
        <h2 class="card-heading">${t(lang, 'ctrlDissectTitle')}</h2>

        <div class="slider-field">
          <div class="slider-header">
            <label for="slider-opacity">${t(lang, 'ctrlOpacityLabel')}</label>
            <output id="val-opacity" class="slider-readout" for="slider-opacity">${opacityPct}%</output>
          </div>
          <input
            type="range"
            id="slider-opacity"
            class="atlas-range emerald"
            min="0"
            max="100"
            step="1"
            value="${opacityPct}"
            aria-valuetext="${opacityPct}% superficial opacity"
          >
        </div>

        <div class="slider-field">
          <div class="slider-header">
            <label for="slider-cutaway">${t(lang, 'ctrlCutawayLabel')}</label>
            <output id="val-cutaway" class="slider-readout" for="slider-cutaway">${cutPct}%</output>
          </div>
          <input
            type="range"
            id="slider-cutaway"
            class="atlas-range emerald"
            min="0"
            max="100"
            step="1"
            value="${cutPct}"
            aria-valuetext="${cutPct}% surgical cutaway window"
          >
        </div>

        <div class="slider-field">
          <span class="slider-hint">${t(lang, 'cutModeLabel')}</span>
          <div class="btn-row" role="group" aria-label="${t(lang, 'cutModeLabel')}">
            <button type="button" class="chip-btn" data-cut-mode="anterior" aria-pressed="${state.cutawayMode === 'anterior'}">${t(lang, 'cutModeAnterior')}</button>
            <button type="button" class="chip-btn" data-cut-mode="hemi" aria-pressed="${state.cutawayMode === 'hemi'}">${t(lang, 'cutModeHemi')}</button>
            <button type="button" class="chip-btn" data-cut-mode="deep" aria-pressed="${state.cutawayMode === 'deep'}">${t(lang, 'cutModeDeep')}</button>
          </div>
        </div>

        <div class="slider-field">
          <span class="slider-hint">${t(lang, 'ctrlPhototype')}</span>
          <div class="phototype-row" role="group" aria-label="${t(lang, 'ctrlPhototype')}">
            <button type="button" class="tone-btn" data-tone="0" style="--tone:#d9a690" aria-label="Fitzpatrick II" aria-pressed="${state.phototype === 0}"></button>
            <button type="button" class="tone-btn" data-tone="1" style="--tone:#a87255" aria-label="Fitzpatrick IV" aria-pressed="${state.phototype === 1}"></button>
            <button type="button" class="tone-btn" data-tone="2" style="--tone:#5c3829" aria-label="Fitzpatrick VI" aria-pressed="${state.phototype === 2}"></button>
          </div>
        </div>

        <p class="slider-hint">${t(lang, 'ctrlAsymNote')}</p>
      </section>
    `;

    this._bindEvents();
  }

  _bindEvents() {
    const bindSlider = (id, key, scale = 0.01) => {
      const el = this.mountEl.querySelector(`#${id}`);
      if (!el) return;
      syncRangeCss(el);
      this.els[id] = el;
      el.addEventListener('input', () => {
        syncRangeCss(el);
        this.actions.setParam(key, Number(el.value) * scale, { fromSlider: true });
      });
    };

    bindSlider('slider-sex', 'sexMorph');
    bindSlider('slider-stage', 'stage');
    bindSlider('slider-arousal', 'arousal');
    bindSlider('slider-opacity', 'opacity');
    bindSlider('slider-cutaway', 'cutaway');

    this.mountEl.querySelectorAll('[data-stage-t]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.actions.setParam('stage', Number(btn.dataset.stageT));
      });
    });

    this.mountEl.querySelectorAll('[data-cut-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const mode = btn.dataset.cutMode;
        this.actions.setCutawayMode(mode);
      });
    });

    this.mountEl.querySelectorAll('[data-tone]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.actions.setParam('phototype', Number(btn.dataset.tone));
      });
    });

    const btnSex = this.mountEl.querySelector('#btn-anim-sex');
    if (btnSex) btnSex.addEventListener('click', () => this.actions.toggleAnim('sex'));
    const btnStage = this.mountEl.querySelector('#btn-anim-stage');
    if (btnStage) btnStage.addEventListener('click', () => this.actions.toggleAnim('stage'));
    const btnArousal = this.mountEl.querySelector('#btn-anim-arousal');
    if (btnArousal) btnArousal.addEventListener('click', () => this.actions.toggleAnim('arousal'));
  }

  // Fast incremental DOM sync during continuous slider drag / animation (no DOM rebuild, preserves focus!)
  syncLive(state, telemetry) {
    const lang = state.lang;
    const ms = getMilestoneForStage(state.stage);
    const updateRange = (id, pct, text) => {
      const el = this.els[id];
      if (!el) return;
      if (document.activeElement !== el) el.value = String(pct);
      el.setAttribute('aria-valuetext', text);
      syncRangeCss(el);
    };

    const sexPct = Math.round(state.sexMorph * 100);
    const stagePct = Math.round(state.stage * 100);
    const arousalPct = Math.round(state.arousal * 100);
    const opPct = Math.round(state.opacity * 100);
    const cutPct = Math.round(state.cutaway * 100);

    updateRange('slider-sex', sexPct, `${sexPct}% XY`);
    updateRange('slider-stage', stagePct, lang === 'vi' ? ms.labelVi : ms.labelEn);
    updateRange('slider-arousal', arousalPct, `${arousalPct}%`);
    updateRange('slider-opacity', opPct, `${opPct}%`);
    updateRange('slider-cutaway', cutPct, `${cutPct}%`);

    const setText = (sel, txt) => {
      const node = this.mountEl.querySelector(sel);
      if (node && node.textContent !== txt) node.textContent = txt;
    };

    setText('#val-sex', `${sexPct}% XY`);
    setText('#val-stage', lang === 'vi' ? ms.labelVi : ms.labelEn);
    setText('#val-arousal', `${arousalPct}%`);
    setText('#val-opacity', `${opPct}%`);
    setText('#val-cutaway', `${cutPct}%`);
    setText('#hemo-flow', `${telemetry.arterialFlowMlMin} mL/min`);
    setText('#hemo-icp', `${telemetry.icpMmHg} mmHg`);
    setText('#hemo-cgmp', `${telemetry.cGmpIndex}×`);
    const toneKey = state.arousal < 0.25 ? 'toneBasal' : state.arousal < 0.72 ? 'toneTumescent' : 'tonePeak';
    setText('#hemo-tone', t(lang, toneKey));

    const noteEl = this.mountEl.querySelector('#milestone-note');
    if (noteEl) {
      noteEl.innerHTML = `<strong>${lang === 'vi' ? ms.crlVi : ms.crlEn}:</strong> ${
        state.stage < 0.05 ? t(lang, 'ctrlIndifferentNotice') : (lang === 'vi' ? ms.noteVi : ms.noteEn)
      }`;
    }

    this.mountEl.querySelectorAll('[data-stage-t]').forEach((btn) => {
      const active = Math.abs(Number(btn.dataset.stageT) - ms.t) < 0.01;
      btn.setAttribute('aria-pressed', String(active));
    });
  }
}
