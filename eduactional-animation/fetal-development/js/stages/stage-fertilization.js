/**
 * STAGE 4: Meeting & Fertilization (4-Phase Progression)
 * True biological sequence:
 * 1. Corona Penetration & ZP3 Binding: Winning sperm navigates past corona cells to dock on the Zona Pellucida.
 * 2. Acrosome Reaction & Membrane Fusion: Enzymatic burst digests a zona channel; sperm fuses with oolemma.
 * 3. Traveling Calcium Wave & Cortical Block: Luminous spherical-cap Ca2+ wave sweeps from the exact fusion site
 *    across the entire oocyte, triggering cortical granules to harden the zona (blocking polyspermy) and extruding
 *    the second polar body.
 * 4. Pronuclear Migration & Syngamy: Male (cyan) & female (rose) pronuclei glide together along a microtubule aster
 *    and unite into the diploid 46-chromosome zygote!
 */

import * as THREE from 'three';
import {
  createDetailedSperm,
  updateSpermFlagellum,
  createRadialGlowTexture,
  smoothstep,
  easeInOutCubic,
  phaseT
} from '../scene/geometry-utils.js';

export class StageFertilization {
  constructor(materials) {
    this.materials = materials;
    this.rootObject = new THREE.Group();
    this.cycleDuration = 14.5;

    this.swarmingSperm = [];
    this.corticalGranules = [];
    this.acrosomeSparks = [];
    this.coronaCells = [];

    // Exact docking direction on oocyte surface (upper-right front)
    this.entryDir = new THREE.Vector3(0.76, 0.56, 0.33).normalize();

    this.buildScene();
  }

  getPhaseInfo(stageTime) {
    const t = stageTime % this.cycleDuration;
    if (t < 3.4) {
      return {
        step: 1,
        total: 4,
        label: 'ZP3 Docking: Winning Sperm Navigates the Corona Radiata & Binds the Zona Pellucida',
        cycleProgress: t / this.cycleDuration
      };
    } else if (t < 6.4) {
      return {
        step: 2,
        total: 4,
        label: 'Acrosome Reaction & Fusion: Enzymes Tunnel Through the Zona to Fuse With Oolemma',
        cycleProgress: t / this.cycleDuration
      };
    } else if (t < 10.2) {
      return {
        step: 3,
        total: 4,
        label: 'Calcium Wave & Cortical Block: Ca²⁺ Wave Sweeps the Egg, Hardening the Zona Against Polyspermy',
        cycleProgress: t / this.cycleDuration
      };
    } else {
      return {
        step: 4,
        total: 4,
        label: 'Syngamy: Paternal & Maternal Pronuclei Unite Into a 46-Chromosome Diploid Zygote',
        cycleProgress: t / this.cycleDuration
      };
    }
  }

