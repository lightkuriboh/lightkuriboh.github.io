/**
 * STAGE 1: Ovarian Ovulation & Follicle Rupture (4-Phase Progression)
 * Sculpted ovary with embedded antral follicles and dominant Graafian follicle,
 * LH-induced stigma rupture, golden follicular fluid jet carrying the cumulus-oocyte
 * complex, and ciliated curved fimbriae sweeping the egg into the fallopian ampulla.
 */

import * as THREE from 'three';
import {
  createTaperedTubeGeometry,
  createOrganicSphereGeometry,
  createRadialGlowTexture,
  smoothstep,
  easeInOutCubic,
  phaseT
} from '../scene/geometry-utils.js';

export class StageOvulation {
  constructor(materials) {
    this.materials = materials;
    this.rootObject = new THREE.Group();
    this.cycleDuration = 13.0;

    this.fimbriaeArms = [];
    this.fluidDroplets = [];

    this.buildScene();
  }

  getPhaseInfo(stageTime) {
    const t = stageTime % this.cycleDuration;
    if (t < 3.0) {
      return {
        step: 1,
        total: 4,
        label: 'LH Surge: Dominant Graafian Follicle Swells & Stigma Thins',
        cycleProgress: t / this.cycleDuration
      };
    } else if (t < 6.2) {
      return {
        step: 2,
        total: 4,
        label: 'Follicular Rupture: Follicular Fluid Expels the Secondary Oocyte',
        cycleProgress: t / this.cycleDuration
      };
    } else if (t < 9.8) {
      return {
        step: 3,
        total: 4,
        label: 'Fimbrial Capture: Sweeping Ciliated Fimbriae Draw the Egg Into the Infundibulum',
        cycleProgress: t / this.cycleDuration
      };
    } else {
      return {
        step: 4,
        total: 4,
        label: 'Tubal Entry: Oocyte Enters Fallopian Ampulla; Ruptured Follicle Begins Luteinization',
        cycleProgress: t / this.cycleDuration
      };
    }
  }

