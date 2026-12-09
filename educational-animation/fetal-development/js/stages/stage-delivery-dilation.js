/**
 * ADVANCED STAGE 16: Week 40 — Labor Stage 1: Cervical Effacement & Dilation (0 → 10 cm)
 * Clean medical coronal cutaway of the full-term gravid uterus:
 * 1. Rhythmic fundal myometrial contraction waves sweep downward from the fundus.
 * 2. Cervical neck effaces (thins & shortens 0% → 100%) and dilates smoothly from 0 cm → 10 cm,
 *    highlighted by a dynamic luminous dilation gauge ring.
 * 3. Fetal vertex engages deeper into the pelvic inlet as amniotic forebag parts.
 */

import * as THREE from 'three';
import {
  createTaperedTubeGeometry,
  createOrganicSphereGeometry,
  createClinicalBannerSprite,
  smoothstep,
  easeInOutCubic,
  phaseT
} from '../scene/geometry-utils.js';
import { createSculptedFetus } from '../scene/fetus-builder.js';

export class StageDeliveryDilation {
  constructor(materials) {
    this.materials = materials;
    this.rootObject = new THREE.Group();
    this.cycleDuration = 14.5;

    this.contractionRings = [];
    this.buildScene();
  }

  getPhaseInfo(stageTime) {
    const t = stageTime % this.cycleDuration;
    const cm = Math.round(easeInOutCubic(phaseT(t, 2.0, 11.5)) * 10);
    if (t < 4.5) {
      return {
        step: 1,
        total: 3,
        label: `Latent Phase (${cm} cm): Rhythmic Fundal Contraction Waves Begin Cervical Effacement`,
        cycleProgress: t / this.cycleDuration
      };
    } else if (t < 10.2) {
      return {
        step: 2,
        total: 3,
        label: `Active Labor (${cm} cm): Cervix Thins (100% Effaced) & Dilates Toward 10 cm`,
        cycleProgress: t / this.cycleDuration
      };
    } else {
      return {
        step: 3,
        total: 3,
        label: `Transition Complete (${cm} cm): Full 10 cm Dilation — Fetal Vertex Engages Pelvic Inlet`,
        cycleProgress: t / this.cycleDuration
      };
    }
  }

  buildUterusLathe(dilationFactor) {
    // Smoothly morphs the lower cervical collar from narrow closed canal (r=0.45) to fully dilated 10 cm (r=2.15)!
    const pts = [];
    const cervixR = THREE.MathUtils.lerp(0.48, 2.15, dilationFactor);
    const cervixTopY = THREE.MathUtils.lerp(-3.2, -3.95, dilationFactor); // Effacement shortens cervical canal!

    for (let i = 0; i <= 34; i++) {
      const u = i / 34;
      const y = THREE.MathUtils.lerp(-5.4, 5.4, u);
      let r;
      if (y < cervixTopY) {
        // Dilating cervical ring & upper birth canal
        const k = (y - -5.4) / Math.max(0.01, cervixTopY - -5.4);
        r = THREE.MathUtils.lerp(1.45, cervixR, k * (1 - dilationFactor * 0.45));
      } else if (y < 3.6) {
        const bodyU = (y - cervixTopY) / (3.6 - cervixTopY);
        const expand = Math.sin(bodyU * Math.PI * 0.82);
        r = THREE.MathUtils.lerp(cervixR, 4.95, Math.pow(expand, 0.72));
      } else {
        const capU = (y - 3.6) / 1.8;
        r = 3.95 * Math.cos(capU * Math.PI * 0.49);
      }
      pts.push(new THREE.Vector2(Math.max(0.05, r), y));
    }
    const geo = new THREE.LatheGeometry(pts, 38, Math.PI * 0.42, Math.PI * 1.16);
    geo.scale(1.0, 1.0, 0.82);
    return geo;
  }

