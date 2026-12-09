/**
 * ADVANCED STAGE 13: Week 12 — Fetal Milestone (End of 1st Trimester)
 * ~5.4 cm CRL, ~160 BPM:
 * - Physiological midgut herniation has completely retracted into the smooth abdomen
 * - Primary ossification centers (skull, ribs, spine) shimmer inside translucent ectoderm
 * - Coordinated early fetal reflexes (arm-to-face touch & rhythmic leg kicks)
 * - Established discoid placenta & spiraling umbilical cord inside crystal-clear amniotic sac
 */

import * as THREE from 'three';
import {
  createTaperedTubeGeometry,
  createOrganicSphereGeometry,
  CurveFlowSystem,
  smoothstep,
  phaseT
} from '../scene/geometry-utils.js';
import { createSculptedFetus } from '../scene/fetus-builder.js';

export class StageWeek12Fetal {
  constructor(materials) {
    this.materials = materials;
    this.rootObject = new THREE.Group();
    this.cycleDuration = 13.0;
    this.umbilicalFlows = [];

    this.buildScene();
  }

  getPhaseInfo(stageTime) {
    const t = stageTime % this.cycleDuration;
    if (t < 4.3) {
      return {
        step: 1,
        total: 3,
        label: 'Week 12 Transition: Midgut Retracted; Embryo Officially Becomes a Fetus (~5.4 cm)',
        cycleProgress: t / this.cycleDuration
      };
    } else if (t < 8.6) {
      return {
        step: 2,
        total: 3,
        label: 'Skeletal Ossification: Primary Bone Centers Mineralize Along Spine, Ribs & Cranium',
        cycleProgress: t / this.cycleDuration
      };
    } else {
      return {
        step: 3,
        total: 3,
        label: 'Fetal Reflexes: Hand-to-Face Movement, Spontaneous Kicks & 160 BPM Heartbeat',
        cycleProgress: t / this.cycleDuration
      };
    }
  }

