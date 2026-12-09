/**
 * STAGE 11: Week 6 — Retinal Pigment, Digital Rays & Physiological Herniation
 * (Carnegie Stages 17–18, ~8–11 mm CRL, ~145 BPM)
 * - Continuous tapered translucent embryonic silhouette with straightening back & receding tail
 * - Bilateral dark retinal eye pigment recessed into developing orbits
 * - Bilateral clusters of 6 Auricular Hillocks coalescing around external acoustic meatus
 * - Bilateral bent upper limbs with organic flattened Hand Plates & 5 radiating Digital Rays
 * - Bilateral lower limbs with organic Foot Plates (fixes missing left leg!)
 * - Physiological Umbilical Herniation: coiled midgut loop entering proximal umbilical cord
 * - Internal 4-chambered heart beating at ~145 BPM + liver prominence + umbilical circulation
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

export class StageWeek6Differentiation {
  constructor(materials) {
    this.materials = materials;
    this.rootObject = new THREE.Group();
    this.cycleDuration = 12.0;

    this.upperLimbs = [];
    this.digitalRayMeshes = [];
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
        label: 'Days 36–38: Dark Melanin Retinal Pigment Appears & Auricular Hillocks Sculpt Ears',
        cycleProgress: t / this.cycleDuration
      };
    } else if (t < 8.0) {
      return {
        step: 2,
        total: 3,
        label: 'Days 38–40: Hand Plates Broaden & 5 Digital Rays Condense Within Webbed Paddles',
        cycleProgress: t / this.cycleDuration
      };
    } else {
      return {
        step: 3,
        total: 3,
        label: 'Days 41–42: Normal Physiological Midgut Herniation Into Umbilical Cord; Heart ~145 BPM',
        cycleProgress: t / this.cycleDuration
      };
    }
  }

  createArmWithHandPlate(side) {
    const group = new THREE.Group();
    const skinMat = this.materials.get('embryoSkin');

    // Continuous smooth bent upper arm → elbow → forearm
    const armCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0.45, -0.45, side * 0.12),
      new THREE.Vector3(1.12, -0.35, -side * 0.08)
    ]);
    const armGeo = createTaperedTubeGeometry(
      armCurve,
      20,
      14,
      (u) => THREE.MathUtils.lerp(0.32, 0.24, u),
      { capStart: true, capEnd: true, capRings: 4 }
    );
    group.add(new THREE.Mesh(armGeo, skinMat));

    // Organic Flattened Fan-Shaped Hand Plate (NO BoxGeometry!)
    const plateGroup = new THREE.Group();
    plateGroup.position.set(1.18, -0.32, -side * 0.1);
    plateGroup.rotation.set(side * 0.15, -side * 0.35, 0.12);

    const plateGeo = createOrganicSphereGeometry(0.46, 20, 16, (nx, ny, nz) => {
      // Fan slightly wider distally (+X)
      return nx > 0 ? nx * 0.08 : -0.04;
    });
    plateGeo.scale(1.18, 0.32, 1.08);
    const plateMat = this.materials.get('embryoTranslucentSkin').clone();
    plateMat.opacity = 0.82;
    const plateMesh = new THREE.Mesh(plateGeo, plateMat);
    plateMesh.position.set(0.32, 0, 0);
    plateGroup.add(plateMesh);

    // 5 Radiating Digital Rays condensing inside the translucent hand plate
    const rayMat = new THREE.MeshPhysicalMaterial({
      color: '#fde68a',
      emissive: '#f59e0b',
      emissiveIntensity: 0.42,
      roughness: 0.3
    });
    for (let i = 0; i < 5; i++) {
      const fanAngle = (i - 2) * 0.28;
      const len = 0.48 - Math.abs(i - 2) * 0.055;
      const rayCurve = new THREE.LineCurve3(
        new THREE.Vector3(0.14, 0, Math.sin(fanAngle) * 0.16),
        new THREE.Vector3(
          0.14 + Math.cos(fanAngle) * len,
          0.03,
          Math.sin(fanAngle) * (0.16 + len * 0.92)
        )
      );
      const rayGeo = createTaperedTubeGeometry(rayCurve, 8, 8, (u) => 0.058 * (1 - u * 0.25));
      const rayMesh = new THREE.Mesh(rayGeo, rayMat);
      plateGroup.add(rayMesh);
      this.digitalRayMeshes.push(rayMesh);
    }

    group.add(plateGroup);
    return group;
  }

  createLegWithFootPlate(side) {
    const group = new THREE.Group();
    const skinMat = this.materials.get('embryoSkin');

    const legCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0.55, -0.35, side * 0.06),
      new THREE.Vector3(1.05, -0.72, -side * 0.04)
    ]);
    const legGeo = createTaperedTubeGeometry(
      legCurve,
      16,
      12,
      (u) => THREE.MathUtils.lerp(0.34, 0.24, u),
      { capStart: true, capEnd: true, capRings: 4 }
    );
    group.add(new THREE.Mesh(legGeo, skinMat));

    // Smooth organic flattened foot plate
    const footGeo = createOrganicSphereGeometry(0.38, 16, 14);
    footGeo.scale(1.15, 0.36, 0.92);
    const footMesh = new THREE.Mesh(footGeo, skinMat);
    footMesh.position.set(1.22, -0.82, -side * 0.05);
    footMesh.rotation.z = -0.35;
    group.add(footMesh);

    return group;
  }

  buildScene() {
    this.embryoGroup = new THREE.Group();

    // 1. Continuous Gently Straightening Tapered Embryo Body (Translucent Ectoderm)
    const bodyCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(1.45, 2.35, 0),  // Forehead / facial profile
      new THREE.Vector3(0.45, 3.65, 0),  // Cranial vault / midbrain dome
      new THREE.Vector3(-1.15, 2.75, 0), // Occiput / neck flexure
      new THREE.Vector3(-1.85, 0.65, 0), // Upper thoracic spine
      new THREE.Vector3(-1.35, -1.55, 0),// Lumbar curve
      new THREE.Vector3(0.15, -2.55, 0), // Pelvis / rump
      new THREE.Vector3(1.08, -2.02, 0)  // Receding short caudal bud
    ]);

    const bodyGeo = createTaperedTubeGeometry(
      bodyCurve,
      64,
      30,
      (u) => {
        if (u < 0.34) {
          // Prominent rounded cephalic head
          return 1.25 + Math.sin((u / 0.34) * Math.PI) * 0.62;
        } else if (u < 0.78) {
          // Smooth chest & rounded abdomen
          return 1.28 + Math.sin(((u - 0.34) / 0.44) * Math.PI) * 0.24;
        } else {
          const tu = (u - 0.78) / 0.22;
          return THREE.MathUtils.lerp(1.18, 0.26, Math.pow(tu, 1.3));
        }
      },
      { aspectN: 1.06, aspectB: 0.92, capStart: true, capEnd: true, capRings: 6 }
    );
    this.embryoGroup.add(new THREE.Mesh(bodyGeo, this.materials.get('embryoTranslucentSkin')));

    // Smooth sculpted facial maxillary / mandibular jaw contour
    const jawGeo = createOrganicSphereGeometry(0.75, 18, 16);
    jawGeo.scale(1.1, 0.85, 0.92);
    const jawMesh = new THREE.Mesh(jawGeo, this.materials.get('embryoSkin'));
    jawMesh.position.set(1.52, 1.98, 0);
    this.embryoGroup.add(jawMesh);

    // Subtle translucent cerebral hemispheres glowing inside the forehead dome
    const brainMat = this.materials.get('brainVesicle');
    [-0.48, 0.48].forEach((z) => {
      const hemi = new THREE.Mesh(createOrganicSphereGeometry(0.78, 18, 16), brainMat);
      hemi.position.set(1.05, 3.05, z);
      hemi.scale.set(1.18, 0.95, 0.8);
      this.embryoGroup.add(hemi);
    });

    // 2. Bilateral Dark Retinal Eye Pigment & 6 Auricular Hillocks sculpting BOTH ears!
    const eyeMat = this.materials.get('retinalEye');
    const skinMat = this.materials.get('embryoSkin');
    this.eyeMeshes = [];

    [-1, 1].forEach((side) => {
      // Recessed glossy dark pigmented optic cup
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.32, 18, 16), eyeMat);
      eye.position.set(1.82, 2.55, side * 0.94);
      this.embryoGroup.add(eye);
      this.eyeMeshes.push(eye);

      // Subtle translucent cornea highlight ring around iris
      const corRing = new THREE.Mesh(
        new THREE.TorusGeometry(0.33, 0.045, 8, 20),
        skinMat
      );
      corRing.position.set(1.85, 2.55, side * 0.96);
      corRing.rotation.y = side * 0.45;
      this.embryoGroup.add(corRing);

      // 6 Auricular Hillocks arranged in a C-ring around external ear canal
      const earCenter = new THREE.Vector3(0.45, 2.28, side * 1.32);
      for (let h = 0; h < 6; h++) {
        const ang = (h / 6) * Math.PI * 2;
        const hillock = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), skinMat);
        hillock.position.set(
          earCenter.x + Math.cos(ang) * 0.22,
          earCenter.y + Math.sin(ang) * 0.25,
          earCenter.z + (h % 2) * 0.02 * side
        );
        this.embryoGroup.add(hillock);
      }
    });

    // 3. Bilateral Upper Limbs (Hand Plates + Digital Rays) & Bilateral Lower Limbs (Foot Plates)
    [-1, 1].forEach((side) => {
      const arm = this.createArmWithHandPlate(side);
      arm.position.set(-0.08, 0.82, side * 1.05);
      arm.rotation.set(side * 0.08, -side * 0.16, 0.05);
      this.embryoGroup.add(arm);
      this.upperLimbs.push({ group: arm, side });

      const leg = this.createLegWithFootPlate(side);
      leg.position.set(-0.12, -1.62, side * 0.96);
      this.embryoGroup.add(leg);
    });

    // 4. Translucent Ventral Thorax-Abdomen Enclosure + Internal 4-Chambered Heart (~145 BPM) & Liver
    const ventralWallGeo = createOrganicSphereGeometry(1.52, 26, 22);
    ventralWallGeo.scale(0.92, 1.32, 0.92);
    const ventralWall = new THREE.Mesh(ventralWallGeo, this.materials.get('embryoTranslucentSkin'));
    ventralWall.position.set(0.05, 0.08, 0);
    this.embryoGroup.add(ventralWall);

    const heartMat = this.materials.get('heartMuscle');
    const atria = new THREE.Mesh(createOrganicSphereGeometry(0.4, 18, 16), heartMat);
    atria.position.set(0.14, 0.98, 0);
    atria.scale.set(1.05, 0.85, 1.15);
    atria.userData = { lag: 0.0, sx: 1.05, sy: 0.85, sz: 1.15 };
    this.embryoGroup.add(atria);
    this.heartChambers.push(atria);

    const ventricles = new THREE.Mesh(createOrganicSphereGeometry(0.54, 20, 18), heartMat);
    ventricles.position.set(0.36, 0.55, 0.05);
    ventricles.scale.set(1.0, 1.1, 1.0);
    ventricles.userData = { lag: 0.45, sx: 1.0, sy: 1.1, sz: 1.0 };
    this.embryoGroup.add(ventricles);
    this.heartChambers.push(ventricles);

    this.heartLight = new THREE.PointLight('#ff1e6b', 2.6, 10);
    this.heartLight.position.set(0.65, 0.68, 0.85);
    this.embryoGroup.add(this.heartLight);

    // Expanding Liver nestled cleanly inside translucent abdomen
    const liverGeo = createOrganicSphereGeometry(0.64, 18, 16);
    liverGeo.scale(1.0, 0.84, 0.88);
    const liverMesh = new THREE.Mesh(liverGeo, this.materials.get('liverTissue'));
    liverMesh.position.set(0.16, -0.32, 0);
    this.embryoGroup.add(liverMesh);

    // 5. Translucent Umbilical Cord & Physiological Midgut Herniation Loop!
    const cordCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.45, -1.05, 0.08),
      new THREE.Vector3(1.65, -1.45, 0.72),
      new THREE.Vector3(2.95, -2.05, 1.55),
      new THREE.Vector3(4.15, -2.85, 2.2)
    ]);
    const cordGeo = createTaperedTubeGeometry(
      cordCurve,
      28,
      16,
      (u) => (u < 0.38 ? 0.62 - u * 0.45 : 0.42) // Expanded proximal coelom housing gut hernia!
    );
    this.embryoGroup.add(new THREE.Mesh(cordGeo, this.materials.get('umbilicalCord')));

    // Coiled pink Midgut Loop herniating visibly into the translucent base of the umbilical cord
    const gutCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.35, -0.95, 0.05),
      new THREE.Vector3(0.95, -0.92, 0.45),
      new THREE.Vector3(1.55, -1.32, 0.58),
      new THREE.Vector3(1.42, -1.62, 0.25),
      new THREE.Vector3(0.82, -1.48, -0.1),
      new THREE.Vector3(0.38, -1.18, -0.05)
    ]);
    const gutGeo = createTaperedTubeGeometry(gutCurve, 32, 10, () => 0.145);
    const gutMat = new THREE.MeshPhysicalMaterial({
      color: '#fb7185',
      emissive: '#e11d48',
      emissiveIntensity: 0.35,
      roughness: 0.3,
      clearcoat: 0.55
    });
    this.herniaLoop = new THREE.Mesh(gutGeo, gutMat);
    this.embryoGroup.add(this.herniaLoop);

    // Umbilical vascular flow
    const umbFlow = new CurveFlowSystem(cordCurve, 32, {
      color: '#ff3b6b',
      size: 0.15,
      speed: 0.38,
      jitter: 0.06
    });
    this.embryoGroup.add(umbFlow.points);
    this.bloodFlows.push(umbFlow);

    this.rootObject.add(this.embryoGroup);
  }

  update(delta, stageTime, elapsed) {
    const t = stageTime % this.cycleDuration;

    // 1. Progressive Digital Ray condensation & Physiological Midgut Herniation emphasis
    const rayProgress = 0.45 + easeInOutCubic(phaseT(t, 3.6, 7.6)) * 0.55;
    this.digitalRayMeshes.forEach((m) => {
      m.scale.set(rayProgress, 1, 1);
    });

    const herniaExtend = 0.62 + easeInOutCubic(phaseT(t, 7.2, 10.8)) * 0.42;
    if (this.herniaLoop) {
      this.herniaLoop.scale.set(herniaExtend, herniaExtend, herniaExtend);
    }

    // 2. 145 BPM Four-Chambered Heartbeat (2.42 Hz)
    const bpm = 145;
    const omega = (bpm / 60) * Math.PI * 2;
    let peak = 0;
    this.heartChambers.forEach((ch) => {
      const d = ch.userData;
      const raw = Math.sin(elapsed * omega - d.lag);
      const sys = raw > 0 ? Math.pow(raw, 2) * 0.24 : -0.04;
      if (sys > peak) peak = sys;
      ch.scale.set(d.sx * (1 + sys), d.sy * (1 + sys), d.sz * (1 + sys));
    });
    if (this.heartLight) {
      this.heartLight.intensity = 1.9 + peak * 9.0;
    }

    this.bloodFlows.forEach((f) => f.update(delta, elapsed, 0.8 + peak * 3.2));

    // Gentle amniotic buoyant motion
    this.embryoGroup.rotation.y = Math.sin(elapsed * 0.42) * 0.2;
    this.embryoGroup.position.y = Math.cos(elapsed * 0.62) * 0.09;
  }
}
