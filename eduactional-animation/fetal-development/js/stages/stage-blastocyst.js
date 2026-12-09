/**
 * STAGE 6: Blastocyst Formation & Zona Hatching (Days 5–6 — 4-Phase Progression)
 * True embryological sequence:
 * 1. Cavitation: Sodium-potassium pumps draw fluid into the morula, forming the Blastocoel cavity.
 * 2. Lineage Differentiation: Outer epithelial Trophoblast shell surrounds the cavity while
 *    pluripotent Inner Cell Mass (ICM / Embryoblast) clusters at the embryonic pole.
 * 3. Zona Thinning & Rupture: Proteolytic enzymes & expansion crack open the Zona Pellucida.
 * 4. Mechanical Zona Hatching: The blastocyst squeezes figure-8 style out of the breached shell,
 *    freeing itself to implant in the uterine endometrium.
 */

import * as THREE from 'three';
import {
  smoothstep,
  easeInOutCubic,
  phaseT
} from '../scene/geometry-utils.js';

export class StageBlastocyst {
  constructor(materials) {
    this.materials = materials;
    this.rootObject = new THREE.Group();
    this.cycleDuration = 14.0;

    this.trophoCells = [];
    this.icmCells = [];
    this.buildScene();
  }

  getPhaseInfo(stageTime) {
    const t = stageTime % this.cycleDuration;
    if (t < 3.4) {
      return {
        step: 1,
        total: 4,
        label: 'Day 5 Cavitation: Fluid Pumps Into the Center to Inflate the Blastocoel Cavity',
        cycleProgress: t / this.cycleDuration
      };
    } else if (t < 6.8) {
      return {
        step: 2,
        total: 4,
        label: 'Lineage Segregation: Outer Trophoblast (Future Placenta) & Polar Inner Cell Mass (Embryo)',
        cycleProgress: t / this.cycleDuration
      };
    } else if (t < 9.5) {
      return {
        step: 3,
        total: 4,
        label: 'Day 6 Zona Thinning: Enzymatic Digestion Creates a Rupture Breach in the Shell',
        cycleProgress: t / this.cycleDuration
      };
    } else {
      return {
        step: 4,
        total: 4,
        label: 'Zona Hatching: Expanding Blastocyst Squeezes Out of the Empty Zona Pellucida',
        cycleProgress: t / this.cycleDuration
      };
    }
  }

