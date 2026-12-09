/**
 * STAGE 3: The Sperm Odyssey (3-Phase Progression)
 * Curved translucent fallopian isthmus-to-ampulla mucosal lumen lined with
 * longitudinal plicae and swaying microscopic cilia. Sperm swim strictly along
 * curved path tangents (zero wall clipping!), demonstrating:
 * 1. Tubal Ascent & Mucosal Navigation
 * 2. Capacitation (cholesterol/glycoprotein membrane shedding)
 * 3. Hyperactivation & Chemotactic/Thermotactic steering toward the ampulla
 */

import * as THREE from 'three';
import {
  createTaperedTubeGeometry,
  createOrganicSphereGeometry,
  createDetailedSperm,
  updateSpermFlagellum,
  createRadialGlowTexture,
  smoothstep
} from '../scene/geometry-utils.js';

export class StageOdyssey {
  constructor(materials) {
    this.materials = materials;
    this.rootObject = new THREE.Group();
    this.cycleDuration = 12.0;

    this.spermList = [];
    this.ciliaClusters = [];
    this.shedParticles = [];

    this.buildScene();
  }

  getPhaseInfo(stageTime) {
    const t = stageTime % this.cycleDuration;
    if (t < 4.0) {
      return {
        step: 1,
        total: 3,
        label: 'Fallopian Isthmus: Sperm Navigate Ciliated Mucosal Folds',
        cycleProgress: t / this.cycleDuration
      };
    } else if (t < 8.0) {
      return {
        step: 2,
        total: 3,
        label: 'Capacitation: Surface Cholesterol Strips Away, Priming the Acrosomal Cap',
        cycleProgress: t / this.cycleDuration
      };
    } else {
      return {
        step: 3,
        total: 3,
        label: 'Hyperactivation & Chemotaxis: Whip-Like Lashing Steers Toward Progesterone Gradient',
        cycleProgress: t / this.cycleDuration
      };
    }
  }

