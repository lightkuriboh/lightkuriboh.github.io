/**
 * ADVANCED STAGE 14: Week 20 — Mid-Pregnancy, Anatomy Scan & Quickening
 * ~25 cm crown-to-heel (~16 cm CRL), ~150 BPM:
 * - Sculpted second-trimester fetus with protective vernix glow & proportional limbs
 * - Generous amniotic fluid volume permitting vigorous kicks ("quickening") & stretching
 * - Developing auditory response (subtle acoustic ripple cues toward bilateral ears)
 * - Active 4-chamber heart & thriving placental umbilical perfusion
 */

import * as THREE from 'three';
import {
  createTaperedTubeGeometry,
  createOrganicSphereGeometry,
  CurveFlowSystem,
  smoothstep
} from '../scene/geometry-utils.js';
import { createSculptedFetus } from '../scene/fetus-builder.js';

export class StageWeek20Quickening {
  constructor(materials) {
    this.materials = materials;
    this.rootObject = new THREE.Group();
    this.cycleDuration = 13.0;
    this.umbilicalFlows = [];
    this.soundRings = [];

    this.buildScene();
  }

  getPhaseInfo(stageTime) {
    const t = stageTime % this.cycleDuration;
    if (t < 4.4) {
      return {
        step: 1,
        total: 3,
        label: 'Week 20 Mid-Pregnancy: Proportional Limbs, Vernix Caseosa & 4-Chamber Heart (~150 BPM)',
        cycleProgress: t / this.cycleDuration
      };
    } else if (t < 8.8) {
      return {
        step: 2,
        total: 3,
        label: 'Quickening: Vigorous Fetal Kicks, Stretches & Somersaults Felt by the Mother',
        cycleProgress: t / this.cycleDuration
      };
    } else {
      return {
        step: 3,
        total: 3,
        label: 'Sensory Awakening: Inner Ear Ossicles Mature — Fetus Hears Maternal Heartbeat & Voice',
        cycleProgress: t / this.cycleDuration
      };
    }
  }