  buildScene() {
    // 1. Blastocyst Entity (begins centered inside Zona at x = +1.5, hatches left to x = -2.2!)
    this.blastocystGroup = new THREE.Group();

    // A. Translucent outer Trophoblast membrane sphere
    const trophoShellGeo = new THREE.SphereGeometry(2.35, 36, 32);
    this.trophoShellMat = this.materials.get('trophoblastCell').clone();
    this.trophoShellMesh = new THREE.Mesh(trophoShellGeo, this.trophoShellMat);
    this.blastocystGroup.add(this.trophoShellMesh);

    // Tiled epithelial Trophoblast cells embedded smoothly around the perimeter
    const tCellGeo = new THREE.SphereGeometry(0.42, 12, 10);
    tCellGeo.scale(1.15, 0.55, 1.15);
    const tCellMat = new THREE.MeshPhysicalMaterial({
      color: '#93c5fd',
      emissive: '#2563eb',
      emissiveIntensity: 0.25,
      roughness: 0.25,
      clearcoat: 0.6,
      transparent: true,
      opacity: 0.72
    });
    const tCount = 46;
    const up = new THREE.Vector3(0, 1, 0);
    for (let i = 0; i < tCount; i++) {
      const phi = Math.acos(-1 + (2 * i + 1) / tCount);
      const theta = Math.sqrt(tCount * Math.PI) * phi;
      const dir = new THREE.Vector3(
        Math.cos(theta) * Math.sin(phi),
        Math.sin(theta) * Math.sin(phi),
        Math.cos(phi)
      );
      // Leave clean front viewing window slightly sparser so ICM & Blastocoel read clearly
      if (dir.z > 0.72) continue;

      const cell = new THREE.Mesh(tCellGeo, tCellMat);
      cell.quaternion.setFromUnitVectors(up, dir);
      cell.userData = { dir };
      this.blastocystGroup.add(cell);
      this.trophoCells.push(cell);
    }

    // B. Expanding Fluid-Filled Blastocoel Cavity (eccentric luminous cyan pool)
    const cavityGeo = new THREE.SphereGeometry(1.75, 28, 24);
    this.cavityMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#38bdf8'),
      emissive: new THREE.Color('#0284c7'),
      emissiveIntensity: 0.35,
      roughness: 0.08,
      clearcoat: 0.9,
      transparent: true,
      opacity: 0.38,
      depthWrite: false
    });
    this.blastocoelMesh = new THREE.Mesh(cavityGeo, this.cavityMat);
    this.blastocoelMesh.position.set(0.45, -0.35, 0);
    this.blastocystGroup.add(this.blastocoelMesh);

    // C. Inner Cell Mass (ICM / Embryoblast — tightly clustered pluripotent stem cells at upper-left pole)
    this.icmGroup = new THREE.Group();
    const icmCellGeo = new THREE.SphereGeometry(0.32, 16, 14);
    const icmMat = this.materials.get('innerCellMass');
    for (let i = 0; i < 24; i++) {
      const phi = Math.acos(-1 + (2 * i + 1) / 24);
      const theta = Math.sqrt(24 * Math.PI) * phi;
      const r = 0.25 + (i % 4) * 0.22;
      const cell = new THREE.Mesh(icmCellGeo, icmMat);
      const startPos = new THREE.Vector3(
        Math.cos(theta) * Math.sin(phi) * 1.15,
        Math.sin(theta) * Math.sin(phi) * 1.15,
        Math.cos(phi) * 1.15
      );
      const polePos = new THREE.Vector3(
        -0.95 + Math.cos(theta) * Math.sin(phi) * r * 0.85,
        0.9 + Math.sin(theta) * Math.sin(phi) * r * 0.72,
        Math.cos(phi) * r * 0.75
      );
      cell.userData = { startPos, polePos };
      this.icmGroup.add(cell);
      this.icmCells.push(cell);
    }
    this.blastocystGroup.add(this.icmGroup);

    this.rootObject.add(this.blastocystGroup);

    // 2. Two-Hemisphere Zona Pellucida Shell (cracks open cleanly on its -X side during Phase 3!)
    this.zonaGroup = new THREE.Group();
    this.zonaGroup.position.set(1.5, 0, 0);

    this.zonaMat = this.materials.get('zonaPellucida').clone();
    // Main husk (right/back three-quarters of sphere)
    const huskGeo = new THREE.SphereGeometry(
      2.62,
      36,
      28,
      -Math.PI * 0.65,
      Math.PI * 1.55,
      0,
      Math.PI
    );
    this.zonaHusk = new THREE.Mesh(huskGeo, this.zonaMat);
    this.zonaGroup.add(this.zonaHusk);

    // Hinged breach flap on -X face that swings open as hatching initiates
    const flapGeo = new THREE.SphereGeometry(
      2.62,
      18,
      20,
      Math.PI * 0.88,
      Math.PI * 0.48,
      Math.PI * 0.2,
      Math.PI * 0.6
    );
    this.zonaFlap = new THREE.Mesh(flapGeo, this.zonaMat);
    this.zonaGroup.add(this.zonaFlap);

    // Glowing rupture rim around the hatching slit
    const rimGeo = new THREE.TorusGeometry(1.18, 0.06, 10, 32);
    rimGeo.rotateY(Math.PI * 0.5);
    this.rimMat = new THREE.MeshBasicMaterial({
      color: '#00f0ff',
      transparent: true,
      opacity: 0
    });
    this.ruptureRim = new THREE.Mesh(rimGeo, this.rimMat);
    this.ruptureRim.position.set(-2.35, 0, 0);
    this.zonaGroup.add(this.ruptureRim);

    this.rootObject.add(this.zonaGroup);
  }

  update(delta, stageTime, elapsed) {
    const t = stageTime % this.cycleDuration;

    const cavT = easeInOutCubic(phaseT(t, 0.3, 3.8));    // Blastocoel inflation
    const segT = easeInOutCubic(phaseT(t, 2.8, 6.4));    // ICM polar compaction
    const crackT = easeInOutCubic(phaseT(t, 6.6, 9.2));  // Zona breach opening
    const hatchT = easeInOutCubic(phaseT(t, 8.8, 13.4)); // Figure-8 squeeze & escape!

    // 1. Blastocoel cavity swells from tiny center droplet to eccentric fluid chamber
    const cavScale = 0.12 + cavT * 0.88;
    this.blastocoelMesh.scale.setScalar(cavScale);
    this.cavityMat.opacity = 0.1 + cavT * 0.34;

    // 2. ICM cells segregate from uniform core toward the embryonic pole
    this.icmCells.forEach((cell) => {
      cell.position.lerpVectors(cell.userData.startPos, cell.userData.polePos, segT);
    });

    // 3. Trophoblast expands smoothly from morula size (1.85) to expanded blastocyst (2.32)
    const rTropho = THREE.MathUtils.lerp(1.85, 2.32, cavT);
    this.trophoShellMesh.scale.setScalar(rTropho / 2.35);
    this.trophoCells.forEach((cell) => {
      cell.position.copy(cell.userData.dir).multiplyScalar(rTropho - 0.08);
    });

    // 4. Zona Pellucida breach flap hinges open & rupture rim pulses cyan
    this.zonaFlap.rotation.y = crackT * 0.65;
    this.zonaFlap.position.x = -crackT * 0.35;
    this.zonaFlap.position.z = crackT * 0.45;
    this.rimMat.opacity = crackT * (1 - hatchT * 0.65) * (0.6 + Math.sin(elapsed * 5) * 0.25);
    this.zonaMat.opacity = 0.38 - crackT * 0.1;

    // 5. Mechanical Figure-8 Hatching Squeeze (blastocyst elongates along X as it passes through the slit!)
    const squeezePinch = Math.sin(hatchT * Math.PI); // peaks mid-exit!
    const stretchX = 1.0 + squeezePinch * 0.26;
    const compressYZ = 1.0 - squeezePinch * 0.16;
    const breath = 1.0 + Math.sin(elapsed * 2.4) * 0.02;

    this.blastocystGroup.position.x = THREE.MathUtils.lerp(1.5, -2.55, hatchT);
    this.blastocystGroup.position.y = Math.sin(elapsed * 1.4) * 0.1;
    this.blastocystGroup.scale.set(
      stretchX * breath,
      compressYZ * breath,
      compressYZ * breath
    );
    this.blastocystGroup.rotation.y = Math.sin(elapsed * 0.4) * 0.16;
  }
}
