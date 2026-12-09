/**
 * THE GENESIS OF LIFE — Timeline & Playback Controller
 * Interactive scrubbing bar, play/pause state machine, speed control,
 * stage jump triggers, and branch switching (Pregnancy vs Menstruation).
 */

export class TimelineController {
  constructor(stagesData, onStageChange, onSpeedChange = null, onAdvancedChange = null) {
    this.stagesData = stagesData;
    this.onStageChange = onStageChange;
    this.onSpeedChange = onSpeedChange;
    this.onAdvancedChange = onAdvancedChange;

    this.currentBranch = 'pregnancy';
    this.includeAdvanced = false;
    try {
      this.includeAdvanced = localStorage.getItem('genesis_advanced_stages') === 'true';
    } catch {}
    this.currentStageIndex = 0;
    this.isPlaying = false;
    this.playSpeed = 1.0;
    this.playbackTimer = null;
    this.stageElapsedTime = 0;

    this.initDOM();
    this.syncAdvancedToggleUI();
    this.renderTimelineNodes();
    this.bindEvents();
  }

  initDOM() {
    this.nodesContainer = document.getElementById('timeline-nodes');
    this.progressBarFill = document.getElementById('timeline-bar-fill');
    this.trackWrap = document.getElementById('timeline-track-wrap');
    this.timelinePanel = document.querySelector('.timeline-panel');
    this.playBtn = document.getElementById('play-toggle-btn');
    this.prevBtn = document.getElementById('step-prev-btn');
    this.nextBtn = document.getElementById('step-next-btn');
    this.speedBtns = document.querySelectorAll('.speed-btn');
    this.branchBtns = document.querySelectorAll('.branch-btn');
    this.advancedToggleBtn = document.getElementById('advanced-stages-toggle');
  }

  getFilteredStages() {
    if (this.currentBranch === 'menstruation') {
      return this.stagesData.filter(s => s.id === 'ovulation' || s.id === 'menstruation');
    }
    return this.stagesData.filter(s => {
      if (s.branch !== 'pregnancy') return false;
      if (s.advanced && !this.includeAdvanced) return false;
      return true;
    });
  }

  syncAdvancedToggleUI() {
    if (this.advancedToggleBtn) {
      this.advancedToggleBtn.classList.toggle('active', this.includeAdvanced);
      this.advancedToggleBtn.setAttribute('aria-pressed', String(this.includeAdvanced));
    }
    if (this.timelinePanel) {
      this.timelinePanel.classList.toggle('has-advanced', this.includeAdvanced);
    }
    const subtitle = document.getElementById('brand-subtitle');
    if (subtitle) {
      subtitle.textContent = this.includeAdvanced
        ? 'Ovulation to Delivery in 3D'
        : 'Ovulation to Week 7 in 3D';
    }
  }

  setAdvancedEnabled(enabled) {
    const next = Boolean(enabled);
    if (this.includeAdvanced === next) return;
    this.includeAdvanced = next;
    try {
      localStorage.setItem('genesis_advanced_stages', String(next));
    } catch {}

    // If enabling advanced stages while on menstruation branch, switch cleanly to pregnancy journey
    if (next && this.currentBranch === 'menstruation') {
      this.currentBranch = 'pregnancy';
      this.branchBtns.forEach(btn => {
        btn.classList.toggle('active', btn.dataset.branch === 'pregnancy');
      });
      this.currentStageIndex = 0;
    }

    const activeStages = this.getFilteredStages();
    if (this.currentStageIndex >= activeStages.length) {
      this.currentStageIndex = activeStages.length - 1;
    }

    this.syncAdvancedToggleUI();
    this.renderTimelineNodes();
    this.goToStageIndex(this.currentStageIndex);

    if (typeof this.onAdvancedChange === 'function') {
      this.onAdvancedChange(this.includeAdvanced);
    }
  }

  renderTimelineNodes() {
    if (!this.nodesContainer) return;
    this.nodesContainer.innerHTML = '';
    
    const activeStages = this.getFilteredStages();
    activeStages.forEach((stage, idx) => {
      const node = document.createElement('button');
      node.type = 'button';
      node.className = `timeline-node ${idx === this.currentStageIndex ? 'active' : ''} ${stage.branch === 'menstruation' ? 'branch-node' : ''} ${stage.advanced ? 'advanced-node' : ''}`;
      node.dataset.stageId = stage.id;
      node.dataset.index = idx;
      node.setAttribute('aria-label', `${stage.title} (${stage.timelineLabel})`);
      
      const marker = document.createElement('div');
      marker.className = 'node-marker';
      
      const label = document.createElement('div');
      label.className = 'node-label';
      label.textContent = stage.timelineLabel;
      
      node.appendChild(marker);
      node.appendChild(label);
      
      node.addEventListener('click', (e) => {
        e.stopPropagation();
        this.goToStageIndex(idx);
      });
      
      this.nodesContainer.appendChild(node);
    });

    this.updateProgressUI();
  }