  buildScene() {
    // 1. Cutaway Translucent Uterine Wall & Spacious Amniotic Cavity
    const uterusPts = [];
    for (let i = 0; i <= 28; i++) {
      const u = i / 28;
      const y = THREE.MathUtils.lerp(-5.6, 5.6, u);
      const r = Math.sin(u * Math.PI) * 5.65;
      uterusPts.push(new THREE.Vector2(Math.max(0.05, r), y));
    }
    const uterusGeo = new THREE.LatheGeometry(uterusPts, 36, Math.PI * 0.45, Math.PI * 1.1);
    uterusGeo.scale(1.04, 1.0, 0.85);
    const uterusMat = this.materials.get('endometriumWall').clone();
    uterusMat.transparent = true;
    uterusMat.opacity = 0.38;
    uterusMat.depthWrite = false;
    this.rootObject.add(new THREE.Mesh(uterusGeo, uterusMat));

    const sacGeo = new THREE.SphereGeometry(5.15, 38, 30);
    sacGeo.scale(1.04, 1.08, 0.95);
    this.amnioticSac = new THREE.Mesh(sacGeo, this.materials.get('amnioticSac'));
    this.rootObject.add(this.amnioticSac);

    // 2. Sculpted Week-20 Fetus
    this.fetus = createSculptedFetus(this.materials, {
      week: 20,
      translucent: false,
      showHeart: true,
      skinColor: '#f9c7bd',
      scale: 1.38
    });
    this.fetus.root.position.set(0.15, 0.15, 0.1);
    this.fetus.root.rotation.z = -0.18;
    this.rootObject.add(this.fetus.root);

    // 3. Soft Acoustic Wave Rings illustrating auditory onset in Phase 3
    for (let i = 0; i < 3; i++) {
      const rGeo = new THREE.RingGeometry(0.65, 0.74, 36);
      const rMat = new THREE.MeshBasicMaterial({
        color: '#38bdf8',
        transparent: true,
        opacity: 0,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      const ring = new THREE.Mesh(rGeo, rMat);
      ring.position.set(0.35, 3.1, 1.4);
      this.rootObject.add(ring);
      this.soundRings.push({ mesh: ring, mat: rMat, offset: i / 3 });
    }

    // 4. Posterior Discoid Placenta & Umbilical Cord
    const placenta = new THREE.Group();
    placenta.position.set(-4.05, 0.8, -1.2);
    placenta.lookAt(0, 0, 0);
    const pGeo = createOrganicSphereGeometry(2.45, 24, 20, (nx, ny) => Math.sin(nx * 5 + ny * 5) * 0.06);
    pGeo.scale(1.0, 1.15, 0.36);
    placenta.add(new THREE.Mesh(pGeo, this.materials.get('chorionicVilli')));
    this.rootObject.add(placenta);

    const cordSpine = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.68, -0.78, 0.18),
      new THREE.Vector3(-0.35, -1.45, 1.25),
      new THREE.Vector3(-2.25, -0.65, 0.45),
      new THREE.Vector3(-3.8, 0.65, -0.95)
    ]);
    this.rootObject.add(
      new THREE.Mesh(
        createTaperedTubeGeometry(cordSpine, 36, 12, () => 0.28),
        this.materials.get('umbilicalCord')
      )
    );
    const flow = new CurveFlowSystem(cordSpine, 34, { color: '#ff3b6b', size: 0.15, speed: 0.36, jitter: 0.05 });
    this.rootObject.add(flow.points);
    this.umbilicalFlows.push(flow);
  }

  update(delta, stageTime, elapsed) {
    const t = stageTime % this.cycleDuration;

    // 1. 150 BPM Heartbeat (2.5 Hz)
    const omega = (150 / 60) * Math.PI * 2;
    let peak = 0;
    this.fetus.heartChambers.forEach((ch) => {
      const d = ch.userData;
      const raw = Math.sin(elapsed * omega - d.lag);
      const sys = raw > 0 ? Math.pow(raw, 2) * 0.22 : -0.04;
      if (sys > peak) peak = sys;
      ch.scale.set(d.sx * (1 + sys), d.sy * (1 + sys), d.sz * (1 + sys));
    });

    // 2. Vigorous Quickening Kicks & Stretching in Phase 2
    const kickPower = 0.45 + smoothstep(4.0, 5.4, t) * (1 - smoothstep(8.4, 9.6, t)) * 1.1;
    const kickWave = Math.sin(elapsed * 2.8);
    this.fetus.legRight.hip.rotation.z = -0.1 + kickWave * 0.48 * kickPower;
    this.fetus.legRight.knee.rotation.z = -0.25 - Math.max(0, kickWave) * 0.55 * kickPower;
    this.fetus.legLeft.hip.rotation.z = -0.15 - kickWave * 0.42 * kickPower;
    this.fetus.legLeft.knee.rotation.z = -0.3 + Math.min(0, kickWave) * 0.48 * kickPower;

    this.fetus.armRight.shoulder.rotation.z = 0.2 + Math.sin(elapsed * 2.0) * 0.3 * kickPower;
    this.fetus.armLeft.shoulder.rotation.z = 0.15 + Math.cos(elapsed * 1.7) * 0.28 * kickPower;
    this.fetus.neckPivot.rotation.z = -0.12 + Math.sin(elapsed * 1.2) * 0.12;

    // Buoyant gentle somersault sway inside roomy amniotic cavity
    this.fetus.root.position.y = 0.15 + Math.sin(elapsed * 0.9) * 0.24;
    this.fetus.root.rotation.z = -0.18 + Math.sin(elapsed * 0.6) * 0.14;
    this.fetus.root.rotation.y = Math.sin(elapsed * 0.38) * 0.22;

    // 3. Acoustic sensory wave ripples in Phase 3
    const hearT = smoothstep(8.5, 9.8, t);
    this.soundRings.forEach((r) => {
      const cycle = (elapsed * 0.65 + r.offset) % 1;
      r.mesh.scale.setScalar(0.5 + cycle * 2.8);
      r.mat.opacity = hearT * Math.sin(cycle * Math.PI) * 0.65;
    });

    this.umbilicalFlows.forEach((f) => f.update(delta, elapsed, 0.8 + peak * 2.5));
  }
}