  buildScene() {
    // 1. Sculpted Almond-Shaped Ovary with subtle surface lobulations
    const ovaryGeo = createOrganicSphereGeometry(3.6, 40, 32, (nx, ny, nz) => {
      return (
        Math.sin(nx * 5.2 + ny * 3.1) * 0.14 +
        Math.cos(ny * 6.5 - nz * 4.2) * 0.1 +
        Math.sin(nz * 8.0) * 0.05
      );
    });
    ovaryGeo.scale(1.38, 0.92, 0.85);
    this.ovaryMesh = new THREE.Mesh(ovaryGeo, this.materials.get('ovaryTissue'));
    this.ovaryMesh.position.set(-5.0, -0.3, 0);
    this.rootObject.add(this.ovaryMesh);

    // Subtle secondary primordial/antral follicles embedded on ovarian cortex
    const minorFollicleMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#fbcfe8'),
      emissive: new THREE.Color('#be123c'),
      emissiveIntensity: 0.25,
      roughness: 0.25,
      transparent: true,
      opacity: 0.6
    });
    [
      [-6.8, 1.5, 1.8, 0.72],
      [-5.6, -2.1, 2.0, 0.62],
      [-7.4, -0.8, -1.6, 0.68],
      [-4.2, -1.9, -1.8, 0.55]
    ].forEach(([x, y, z, r]) => {
      const m = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 14), minorFollicleMat);
      m.position.set(x, y, z);
      this.rootObject.add(m);
    });

    // 2. Dominant Graafian Follicle (fluid-filled blister on right cortex of ovary)
    this.follicleGroup = new THREE.Group();
    this.follicleGroup.position.set(-1.7, 0.75, 0.65);

    const follicleGeo = createOrganicSphereGeometry(1.75, 28, 24, (nx, ny, nz) => {
      return Math.sin(nx * 4) * Math.cos(ny * 4) * 0.05;
    });
    this.follicleMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#fda4af'),
      emissive: new THREE.Color('#ff2a70'),
      emissiveIntensity: 0.35,
      roughness: 0.16,
      clearcoat: 0.8,
      transparent: true,
      opacity: 0.78
    });
    this.follicleMesh = new THREE.Mesh(follicleGeo, this.follicleMat);
    this.follicleGroup.add(this.follicleMesh);

    // Glowing stigma rupture crater on outer apex of follicle
    const stigmaGeo = new THREE.TorusGeometry(0.62, 0.16, 12, 24);
    stigmaGeo.rotateY(Math.PI * 0.45);
    this.stigmaMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#fef08a'),
      emissive: new THREE.Color('#f59e0b'),
      emissiveIntensity: 0.7,
      roughness: 0.3
    });
    this.stigmaMesh = new THREE.Mesh(stigmaGeo, this.stigmaMat);
    this.stigmaMesh.position.set(1.42, 0.25, 0.1);
    this.follicleGroup.add(this.stigmaMesh);

    // Soft LH Surge glow behind follicle
    const glowTex = createRadialGlowTexture('#ff2a70');
    this.lhGlow = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: glowTex,
        transparent: true,
        opacity: 0.5,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    );
    this.lhGlow.scale.set(5.5, 5.5, 1);
    this.follicleGroup.add(this.lhGlow);

    this.rootObject.add(this.follicleGroup);

    // 3. Cumulus-Oocyte Complex (Secondary Oocyte + Polar Body + Zona + Corona Radiata)
    this.eggGroup = new THREE.Group();

    // Oocyte cytoplasm (Vitellus)
    const eggCoreGeo = new THREE.SphereGeometry(0.92, 32, 32);
    this.eggCore = new THREE.Mesh(eggCoreGeo, this.materials.get('oocyteCytoplasm'));
    this.eggGroup.add(this.eggCore);

    // Subtle Metaphase II chromosomal spindle & first polar body
    const polarBody = new THREE.Mesh(
      new THREE.SphereGeometry(0.16, 12, 12),
      new THREE.MeshStandardMaterial({
        color: '#e2e8f0',
        emissive: '#94a3b8',
        emissiveIntensity: 0.35
      })
    );
    polarBody.position.set(-0.78, 0.56, 0.15);
    this.eggGroup.add(polarBody);

    // Iridescent Translucent Zona Pellucida
    const zonaGeo = new THREE.SphereGeometry(1.22, 32, 32);
    this.zonaMesh = new THREE.Mesh(zonaGeo, this.materials.get('zonaPellucida'));
    this.eggGroup.add(this.zonaMesh);

    // Radiating Corona Radiata granulosa cells (Fibonacci sphere)
    const coronaCount = 64;
    const coronaGeo = new THREE.SphereGeometry(0.17, 10, 10);
    const coronaMat = this.materials.get('coronaCell');
    this.coronaGroup = new THREE.Group();

    for (let i = 0; i < coronaCount; i++) {
      const phi = Math.acos(-1 + (2 * i + 1) / coronaCount);
      const theta = Math.sqrt(coronaCount * Math.PI) * phi;
      const r = 1.44 + (i % 3) * 0.08;
      const cell = new THREE.Mesh(coronaGeo, coronaMat);
      cell.position.set(
        r * Math.cos(theta) * Math.sin(phi),
        r * Math.sin(theta) * Math.sin(phi),
        r * Math.cos(phi)
      );
      this.coronaGroup.add(cell);
    }
    this.eggGroup.add(this.coronaGroup);
    this.rootObject.add(this.eggGroup);

    // Smooth trajectory curve: inside follicle → burst out → swept into fallopian ampulla
    this.oocytePath = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-1.3, 0.85, 0.68), // inside Graafian follicle
      new THREE.Vector3(0.45, 1.15, 0.85), // emerging at stigma
      new THREE.Vector3(2.35, 1.0, 0.65),  // caught by fimbrial currents
      new THREE.Vector3(4.8, 0.25, 0.25),  // entering infundibulum funnel
      new THREE.Vector3(7.6, -0.55, -0.1)  // gliding into fallopian ampulla
    ]);

    // 4. Anatomically Curved Translucent Fallopian Tube (Infundibulum → Ampulla)
    const tubeCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(3.75, 0.6, 0.4),
      new THREE.Vector3(5.6, -0.05, 0.15),
      new THREE.Vector3(7.8, -0.65, -0.15),
      new THREE.Vector3(10.0, -0.25, -0.55)
    ]);
    const tubeGeo = createTaperedTubeGeometry(
      tubeCurve,
      36,
      24,
      (t) => THREE.MathUtils.lerp(2.25, 1.18, Math.pow(t, 0.7)),
      { capStart: false, capEnd: false }
    );
    const tubeMat = this.materials.get('fimbriaeTissue').clone();
    tubeMat.transparent = true;
    tubeMat.opacity = 0.44;
    tubeMat.depthWrite = false;
    this.tubeMesh = new THREE.Mesh(tubeGeo, tubeMat);
    this.rootObject.add(this.tubeMesh);

    // 11 Tapered Curved Ciliated Fimbriae sweeping toward the ovary
    const fimbriaeCount = 11;
    for (let i = 0; i < fimbriaeCount; i++) {
      const angle = (i / fimbriaeCount) * Math.PI * 2;
      const pivot = new THREE.Group();
      pivot.position.set(
        3.85,
        0.55 + Math.sin(angle) * 2.05,
        0.4 + Math.cos(angle) * 2.05
      );

      const fingerCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(-1.35, Math.sin(angle) * 0.45, Math.cos(angle) * 0.45),
        new THREE.Vector3(-2.65, -Math.sin(angle) * 0.35, -Math.cos(angle) * 0.35)
      ]);
      const fingerGeo = createTaperedTubeGeometry(
        fingerCurve,
        16,
        10,
        (t) => THREE.MathUtils.lerp(0.24, 0.06, t),
        { capStart: false, capEnd: true, capRings: 3 }
      );
      const fingerMesh = new THREE.Mesh(fingerGeo, this.materials.get('fimbriaeTissue'));
      pivot.add(fingerMesh);
      this.rootObject.add(pivot);
      this.fimbriaeArms.push({ pivot, angle, idx: i });
    }

    // 5. Golden Follicular Fluid Burst Droplets (expelled at Phase 2 rupture)
    const dropGeo = new THREE.SphereGeometry(0.14, 10, 10);
    const dropMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#fef08a'),
      emissive: new THREE.Color('#f59e0b'),
      emissiveIntensity: 0.65,
      transparent: true,
      opacity: 0.82
    });
    for (let i = 0; i < 42; i++) {
      const m = new THREE.Mesh(dropGeo, dropMat);
      const spreadY = (Math.random() - 0.5) * 2.4;
      const spreadZ = (Math.random() - 0.5) * 2.2;
      m.userData = {
        vx: 1.5 + Math.random() * 2.8,
        vy: spreadY,
        vz: spreadZ,
        delay: Math.random() * 0.35,
        scale: 0.45 + Math.random() * 0.85
      };
      this.rootObject.add(m);
      this.fluidDroplets.push(m);
    }
  }

  update(delta, stageTime, elapsed) {
    const t = stageTime % this.cycleDuration;

    // Phase progress curves
    const swellT = smoothstep(0.0, 2.8, t);
    const ruptureT = phaseT(t, 2.8, 6.2);
    const captureT = phaseT(t, 5.8, 12.2);

    // 1. Graafian Follicle swelling (Phase 1) → rupture collapse & luteinization (Phase 2-4)
    const collapse = smoothstep(3.2, 10.0, t);
    const fScale = 0.88 + swellT * 0.28 - collapse * 0.34;
    this.follicleMesh.scale.set(fScale, fScale * 0.96, fScale * 0.96);

    // Transition follicle glow from rose-crimson LH surge toward golden early Corpus Luteum
    const lutealColor = new THREE.Color('#facc15');
    const roseColor = new THREE.Color('#fda4af');
    this.follicleMat.color.copy(roseColor).lerp(lutealColor, smoothstep(8.0, 12.5, t));

    // Stigma crater dilates on rupture
    const stigmaOpen = 0.45 + smoothstep(2.4, 4.2, t) * 0.85 - smoothstep(8.5, 12.5, t) * 0.5;
    this.stigmaMesh.scale.setScalar(stigmaOpen);

    // LH surge halo peaks right before rupture
    const lhPulse = (0.35 + Math.sin(elapsed * 4.5) * 0.12) * (1 - smoothstep(3.5, 6.5, t) * 0.65);
    this.lhGlow.material.opacity = lhPulse;

    // 2. Cumulus-Oocyte Complex trajectory from follicle → stigma → fimbriae → ampulla
    let pathU = 0;
    if (t < 2.8) {
      pathU = smoothstep(0, 2.8, t) * 0.14;
    } else if (t < 6.2) {
      pathU = 0.14 + easeInOutCubic(ruptureT) * 0.34;
    } else {
      pathU = 0.48 + easeInOutCubic(captureT) * 0.5;
    }
    const eggPos = this.oocytePath.getPointAt(Math.min(0.99, pathU));
    this.eggGroup.position.copy(eggPos);
    this.eggGroup.position.y += Math.sin(elapsed * 2.2) * 0.08;
    this.eggGroup.rotation.y = elapsed * 0.25;
    this.coronaGroup.rotation.z = elapsed * 0.12;

    // 3. Golden Follicular Fluid Burst Particles
    this.fluidDroplets.forEach((drop) => {
      const d = drop.userData;
      const localT = (t - 2.7 - d.delay) / 3.4;
      if (localT > 0 && localT < 1) {
        drop.visible = true;
        const ease = 1 - Math.pow(1 - localT, 2);
        drop.position.set(
          -0.25 + d.vx * ease * 1.9,
          0.95 + d.vy * ease * 1.15,
          0.72 + d.vz * ease * 1.1
        );
        const fade = Math.sin(localT * Math.PI);
        drop.scale.setScalar(d.scale * fade);
      } else {
        drop.visible = false;
      }
    });

    // 4. Undulating Sweeping Fimbriae (intensify sweep during capture phase)
    const sweepBoost = 1.0 + smoothstep(4.5, 7.0, t) * (1 - smoothstep(10.5, 12.5, t)) * 0.85;
    this.fimbriaeArms.forEach((arm) => {
      const wave = Math.sin(elapsed * 2.6 * sweepBoost + arm.idx * 0.65);
      arm.pivot.rotation.z = wave * 0.18 * sweepBoost;
      arm.pivot.rotation.y = Math.cos(elapsed * 2.0 + arm.idx * 0.5) * 0.14;
    });
  }
}
