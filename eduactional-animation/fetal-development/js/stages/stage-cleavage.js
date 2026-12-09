/**
 * STAGE 5: Cleavage & The Morula (Days 1–4 — 5-Phase Mitotic Progression)
 * True animated mitotic cleavage inside a rigid, constant-diameter Zona Pellucida:
 * 1. 1-Cell Diploid Zygote (with 2 polar bodies in perivitelline space)
 * 2. 2-Cell Stage (~30h) — First mitotic cleavage division
 * 3. 4-Cell Stage (~48h) — Orthogonal tetrahedral blastomere division
 * 4. 8-Cell Stage (~72h) — Loose spherical totipotent blastomeres
 * 5. Compacted Morula (16–32 cells, Day 4) — Tight junctions flatten cells into mulberry sphere
 */

import * as THREE from 'three';
import {
  smoothstep,
  easeInOutCubic,
  phaseT
} from '../scene/geometry-utils.js';

export class StageCleavage {
  constructor(materials) {
    this.materials = materials;
    this.rootObject = new THREE.Group();
    this.cycleDuration = 15.0;

    this.cells = [];
    this.buildScene();
  }

  getPhaseInfo(stageTime) {
    const t = stageTime % this.cycleDuration;
    if (t < 2.5) {
      return {
        step: 1,
        total: 5,
        label: 'Day 0–1: Single-Cell Diploid Zygote Preparing for First Mitosis',
        cycleProgress: t / this.cycleDuration
      };
    } else if (t < 5.2) {
      return {
        step: 2,
        total: 5,
        label: 'Day 1 (~30h): 2-Cell Stage — First Cleavage Division Into Blastomeres',
        cycleProgress: t / this.cycleDuration
      };
    } else if (t < 8.0) {
      return {
        step: 3,
        total: 5,
        label: 'Day 2 (~45h): 4-Cell Stage — Orthogonal Mitotic Division (Constant Outer Size)',
        cycleProgress: t / this.cycleDuration
      };
    } else if (t < 11.0) {
      return {
        step: 4,
        total: 5,
        label: 'Day 3 (~72h): 8-Cell Stage — Loose Spherical Totipotent Blastomeres',
        cycleProgress: t / this.cycleDuration
      };
    } else {
      return {
        step: 5,
        total: 5,
        label: 'Day 4: Compaction Into the 16–32 Cell Mulberry-Like Morula',
        cycleProgress: t / this.cycleDuration
      };
    }
  }

