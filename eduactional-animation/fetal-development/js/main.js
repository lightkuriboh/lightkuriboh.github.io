/**
 * THE GENESIS OF LIFE — Main Application Orchestrator
 * Coordinates Three.js 3D scenes, Web Audio engine, timeline scrubber,
 * medical info drawer, and user interactions.
 */

import { STAGES_DATA } from './stages/stage-data.js';
import { SceneManager } from './scene/scene-manager.js';
import { SoundEngine } from './audio/sound-effects.js';
import { TimelineController } from './ui/timeline-controller.js';
import { InfoDrawer } from './ui/info-drawer.js';

// Stage Classes
import { StageOvulation } from './stages/stage-ovulation.js';
import { StageMenstruation } from './stages/stage-menstruation.js';
import { StageIntercourse } from './stages/stage-intercourse.js';
import { StageOdyssey } from './stages/stage-odyssey.js';
import { StageFertilization } from './stages/stage-fertilization.js';
import { StageCleavage } from './stages/stage-cleavage.js';
import { StageBlastocyst } from './stages/stage-blastocyst.js';
import { StageImplantation } from './stages/stage-implantation.js';
import { StageWeek3Gastrulation } from './stages/stage-week3-gastrulation.js';
import { StageWeek4Heartbeat } from './stages/stage-week4-heartbeat.js';
import { StageWeek5LimbBuds } from './stages/stage-week5-limb-buds.js';
import { StageWeek6Differentiation } from './stages/stage-week6-differentiation.js';
import { StageWeek7Blueberry } from './stages/stage-week7-blueberry.js';
import { StageWeek12Fetal } from './stages/stage-week12-fetal.js';
import { StageWeek20Quickening } from './stages/stage-week20-quickening.js';
import { StageWeek32Vertex } from './stages/stage-week32-vertex.js';
import { StageDeliveryDilation } from './stages/stage-delivery-dilation.js';
import { StageDeliveryBirth } from './stages/stage-delivery-birth.js';
import { StageDeliveryPlacenta } from './stages/stage-delivery-placenta.js';

class App {
  constructor() {
    this.stageInstances = new Map();
    this.currentStage = null;
    this.uiHidden = false;
    this.pinsVisible = true;
    try {
      this.pinsVisible = localStorage.getItem('genesis_pins_visible') !== 'false';
    } catch {}

    this.init();
  }

  init() {
    // 1. Initialize 3D Scene Manager
    const container = document.getElementById('webgl-viewport-container');
    this.sceneManager = new SceneManager(container);

    // 2. Initialize Sound Engine
    this.soundEngine = new SoundEngine();

    // 3. Initialize Info Drawer & HUD
    this.infoDrawer = new InfoDrawer((structure) => {
      this.soundEngine.playClick();
      if (structure && Array.isArray(structure.pos)) {
        const [x, y, z] = structure.pos;
        this.sceneManager.cameraController.transitionTo({
          position: { x: x + 2.5, y: y + 1.5, z: z + 9.5 },
          target: { x, y, z },
          fov: 40
        }, 0.9);
      } else {
        this.sceneManager.cameraController.setPerspectiveMode('macro');
      }
    });

    // 4. Hook 3D to 2D annotation projection & live phase banner updates (skipped when UI/pins hidden for mobile perf)
    this.sceneManager.onAnnotationUpdate = () => {
      if (!this.uiHidden && this.pinsVisible) {
        this.infoDrawer.syncAnnotations(
          this.sceneManager.cameraController,
          this.sceneManager.width,
          this.sceneManager.height
        );
      }
      if (!this.uiHidden) {
        this.drawAudioVisualizer();
      }
    };
    this.sceneManager.onPhaseUpdate = (phaseInfo) => {
      if (!this.uiHidden) {
        this.infoDrawer.updatePhaseBanner(phaseInfo);
      }
    };

    // 5. Initialize Timeline Controller
    this.timeline = new TimelineController(
      STAGES_DATA,
      (stage, activeIndex, totalStages) => {
        this.loadStage(stage, activeIndex, totalStages);
      },
      (speed) => {
        this.sceneManager.setTimeScale(speed);
      }
    );

    // Expose instance for debugging/verification
    window.__genesisApp = this;

    // 6. Bind Global HUD Buttons (UI Hide, Pins, Audio, Perspective, Help Modal)
    this.bindGlobalControls();

    // Auto-collapse Medical Drawer on compact/mobile viewports so 3D canvas has full breathing room
    if (window.innerWidth <= 900) {
      this.infoDrawer.closeDrawer();
    }

    // Apply persisted 3D labels visibility preference
    this.setPinsVisible(this.pinsVisible);

    // 7. Load Initial Stage (Stage 1: Ovulation)
    const activeStages = this.timeline.getFilteredStages();
    this.loadStage(activeStages[0], 0, activeStages.length);
  }

