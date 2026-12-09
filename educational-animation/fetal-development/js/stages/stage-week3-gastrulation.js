/**
 * STAGE 8: Week 3 — Gastrulation & The 3 Primary Germ Layers (4-Phase Progression)
 * Anatomically sculpted pear-shaped curved trilaminar embryonic disc with cutaway
 * cross-section (NO stacked flat cylinders!):
 * 1. Primitive Streak & Hensen's Node elongate along the caudal midline of the epiblast.
 * 2. Epiblast cells migrate medially, invaginate through the primitive groove, and fan out
 *    bilaterally to form the Mesoderm & definitive Endoderm sheets.
 * 3. Midline Notochord extends cranially beneath the ectoderm as primary organizer.
 * 4. Overlying Ectoderm elevates dynamically into bilateral Neural Folds flanking the Neural Groove.
 */

import * as THREE from 'three';
import {
  createTaperedTubeGeometry,
  smoothstep,
  easeInOutCubic,
  phaseT
} from '../scene/geometry-utils.js';

export class StageWeek3Gastrulation {
  constructor(materials) {
    this.materials = materials;
    this.rootObject = new THREE.Group();
    this.cycleDuration = 14.5;

    this.migratingCells = [];
    this.somiteBuds = [];
    this.buildScene();
  }

  getPhaseInfo(stageTime) {
    const t = stageTime % this.cycleDuration;
    if (t < 3.4) {
      return {
        step: 1,
        total: 4,
        label: 'Day 15: Primitive Streak & Primitive Node (Hensen’s Node) Establish Body Axes',
        cycleProgress: t / this.cycleDuration
      };
    } else if (t < 7.4) {
      return {
        step: 2,
        total: 4,
        label: 'Days 16–17 Gastrulation: Epiblast Cells Ingression Forms Mesoderm & Endoderm',
        cycleProgress: t / this.cycleDuration
      };
    } else if (t < 10.6) {
      return {
        step: 3,
        total: 4,
        label: 'Day 18 Notochord Induction: Solid Midline Notochordal Rod Extends Cranially',
        cycleProgress: t / this.cycleDuration
      };
    } else {
      return {
        step: 4,
        total: 4,
        label: 'Days 19–21 Neurulation Onset: Ectoderm Elevates Into Bilateral Neural Folds',
        cycleProgress: t / this.cycleDuration
      };
    }
  }

  /**
   * Creates a pear-shaped (wider cranially at z < 0, narrower caudally at z > 0)
   * curved germ-layer sheet whose vertices can be deformed live for neural folding!
   */
  createPearSheetGeometry(yOffset, thickness = 0.22, widthScale = 1.0) {
    const segU = 36; // across X (-1..+1)
    const segV = 40; // along Z (-1 cranial..+1 caudal)
    const geo = new THREE.BoxGeometry(2, thickness, 2, segU, 1, segV);
    const pos = geo.attributes.position;
    const baseCoords = new Float32Array(pos.count * 3);

    for (let i = 0; i < pos.count; i++) {
      const nx = pos.getX(i); // -1..1
      const ny = pos.getY(i); // -thickness/2..+thickness/2
      const nz = pos.getZ(i); // -1 (cranial) .. +1 (caudal)

      // Smooth pear contour: wide rounded cranial end (-Z), tapering toward caudal (+Z)
      const zNorm = (nz + 1) * 0.5; // 0 = cranial, 1 = caudal
      const ovalEdge = Math.sqrt(Math.max(0.001, 1 - nz * nz * 0.96));
      const pearTaper = THREE.MathUtils.lerp(1.18, 0.72, zNorm);
      const halfWidth = 3.15 * widthScale * ovalEdge * pearTaper;

      const x = nx * halfWidth;
      const z = nz * 3.85;
      // Gentle biological dorsal dome curvature
      const dome = -(x * x * 0.045 + z * z * 0.025);
      const y = yOffset + ny + dome;

      pos.setXYZ(i, x, y, z);
      baseCoords[i * 3] = x;
      baseCoords[i * 3 + 1] = y;
      baseCoords[i * 3 + 2] = z;
    }

    geo.computeVertexNormals();
    geo.userData.baseCoords = baseCoords;
    return geo;
  }