  buildScene() {
    // 1. Curved Fallopian Lumen Path (Isthmus → Ampulla)
    this.lumenCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-12.5, -3.2, -0.8),
      new THREE.Vector3(-5.0, -1.2, 0.6),
      new THREE.Vector3(3.2, 1.4, -0.4),
      new THREE.Vector3(12.0, 3.3, 0.5)
    ]);

    // Cutaway translucent fallopian mucosal wall with fluted plicae folds
    const tunnelGeo = createTaperedTubeGeometry(
      this.lumenCurve,
      56,
      36,
      (u, theta) => {
        // Widens from narrow isthmus (left) toward roomy ampulla (right)
        const baseR = THREE.MathUtils.lerp(3.6, 5.4, u);
        // Longitudinal mucosal folds (plicae)
        const plicae = Math.sin(theta * 9 + u * 6.0) * 0.32;
        return baseR + plicae;
      },
      {
        capStart: false,
        capEnd: false,
        openTheta: true,
        thetaStart: Math.PI * 0.15,
        thetaLength: Math.PI * 1.55
      }
    );
    const tunnelMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#9f1239'),
      emissive: new THREE.Color('#4c0519'),
      emissiveIntensity: 0.25,
      roughness: 0.52,
      sheen: 0.75,
      sheenColor: new THREE.Color('#fda4af'),
      transparent: true,
      opacity: 0.62,
      side: THREE.DoubleSide
    });
    this.rootObject.add(new THREE.Mesh(tunnelGeo, tunnelMat));

    // 2. Microscopic Swaying Cilia Fringe along the interior floor & walls
    const frames = this.lumenCurve.computeFrenetFrames(32, false);
    const ciliaGeo = new THREE.CylinderGeometry(0.018, 0.045, 0.58, 5);
    ciliaGeo.translate(0, 0.29, 0);
    const ciliaMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#fda4af'),
      emissive: new THREE.Color('#be123c'),
      emissiveIntensity: 0.25
    });

    for (let i = 2; i < 30; i += 2) {
      const u = i / 32;
      const p = this.lumenCurve.getPointAt(u);
      const N = frames.normals[i];
      const B = frames.binormals[i];
      const r = THREE.MathUtils.lerp(3.4, 5.1, u);

      for (let a = 0; a < 7; a++) {
        const theta = Math.PI * 0.35 + (a / 6) * Math.PI * 1.15;
        const pos = p
          .clone()
          .addScaledVector(N, Math.cos(theta) * r)
          .addScaledVector(B, Math.sin(theta) * r);
        const inward = p.clone().sub(pos).normalize();

        const cilium = new THREE.Mesh(ciliaGeo, ciliaMat);
        cilium.position.copy(pos);
        cilium.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), inward);
        this.rootObject.add(cilium);
        this.ciliaClusters.push({
          mesh: cilium,
          baseQuat: cilium.quaternion.clone(),
          phase: i * 0.4 + a * 0.7
        });
      }
    }

    // 3. Chemotactic & Thermotactic Progesterone Gradient Glow at Ampulla Exit (Right)
    const chemoTex = createRadialGlowTexture('#fbbf24');
    this.chemoGlow = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: chemoTex,
        transparent: true,
        opacity: 0.65,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    );
    this.chemoGlow.position.set(11.4, 3.1, 0.3);
    this.chemoGlow.scale.set(8.5, 8.5, 1);
    this.rootObject.add(this.chemoGlow);

    // 4. Detailed 3D Spermatozoa swimming strictly along the curved lumen
    const spermCount = 18;
    const shedGeo = new THREE.SphereGeometry(0.06, 6, 6);
    const shedMat = new THREE.MeshBasicMaterial({
      color: '#fde047',
      transparent: true,
      opacity: 0.85
    });

    for (let i = 0; i < spermCount; i++) {
      const sperm = createDetailedSperm(this.materials, {
        scale: 0.82 + (i % 3) * 0.1,
        tailSegments: 24,
        tailLength: 2.8,
        capacitated: false
      });

      // Capacitation cholesterol-shedding sparkles trailing each sperm head
      const sparkles = [];
      for (let s = 0; s < 4; s++) {
        const dot = new THREE.Mesh(shedGeo, shedMat);
        dot.visible = false;
        this.rootObject.add(dot);
        sparkles.push({ mesh: dot, phase: s * 0.25 + Math.random() });
      }

      this.rootObject.add(sperm);
      this.spermList.push({
        mesh: sperm,
        u: (i / spermCount) * 0.92,
        speed: 0.085 + (i % 5) * 0.015,
        radialDist: 0.35 + (i % 4) * 0.48,
        radialAngle: (i * 2.39996) % (Math.PI * 2), // golden angle spread inside lumen
        phase: i * 1.37,
        sparkles
      });
    }

    // 5. Microscopic Progesterone Chemotaxis Particles drifting down from Ampulla
    const pCount = 140;
    const pPos = new Float32Array(pCount * 3);
    this.chemoParticlesU = new Float32Array(pCount);
    this.chemoOffsets = [];
    for (let i = 0; i < pCount; i++) {
      const u = Math.random();
      this.chemoParticlesU[i] = u;
      const off = new THREE.Vector3(
        (Math.random() - 0.5) * 2.6,
        (Math.random() - 0.5) * 2.6,
        (Math.random() - 0.5) * 2.6
      );
      this.chemoOffsets.push(off);
      const pt = this.lumenCurve.getPointAt(u);
      pPos[i * 3] = pt.x + off.x;
      pPos[i * 3 + 1] = pt.y + off.y;
      pPos[i * 3 + 2] = pt.z + off.z;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    this.chemoPoints = new THREE.Points(
      pGeo,
      new THREE.PointsMaterial({
        color: '#fde047',
        size: 0.14,
        transparent: true,
        opacity: 0.55,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    );
    this.rootObject.add(this.chemoPoints);
  }

  update(delta, stageTime, elapsed) {
    const t = stageTime % this.cycleDuration;
    const capT = smoothstep(3.6, 5.2, t);
    const hyperT = smoothstep(7.4, 9.0, t);

    const xAxis = new THREE.Vector3(1, 0, 0);
    const tangent = new THREE.Vector3();
    const normal = new THREE.Vector3();
    const binormal = new THREE.Vector3();
    const upRef = new THREE.Vector3(0, 1, 0);
    const quat = new THREE.Quaternion();

    // 1. Update every sperm strictly inside the curved fallopian lumen
    this.spermList.forEach((item) => {
      const speedBoost = 1.0 + hyperT * 0.65;
      item.u = (item.u + delta * item.speed * speedBoost) % 0.98;
      const pt = this.lumenCurve.getPointAt(item.u);
      this.lumenCurve.getTangentAt(item.u, tangent).normalize();

      binormal.crossVectors(tangent, upRef).normalize();
      normal.crossVectors(binormal, tangent).normalize();

      // Chemotactic convergence toward central ampulla stream in Phase 3
      const radiusFactor = THREE.MathUtils.lerp(1.0, 0.55, hyperT);
      const r = item.radialDist * radiusFactor;
      const ang = item.radialAngle + elapsed * 0.45;
      const wobble = Math.sin(elapsed * (3.0 + hyperT * 3.0) + item.phase) * (0.14 + hyperT * 0.14);

      item.mesh.position
        .copy(pt)
        .addScaledVector(normal, Math.cos(ang) * r + wobble)
        .addScaledVector(binormal, Math.sin(ang) * r);

      quat.setFromUnitVectors(xAxis, tangent);
      item.mesh.quaternion.copy(quat);

      // Acrosomal cap illuminates during capacitation
      if (item.mesh.userData.acrosomeMat) {
        item.mesh.userData.acrosomeMat.emissiveIntensity = 0.35 + capT * 0.95;
        item.mesh.userData.acrosomeMat.opacity = 0.45 + capT * 0.45;
      }

      // Hyperactivation switches from symmetric smooth beats to high-amplitude asymmetric whip
      const freq = 9.5 + hyperT * 8.0;
      const amp = 0.22 + hyperT * 0.28;
      updateSpermFlagellum(item.mesh, elapsed, freq, amp, item.phase, hyperT * 0.85);

      // Shedding cholesterol sparkles during Capacitation (Phase 2)
      const capActive = capT * (1 - smoothstep(8.2, 9.6, t));
      item.sparkles.forEach((sp, sIdx) => {
        if (capActive > 0.08) {
          sp.mesh.visible = true;
          const pFrac = (elapsed * 1.4 + sp.phase) % 1;
          sp.mesh.position
            .copy(item.mesh.position)
            .addScaledVector(tangent, -pFrac * 1.1)
            .addScaledVector(normal, Math.sin(sIdx * 2.1 + elapsed * 3) * (0.3 + pFrac * 0.55))
            .addScaledVector(binormal, Math.cos(sIdx * 1.7 + elapsed * 3) * (0.3 + pFrac * 0.55));
          sp.mesh.scale.setScalar((1 - pFrac) * capActive * 1.1);
        } else {
          sp.mesh.visible = false;
        }
      });
    });

    // 2. Swaying Tubal Cilia wave
    const swayAxis = new THREE.Vector3(0, 0, 1);
    const swayQuat = new THREE.Quaternion();
    this.ciliaClusters.forEach((c) => {
      const ang = Math.sin(elapsed * 3.8 + c.phase) * 0.24;
      swayQuat.setFromAxisAngle(swayAxis, ang);
      c.mesh.quaternion.copy(c.baseQuat).multiply(swayQuat);
    });

    // 3. Chemotactic gradient intensifies in Phase 3
    if (this.chemoGlow) {
      const gs = 7.5 + hyperT * 3.2 + Math.sin(elapsed * 2.5) * 0.4;
      this.chemoGlow.scale.set(gs, gs, 1);
      this.chemoGlow.material.opacity = 0.35 + hyperT * 0.55;
    }

    // Progesterone chemotaxis particles gently drift counter-current from ampulla
    const pPos = this.chemoPoints.geometry.attributes.position;
    for (let i = 0; i < this.chemoParticlesU.length; i++) {
      this.chemoParticlesU[i] -= delta * 0.055;
      if (this.chemoParticlesU[i] < 0) this.chemoParticlesU[i] = 1;
      const pt = this.lumenCurve.getPointAt(this.chemoParticlesU[i]);
      const off = this.chemoOffsets[i];
      pPos.setXYZ(i, pt.x + off.x, pt.y + off.y, pt.z + off.z);
    }
    pPos.needsUpdate = true;
  }
}
