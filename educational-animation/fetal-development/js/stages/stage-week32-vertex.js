/**
 * ADVANCED STAGE 15: Week 32 — Third Trimester & Cephalic Presentation (Head-Down Turn)
 * ~42 cm length, ~1.8 kg, ~140 BPM:
 * - Translucent coronal cutaway gravid uterus showing snug third-trimester fit
 * - Plump third-trimester fetus smoothly rotating from breech/oblique into
 *   head-down Vertex (Cephalic) Presentation toward the pelvic inlet!
 * - Rapid cerebral sulci/gyri maturation & lung surfactant readiness
 */

import * as THREE from 'three';
import {
  createTaperedTubeGeometry,
  createOrganicSphereGeometry,
  CurveFlowSystem,
  smoothstep,
  easeInOutCubic,
  phaseT
} from '../scene/geometry-utils.js';
import { createSculptedFetus } from '../scene/fetus-builder.js';

export class StageWeek32Vertex {
  constructor(materials) {
    this.materials = materials;
    this.rootObject = new THREE.Group();
    this.cycleDuration = 14.0;
    this.umbilicalFlows = [];

    this.buildScene();
  }

  getPhaseInfo(stageTime) {
    const t = stageTime % this.cycleDuration;
    if (t < 4.0) {
      return {
        step: 1,
        total: 3,
        label: 'Week 32 Third Trimester: Rapid Subcutaneous Fat Gain, Brain Folding & Lung Surfactant',
        cycleProgress: t / this.cycleDuration
      };
    } else if (t < 9.5) {
      return {
        step: 2,
        total: 3,
        label: 'Cephalic Version: Fetus Turns Head-Down Into Optimal Vertex Presentation',
        cycleProgress: t / this.cycleDuration
      };
    } else {
      return {
        step: 3,
        total: 3,
        label: 'Vertex Positioning: Chin Flexed, Arms & Knees Tucked Snugly Toward the Pelvic Inlet',
        cycleProgress: t / this.cycleDuration
      };
    }
  }

