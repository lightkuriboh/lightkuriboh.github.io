// Interactive SVG Endocrine & Hemodynamic Cascades
import { t } from '../data/i18n.js';
import { ENDOCRINE_CASCADES } from '../data/endocrine.js';

export class EndocrineView {
  constructor(mountEl, actions) {
    this.mountEl = mountEl;
    this.actions = actions;
    this.selectedNodeId = 'srd5a2';
  }

  _findNode(id) {
    for (const c of ENDOCRINE_CASCADES) {
      const found = c.nodes.find((n) => n.id === id);
      if (found) return found;
    }
    return ENDOCRINE_CASCADES[0].nodes[0];
  }

  _isNodeBiologicallyActive(nodeId, state) {
    if (nodeId === 'sry' || nodeId === 'leydig' || nodeId === 'srd5a2' || nodeId === 'xy_ext') {
      return state.sexMorph >= 0.5 && state.stage > 0.08;
    }
    if (nodeId === 'wnt4' || nodeId === 'xx_ext' || nodeId === 'xx_morph') {
      return state.sexMorph < 0.5;
    }
    if (nodeId === 'insl3') return state.sexMorph >= 0.5 && state.stage >= 0.14;
    if (nodeId === 'cgrp' || nodeId === 'scrotal_pos') return state.sexMorph >= 0.5 && state.stage >= 0.55;
    if (nodeId === 's2s4' || nodeId === 'no_sgc' || nodeId === 'relax' || nodeId === 'veno') {
      return state.arousal >= 0.3;
    }
    if (nodeId === 'pde5') return state.arousal < 0.3;
    return false;
  }

  render(state) {
    const lang = state.lang;
    const activeNode = this._findNode(this.selectedNodeId);

    this.mountEl.innerHTML = `
      <p class="slider-hint">${t(lang, 'endocrineIntro')}</p>

      <div class="cascade-explain" aria-live="polite">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:4px">
          <strong style="color:${activeNode.color}">${lang === 'vi' ? activeNode.labelVi : activeNode.labelEn}</strong>
          <button type="button" class="btn-subtle" id="btn-node-highlight" data-origin="${activeNode.targetOrigin}">
            ${t(lang, 'btnHighlightTarget')}
          </button>
        </div>
        <div>${lang === 'vi' ? activeNode.descVi : activeNode.descEn}</div>
      </div>

      ${ENDOCRINE_CASCADES.map((c) => this._renderCascadeCard(c, state, lang)).join('')}
    `;

    this._bindEvents(state);
  }

  _renderCascadeCard(cascade, state, lang) {
    const byId = Object.fromEntries(cascade.nodes.map((n) => [n.id, n]));
    const markerId = `arrow-${cascade.id}`;

    const edgeSvg = cascade.edges.map(([fromId, toId]) => {
      const a = byId[fromId];
      const b = byId[toId];
      const x1 = a.x + a.w / 2;
      const y1 = a.y + a.h;
      const x2 = b.x + b.w / 2;
      const y2 = b.y;
      // Horizontal connection if same row
      if (Math.abs(a.y - b.y) < 10) {
        const hx1 = a.x + a.w;
        const hy1 = a.y + a.h / 2;
        const hx2 = b.x;
        const hy2 = b.y + b.h / 2;
        return `<line x1="${hx1}" y1="${hy1}" x2="${hx2 - 4}" y2="${hy2}" stroke="#64748b" stroke-width="1.6" marker-end="url(#${markerId})"/>`;
      }
      return `<path d="M ${x1} ${y1} C ${x1} ${(y1 + y2) / 2}, ${x2} ${(y1 + y2) / 2}, ${x2} ${y2 - 4}" fill="none" stroke="#64748b" stroke-width="1.6" marker-end="url(#${markerId})"/>`;
    }).join('');

    const nodeSvg = cascade.nodes.map((n) => {
      const isSelected = n.id === this.selectedNodeId;
      const isBioActive = this._isNodeBiologicallyActive(n.id, state);
      const fillOp = isSelected ? 0.30 : isBioActive ? 0.19 : 0.08;
      const strokeW = isSelected ? 2.2 : isBioActive ? 1.5 : 1.0;
      const label = lang === 'vi' ? n.labelVi : n.labelEn;
      const sub = lang === 'vi' ? n.subVi : n.subEn;

      return `
        <g class="cascade-node ${isSelected ? 'active' : ''}" data-node-id="${n.id}" tabindex="0" role="button" aria-label="${label}">
          <rect x="${n.x}" y="${n.y}" width="${n.w}" height="${n.h}" rx="7"
            fill="${n.color}" fill-opacity="${fillOp}"
            stroke="${n.color}" stroke-width="${strokeW}" />
          <text x="${n.x + n.w / 2}" y="${n.y + 18}" text-anchor="middle" fill="currentColor" font-size="10.2" font-weight="700">${label}</text>
          <text x="${n.x + n.w / 2}" y="${n.y + 33}" text-anchor="middle" fill="currentColor" opacity="0.72" font-size="8.6">${sub}</text>
        </g>
      `;
    }).join('');

    return `
      <section class="cascade-card">
        <h2 class="card-heading">${t(lang, cascade.titleKey)}</h2>
        <svg class="cascade-svg" role="img" aria-label="${t(lang, cascade.titleKey)}" viewBox="${cascade.viewBox}">
          <defs>
            <marker id="${markerId}" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 8 5 L 0 9 z" fill="#64748b"/>
            </marker>
          </defs>
          ${edgeSvg}
          ${nodeSvg}
        </svg>
      </section>
    `;
  }

  _bindEvents(state) {
    this.mountEl.querySelectorAll('[data-node-id]').forEach((g) => {
      const pick = () => {
        this.selectedNodeId = g.dataset.nodeId;
        this.render(state);
      };
      g.addEventListener('click', pick);
      g.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          pick();
        }
      });
    });

    const hlBtn = this.mountEl.querySelector('#btn-node-highlight');
    if (hlBtn) {
      hlBtn.addEventListener('click', () => {
        const oid = Number(hlBtn.dataset.origin);
        this.actions.setHighlightOrigin(oid);
        if (oid === 5 || oid === 4 || oid === 0) {
          this.actions.ensureInternalVisible();
        }
      });
    }
  }
}
