/**
 * THE GENESIS OF LIFE — Scene Manager
 * Three.js scene setup, PMREM studio environment lighting, floating bio-particulates,
 * per-stage phase clock, speed scaling, and render loop.
 */

import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { CameraController } from './camera-controller.js';
import { MaterialLibrary } from './materials.js';

export class SceneManager {
  constructor(canvasContainer) {
    this.container = canvasContainer;
    this.width = this.container.clientWidth || window.innerWidth;
    this.height = this.container.clientHeight || window.innerHeight;

    // Core Three.js instances
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#040712');
    this.scene.fog = new THREE.FogExp2('#040712', 0.011);

    this.camera = new THREE.PerspectiveCamera(45, this.width / this.height, 0.1, 200);
    this.camera.position.set(0, 3, 22);

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isLowPowerMobile(),
      powerPreference: 'high-performance',
      alpha: false
    });
    this.renderer.setSize(this.width, this.height);
    this.updatePixelRatio();
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.18;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.container.appendChild(this.renderer.domElement);

    // Subtle studio PMREM environment for clearcoat, iridescence & organic sheen
    try {
      const pmremGenerator = new THREE.PMREMGenerator(this.renderer);
      this.envRT = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
      this.scene.environment = this.envRT.texture;
      this.scene.environmentIntensity = 0.45;
      pmremGenerator.dispose();
    } catch (e) {
      // Fallback gracefully if headless WebGL lacks PMREM extension
      console.warn('PMREM environment skipped:', e.message);
    }

    // Camera controller & Material library
    this.cameraController = new CameraController(this.camera, this.renderer.domElement);
    this.materials = new MaterialLibrary();

    // Respect user reduced-motion preference on startup
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      this.cameraController.autoOrbit = false;
    }

    // Stage groups container
    this.stageGroup = new THREE.Group();
    this.scene.add(this.stageGroup);

    // Setup lighting & atmospheric effects
    this.setupLighting();
    this.setupAtmosphericParticles();

    // Animation & render loop state
    this.clock = new THREE.Clock();
    this.activeStage = null;
    this.stageTime = 0;
    this.timeScale = 1.0;
    this.isPaused = false;
    this.onAnnotationUpdate = null;
    this.onPhaseUpdate = null;

    // Handle resize
    window.addEventListener('resize', this.onWindowResize.bind(this));

    // Start loop
    this.animate = this.animate.bind(this);
    requestAnimationFrame(this.animate);
  }

  setupLighting() {
    // 1. Hemisphere biological fill (cool sky, warm organic under-bounce)
    const hemiLight = new THREE.HemisphereLight('#bae6fd', '#4c0519', 1.1);
    this.scene.add(hemiLight);

    // 2. Primary directional key light (crisp microscopy white-cyan)
    const keyLight = new THREE.DirectionalLight('#f0f9ff', 2.2);
    keyLight.position.set(12, 18, 16);
    this.scene.add(keyLight);

    // 3. Warm rose rim backlight for translucent embryonic silhouettes
    const rimLight = new THREE.DirectionalLight('#fb7185', 1.9);
    rimLight.position.set(-14, -6, -12);
    this.scene.add(rimLight);

    // 4. Cool lateral accent rim
    const sideLight = new THREE.DirectionalLight('#38bdf8', 1.1);
    sideLight.position.set(-12, 10, 10);
    this.scene.add(sideLight);

    // 5. Center dynamic point light
    this.corePointLight = new THREE.PointLight('#38bdf8', 1.6, 38, 1.4);
    this.corePointLight.position.set(0, 1, 6);
    this.scene.add(this.corePointLight);
  }

  isCompactViewport() {
    return (
      typeof window !== 'undefined' &&
      (window.innerWidth <= 900 ||
        (window.matchMedia && window.matchMedia('(pointer: coarse)').matches))
    );
  }

  isLowPowerMobile() {
    return (
      this.isCompactViewport() &&
      typeof navigator !== 'undefined' &&
      navigator.hardwareConcurrency &&
      navigator.hardwareConcurrency <= 4
    );
  }

  updatePixelRatio() {
    const dpr = window.devicePixelRatio || 1;
    const cap = this.isLowPowerMobile() ? 1.25 : this.isCompactViewport() ? 1.5 : 2;
    this.renderer.setPixelRatio(Math.min(dpr, cap));
  }

  setupAtmosphericParticles() {
    const count = this.isCompactViewport() ? 130 : 320;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 52;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 34;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 44 - 6;
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    const material = new THREE.PointsMaterial({
      color: new THREE.Color('#38bdf8'),
      size: 0.14,
      transparent: true,
      opacity: 0.32,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });

    this.particles = new THREE.Points(geometry, material);
    this.scene.add(this.particles);
  }

  setTimeScale(scale) {
    this.timeScale = Math.max(0.25, Math.min(4.0, scale || 1.0));
  }

  replayStage() {
    this.stageTime = 0;
    if (this.activeStage && typeof this.activeStage.reset === 'function') {
      this.activeStage.reset();
    }
  }

  /**
   * Sets the active 3D stage object without disposing cached stage geometries.
   */
  setStage(stageInstance, cameraConfig) {
    while (this.stageGroup.children.length > 0) {
      this.stageGroup.remove(this.stageGroup.children[0]);
    }

    this.activeStage = stageInstance;
    this.stageTime = 0;

    if (this.activeStage && typeof this.activeStage.reset === 'function') {
      this.activeStage.reset();
    }

    if (this.activeStage && this.activeStage.rootObject) {
      this.stageGroup.add(this.activeStage.rootObject);
    }

    if (cameraConfig) {
      this.cameraController.transitionTo(cameraConfig, 1.15);
    }
  }

  onWindowResize() {
    this.width = this.container.clientWidth || window.innerWidth;
    this.height = this.container.clientHeight || window.innerHeight;

    this.camera.aspect = this.width / this.height;
    this.camera.updateProjectionMatrix();

    this.updatePixelRatio();
    this.renderer.setSize(this.width, this.height);
  }

  animate() {
    requestAnimationFrame(this.animate);

    const rawDelta = Math.min(this.clock.getDelta(), 0.1);
    const scaledDelta = rawDelta * this.timeScale;
    const elapsedTime = this.clock.getElapsedTime();
    this.stageTime += scaledDelta;

    // Update camera transitions & orbit
    this.cameraController.update(rawDelta);

    // Gently drift atmospheric bio-particles
    if (this.particles) {
      this.particles.rotation.y = elapsedTime * 0.015;
      this.particles.rotation.x = Math.sin(elapsedTime * 0.012) * 0.04;
    }

    // Animate current active stage using per-stage clock
    if (this.activeStage && typeof this.activeStage.update === 'function') {
      this.activeStage.update(scaledDelta, this.stageTime, elapsedTime);
    }

    // Update live stage sub-phase HUD if stage exposes getPhaseInfo
    if (this.onPhaseUpdate && this.activeStage && typeof this.activeStage.getPhaseInfo === 'function') {
      this.onPhaseUpdate(this.activeStage.getPhaseInfo(this.stageTime));
    }

    // Notify annotation update callback to sync HTML pins with 3D projection
    if (this.onAnnotationUpdate) {
      this.onAnnotationUpdate();
    }

    // Render Three.js frame
    this.renderer.render(this.scene, this.camera);
  }
}