  loadStage(stageData, activeIndex, totalStages) {
    if (!stageData) return;
    this.currentStage = stageData;

    // Sound effects
    this.soundEngine.playTransition();
    if (stageData.id === 'fertilization') {
      setTimeout(() => {
        this.soundEngine.playFertilizationChime();
      }, 800);
    }

    // Set cardiac heartbeat BPM
    this.soundEngine.setHeartbeat(stageData.heartbeatBpm || 0);

    // Instantiate or retrieve cached 3D stage instance
    let stageInstance = this.stageInstances.get(stageData.id);
    if (!stageInstance) {
      stageInstance = this.createStageInstance(stageData.id);
      this.stageInstances.set(stageData.id, stageInstance);
    }

    // Mount 3D scene & smooth transition camera (center horizontally on compact/mobile or when drawer is closed!)
    const camCfg = this.getAdaptedCameraConfig(stageData.camera);
    this.sceneManager.setStage(stageInstance, camCfg);

    // Update Info Drawer & Top HUD
    this.infoDrawer.updateStage(stageData, activeIndex, totalStages);
  }

  getAdaptedCameraConfig(cameraConfig) {
    if (!cameraConfig) return null;
    const isCompact = window.innerWidth <= 900;
    const isDrawerCollapsed =
      this.uiHidden ||
      (this.infoDrawer.drawer && this.infoDrawer.drawer.classList.contains('collapsed'));

    if (!isCompact && !isDrawerCollapsed) {
      return cameraConfig;
    }

    // Center the 3D subject cleanly in the viewport and scale camera distance for narrow portrait phones
    const aspect = (this.sceneManager.width || 1) / (this.sceneManager.height || 1);
    const portraitZoom = aspect < 0.9 ? Math.min(1.88, 0.86 / aspect) : 1.0;
    const shiftX = cameraConfig.target ? cameraConfig.target.x * 0.65 : 0;

    return {
      position: {
        x: cameraConfig.position.x - shiftX,
        y: cameraConfig.position.y,
        z: cameraConfig.position.z * portraitZoom
      },
      target: {
        x: (cameraConfig.target ? cameraConfig.target.x : 0) - shiftX,
        y: cameraConfig.target ? cameraConfig.target.y : 0,
        z: cameraConfig.target ? cameraConfig.target.z : 0
      },
      fov: cameraConfig.fov || 45
    };
  }

  setUIHidden(hidden) {
    this.uiHidden = Boolean(hidden);
    document.body.classList.toggle('ui-hidden', this.uiHidden);
    const restoreBar = document.getElementById('immersive-restore-bar');
    if (restoreBar) restoreBar.hidden = !this.uiHidden;
    const hideBtn = document.getElementById('ui-hide-btn');
    if (hideBtn) hideBtn.setAttribute('aria-pressed', String(this.uiHidden));
    if (this.currentStage) {
      this.sceneManager.cameraController.transitionTo(
        this.getAdaptedCameraConfig(this.currentStage.camera),
        0.75
      );
    }
  }

  setPinsVisible(visible) {
    this.pinsVisible = Boolean(visible);
    document.body.classList.toggle('pins-hidden', !this.pinsVisible);
    try {
      localStorage.setItem('genesis_pins_visible', String(this.pinsVisible));
    } catch {}
    const pinsBtn = document.getElementById('pins-toggle-btn');
    if (pinsBtn) {
      pinsBtn.classList.toggle('active', this.pinsVisible);
      pinsBtn.setAttribute('aria-pressed', String(this.pinsVisible));
    }
  }