  buildScene() {
    // 1. Dynamic Morphing Gravid Uterus Cutaway (we swap geometry cleanly across key dilation levels or scale collar)
    this.uterusMat = this.materials.get('endometriumWall').clone();
    this.uterusMat.transparent = true;
    this.uterusMat.opacity = 0.56;
    this.uterusMesh = new THREE.Mesh(this.buildUterusLathe(0), this.uterusMat);
    this.rootObject.add(this.uterusMesh);

    // Pre-build 24 smooth dilation morph steps so update() has zero per-frame geometry allocation!
    this.uterusMorphGeos = [];
    for (let s = 0; s <= 24; s++) {
      this.uterusMorphGeos.push(this.buildUterusLathe(s / 24));
    }

    // 2. Subtle Translucent Pelvic Brim Reference Ring (Clinical Obstetric Landmark)
    const pelvisGeo = new THREE.TorusGeometry(2.55, 0.14, 12, 40);
    pelvisGeo.rotateX(Math.PI * 0.48);
    const pelvisMat = new THREE.MeshPhysicalMaterial({
      color: '#e2e8f0',
      emissive: '#475569',
      emissiveIntensity: 0.25,
      transparent: true,
      opacity: 0.45
    });
    const pelvisRing = new THREE.Mesh(pelvisGeo, pelvisMat);
    pelvisRing.position.set(0, -3.9, 0);
    this.rootObject.add(pelvisRing);

    // 3. Glowing Cyan Cervical Dilation Gauge Ring (expands from 0 cm → 10 cm!)
    const gaugeGeo = new THREE.TorusGeometry(1.0, 0.08, 12, 40);
    gaugeGeo.rotateX(Math.PI * 0.5);
    this.gaugeMat = new THREE.MeshBasicMaterial({
      color: '#00f0ff',
      transparent: true,
      opacity: 0.9
    });
    this.dilationRing = new THREE.Mesh(gaugeGeo, this.gaugeMat);
    this.dilationRing.position.set(0, -3.55, 0.15);
    this.rootObject.add(this.dilationRing);

    // 4. Fundal Myometrial Contraction Wave Rings (sweeping top-to-bottom!)
    for (let i = 0; i < 3; i++) {
      const wGeo = new THREE.TorusGeometry(3.8, 0.09, 10, 48, Math.PI * 1.15);
      wGeo.rotateX(Math.PI * 0.5);
      wGeo.rotateY(Math.PI * 0.92);
      const wMat = new THREE.MeshBasicMaterial({
        color: '#ff2a70',
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      const ring = new THREE.Mesh(wGeo, wMat);
      this.rootObject.add(ring);
      this.contractionRings.push({ mesh: ring, mat: wMat, offset: i / 3 });
    }

    // 5. Fundal Discoid Placenta
    const placenta = new THREE.Group();
    placenta.position.set(-2.35, 3.65, -0.75);
    placenta.lookAt(0, -1, 0);
    const pGeo = createOrganicSphereGeometry(2.25, 22, 18);
    pGeo.scale(1.0, 1.05, 0.34);
    placenta.add(new THREE.Mesh(pGeo, this.materials.get('chorionicVilli')));
    this.rootObject.add(placenta);

    // 6. Full-Term Week-40 Fetus in Head-Down Vertex Presentation
    this.fetusGroup = new THREE.Group();
    this.fetus = createSculptedFetus(this.materials, {
      week: 40,
      translucent: false,
      showHeart: true,
      skinColor: '#f5bdb2',
      scale: 1.52
    });
    // Head-down vertex posture with tucked chin & flexed limbs
    this.fetus.root.rotation.z = Math.PI - 0.06;
    this.fetus.neckPivot.rotation.z = -0.35;
    this.fetus.armRight.shoulder.rotation.z = 0.45;
    this.fetus.armRight.elbow.rotation.z = 0.62;
    this.fetus.armLeft.shoulder.rotation.z = 0.45;
    this.fetus.armLeft.elbow.rotation.z = 0.62;
    this.fetus.legRight.hip.rotation.z = 0.58;
    this.fetus.legRight.knee.rotation.z = -0.78;
    this.fetus.legLeft.hip.rotation.z = 0.58;
    this.fetus.legLeft.knee.rotation.z = -0.78;

    this.fetusGroup.add(this.fetus.root);
    this.rootObject.add(this.fetusGroup);

    // Bulging translucent amniotic forebag ahead of fetal vertex
    const forebagGeo = new THREE.SphereGeometry(1.15, 22, 18);
    this.forebagMat = this.materials.get('amnioticSac').clone();
    this.forebagMat.opacity = 0.34;
    this.forebag = new THREE.Mesh(forebagGeo, this.forebagMat);
    this.forebag.position.set(0, -3.85, 0.1);
    this.rootObject.add(this.forebag);

    // Clean clinical indicator card for dilation stage
    this.banner = createClinicalBannerSprite(
      'STAGE 1 LABOR: DILATION',
      'Cervical Effacement (0–100%) & Opening (0 → 10 cm)',
      {
        accentColor: '#ff2a70',
        borderColor: 'rgba(255, 42, 112, 0.55)',
        worldWidth: 5.2,
        width: 880,
        height: 190
      }
    );
    this.banner.position.set(0, 6.25, 0);
    this.rootObject.add(this.banner);
  }

  update(delta, stageTime, elapsed) {
    const t = stageTime % this.cycleDuration;

    // 1. Progressive Cervical Effacement & Dilation (0 → 10 cm)
    const dilT = easeInOutCubic(phaseT(t, 1.8, 11.8));
    const stepIdx = Math.min(24, Math.max(0, Math.round(dilT * 24)));
    if (this.uterusMesh.geometry !== this.uterusMorphGeos[stepIdx]) {
      this.uterusMesh.geometry = this.uterusMorphGeos[stepIdx];
    }

    // Dilation Gauge Ring expands cleanly matching the exact cervical radius!
    const ringR = THREE.MathUtils.lerp(0.55, 2.15, dilT);
    this.dilationRing.scale.set(ringR, ringR, ringR);
    this.dilationRing.position.y = THREE.MathUtils.lerp(-3.45, -3.95, dilT);

    // 2. Rhythmic Fundal Myometrial Contraction Waves sweeping downward from Fundus → Cervix
    this.contractionRings.forEach((r) => {
      const cycle = (elapsed * 0.38 + r.offset) % 1;
      const y = THREE.MathUtils.lerp(4.6, -3.2, cycle);
      const waveRadius = Math.sin(Math.max(0.15, (1 - cycle) * Math.PI * 0.82)) * 1.18 + 0.25;
      r.mesh.position.y = y;
      r.mesh.scale.set(waveRadius, 1, waveRadius * 0.82);
      r.mat.opacity = Math.sin(cycle * Math.PI) * 0.72;
    });

    // Subtle uterine fundal squeeze during contraction waves
    const squeeze = 1.0 - Math.sin(elapsed * 2.4) * 0.025;
    this.uterusMesh.scale.set(squeeze, 1.0 / squeeze, 1);

    // 3. Fetal Vertex engages progressively deeper into the pelvic inlet (Station -2 → 0)
    const engageY = THREE.MathUtils.lerp(0.55, -0.75, dilT);
    this.fetusGroup.position.set(0.15, engageY + Math.sin(elapsed * 2.4) * 0.06, 0.15);

    // Amniotic forebag bulges, then gently parts at ~80% dilation (rupture of membranes)
    const romFade = 1.0 - smoothstep(9.5, 11.2, t);
    this.forebag.visible = romFade > 0.04;
    this.forebagMat.opacity = 0.34 * romFade;
    this.forebag.scale.setScalar(0.7 + dilT * 0.55);
    this.forebag.position.y = THREE.MathUtils.lerp(-3.5, -4.4, dilT);

    // 4. 138 BPM Fetal Heartbeat
    const omega = (138 / 60) * Math.PI * 2;
    this.fetus.heartChambers.forEach((ch) => {
      const d = ch.userData;
      const raw = Math.sin(elapsed * omega - d.lag);
      const sys = raw > 0 ? Math.pow(raw, 2) * 0.2 : -0.04;
      ch.scale.set(d.sx * (1 + sys), d.sy * (1 + sys), d.sz * (1 + sys));
    });
  }
}
