/**
 * STAGE 9: Week 4 — Neural Tube Closure & The First Heartbeat (Carnegie Stages 10–12)
 * Continuous tapered C-shaped human embryo (~3.5–4.5 mm CRL) with translucent ectoderm:
 * - Neural tube visibly zippering closed toward anterior & posterior neuropores
 * - 16 paired paraxial Somites cleanly aligned along both sides of the dorsal axis
 * - Bilateral pharyngeal arches (1–3) and early optic vesicles
 * - Internal looping primitive tubular heart inside a translucent pericardial bulge,
 *   beating with a true peristaltic wave at ~105 BPM and driving embryonic blood cells
 *   through the paired aortic arches and dorsal aorta!
 * - Vascularized Yolk Sac connected via tapered vitelline duct + connecting stalk.
 */

import * as THREE from 'three';
import {
  createTaperedTubeGeometry,
  createOrganicSphereGeometry,
  CurveFlowSystem,
  smoothstep,
  phaseT
} from '../scene/geometry-utils.js';

export class StageWeek4Heartbeat {
  constructor(materials) {
    this.materials = materials;
    this.rootObject = new THREE.Group();
    this.cycleDuration = 12.0;

    this.heartSegments = [];
    this.bloodFlows = [];
    this.neuroporeCaps = [];
    this.somites = [];

    this.buildScene();
  }

  getPhaseInfo(stageTime) {
    const t = stageTime % this.cycleDuration;
    if (t < 4.0) {
      return {
        step: 1,
        total: 3,
        label: 'Day 22: Cephalocaudal Folding Curves Embryo Into C-Shape; Heart Tube Begins Beating (~105 BPM)',
        cycleProgress: t / this.cycleDuration
      };
    } else if (t < 8.0) {
      return {
        step: 2,
        total: 3,
        label: 'Days 24–26: Neural Tube Zips Shut at Cranial & Caudal Neuropores; Somites Segment',
        cycleProgress: t / this.cycleDuration
      };
    } else {
      return {
        step: 3,
        total: 3,
        label: 'Days 27–28: Primitive Embryonic Circulation Pumps Blood Through Aortic Arches & Dorsal Aorta',
        cycleProgress: t / this.cycleDuration
      };
    }
  }