  buildScene() {
    this.discGroup = new THREE.Group();
    this.discGroup.rotation.set(0.58, -0.35, 0);

    // 1. Ectoderm (Dorsal layer — Electric Sky Blue, dynamically morphs neural folds & primitive groove!)
    this.ectoGeo = this.createPearSheetGeometry(0.55, 0.24, 1.0);
    this.ectoMesh = new THREE.Mesh(this.ectoGeo, this.materials.get('ectoderm'));
    this.discGroup.add(this.ectoMesh);

    // 2. Mesoderm (Middle layer — Vibrant Crimson-Coral, expands laterally as gastrulating cells ingress!)
    this.mesoGeo = this.createPearSheetGeometry(0.05, 0.26, 0.96);
    this.mesoMat = this.materials.get('mesoderm').clone();
    this.mesoMesh = new THREE.Mesh(this.mesoGeo, this.mesoMat);
    this.discGroup.add(this.mesoMesh);

    // 3. Endoderm (Ventral layer — Warm Golden Amber)
    this.endoGeo = this.createPearSheetGeometry(-0.46, 0.22, 0.98);
    this.endoMesh = new THREE.Mesh(this.endoGeo, this.materials.get('endoderm'));
    this.discGroup.add(this.endoMesh);

    // 4. Cutaway Translucent Amnion Rim above & Yolk Sac Roof below for anatomical context
    const amnionRimGeo = new THREE.SphereGeometry(
      3.9,
      36,
      16,
      0,
      Math.PI * 2,
      Math.PI * 0.28,
      Math.PI * 0.24
    );
    amnionRimGeo.scale(0.86, 0.72, 1.04);
    const amnionRim = new THREE.Mesh(amnionRimGeo, this.materials.get('amnioticSac'));
    amnionRim.position.set(0, -0.1, 0);
    this.discGroup.add(amnionRim);

    const yolkCupGeo = new THREE.SphereGeometry(
      3.75,
      36,
      16,
      0,
      Math.PI * 2,
      Math.PI * 0.54,
      Math.PI * 0.34
    );
    yolkCupGeo.scale(0.85, 0.55, 1.02);
    const yolkMat = this.materials.get('yolkSac').clone();
    yolkMat.opacity = 0.28;
    yolkMat.depthWrite = false;
    const yolkCup = new THREE.Mesh(yolkCupGeo, yolkMat);
    yolkCup.position.set(0, -0.45, 0);
    this.discGroup.add(yolkCup);

    // 5. Primitive Streak Groove & Hensen's Node (caudal midline: z = +3.1 to +0.2)
    const streakCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.52, 3.1),
      new THREE.Vector3(0, 0.64, 1.65),
      new THREE.Vector3(0, 0.72, 0.25)
    ]);
    const streakGeo = createTaperedTubeGeometry(streakCurve, 24, 12, (t) => 0.14 + t * 0.05);
    const streakMat = new THREE.MeshPhysicalMaterial({
      color: '#c084fc',
      emissive: '#9333ea',
      emissiveIntensity: 0.75,
      roughness: 0.25
    });
    this.streakMesh = new THREE.Mesh(streakGeo, streakMat);
    this.discGroup.add(this.streakMesh);

    // Elevated Primitive Node (Hensen's Node) with central primitive pit
    const nodeGeo = new THREE.TorusGeometry(0.28, 0.11, 12, 24);
    nodeGeo.rotateX(Math.PI * 0.5);
    this.nodeMesh = new THREE.Mesh(nodeGeo, streakMat);
    this.nodeMesh.position.set(0, 0.74, 0.18);
    this.discGroup.add(this.nodeMesh);

    // 6. Midline Notochordal Rod (extends cranially from Hensen's Node beneath Ectoderm: z = +0.1 to -3.1)
    const notoCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.14, 0.12),
      new THREE.Vector3(0, 0.18, -1.45),
      new THREE.Vector3(0, 0.02, -3.05)
    ]);
    const notoGeo = createTaperedTubeGeometry(notoCurve, 24, 12, (t) => 0.18 * (1 - t * 0.2));
    this.notochordMesh = new THREE.Mesh(notoGeo, this.materials.get('notochord'));
    this.discGroup.add(this.notochordMesh);

    // 7. Migrating Gastrulating Epiblast Cells (streaming medially → diving into groove → fanning into Mesoderm!)
    const cellGeo = new THREE.SphereGeometry(0.11, 10, 10);
    for (let side of [-1, 1]) {
      for (let i = 0; i < 18; i++) {
        const zEntry = 0.55 + (i % 6) * 0.44;
        const path = new THREE.CatmullRomCurve3([
          new THREE.Vector3(side * 2.1, 0.62, zEntry + 0.35), // Lateral epiblast
          new THREE.Vector3(side * 0.55, 0.76, zEntry),       // Converging on streak
          new THREE.Vector3(side * 0.06, 0.42, zEntry - 0.08),// Diving through primitive groove!
          new THREE.Vector3(side * 0.9, 0.12, zEntry - 0.45), // Spreading laterally as Mesoderm
          new THREE.Vector3(side * 2.3, -0.02, zEntry - 0.9)  // Lateral plate mesoderm
        ]);
        const cMat = new THREE.MeshBasicMaterial({
          color: '#38bdf8',
          transparent: true,
          opacity: 0.92
        });
        const m = new THREE.Mesh(cellGeo, cMat);
        this.discGroup.add(m);
        this.migratingCells.push({
          mesh: m,
          mat: cMat,
          path,
          progress: (i / 18) + (side > 0 ? 0.05 : 0),
          speed: 0.24 + (i % 3) * 0.04
        });
      }
    }

    // 8. Early Paraxial Somite Condensation Buds flanking the cranial midline (Phase 4)
    const somGeo = new THREE.SphereGeometry(0.22, 12, 10);
    somGeo.scale(1.15, 0.75, 0.95);
    const somMat = this.materials.get('somiteBead');
    for (let i = 0; i < 5; i++) {
      const z = -0.35 - i * 0.52;
      [-1, 1].forEach((side) => {
        const s = new THREE.Mesh(somGeo, somMat);
        s.position.set(side * 0.62, 0.24, z);
        this.discGroup.add(s);
        this.somiteBuds.push({ mesh: s, idx: i });
      });
    }

    this.rootObject.add(this.discGroup);
  }

  update(delta, stageTime, elapsed) {
    const t = stageTime % this.cycleDuration;

    const streakT = easeInOutCubic(phaseT(t, 0.2, 3.2));
    const ingressT = smoothstep(2.8, 4.6, t);
    const notoT = easeInOutCubic(phaseT(t, 7.2, 10.4));
    const neuralT = easeInOutCubic(phaseT(t, 10.4, 13.8));

    // 1. Primitive Streak & Node emerge
    this.streakMesh.scale.set(0.3 + streakT * 0.7, 0.3 + streakT * 0.7, Math.max(0.05, streakT));
    this.nodeMesh.scale.setScalar(Math.max(0.01, smoothstep(1.2, 3.2, t)));

    // 2. Mesoderm layer expands smoothly outward from midline as cells ingress
    const mesoSpread = 0.22 + easeInOutCubic(phaseT(t, 3.2, 7.6)) * 0.78;
    this.mesoMesh.scale.set(mesoSpread, 1, 0.55 + mesoSpread * 0.45);
    this.mesoMat.opacity = 0.35 + mesoSpread * 0.65;

    // 3. Migrating Gastrulation Cell Streams (color-shift cyan epiblast → coral mesoderm as they dive!)
    const cyanCol = new THREE.Color('#38bdf8');
    const coralCol = new THREE.Color('#fb7185');
    this.migratingCells.forEach((cell) => {
      cell.progress = (cell.progress + delta * cell.speed * (0.25 + ingressT * 1.15)) % 1;
      const pt = cell.path.getPointAt(cell.progress);
      cell.mesh.position.copy(pt);
      cell.mesh.visible = ingressT > 0.05;
      cell.mat.color.copy(cyanCol).lerp(coralCol, smoothstep(0.35, 0.65, cell.progress));
      const fade = Math.sin(cell.progress * Math.PI);
      cell.mesh.scale.setScalar(Math.max(0.01, fade * ingressT * 1.15));
    });

    // 4. Midline Notochord extends cranially from Hensen's node
    this.notochordMesh.visible = notoT > 0.02;
    this.notochordMesh.scale.set(1, 1, Math.max(0.01, notoT));

    // 5. Real-Time Ectoderm Morph: Primitive Groove indentation (caudal) + Elevating Neural Folds (cranial)!
    const pos = this.ectoGeo.attributes.position;
    const base = this.ectoGeo.userData.baseCoords;
    for (let i = 0; i < pos.count; i++) {
      const bx = base[i * 3];
      const by = base[i * 3 + 1];
      const bz = base[i * 3 + 2];
      let dy = 0;

      // Caudal primitive groove dip (z > 0.1)
      if (bz > 0.05 && streakT > 0.01) {
        const grooveProfile = Math.exp(-(bx * bx) / 0.14);
        const zMask = smoothstep(0.05, 0.6, bz) * (1 - smoothstep(2.7, 3.3, bz));
        dy -= grooveProfile * zMask * 0.28 * streakT;
      }

      // Cranial Neural Groove (dip at x=0) flanked by two elevated Neural Folds (peaks at |x| ≈ 0.58)
      if (bz < 0.2 && neuralT > 0.01) {
        const zMask = smoothstep(0.2, -0.5, bz) * (1 - smoothstep(-2.8, -3.5, bz));
        const foldRidge =
          Math.exp(-Math.pow(Math.abs(bx) - 0.56, 2) / 0.12) * 0.58;
        const centerGroove = -Math.exp(-(bx * bx) / 0.1) * 0.28;
        dy += (foldRidge + centerGroove) * zMask * neuralT;
      }

      pos.setXYZ(i, bx, by + dy, bz);
    }
    pos.needsUpdate = true;
    this.ectoGeo.computeVertexNormals();

    // 6. Paraxial Somite Buds condense alongside neural folds in Phase 4
    this.somiteBuds.forEach((s) => {
      const localS = smoothstep(10.8 + s.idx * 0.4, 12.2 + s.idx * 0.4, t);
      s.mesh.visible = localS > 0.02;
      s.mesh.scale.setScalar(Math.max(0.01, localS));
    });

    // Gentle showcase tilt sway
    this.discGroup.rotation.y = -0.35 + Math.sin(elapsed * 0.35) * 0.18;
    this.discGroup.rotation.x = 0.58 + Math.cos(elapsed * 0.28) * 0.06;
  }
}