  buildScene() {
    // 1. Translucent Oocyte Cytoplasm (Vitellus) so internal pronuclei are vividly visible
    const eggGeo = new THREE.SphereGeometry(2.35, 42, 36);
    this.eggMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#ffbe3b'),
      emissive: new THREE.Color('#b45309'),
      emissiveIntensity: 0.22,
      roughness: 0.28,
      clearcoat: 0.65,
      transparent: true,
      opacity: 0.55,
      depthWrite: false
    });
    this.eggMesh = new THREE.Mesh(eggGeo, this.eggMat);
    this.rootObject.add(this.eggMesh);

    // 2. Traveling Calcium Wave Shell (custom vertex-color spherical cap sweep from entryDir!)
    const waveGeo = new THREE.SphereGeometry(2.42, 42, 36);
    const vCount = waveGeo.attributes.position.count;
    const waveColors = new Float32Array(vCount * 3);
    waveGeo.setAttribute('color', new THREE.BufferAttribute(waveColors, 3));
    this.waveGeo = waveGeo;
    this.waveDotProducts = new Float32Array(vCount);
    const tmpV = new THREE.Vector3();
    for (let i = 0; i < vCount; i++) {
      tmpV.fromBufferAttribute(waveGeo.attributes.position, i).normalize();
      this.waveDotProducts[i] = tmpV.dot(this.entryDir); // +1 at entry site, -1 at antipode
    }
    this.calciumWaveMat = new THREE.MeshBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    this.calciumWaveMesh = new THREE.Mesh(waveGeo, this.calciumWaveMat);
    this.rootObject.add(this.calciumWaveMesh);

    // 3. Cortical Granules arrayed just beneath the oolemma
    const granGeo = new THREE.SphereGeometry(0.08, 8, 8);
    const granMat = new THREE.MeshStandardMaterial({
      color: '#38bdf8',
      emissive: '#00f0ff',
      emissiveIntensity: 0.6
    });
    const granCount = 56;
    for (let i = 0; i < granCount; i++) {
      const phi = Math.acos(-1 + (2 * i + 1) / granCount);
      const theta = Math.sqrt(granCount * Math.PI) * phi;
      const dir = new THREE.Vector3(
        Math.cos(theta) * Math.sin(phi),
        Math.sin(theta) * Math.sin(phi),
        Math.cos(phi)
      );
      const m = new THREE.Mesh(granGeo, granMat);
      m.position.copy(dir).multiplyScalar(2.18);
      m.userData = { dir, dot: dir.dot(this.entryDir) };
      this.rootObject.add(m);
      this.corticalGranules.push(m);
    }

    // 4. Translucent Zona Pellucida (transitions from cyan-glass to hardened warm amber!)
    const zonaGeo = new THREE.SphereGeometry(3.05, 42, 36);
    this.zonaMat = this.materials.get('zonaPellucida').clone();
    this.zonaMesh = new THREE.Mesh(zonaGeo, this.zonaMat);
    this.rootObject.add(this.zonaMesh);

    // 5. Partial Outer Corona Radiata Cells (leaving front-center clear for clear viewing)
    const coronaGeo = new THREE.SphereGeometry(0.24, 10, 10);
    const coronaMat = this.materials.get('coronaCell');
    for (let i = 0; i < 36; i++) {
      const phi = Math.acos(-1 + (2 * i + 1) / 36);
      const theta = Math.sqrt(36 * Math.PI) * phi;
      const dir = new THREE.Vector3(
        Math.cos(theta) * Math.sin(phi),
        Math.sin(theta) * Math.sin(phi),
        Math.cos(phi)
      );
      // Leave viewing window facing camera (+Z) so pronuclei stay unobstructed
      if (dir.z > 0.55) continue;
      const cell = new THREE.Mesh(coronaGeo, coronaMat);
      cell.position.copy(dir).multiplyScalar(3.45);
      cell.userData = { dir, baseR: 3.45 };
      this.rootObject.add(cell);
      this.coronaCells.push(cell);
    }

    // 6. Second Polar Body (extrudes into perivitelline space upon activation)
    this.polarBody = new THREE.Mesh(
      new THREE.SphereGeometry(0.32, 16, 16),
      new THREE.MeshPhysicalMaterial({
        color: '#e2e8f0',
        emissive: '#94a3b8',
        emissiveIntensity: 0.35,
        roughness: 0.25
      })
    );
    this.rootObject.add(this.polarBody);

    // 7. Male & Female Pronuclei + Syngamy Glow + Microtubule Aster
    this.malePronucleus = new THREE.Mesh(
      new THREE.SphereGeometry(0.55, 24, 24),
      new THREE.MeshPhysicalMaterial({
        color: '#38bdf8',
        emissive: '#0284c7',
        emissiveIntensity: 0.85,
        roughness: 0.2,
        clearcoat: 0.8,
        transparent: true,
        opacity: 0.92
      })
    );
    this.rootObject.add(this.malePronucleus);

    this.femalePronucleus = new THREE.Mesh(
      new THREE.SphereGeometry(0.58, 24, 24),
      new THREE.MeshPhysicalMaterial({
        color: '#fb7185',
        emissive: '#e11d48',
        emissiveIntensity: 0.85,
        roughness: 0.2,
        clearcoat: 0.8,
        transparent: true,
        opacity: 0.92
      })
    );
    this.rootObject.add(this.femalePronucleus);

    // Diploid Syngamy Radiant Burst Halo
    this.syngamyGlow = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: createRadialGlowTexture('#e0f2fe'),
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    );
    this.syngamyGlow.scale.set(3.4, 3.4, 1);
    this.rootObject.add(this.syngamyGlow);

    // 8. Winning Sperm approaching along -entryDir directly into entry site
    this.winningSperm = createDetailedSperm(this.materials, {
      scale: 0.95,
      tailSegments: 24,
      tailLength: 2.6,
      capacitated: true
    });
    const inwardDir = this.entryDir.clone().negate();
    this.winningSperm.quaternion.setFromUnitVectors(new THREE.Vector3(1, 0, 0), inwardDir);
    this.rootObject.add(this.winningSperm);

    // Acrosomal Enzyme Burst Particles at entry site
    const sparkGeo = new THREE.SphereGeometry(0.075, 8, 8);
    const sparkMat = new THREE.MeshBasicMaterial({
      color: '#00f0ff',
      transparent: true,
      opacity: 0.9
    });
    for (let i = 0; i < 24; i++) {
      const m = new THREE.Mesh(sparkGeo, sparkMat);
      const perp = new THREE.Vector3(
        Math.random() - 0.5,
        Math.random() - 0.5,
        Math.random() - 0.5
      ).normalize();
      m.userData = { perp, speed: 0.6 + Math.random() * 1.1 };
      this.rootObject.add(m);
      this.acrosomeSparks.push(m);
    }

    // 9. Competing Swarming Sperm (correctly oriented head-first toward egg center, repelled after cortical block!)
    const outsideCount = 14;
    for (let i = 0; i < outsideCount; i++) {
      const sp = createDetailedSperm(this.materials, {
        scale: 0.72,
        tailSegments: 18,
        tailLength: 2.1,
        capacitated: true
      });
      const angle = (i / outsideCount) * Math.PI * 2 + 0.4;
      const elev = (Math.sin(i * 2.1) * 0.55);
      const dir = new THREE.Vector3(
        Math.cos(angle) * Math.cos(elev),
        Math.sin(elev),
        Math.sin(angle) * Math.cos(elev)
      ).normalize();
      // Skip spots too close to winning sperm entry
      if (dir.dot(this.entryDir) > 0.85) dir.negate();

      const baseR = 3.55 + (i % 3) * 0.45;
      sp.position.copy(dir).multiplyScalar(baseR);
      const toCenter = dir.clone().negate();
      sp.quaternion.setFromUnitVectors(new THREE.Vector3(1, 0, 0), toCenter);
      this.rootObject.add(sp);
      this.swarmingSperm.push({ mesh: sp, dir, baseR, phase: i * 1.1 });
    }
  }

  update(delta, stageTime, elapsed) {
    const t = stageTime % this.cycleDuration;

    // 1. Winning Sperm approach → zona tunneling → fusion (Phases 1-2)
    const approachT = easeInOutCubic(phaseT(t, 0.0, 3.4));
    const tunnelT = easeInOutCubic(phaseT(t, 3.4, 6.2));
    const fusedT = smoothstep(6.0, 7.2, t);

    let winnerDist = THREE.MathUtils.lerp(5.4, 3.18, approachT);
    winnerDist = THREE.MathUtils.lerp(winnerDist, 2.22, tunnelT);
    this.winningSperm.position.copy(this.entryDir).multiplyScalar(winnerDist);
    // Once fused, the sperm head dissolves into the male pronucleus while tail fades outside
    const headFade = 1.0 - smoothstep(6.2, 8.2, t);
    this.winningSperm.visible = headFade > 0.02;
    this.winningSperm.scale.setScalar(0.95 * Math.max(0.01, headFade));
    updateSpermFlagellum(this.winningSperm, elapsed, 18, 0.32, 0, 0.3);

    // 2. Acrosome Reaction Enzyme Sparkles (Phase 2)
    const acroT = phaseT(t, 3.3, 6.2);
    const entrySurface = this.entryDir.clone().multiplyScalar(2.85);
    this.acrosomeSparks.forEach((sp) => {
      if (acroT > 0 && acroT < 1) {
        sp.visible = true;
        const d = sp.userData;
        sp.position.copy(entrySurface).addScaledVector(d.perp, acroT * d.speed * 1.45);
        sp.scale.setScalar(Math.sin(acroT * Math.PI) * 1.25);
      } else {
        sp.visible = false;
      }
    });

    // 3. Traveling Spherical-Cap Calcium Wave (Phase 3: sweeps dot product from +1 down to -1!)
    const waveT = phaseT(t, 6.1, 10.0);
    if (waveT > 0 && waveT < 1) {
      const waveFront = 1.15 - waveT * 2.4; // sweeps from +1.15 across sphere to -1.25
      const colors = this.waveGeo.attributes.color;
      for (let i = 0; i < this.waveDotProducts.length; i++) {
        const dot = this.waveDotProducts[i];
        const dist = Math.abs(dot - waveFront);
        const band = Math.exp(-dist * dist * 16.0);
        const wake = dot > waveFront ? 0.22 * (1 - waveT) : 0;
        const intensity = Math.min(1, band + wake);
        colors.setXYZ(i, intensity * 0.25, intensity * 0.95, intensity * 1.0);
      }
      colors.needsUpdate = true;
      this.calciumWaveMat.opacity = Math.sin(waveT * Math.PI) * 0.95;
    } else {
      this.calciumWaveMat.opacity = 0;
    }

    // 4. Cortical Granules exocytose as the Ca2+ wave passes them & Zona hardens to amber!
    const blockT = smoothstep(6.6, 9.6, t);
    const waveFrontNow = 1.15 - waveT * 2.4;
    this.corticalGranules.forEach((g) => {
      const passed = waveT > 0 && g.userData.dot > waveFrontNow;
      const r = passed ? THREE.MathUtils.lerp(2.18, 2.72, blockT) : 2.18;
      g.position.copy(g.userData.dir).multiplyScalar(r);
      g.scale.setScalar(passed ? Math.max(0.25, 1.35 - blockT * 0.8) : 0.85);
    });

    // Zona Pellucida hardens from cool cyan glass to golden-amber polyspermy barrier
    this.zonaMat.color.set('#e0f2fe').lerp(new THREE.Color('#fed7aa'), blockT);
    this.zonaMat.emissive.set('#38bdf8').lerp(new THREE.Color('#f59e0b'), blockT);
    this.zonaMat.emissiveIntensity = 0.14 + blockT * 0.42;
    this.zonaMat.opacity = 0.3 + blockT * 0.22;

    // Competing sperm bounce back as zona hardens!
    this.swarmingSperm.forEach((item) => {
      const repel = blockT * 1.35;
      const pulse = Math.sin(elapsed * 4.0 + item.phase) * 0.12;
      item.mesh.position.copy(item.dir).multiplyScalar(item.baseR + repel + pulse);
      updateSpermFlagellum(item.mesh, elapsed, 13, 0.24, item.phase, 0.2);
    });

    // 5. Second Polar Body Extrusion (emerges into perivitelline space in Phase 3-4)
    const polarT = smoothstep(7.2, 9.6, t);
    const polarDir = new THREE.Vector3(-0.72, -0.58, 0.35).normalize();
    this.polarBody.position.copy(polarDir).multiplyScalar(THREE.MathUtils.lerp(1.9, 2.68, polarT));
    this.polarBody.scale.setScalar(0.35 + polarT * 0.65);

    // 6. Male & Female Pronuclei Migration & Syngamy (Phase 4)
    const pronucAppear = smoothstep(8.2, 9.8, t);
    const mergeT = easeInOutCubic(phaseT(t, 10.0, 13.4));
    const syngamyFlash = smoothstep(12.2, 13.5, t) * (1 - smoothstep(13.8, 14.5, t));

    this.malePronucleus.visible = pronucAppear > 0.02;
    this.malePronucleus.scale.setScalar(Math.max(0.01, pronucAppear * (1 + syngamyFlash * 0.25)));
    this.malePronucleus.position.lerpVectors(
      this.entryDir.clone().multiplyScalar(1.55),
      new THREE.Vector3(0.08, 0.04, 0),
      mergeT
    );

    this.femalePronucleus.scale.setScalar(0.75 + pronucAppear * 0.25 + syngamyFlash * 0.25);
    this.femalePronucleus.position.lerpVectors(
      new THREE.Vector3(-1.1, -0.55, 0.1),
      new THREE.Vector3(-0.08, -0.04, 0),
      mergeT
    );

    if (this.syngamyGlow) {
      this.syngamyGlow.material.opacity = syngamyFlash * 0.9;
      const gs = 2.6 + syngamyFlash * 2.2;
      this.syngamyGlow.scale.set(gs, gs, 1);
    }

    // Subtle biological rotation
    this.zonaMesh.rotation.y = elapsed * 0.04;
  }
}