  createStageInstance(stageId) {
    const mats = this.sceneManager.materials;
    switch (stageId) {
      case 'ovulation':
        return new StageOvulation(mats);
      case 'menstruation':
        return new StageMenstruation(mats);
      case 'intercourse':
        return new StageIntercourse(mats);
      case 'odyssey':
        return new StageOdyssey(mats);
      case 'fertilization':
        return new StageFertilization(mats);
      case 'cleavage':
        return new StageCleavage(mats);
      case 'blastocyst':
        return new StageBlastocyst(mats);
      case 'implantation':
        return new StageImplantation(mats);
      case 'week3_gastrulation':
        return new StageWeek3Gastrulation(mats);
      case 'week4_heartbeat':
        return new StageWeek4Heartbeat(mats);
      case 'week5_limb_buds':
        return new StageWeek5LimbBuds(mats);
      case 'week6_differentiation':
        return new StageWeek6Differentiation(mats);
      case 'week7_blueberry':
        return new StageWeek7Blueberry(mats);
      case 'week12_fetal':
        return new StageWeek12Fetal(mats);
      case 'week20_quickening':
        return new StageWeek20Quickening(mats);
      case 'week32_vertex':
        return new StageWeek32Vertex(mats);
      case 'delivery_stage1':
        return new StageDeliveryDilation(mats);
      case 'delivery_stage2':
        return new StageDeliveryBirth(mats);
      case 'delivery_stage3':
        return new StageDeliveryPlacenta(mats);
      default:
        console.warn(`Unknown stageId: ${stageId}`);
        return new StageOvulation(mats);
    }
  }