  buildScene() {
    // 1. Gravid Third-Trimester Uterus Coronal Cutaway (Pear-Ovoid + Closed Thick Cervix at Bottom)
    const uPts = [];
    for (let i = 0; i <= 36; i++) {
      const u = i / 36;
      const y = THREE.MathUtils.lerp(-5.8, 5.4, u);
      let r;
      if (u < 0.14) {
        r = 1.05; // Closed thick cervix
      } else if (u < 0.88) {
        const bodyU = (u - 0.14) / 0.74;
        r = 1.05 + Math.sin(bodyU * Math.PI * 0.85) * 4.35;
      } else {
        const capU = (u - 0.88) / 0.12;
        r = 3.05 * Math.cos(capU * Math.PI * 0.48);
      }
      uPts.push(new THREE.Vector2(Math.max(0.05, r), y));
    }
    const uterusGeo = new THREE.LatheGeometry(uPts, 38, Math.PI * 0.42, Math.PI * 1.16);
    uterusGeo.scale(1.0, 1.0, 0.82);
    const uterusMat = this.materials.get('endometriumWall').clone();
    uterusMat.transparent = true;
    uterusMat.opacity = 0.52;
    this.rootObject.add(new THREE.Mesh(uterusGeo, uterusMat));

    // Inner Amniotic Sac shimmer
    const sacGeo = new THREE.SphereGeometry(4.65, 36, 28);
    sacGeo.scale(1.02, 1.08, 0.85);
    const sacMesh = new THREE.Mesh(sacGeo, this.materials.get('amnioticSac'));
    sacMesh.position.set(0, 0.4, 0);
    this.rootObject.add(sacMesh);

    // 2. Fundal Discoid Placenta anchored high on upper left uterine wall
    const placenta = new THREE.Group();
    placenta.position.set(-2.9, 3.3, -0.8);
    placenta.lookAt(0, -1, 0);
    const pGeo = createOrganicSphereGeometry(2.35, 24, 18, (nx, ny) => Math.sin(nx * 5 + ny * 5) * 0.06);
    pGeo.scale(1.0, 1.1, 0.35);
    placenta.add(new THREE.Mesh(pGeo, this.materials.get('chorionicVilli')));
    this.rootObject.add(placenta);

    // 3. Plump Third-Trimester Fetus (rotates smoothly from upright breech → head-down vertex!)
    this.fetusPivot = new THREE.Group();
    this.fetusPivot.position.set(0.05, 0.15, 0.15);

    this.fetus = createSculptedFetus(this.materials, {
      week: 32,
      translucent: false,
      showHeart: true,
      showLungs: true,
      skinColor: '#f6bfb4',
      scale: 1.48
    });
    // Snug flexed fetal posture (knees drawn up, arms folded gently across chest)
    this.fetus.armRight.shoulder.rotation.z = 0.42;
    this.fetus.armRight.elbow.rotation.z = 0.55;
    this.fetus.armLeft.shoulder.rotation.z = 0.42;
    this.fetus.armLeft.elbow.rotation.z = 0.55;
    this.fetus.legRight.hip.rotation.z = 0.52;
    this.fetus.legRight.knee.rotation.z = -0.68;
    this.fetus.legLeft.hip.rotation.z = 0.52;
    this.fetus.legLeft.knee.rotation.z = -0.68;

    this.fetusPivot.add(this.fetus.root);
    this.rootObject.add(this.fetusPivot);

    // 4. Curved Umbilical Cord linking placenta to fetus
    const cordCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-2.65, 3.05, -0.55),
      new THREE.Vector3(-1.45, 1.55, 1.35),
      new THREE.Vector3(0.45, 0.35, 1.15),
      new THREE.Vector3(0.25, -0.35, 0.55)
    ]);
    this.rootObject.add(
      new THREE.Mesh(
        createTaperedTubeGeometry(cordCurve, 32, 12, () => 0.25),
        this.materials.get('umbilicalCord')
      )
    );
    const flow = new CurveFlowSystem(cordCurve, 30, { color: '#ff3b6b', size: 0.15, speed: 0.32, jitter: 0.04 });
    this.rootObject.add(flow.points);
    this.umbilicalFlows.push(flow);
  }

  update(delta, stageTime, elapsed) {
    const t = stageTime % this.cycleDuration;

    // 1. Smooth Cephalic Turn (Phase 2: rotates from oblique/upright 0.35 rad → head-down PI - 0.12 rad!)
    const turnT = easeInOutCubic(phaseT(t, 3.8, 9.6));
    this.fetusPivot.rotation.z = THREE.MathUtils.lerp(0.25, Math.PI - 0.12, turnT);
    this.fetusPivot.position.y = THREE.MathUtils.lerp(0.35, -0.15, turnT) + Math.sin(elapsed * 0.9) * 0.1;

    // Chin flexes snugly toward chest once in head-down vertex presentation
    const chinFlex = smoothstep(7.5, 11.0, t);
    this.fetus.neckPivot.rotation.z = -0.15 - chinFlex * 0.28;

    // Gentle fetal breathing practice movements (subtle rhythmic chest/lung swell!)
    const breath = 1.0 + Math.sin(elapsed * 2.2) * 0.06;
    this.fetus.lungs.forEach((l) => {
      l.scale.set(0.85 * breath, 1.35 * breath, 0.72 * breath);
    });

    // Subtle snug limb wiggles
    this.fetus.legRight.knee.rotation.z = -0.68 + Math.sin(elapsed * 2.0) * 0.12;
    this.fetus.armRight.elbow.rotation.z = 0.55 + Math.cos(elapsed * 1.7) * 0.1;

    // 2. 140 BPM Heartbeat (2.33 Hz)
    const omega = (140 / 60) * Math.PI * 2;
    let peak = 0;
    this.fetus.heartChambers.forEach((ch) => {
      const d = ch.userData;
      const raw = Math.sin(elapsed * omega - d.lag);
      const sys = raw > 0 ? Math.pow(raw, 2) * 0.2 : -0.04;
      if (sys > peak) peak = sys;
      ch.scale.set(d.sx * (1 + sys), d.sy * (1 + sys), d.sz * (1 + sys));
    });

    this.umbilicalFlows.forEach((f) => f.update(delta, elapsed, 0.75 + peak * 2.2));
  }
}
