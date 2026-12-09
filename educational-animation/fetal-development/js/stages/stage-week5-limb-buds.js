/**
 * STAGE 10: Week 5 — Brain Vesicles & Limb Buds (Carnegie Stages 14–15)
 * Properly proportioned ~6–8 mm CRL embryo with pronounced mesencephalic & cervical flexures:
 * - Translucent cephalic dome revealing all 5 secondary brain vesicles
 *   (Telencephalon, Diencephalon, Mesencephalon, Metencephalon, Myelencephalon)
 * - Bilateral optic cups and 4 bilateral pharyngeal arches along BOTH sides of the neck
 * - Smooth sculpted organic paddle-shaped Upper Limb Buds (with glowing Apical Ectodermal Ridge)
 *   sprouting ahead of bilateral Lower Limb Buds (NO boxy primitives!)
 * - Internal S-looped beating heart (~125 BPM) + Hepatic (liver) prominence + receding yolk sac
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

export class StageWeek5LimbBuds {
  constructor(materials) {
    this.materials = materials;
    this.rootObject = new THREE.Group();
    this.cycleDuration = 12.0;

    this.upperLimbs = [];
    this.lowerLimbs = [];
    this.heartChambers = [];
    this.bloodFlows = [];

    this.buildScene();
  }

  getPhaseInfo(stageTime) {
    const t = stageTime % this.cycleDuration;
    if (t < 4.0) {
      return {
        step: 1,
        total: 3,
        label: 'Days 29–31: Rapid Cephalic Expansion Inflates 5 Secondary Brain Vesicles',
        cycleProgress: t / this.cycleDuration
      };
    } else if (t < 8.0) {
      return {
        step: 2,
        total: 3,
        label: 'Days 31–33: Apical Ectodermal Ridge Drives Paddle Upper Limb Bud Outgrowth',
        cycleProgress: t / this.cycleDuration
      };
    } else {
      return {
        step: 3,
        total: 3,
        label: 'Days 34–35: Lower Limb Buds Emerge; S-Looped Heart Accelerates to ~125 BPM',
        cycleProgress: t / this.cycleDuration
      };
    }
  }

  createOrganicLimbBud(length, width, thickness, hasAerGlow = true) {
    const group = new THREE.Group();
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(length * 0.52, -0.05, 0),
      new THREE.Vector3(length, -0.1, 0)
    ]);
    const geo = createTaperedTubeGeometry(
      curve,
      20,
      16,
      (u) => {
        // Tapered base broadening into a smooth rounded flipper paddle distally
        const paddleFlare = 0.68 + Math.sin(u * Math.PI * 0.85) * 0.45;
        return width * paddleFlare;
      },
      { aspectN: thickness / width, aspectB: 1.0, capStart: true, capEnd: true, capRings: 5 }
    );
    const mesh = new THREE.Mesh(geo, this.materials.get('embryoSkin'));
    group.add(mesh);

    if (hasAerGlow) {
      // Glowing cyan Apical Ectodermal Ridge (AER) crescent along distal tip
      const aerGeo = new THREE.TorusGeometry(width * 0.85, 0.04, 8, 18, Math.PI * 0.9);
      aerGeo.rotateZ(-Math.PI * 0.45);
      const aerMat = new THREE.MeshBasicMaterial({
        color: '#00f0ff',
        transparent: true,
        opacity: 0.78
      });
      const aer = new THREE.Mesh(aerGeo, aerMat);
      aer.position.set(length * 0.92, -0.1, 0);
      group.add(aer);
      group.userData.aerMat = aerMat;
    }

    return group;
  }

  buildScene() {
    this.embryoGroup = new THREE.Group();

    // 1. Continuous Sculpted C-Shaped Body Axis (Translucent Ectoderm)
    const bodyCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(1.55, 2.25, 0),  // Forebrain front
      new THREE.Vector3(0.45, 3.35, 0),  // Prominent midbrain flexure dome
      new THREE.Vector3(-1.35, 2.55, 0), // Hindbrain / cervical flexure
      new THREE.Vector3(-2.15, 0.45, 0), // Mid-dorsal thorax
      new THREE.Vector3(-1.65, -1.65, 0),// Lumbar curve
      new THREE.Vector3(-0.05, -2.55, 0),// Pelvic curve
      new THREE.Vector3(1.25, -1.85, 0), // Tail base
      new THREE.Vector3(1.45, -0.95, 0)  // Tapered curving tail tip
    ]);

    const bodyGeo = createTaperedTubeGeometry(
      bodyCurve,
      64,
      28,
      (u) => {
        if (u < 0.3) {
          // Large bulbous cephalic head dome
          return 1.12 + Math.sin((u / 0.3) * Math.PI) * 0.56;
        } else if (u < 0.72) {
          return 1.18 + Math.sin(((u - 0.3) / 0.42) * Math.PI) * 0.22;
        } else {
          const tu = (u - 0.72) / 0.28;
          return THREE.MathUtils.lerp(1.08, 0.2, Math.pow(tu, 1.25));
        }
      },
      { aspectN: 1.08, aspectB: 0.88, capStart: true, capEnd: true, capRings: 6 }
    );
    this.embryoGroup.add(new THREE.Mesh(bodyGeo, this.materials.get('embryoTranslucentSkin')));

    // 2. Five Secondary Brain Vesicles visible glowing inside the translucent head
    this.brainGroup = new THREE.Group();
    const brainMat = this.materials.get('brainVesicle');

    // Paired Telencephalon (Forebrain hemispheres)
    [-0.45, 0.45].forEach((z) => {
      const tel = new THREE.Mesh(createOrganicSphereGeometry(0.68, 18, 16), brainMat);
      tel.position.set(1.52, 2.48, z);
      tel.scale.set(1.12, 0.92, 0.78);
      this.brainGroup.add(tel);
    });
    // Diencephalon
    const dien = new THREE.Mesh(createOrganicSphereGeometry(0.58, 16, 14), brainMat);
    dien.position.set(0.88, 2.85, 0);
    this.brainGroup.add(dien);
    // Mesencephalon (Prominent Midbrain Dome)
    const mes = new THREE.Mesh(createOrganicSphereGeometry(0.76, 18, 16), brainMat);
    mes.position.set(0.12, 3.38, 0);
    this.brainGroup.add(mes);
    // Metencephalon & Myelencephalon (Hindbrain tapering into spinal cord)
    const hindCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.52, 3.02, 0),
      new THREE.Vector3(-1.35, 2.38, 0),
      new THREE.Vector3(-2.12, 0.55, 0),
      new THREE.Vector3(-1.68, -1.65, 0),
      new THREE.Vector3(-0.05, -2.55, 0)
    ]);
    const hindGeo = createTaperedTubeGeometry(
      hindCurve,
      40,
      12,
      (u) => (u < 0.2 ? 0.52 - u * 1.1 : THREE.MathUtils.lerp(0.28, 0.1, u))
    );
    this.brainGroup.add(new THREE.Mesh(hindGeo, this.materials.get('neuralTube')));
    this.embryoGroup.add(this.brainGroup);

    // 3. Bilateral Optic Cups & 4 Bilateral Pharyngeal Arches (symmetric Left & Right!)
    const opticCupMat = new THREE.MeshPhysicalMaterial({
      color: '#334155',
      emissive: '#1e293b',
      emissiveIntensity: 0.25,
      roughness: 0.18,
      clearcoat: 0.8
    });
    const archMat = new THREE.MeshPhysicalMaterial({
      color: '#fda4af',
      emissive: '#e11d48',
      emissiveIntensity: 0.2,
      roughness: 0.38
    });

    [-1, 1].forEach((side) => {
      // Optic cup with subtle lens vesicle
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.28, 16, 14), opticCupMat);
      eye.position.set(1.55, 2.15, side * 0.86);
      this.embryoGroup.add(eye);

      // 4 Pharyngeal Arches along lateral neck
      for (let a = 0; a < 4; a++) {
        const aCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(0.32 - a * 0.24, 1.72 - a * 0.26, side * 0.86),
          new THREE.Vector3(0.85 - a * 0.2, 1.48 - a * 0.25, side * 0.65),
          new THREE.Vector3(1.08 - a * 0.16, 1.38 - a * 0.24, side * 0.22)
        ]);
        const aGeo = createTaperedTubeGeometry(aCurve, 12, 8, () => 0.15 - a * 0.02);
        this.embryoGroup.add(new THREE.Mesh(aGeo, archMat));
      }
    });

    // 4. Dorsal Paired Somites subtly visible beneath translucent back
    const somGeo = new THREE.SphereGeometry(0.18, 10, 8);
    const somMat = this.materials.get('somiteBead');
    for (let i = 0; i < 14; i++) {
      const u = 0.34 + (i / 13) * 0.44;
      const pt = bodyCurve.getPointAt(u);
      [-1, 1].forEach((side) => {
        const s = new THREE.Mesh(somGeo, somMat);
        s.position.set(pt.x - 0.55, pt.y, side * 0.38);
        this.embryoGroup.add(s);
      });
    }

    // 5. Bilateral Paddle-Shaped Upper Limb Buds & Emerging Lower Limb Buds
    [-1, 1].forEach((side) => {
      const armBud = this.createOrganicLimbBud(1.18, 0.36, 0.17, true);
      armBud.position.set(-0.22, 0.55, side * 0.96);
      armBud.rotation.set(side * 0.18, -side * 0.38, -0.35);
      this.embryoGroup.add(armBud);
      this.upperLimbs.push({ group: armBud, side });

      const legBud = this.createOrganicLimbBud(0.78, 0.28, 0.16, true);
      legBud.position.set(-0.35, -1.65, side * 0.84);
      legBud.rotation.set(side * 0.2, -side * 0.32, -0.58);
      this.embryoGroup.add(legBud);
      this.lowerLimbs.push({ group: legBud, side });
    });

    // 6. Translucent Ventral Pericardial-Hepatic Body Wall Enclosure + Internal S-Looped Heart (125 BPM!)
    const ventralWallGeo = createOrganicSphereGeometry(1.42, 26, 22);
    ventralWallGeo.scale(0.95, 1.25, 0.88);
    const ventralWall = new THREE.Mesh(ventralWallGeo, this.materials.get('embryoTranslucentSkin'));
    ventralWall.position.set(0.05, 0.08, 0);
    this.embryoGroup.add(ventralWall);

    const heartMat = this.materials.get('heartMuscle');
    const atrium = new THREE.Mesh(createOrganicSphereGeometry(0.38, 16, 14), heartMat);
    atrium.position.set(0.02, 0.88, -0.05);
    atrium.userData = { base: 0.38, lag: 0.0 };
    this.embryoGroup.add(atrium);
    this.heartChambers.push(atrium);

    const ventricle = new THREE.Mesh(createOrganicSphereGeometry(0.5, 18, 16), heartMat);
    ventricle.position.set(0.32, 0.48, 0.08);
    ventricle.userData = { base: 0.5, lag: 0.5 };
    this.embryoGroup.add(ventricle);
    this.heartChambers.push(ventricle);

    this.heartLight = new THREE.PointLight('#ff1e6b', 2.4, 10);
    this.heartLight.position.set(0.55, 0.6, 0.75);
    this.embryoGroup.add(this.heartLight);

    // Developing Liver nestled cleanly INSIDE ventral abdominal prominence
    const liverGeo = createOrganicSphereGeometry(0.58, 18, 16);
    liverGeo.scale(1.0, 0.8, 0.85);
    const liverMesh = new THREE.Mesh(liverGeo, this.materials.get('liverTissue'));
    liverMesh.position.set(0.12, -0.35, 0.02);
    this.embryoGroup.add(liverMesh);

    // Internal embryonic arterial flow loop
    const circCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.45, 0.8, 0.1),
      new THREE.Vector3(0.25, 1.85, 0.2),
      new THREE.Vector3(-1.05, 2.05, 0.15),
      new THREE.Vector3(-1.62, 0.35, 0.1),
      new THREE.Vector3(-1.25, -1.45, 0.1),
      new THREE.Vector3(0.15, -0.95, 0.12),
      new THREE.Vector3(0.2, 0.45, 0.05)
    ]);
    const bloodFlow = new CurveFlowSystem(circCurve, 40, {
      color: '#ff3b6b',
      size: 0.16,
      speed: 0.42,
      jitter: 0.03
    });
    this.embryoGroup.add(bloodFlow.points);
    this.bloodFlows.push(bloodFlow);

    // 7. Emerging Umbilical Cord & Shrinking Yolk Sac
    const cordCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.35, -0.95, 0.15),
      new THREE.Vector3(1.65, -1.55, 0.85),
      new THREE.Vector3(2.95, -2.35, 1.45)
    ]);
    const cordGeo = createTaperedTubeGeometry(cordCurve, 22, 12, () => 0.36);
    this.embryoGroup.add(new THREE.Mesh(cordGeo, this.materials.get('umbilicalCord')));

    const yolkMesh = new THREE.Mesh(
      createOrganicSphereGeometry(0.88, 20, 18),
      this.materials.get('yolkSac')
    );
    yolkMesh.position.set(2.85, -1.2, 0.95);
    this.embryoGroup.add(yolkMesh);

    this.rootObject.add(this.embryoGroup);
  }

  update(delta, stageTime, elapsed) {
    const t = stageTime % this.cycleDuration;

    // 1. Progressive Cephalic & Limb Bud Outgrowth across the 3 phases
    const headGrowth = 0.9 + easeInOutCubic(phaseT(t, 0.0, 4.0)) * 0.12;
    this.brainGroup.scale.setScalar(headGrowth);

    const upperGrow = 0.45 + easeInOutCubic(phaseT(t, 3.0, 7.6)) * 0.58;
    const lowerGrow = 0.25 + easeInOutCubic(phaseT(t, 6.2, 10.6)) * 0.78;

    this.upperLimbs.forEach((item) => {
      item.group.scale.set(upperGrow, upperGrow, upperGrow);
      item.group.rotation.z = -0.35 + Math.sin(elapsed * 2.2) * 0.06;
      if (item.group.userData.aerMat) {
        item.group.userData.aerMat.opacity = 0.45 + Math.sin(elapsed * 4.5) * 0.25;
      }
    });

    this.lowerLimbs.forEach((item) => {
      item.group.scale.set(lowerGrow, lowerGrow, lowerGrow);
      if (item.group.userData.aerMat) {
        item.group.userData.aerMat.opacity = 0.35 + Math.sin(elapsed * 4.5 + 1.0) * 0.25;
      }
    });

    // 2. 125 BPM Cardiac Contraction (2.08 Hz)
    const bpm = 125;
    const omega = (bpm / 60) * Math.PI * 2;
    let peak = 0;
    this.heartChambers.forEach((ch) => {
      const raw = Math.sin(elapsed * omega - ch.userData.lag);
      const sys = raw > 0 ? Math.pow(raw, 2) * 0.26 : -0.04;
      if (sys > peak) peak = sys;
      ch.scale.setScalar(1 + sys);
    });
    if (this.heartLight) {
      this.heartLight.intensity = 1.8 + peak * 8.5;
    }

    this.bloodFlows.forEach((f) => f.update(delta, elapsed, 0.75 + peak * 3.5));

    // Gentle weightless embryonic drift
    this.embryoGroup.rotation.y = Math.sin(elapsed * 0.42) * 0.2;
    this.embryoGroup.position.y = Math.cos(elapsed * 0.65) * 0.1;
  }
}