  bindGlobalControls() {
    // Audio Mute/Unmute
    const audioBtn = document.getElementById('audio-toggle-btn');
    if (audioBtn) {
      audioBtn.addEventListener('click', () => {
        const isUnmuted = this.soundEngine.toggleMute();
        audioBtn.classList.toggle('active', isUnmuted);
        audioBtn.title = isUnmuted ? "Mute Scientific Soundscape" : "Unmute Soundscape & Heartbeat";
      });
    }

    // Perspective modes (Macro, Wide, Orbit)
    const btnMacro = document.getElementById('cam-btn-macro');
    if (btnMacro) {
      btnMacro.addEventListener('click', () => {
        this.soundEngine.playClick();
        this.sceneManager.cameraController.setPerspectiveMode('macro');
      });
    }

    const btnWide = document.getElementById('cam-btn-wide');
    if (btnWide) {
      btnWide.addEventListener('click', () => {
        this.soundEngine.playClick();
        this.sceneManager.cameraController.setPerspectiveMode('wide');
      });
    }

    const btnOrbit = document.getElementById('cam-btn-orbit');
    if (btnOrbit) {
      btnOrbit.addEventListener('click', () => {
        this.soundEngine.playClick();
        const active = this.sceneManager.cameraController.setPerspectiveMode('orbit');
        btnOrbit.classList.toggle('active', active);
      });
    }

    // Reset Camera
    const btnReset = document.getElementById('cam-btn-reset');
    if (btnReset) {
      btnReset.addEventListener('click', () => {
        this.soundEngine.playClick();
        if (this.currentStage) {
          this.sceneManager.cameraController.transitionTo(
            this.getAdaptedCameraConfig(this.currentStage.camera),
            1.0
          );
        }
      });
    }

    // Toggle 3D Floating Labels (Pins)
    const pinsBtn = document.getElementById('pins-toggle-btn');
    if (pinsBtn) {
      pinsBtn.addEventListener('click', () => {
        this.soundEngine.playClick();
        this.setPinsVisible(!this.pinsVisible);
      });
    }

    // Hide UI / Immersive Mode controls (for mobile / distraction-free 3D performance)
    const uiHideBtn = document.getElementById('ui-hide-btn');
    const uiShowBtn = document.getElementById('ui-show-btn');
    const immersivePrevBtn = document.getElementById('immersive-prev-btn');
    const immersiveNextBtn = document.getElementById('immersive-next-btn');

    if (uiHideBtn) {
      uiHideBtn.addEventListener('click', () => {
        this.soundEngine.playClick();
        this.setUIHidden(true);
      });
    }
    if (uiShowBtn) {
      uiShowBtn.addEventListener('click', () => {
        this.soundEngine.playClick();
        this.setUIHidden(false);
      });
    }
    if (immersivePrevBtn) {
      immersivePrevBtn.addEventListener('click', () => {
        this.timeline.stepPrev();
      });
    }
    if (immersiveNextBtn) {
      immersiveNextBtn.addEventListener('click', () => {
        this.timeline.stepNext();
      });
    }

    // Keyboard shortcut: Press H to toggle Hide UI / Immersive Mode, Left/Right arrows to step stages
    window.addEventListener('keydown', (e) => {
      if (e.target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return;
      if (e.key === 'h' || e.key === 'H') {
        this.setUIHidden(!this.uiHidden);
      } else if (e.key === 'ArrowRight') {
        this.timeline.stepNext();
      } else if (e.key === 'ArrowLeft') {
        this.timeline.stepPrev();
      }
    });

    // Replay current stage phase animation
    const btnReplay = document.getElementById('phase-replay-btn');
    if (btnReplay) {
      btnReplay.addEventListener('click', () => {
        this.soundEngine.playClick();
        this.sceneManager.replayStage();
      });
    }

    // Fullscreen toggle
    const btnFullscreen = document.getElementById('fullscreen-toggle-btn');
    if (btnFullscreen) {
      btnFullscreen.addEventListener('click', () => {
        if (!document.fullscreenElement) {
          document.documentElement.requestFullscreen().catch(() => {});
        } else {
          document.exitFullscreen().catch(() => {});
        }
      });
    }

    // Help Modal
    const helpBtn = document.getElementById('help-toggle-btn');
    const modal = document.getElementById('guide-modal');
    const modalClose = document.getElementById('modal-close-btn');

    if (helpBtn && modal) {
      helpBtn.addEventListener('click', () => {
        this.soundEngine.playClick();
        modal.classList.add('open');
      });
    }
    if (modalClose && modal) {
      modalClose.addEventListener('click', () => {
        modal.classList.remove('open');
      });
    }
    if (modal) {
      modal.addEventListener('click', (e) => {
        if (e.target === modal) modal.classList.remove('open');
      });
    }

    // Audio Visualizer Canvas
    this.visCanvas = document.getElementById('audio-visualizer-canvas');
    if (this.visCanvas) {
      this.visCtx = this.visCanvas.getContext('2d');
    }
  }

  drawAudioVisualizer() {
    if (!this.visCanvas || !this.visCtx || !this.soundEngine) return;
    const data = this.soundEngine.getVisualizerData();
    const ctx = this.visCtx;
    const w = this.visCanvas.width;
    const h = this.visCanvas.height;

    ctx.clearRect(0, 0, w, h);
    if (!data || this.soundEngine.isMuted) {
      // Draw flat idle pulse
      ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
      ctx.fillRect(0, h * 0.45, w, 2);
      return;
    }

    const barWidth = 4;
    const barCount = 6;
    for (let i = 0; i < barCount; i++) {
      const val = data[i * 2] / 255;
      const barH = Math.max(3, val * h);
      ctx.fillStyle = i % 2 === 0 ? '#00f0ff' : '#ff2a70';
      ctx.fillRect(i * (barWidth + 2), h - barH, barWidth, barH);
    }
  }
}

// Bootstrap when DOM ready
window.addEventListener('DOMContentLoaded', () => {
  new App();

  // Register offline-capable PWA Service Worker on secure origins / localhost
  if ('serviceWorker' in navigator && (window.isSecureContext || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
    navigator.serviceWorker.register('./sw.js').catch((err) => {
      console.warn('Service worker registration skipped:', err.message);
    });
  }
});