  buildScene() {
    // 1. Constant-Diameter Rigid Translucent Zona Pellucida
    const zonaGeo = new THREE.SphereGeometry(3.05, 42, 36);
    this.zonaMesh = new THREE.Mesh(zonaGeo, this.materials.get('zonaPellucida'));
    this.rootObject.add(this.zonaMesh);

    // Subtle perivitelline polar bodies tucked inside the zona margin
    const polarMat = new THREE.MeshStandardMaterial({
      color: '#cbd5e1',
      emissive: '#64748b',
      emissiveIntensity: 0.25
    });
    const pb1 = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 12), polarMat);
    pb1.position.set(-2.25, 1.45, 0.35);
    this.rootObject.add(pb1);
    const pb2 = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 12), polarMat);
    pb2.position.set(-2.45, 1.05, 0.15);
    this.rootObject.add(pb2);

    // 2. Hierarchical 24-Blastomere Pool (smoothly splits 1 → 2 → 4 → 8 → 24 compacted!)
    this.morulaGroup = new THREE.Group();
    const cellGeo = new THREE.SphereGeometry(1.0, 24, 20);
    const baseMat = this.materials.get('blastomere');

    // Target layouts for each cleavage generation (always fitting neatly within r < 2.65!)
    const pos2 = [
      new THREE.Vector3(-1.02, 0, 0),
      new THREE.Vector3(1.02, 0, 0)
    ];

    // Regular tetrahedron for realistic 4-cell rotational human cleavage
    const pos4 = [
      new THREE.Vector3(-0.92, 0.72, 0.55),
      new THREE.Vector3(-0.92, -0.72, -0.55),
      new THREE.Vector3(0.92, 0.55, -0.72),
      new THREE.Vector3(0.92, -0.55, 0.72)
    ];

    // 8-cell stage (two staggered quartets)
    const pos8 = [
      new THREE.Vector3(-1.05, 0.92, 0.65),
      new THREE.Vector3(-0.35, 1.15, -0.82),
      new THREE.Vector3(-1.18, -0.68, -0.65),
      new THREE.Vector3(-0.45, -1.12, 0.78),
      new THREE.Vector3(1.05, 0.85, -0.72),
      new THREE.Vector3(0.38, 1.08, 0.85),
      new THREE.Vector3(1.15, -0.75, 0.62),
      new THREE.Vector3(0.45, -1.05, -0.82)
    ];

    // 24-cell compacted Morula (20 outer + 4 inner cells tightly clustered)
    const pos24 = [];
    for (let i = 0; i < 20; i++) {
      const phi = Math.acos(-1 + (2 * i + 1) / 20);
      const theta = Math.sqrt(20 * Math.PI) * phi;
      const r = 1.48;
      pos24.push(
        new THREE.Vector3(
          r * Math.cos(theta) * Math.sin(phi),
          r * Math.sin(theta) * Math.sin(phi),
          r * Math.cos(phi)
        )
      );
    }
    const inner4 = [
      new THREE.Vector3(0.42, 0.42, 0.42),
      new THREE.Vector3(-0.42, -0.42, 0.42),
      new THREE.Vector3(-0.42, 0.42, -0.42),
      new THREE.Vector3(0.42, -0.42, -0.42)
    ];
    pos24.push(...inner4);

    // Build all 24 blastomere meshes, mapping each to its parent in 1→2→4→8→24 lineage
    for (let i = 0; i < 24; i++) {
      const mat = baseMat.clone();
      const mesh = new THREE.Mesh(cellGeo, mat);

      // Add subtle glowing nucleus sphere inside each blastomere
      const nuc = new THREE.Mesh(
        new THREE.SphereGeometry(0.32, 12, 10),
        new THREE.MeshBasicMaterial({
          color: '#fbbf24',
          transparent: true,
          opacity: 0.45
        })
      );
      mesh.add(nuc);

      const parent8 = i % 8;
      const parent4 = Math.floor(parent8 / 2);
      const parent2 = Math.floor(parent4 / 2);

      this.morulaGroup.add(mesh);
      this.cells.push({
        mesh,
        mat,
        p1: new THREE.Vector3(0, 0, 0),
        p2: pos2[parent2],
        p4: pos4[parent4],
        p8: pos8[parent8],
        p24: pos24[i],
        idx: i,
        isOuterMorula: i < 20
      });
    }

    this.rootObject.add(this.morulaGroup);

    // 3. Ciliated Fallopian Tubal Drift Fluid Background
    const flowCount = 90;
    const flowGeo = new THREE.BufferGeometry();
    const flowPos = new Float32Array(flowCount * 3);
    for (let i = 0; i < flowCount; i++) {
      flowPos[i * 3] = (Math.random() - 0.5) * 18;
      flowPos[i * 3 + 1] = (Math.random() - 0.5) * 10;
      flowPos[i * 3 + 2] = (Math.random() - 0.5) * 10 - 2;
    }
    flowGeo.setAttribute('position', new THREE.BufferAttribute(flowPos, 3));
    this.flowParticles = new THREE.Points(
      flowGeo,
      new THREE.PointsMaterial({
        color: '#38bdf8',
        size: 0.13,
        transparent: true,
        opacity: 0.45,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    );
    this.rootObject.add(this.flowParticles);
  }

  update(delta, stageTime, elapsed) {
    const t = stageTime % this.cycleDuration;

    // Smooth division transition curves:
    const d12 = easeInOutCubic(phaseT(t, 2.2, 3.6));   // 1 → 2 cells
    const d24 = easeInOutCubic(phaseT(t, 4.9, 6.3));   // 2 → 4 cells
    const d48 = easeInOutCubic(phaseT(t, 7.7, 9.2));   // 4 → 8 cells
    const d8m = easeInOutCubic(phaseT(t, 10.6, 12.6)); // 8 → 24 morula
    const compact = smoothstep(12.2, 14.2, t);         // tight junction compaction!

    // Constant total cellular volume: r_n ≈ R_1 / n^(1/3)
    let r = THREE.MathUtils.lerp(2.15, 1.48, d12);
    r = THREE.MathUtils.lerp(r, 1.15, d24);
    r = THREE.MathUtils.lerp(r, 0.9, d48);
    r = THREE.MathUtils.lerp(r, 0.72, d8m);

    // Slight compaction flattening inward as E-cadherin tight junctions seal
    const radialPull = 1.0 - compact * 0.11;

    const tmpPos = new THREE.Vector3();
    this.cells.forEach((c) => {
      // Only render necessary blastomere count at earlier stages to prevent z-overlap!
      let active = true;
      if (d12 <= 0.001 && c.idx > 0) active = false;
      else if (d24 <= 0.001 && c.idx >= 2) active = false;
      else if (d48 <= 0.001 && c.idx >= 4) active = false;
      else if (d8m <= 0.001 && c.idx >= 8) active = false;

      // Map early indices cleanly onto distinct parents
      if (d12 > 0.001 && d24 <= 0.001) {
        active = c.idx === 0 || c.idx === 4;
      } else if (d24 > 0.001 && d48 <= 0.001) {
        active = c.idx === 0 || c.idx === 2 || c.idx === 4 || c.idx === 6;
      } else if (d48 > 0.001 && d8m <= 0.001) {
        active = c.idx < 8;
      }

      c.mesh.visible = active;
      if (!active) return;

      tmpPos.copy(c.p1);
      tmpPos.lerp(c.p2, d12);
      tmpPos.lerp(c.p4, d24);
      tmpPos.lerp(c.p8, d48);
      tmpPos.lerp(c.p24, d8m);
      tmpPos.multiplyScalar(radialPull);

      c.mesh.position.copy(tmpPos);

      // Gentle mitotic stretch pulse right as cleavage happens
      const pulse = 1.0 + Math.sin(elapsed * 2.5 + c.idx * 0.6) * 0.02;
      const cellR = r * pulse * (c.isOuterMorula ? 1.0 : 0.92);
      c.mesh.scale.setScalar(cellR);

      // Subtle golden-cyan glow boost on compaction junctions
      c.mat.emissiveIntensity = 0.16 + compact * 0.22;
    });

    // Gentle rolling tumble down the fallopian tube
    this.morulaGroup.rotation.y = elapsed * 0.22;
    this.morulaGroup.rotation.x = Math.sin(elapsed * 0.18) * 0.18;
    this.zonaMesh.rotation.y = elapsed * 0.08;

    // Tubal ciliary current particles drifting toward the uterus (right to left)
    if (this.flowParticles) {
      const pos = this.flowParticles.geometry.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        let x = pos.getX(i) - 2.1 * delta;
        if (x < -9) x = 9;
        pos.setX(i, x);
      }
      pos.needsUpdate = true;
    }
  }
}