  buildScene() {
    this.embryoGroup = new THREE.Group();

    // 1. Continuous Tapered C-Shaped Embryo Body (Translucent Ectoderm so internal anatomy shines!)
    const bodyCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(1.55, 2.35, 0),  // Forebrain cranial tip
      new THREE.Vector3(0.45, 3.05, 0),  // Midbrain prominence
      new THREE.Vector3(-1.35, 2.25, 0), // Cervical flexure
      new THREE.Vector3(-2.35, 0.35, 0), // Mid-dorsal thoracic back
      new THREE.Vector3(-1.95, -1.75, 0),// Lumbar curve
      new THREE.Vector3(-0.35, -2.75, 0),// Sacral curve
      new THREE.Vector3(1.15, -2.2, 0),  // Caudal eminence
      new THREE.Vector3(1.55, -1.35, 0)  // Tapered tail tip
    ]);

    const bodyGeo = createTaperedTubeGeometry(
      bodyCurve,
      64,
      28,
      (u, theta) => {
        // Cranial head bulge (u 0..0.28), robust trunk (0.28..0.72), gracefully tapering tail (0.72..1)
        let r;
        if (u < 0.25) {
          r = 0.85 + Math.sin((u / 0.25) * Math.PI) * 0.42;
        } else if (u < 0.72) {
          r = 0.98 + Math.sin(((u - 0.25) / 0.47) * Math.PI) * 0.16;
        } else {
          const tailU = (u - 0.72) / 0.28;
          r = THREE.MathUtils.lerp(0.95, 0.22, Math.pow(tailU, 1.15));
        }
        return r;
      },
      { aspectN: 1.08, aspectB: 0.84, capStart: true, capEnd: true, capRings: 6 }
    );
    this.bodyMesh = new THREE.Mesh(bodyGeo, this.materials.get('embryoTranslucentSkin'));
    this.embryoGroup.add(this.bodyMesh);

    // 2. Bilateral Early Optic Vesicles & First 3 Pharyngeal Arches (symmetric Left & Right!)
    const archMat = new THREE.MeshPhysicalMaterial({
      color: '#fda4af',
      emissive: '#e11d48',
      emissiveIntensity: 0.2,
      roughness: 0.4
    });
    const opticMat = new THREE.MeshPhysicalMaterial({
      color: '#93c5fd',
      emissive: '#3b82f6',
      emissiveIntensity: 0.35,
      roughness: 0.25
    });

    [-1, 1].forEach((side) => {
      // Early optic vesicle bulge on lateral forebrain
      const optic = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 12), opticMat);
      optic.position.set(1.38, 2.38, side * 0.68);
      this.embryoGroup.add(optic);

      // 3 Pharyngeal (branchial) arches curving smoothly beneath forebrain toward pericardium
      for (let a = 0; a < 3; a++) {
        const aCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(0.45 - a * 0.22, 1.88 - a * 0.32, side * 0.74),
          new THREE.Vector3(0.95 - a * 0.18, 1.65 - a * 0.3, side * 0.56),
          new THREE.Vector3(1.18 - a * 0.14, 1.52 - a * 0.28, side * 0.18)
        ]);
        const aGeo = createTaperedTubeGeometry(aCurve, 12, 8, () => 0.14 - a * 0.02);
        this.embryoGroup.add(new THREE.Mesh(aGeo, archMat));
      }
    });

    // 3. Dorsal Neural Tube & Zippering Anterior/Posterior Neuropores
    const neuralCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(1.62, 2.55, 0),
      new THREE.Vector3(0.48, 3.45, 0),
      new THREE.Vector3(-1.55, 2.52, 0),
      new THREE.Vector3(-2.72, 0.38, 0),
      new THREE.Vector3(-2.32, -1.92, 0),
      new THREE.Vector3(-0.35, -3.05, 0),
      new THREE.Vector3(1.38, -1.55, 0)
    ]);
    const neuralGeo = createTaperedTubeGeometry(
      neuralCurve,
      56,
      12,
      (u) => (u < 0.22 ? 0.32 : THREE.MathUtils.lerp(0.2, 0.09, u))
    );
    this.neuralMesh = new THREE.Mesh(neuralGeo, this.materials.get('neuralTube'));
    this.embryoGroup.add(this.neuralMesh);

    // Glowing Cranial & Caudal Neuropore rings that contract closed during Phase 2!
    [0.03, 0.94].forEach((uPos) => {
      const pt = neuralCurve.getPointAt(uPos);
      const tang = neuralCurve.getTangentAt(uPos);
      const pore = new THREE.Mesh(
        new THREE.TorusGeometry(0.26, 0.06, 8, 18),
        new THREE.MeshBasicMaterial({ color: '#00f0ff', transparent: true, opacity: 0.9 })
      );
      pore.position.copy(pt);
      pore.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), tang);
      this.embryoGroup.add(pore);
      this.neuroporeCaps.push(pore);
    });

    // 4. 16 Bilateral Pairs of Paraxial Somites cleanly aligned along dorsal spine
    const somiteGeo = createOrganicSphereGeometry(0.22, 12, 10);
    somiteGeo.scale(1.1, 0.85, 0.82);
    const somiteMat = this.materials.get('somiteBead');
    const somiteCount = 16;

    for (let i = 0; i < somiteCount; i++) {
      const u = 0.24 + (i / (somiteCount - 1)) * 0.56;
      const pt = neuralCurve.getPointAt(u);
      const tang = neuralCurve.getTangentAt(u);
      const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), tang);

      [-1, 1].forEach((side) => {
        const som = new THREE.Mesh(somiteGeo, somiteMat);
        som.position.set(pt.x * 0.92, pt.y * 0.92, side * 0.42);
        som.quaternion.copy(q);
        this.embryoGroup.add(som);
        this.somites.push({ mesh: som, idx: i });
      });
    }

    // 5. Translucent Pericardial Prominence & Internal Looping Primitive Tubular Heart (105 BPM!)
    const periGeo = createOrganicSphereGeometry(1.12, 24, 20);
    periGeo.scale(1.05, 0.95, 0.9);
    const periMat = this.materials.get('embryoTranslucentSkin').clone();
    periMat.opacity = 0.36;
    periMat.depthWrite = false;
    const periMesh = new THREE.Mesh(periGeo, periMat);
    periMesh.position.set(0.32, 0.48, 0);
    this.embryoGroup.add(periMesh);

    // 3 linked contractile cardiac tube segments (Sinus/Atrium → Ventricular Loop → Bulbus Cordis)
    const heartMat = this.materials.get('heartMuscle');
    const segDefs = [
      { pos: [0.05, 0.05, -0.14], scale: [0.46, 0.38, 0.42], phaseLag: 0.0 },
      { pos: [0.48, 0.42, 0.16], scale: [0.56, 0.48, 0.48], phaseLag: 0.55 },
      { pos: [0.18, 0.95, 0.04], scale: [0.36, 0.44, 0.36], phaseLag: 1.05 }
    ];
    segDefs.forEach((def) => {
      const m = new THREE.Mesh(createOrganicSphereGeometry(1, 18, 16), heartMat);
      m.position.set(...def.pos);
      m.userData = { baseScale: def.scale, phaseLag: def.phaseLag };
      this.embryoGroup.add(m);
      this.heartSegments.push(m);
    });

    // Precordial Cardiac Light
    this.heartLight = new THREE.PointLight('#ff1e6b', 2.4, 10);
    this.heartLight.position.set(0.55, 0.45, 0.8);
    this.embryoGroup.add(this.heartLight);

    // 6. Primitive Embryonic Vascular Loop (Aortic Arches → Dorsal Aorta → Vitelline Circulation)
    const vesselMat = new THREE.MeshStandardMaterial({
      color: '#ef4444',
      emissive: '#991b1b',
      emissiveIntensity: 0.4,
      transparent: true,
      opacity: 0.72
    });
    const aortaCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.22, 1.05, 0),   // Outflow tract
      new THREE.Vector3(0.35, 1.65, 0.25),// Aortic arch
      new THREE.Vector3(-0.95, 1.85, 0.18),
      new THREE.Vector3(-1.82, 0.35, 0.12),// Dorsal aorta
      new THREE.Vector3(-1.45, -1.45, 0.1),
      new THREE.Vector3(-0.25, -2.05, 0.08),
      new THREE.Vector3(0.35, -0.75, 0.12),// Umbilical/vitelline return
      new THREE.Vector3(0.05, 0.05, -0.1)  // Sinus venosus inflow
    ]);
    const aortaGeo = createTaperedTubeGeometry(aortaCurve, 44, 8, () => 0.085);
    this.embryoGroup.add(new THREE.Mesh(aortaGeo, vesselMat));

    const bloodFlow = new CurveFlowSystem(aortaCurve, 42, {
      color: '#ff3b6b',
      size: 0.19,
      speed: 0.34,
      jitter: 0.03
    });
    this.embryoGroup.add(bloodFlow.points);
    this.bloodFlows.push(bloodFlow);

    // 7. Vascularized Yolk Sac & Tapered Vitelline Duct + Connecting Stalk
    const ductCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.1, -0.75, 0),
      new THREE.Vector3(1.1, -0.68, 0.15),
      new THREE.Vector3(2.35, -0.52, 0.2)
    ]);
    const ductGeo = createTaperedTubeGeometry(
      ductCurve,
      16,
      12,
      (u) => THREE.MathUtils.lerp(0.38, 0.26, u),
      { capStart: false, capEnd: false }
    );
    this.embryoGroup.add(new THREE.Mesh(ductGeo, this.materials.get('embryoSkin')));

    const yolkGeo = createOrganicSphereGeometry(1.45, 28, 24, (nx, ny, nz) => {
      return Math.sin(nx * 7 + ny * 5) * 0.04;
    });
    this.yolkMesh = new THREE.Mesh(yolkGeo, this.materials.get('yolkSac'));
    this.yolkMesh.position.set(3.55, -0.45, 0.2);
    this.embryoGroup.add(this.yolkMesh);

    // Connecting stalk (future umbilical cord) curving below yolk sac
    const stalkCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.15, -1.65, -0.1),
      new THREE.Vector3(1.6, -2.55, -0.6),
      new THREE.Vector3(3.2, -3.15, -1.1)
    ]);
    const stalkGeo = createTaperedTubeGeometry(stalkCurve, 18, 12, () => 0.34);
    this.embryoGroup.add(new THREE.Mesh(stalkGeo, this.materials.get('umbilicalCord')));

    this.rootObject.add(this.embryoGroup);
  }

  update(delta, stageTime, elapsed) {
    const t = stageTime % this.cycleDuration;

    // 1. 105 BPM Peristaltic Heartbeat Wave (1.75 Hz) sweeping through the 3 cardiac segments!
    const bpm = 105;
    const omega = (bpm / 60) * Math.PI * 2;
    let peakPulse = 0;

    this.heartSegments.forEach((seg) => {
      const { baseScale, phaseLag } = seg.userData;
      const raw = Math.sin(elapsed * omega - phaseLag);
      const systole = raw > 0 ? Math.pow(raw, 2) * 0.3 : -0.05;
      if (systole > peakPulse) peakPulse = systole;
      seg.scale.set(
        baseScale[0] * (1 + systole),
        baseScale[1] * (1 + systole * 0.9),
        baseScale[2] * (1 + systole)
      );
    });

    if (this.heartLight) {
      this.heartLight.intensity = 1.6 + peakPulse * 9.0;
    }

    // 2. Neuropores visibly constrict closed during Phase 2 (Days 24–26)
    const closure = smoothstep(3.8, 7.6, t);
    this.neuroporeCaps.forEach((pore) => {
      const sc = Math.max(0.05, 1.0 - closure * 0.92);
      pore.scale.setScalar(sc);
      pore.material.opacity = (1 - closure * 0.85) * (0.7 + Math.sin(elapsed * 5) * 0.2);
    });

    // 3. Pulsatile Blood Flow driven synchronously by each heartbeat!
    const flowPulse = 0.65 + peakPulse * 3.8;
    this.bloodFlows.forEach((f) => f.update(delta, elapsed, flowPulse));

    // 4. Gentle amniotic buoyancy sway
    this.embryoGroup.rotation.y = Math.sin(elapsed * 0.45) * 0.18;
    this.embryoGroup.position.y = Math.cos(elapsed * 0.7) * 0.1;
  }
}