  buildScene() {
    // 1. Shimmering Amniotic Sac
    const sacGeo = new THREE.SphereGeometry(5.6, 42, 34);
    sacGeo.scale(1.12, 1.2, 1.04);
    this.amnioticSac = new THREE.Mesh(sacGeo, this.materials.get('amnioticSac'));
    this.rootObject.add(this.amnioticSac);

    // 2. Translucent Sculpted Week-12 Fetus with Luminous Ossification Skeleton
    this.fetus = createSculptedFetus(this.materials, {
      week: 12,
      translucent: true,
      showSkeleton: true,
      showHeart: true,
      scale: 1.28
    });
    this.fetus.root.position.set(-0.2, 0.25, 0);
    this.rootObject.add(this.fetus.root);

    this.heartLight = new THREE.PointLight('#ff1e6b', 2.4, 12);
    this.heartLight.position.set(0.4, 0.7, 1.2);
    this.rootObject.add(this.heartLight);

    // 3. Helical Umbilical Cord & Established Discoid Placenta
    const cordSpine = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.45, -0.58, 0.12),
      new THREE.Vector3(-0.65, -1.85, 1.15),
      new THREE.Vector3(-2.05, -2.7, 2.05),
      new THREE.Vector3(-3.45, -3.25, 2.75)
    ]);
    this.rootObject.add(
      new THREE.Mesh(
        createTaperedTubeGeometry(cordSpine, 36, 14, () => 0.32),
        this.materials.get('umbilicalCord')
      )
    );

    const frames = cordSpine.computeFrenetFrames(40, false);
    [
      { phase: 0, color: '#ef4444', speed: 0.45 },
      { phase: Math.PI, color: '#38bdf8', speed: -0.4 }
    ].forEach((spec) => {
      const pts = [];
      for (let i = 0; i <= 40; i++) {
        const u = i / 40;
        const p = cordSpine.getPointAt(u);
        const a = u * Math.PI * 8 + spec.phase;
        pts.push(
          p
            .clone()
            .addScaledVector(frames.normals[i], Math.cos(a) * 0.13)
            .addScaledVector(frames.binormals[i], Math.sin(a) * 0.13)
        );
      }
      const c = new THREE.CatmullRomCurve3(pts);
      this.rootObject.add(
        new THREE.Mesh(
          createTaperedTubeGeometry(c, 36, 6, () => 0.06),
          new THREE.MeshStandardMaterial({ color: spec.color, emissive: spec.color, emissiveIntensity: 0.35 })
        )
      );
      const flow = new CurveFlowSystem(c, 26, { color: spec.color, size: 0.14, speed: spec.speed });
      this.rootObject.add(flow.points);
      this.umbilicalFlows.push(flow);
    });

    // Established Discoid Placenta
    const placenta = new THREE.Group();
    placenta.position.set(-3.7, -3.4, 2.9);
    placenta.lookAt(0, 0, 0);
    const discGeo = createOrganicSphereGeometry(2.35, 26, 20, (nx, ny) => Math.sin(nx * 6 + ny * 5) * 0.06);
    discGeo.scale(1.0, 1.0, 0.34);
    placenta.add(new THREE.Mesh(discGeo, this.materials.get('chorionicVilli')));
    this.rootObject.add(placenta);
  }

  update(delta, stageTime, elapsed) {
    const t = stageTime % this.cycleDuration;

    // 1. 160 BPM Fetal Heartbeat (2.67 Hz)
    const omega = (160 / 60) * Math.PI * 2;
    let peak = 0;
    this.fetus.heartChambers.forEach((ch) => {
      const d = ch.userData;
      const raw = Math.sin(elapsed * omega - d.lag);
      const sys = raw > 0 ? Math.pow(raw, 2) * 0.25 : -0.04;
      if (sys > peak) peak = sys;
      ch.scale.set(d.sx * (1 + sys), d.sy * (1 + sys), d.sz * (1 + sys));
    });
    this.heartLight.intensity = 1.8 + peak * 8.0;

    // 2. Ossification Skeleton shimmer highlight in Phase 2
    const skelBoost = 0.4 + smoothstep(3.8, 5.2, t) * (1 - smoothstep(8.2, 9.6, t)) * 0.85;
    this.fetus.skeletonParts.forEach((part) => {
      part.material.emissiveIntensity = skelBoost;
    });

    // 3. Coordinated Early Reflexes (hand-to-face touch & gentle kicks, heightened in Phase 3)
    const reflexBoost = 0.45 + smoothstep(8.0, 9.5, t) * 0.75;
    this.fetus.armRight.shoulder.rotation.z = 0.25 + Math.sin(elapsed * 1.8) * 0.22 * reflexBoost;
    this.fetus.armRight.elbow.rotation.z = 0.35 + Math.sin(elapsed * 1.8 + 0.5) * 0.28 * reflexBoost;
    this.fetus.armLeft.shoulder.rotation.z = 0.15 + Math.cos(elapsed * 1.5) * 0.16 * reflexBoost;

    this.fetus.legRight.hip.rotation.z = -0.15 + Math.sin(elapsed * 2.1) * 0.28 * reflexBoost;
    this.fetus.legRight.knee.rotation.z = -0.25 + Math.sin(elapsed * 2.1 - 0.6) * 0.32 * reflexBoost;
    this.fetus.legLeft.hip.rotation.z = -0.1 + Math.cos(elapsed * 1.9) * 0.22 * reflexBoost;

    this.fetus.neckPivot.rotation.z = -0.12 + Math.sin(elapsed * 1.1) * 0.08;

    // Buoyant float
    this.fetus.root.position.y = 0.25 + Math.sin(elapsed * 0.8) * 0.18;
    this.fetus.root.rotation.y = Math.sin(elapsed * 0.35) * 0.22;

    this.umbilicalFlows.forEach((f) => f.update(delta, elapsed, 0.85 + peak * 2.8));
    this.amnioticSac.rotation.y = elapsed * 0.02;
  }
}