  bindEvents() {
    // Play / Pause toggle
    if (this.playBtn) {
      this.playBtn.addEventListener('click', () => {
        this.togglePlay();
      });
    }

    // Step navigation
    if (this.prevBtn) {
      this.prevBtn.addEventListener('click', () => {
        this.stepPrev();
      });
    }
    if (this.nextBtn) {
      this.nextBtn.addEventListener('click', () => {
        this.stepNext();
      });
    }

    // Speed selector
    this.speedBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        this.speedBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        this.playSpeed = parseFloat(btn.dataset.speed) || 1.0;
        if (typeof this.onSpeedChange === 'function') {
          this.onSpeedChange(this.playSpeed);
        }
        if (this.isPlaying) {
          this.startPlaybackLoop();
        }
      });
    });

    // Branch selector buttons (Pregnancy vs Menstruation)
    this.branchBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const targetBranch = btn.dataset.branch;
        this.switchBranch(targetBranch);
      });
    });

    // Advanced Development Stages Toggle (Weeks 12–40 & Labor/Delivery)
    if (this.advancedToggleBtn) {
      this.advancedToggleBtn.addEventListener('click', () => {
        this.setAdvancedEnabled(!this.includeAdvanced);
      });
    }

    // Clicking timeline bar track directly to jump
    if (this.trackWrap) {
      this.trackWrap.addEventListener('click', (e) => {
        const rect = this.trackWrap.getBoundingClientRect();
        const clickRatio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
        const activeStages = this.getFilteredStages();
        const targetIdx = Math.round(clickRatio * (activeStages.length - 1));
        this.goToStageIndex(targetIdx);
      });
    }
  }

  switchBranch(branchName) {
    if (this.currentBranch === branchName) return;
    this.currentBranch = branchName;
    
    this.branchBtns.forEach(btn => {
      if (btn.dataset.branch === branchName) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }
    });

    this.currentStageIndex = 0;
    this.renderTimelineNodes();
    this.goToStageIndex(0);
  }

  togglePlay() {
    this.isPlaying = !this.isPlaying;
    this.updatePlayBtnUI();
    
    if (this.isPlaying) {
      this.startPlaybackLoop();
    } else {
      this.stopPlaybackLoop();
    }
  }

  updatePlayBtnUI() {
    if (!this.playBtn) return;
    if (this.isPlaying) {
      this.playBtn.innerHTML = `
        <svg viewBox="0 0 24 24"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg>
      `;
      this.playBtn.title = "Pause Animation";
    } else {
      this.playBtn.innerHTML = `
        <svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
      `;
      this.playBtn.title = "Play Full Journey";
    }
  }

  startPlaybackLoop() {
    this.stopPlaybackLoop();
    const activeStages = this.getFilteredStages();
    const stage = activeStages[this.currentStageIndex];
    const duration = (stage.durationMs || 8000) / this.playSpeed;

    this.playbackTimer = setTimeout(() => {
      if (!this.isPlaying) return;
      if (this.currentStageIndex < activeStages.length - 1) {
        this.goToStageIndex(this.currentStageIndex + 1);
        this.startPlaybackLoop();
      } else {
        // End reached, pause
        this.isPlaying = false;
        this.updatePlayBtnUI();
      }
    }, duration);
  }

  stopPlaybackLoop() {
    if (this.playbackTimer) {
      clearTimeout(this.playbackTimer);
      this.playbackTimer = null;
    }
  }

  stepNext() {
    const activeStages = this.getFilteredStages();
    if (this.currentStageIndex < activeStages.length - 1) {
      this.goToStageIndex(this.currentStageIndex + 1);
    }
  }

  stepPrev() {
    if (this.currentStageIndex > 0) {
      this.goToStageIndex(this.currentStageIndex - 1);
    }
  }

  goToStageIndex(index) {
    const activeStages = this.getFilteredStages();
    if (index < 0 || index >= activeStages.length) return;
    
    this.currentStageIndex = index;
    const stage = activeStages[index];
    
    this.updateProgressUI();
    
    if (typeof this.onStageChange === 'function') {
      this.onStageChange(stage, this.currentStageIndex, activeStages.length);
    }

    if (this.isPlaying) {
      this.startPlaybackLoop();
    }
  }

  updateProgressUI() {
    const activeStages = this.getFilteredStages();
    const total = activeStages.length - 1;
    const pct = total > 0 ? (this.currentStageIndex / total) * 100 : 0;
    
    if (this.progressBarFill) {
      this.progressBarFill.style.width = `${pct}%`;
    }

    // Update node active states & gently scroll active node into view on mobile
    const nodeElements = this.nodesContainer.querySelectorAll('.timeline-node');
    nodeElements.forEach((node, idx) => {
      if (idx === this.currentStageIndex) {
        node.classList.add('active');
        node.classList.remove('completed');
        if (typeof node.scrollIntoView === 'function' && window.innerWidth <= 900) {
          node.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
        }
      } else if (idx < this.currentStageIndex) {
        node.classList.remove('active');
        node.classList.add('completed');
      } else {
        node.classList.remove('active', 'completed');
      }
    });
  }
}
