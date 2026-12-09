/**
 * STAGE 7: Endometrial Implantation (Days 6–9 — 4-Phase Progression)
 * Organic curved stratified uterine endometrium (NO flat box!) with epithelial pinopodes,
 * coiled maternal spiral arteries with flowing blood corpuscles, and true 4-phase invasion:
 * 1. Apposition & Polar Orientation (hatched blastocyst aligns ICM toward endometrium)
 * 2. Adhesion & Trophoblast Differentiation (inner Cytotrophoblast + outer Syncytiotrophoblast)
 * 3. Interstitial Invasion (coral syncytiotrophoblast tendrils burrow into stroma; Bilaminar
 *    Embryonic Disc [Epiblast + Hypoblast] and Amniotic Cavity form inside)
 * 4. Lacunar Perfusion & hCG Surge (maternal vessels open into blood lacunae; soft hCG waves radiate)
 */

import * as THREE from 'three';
import {
  createTaperedTubeGeometry,
  createOrganicSphereGeometry,
  createRadialGlowTexture,
  CurveFlowSystem,
  smoothstep,
  easeInOutCubic,
  phaseT
} from '../scene/geometry-utils.js';

export class StageImplantation {
  constructor(materials) {
    this.materials = materials;
    this.rootObject = new THREE.Group();
    this.cycleDuration = 14.5;

    this.tendrils = [];
    this.lacunaePools = [];
    this.arteryFlows = [];
    this.hcgRings = [];

    this.buildScene();
  }

  getPhaseInfo(stageTime) {
    const t = stageTime % this.cycleDuration;
    if (t < 3.4) {
      return {
        step: 1,
        total: 4,
        label: 'Day 6 Apposition: Blastocyst Rolls Onto Endometrium & Orients Embryonic Pole',
        cycleProgress: t / this.cycleDuration
      };
    } else if (t < 6.8) {
      return {
        step: 2,
        total: 4,
        label: 'Day 7 Adhesion: Trophoblast Differentiates Into Invasive Syncytiotrophoblast',
        cycleProgress: t / this.cycleDuration
      };
    } else if (t < 10.6) {
      return {
        step: 3,
        total: 4,
        label: 'Day 8 Interstitial Invasion: Syncytiotrophoblast Burrows Deep; Bilaminar Disc Forms',
        cycleProgress: t / this.cycleDuration
      };
    } else {
      return {
        step: 4,
        total: 4,
        label: 'Day 9 Uteroplacental Perfusion: Maternal Blood Lacunae Fill & hCG Signal Surges',
        cycleProgress: t / this.cycleDuration
      };
    }
  }

  buildScene() {
    // 1. Sculpted Organic Curved Endometrial Stroma Bed (on the right side, facing -X)
    const wallGeo = new THREE.PlaneGeometry(14, 11, 48, 36);
    const pos = wallGeo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const px = pos.getX(i);
      const py = pos.getY(i);
      // Gentle anatomical concavity + velvety undulating pinopode surface folds
      const arch = -(px * px + py * py) * 0.018;
      const folds = Math.sin(px * 1.4) * Math.cos(py * 1.2) * 0.24 + Math.sin(py * 3.1) * 0.08;
      // Subtle implantation crater near center (px=0, py=0)
      const r2 = px * px + py * py;
      const crater = -Math.exp(-r2 / 5.5) * 1.1;
      pos.setZ(i, arch + folds + crater);
    }
    wallGeo.computeVertexNormals();
    wallGeo.rotateY(-Math.PI * 0.5); // Face -X toward the incoming blastocyst

    const wallMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#9f1239'),
      emissive: new THREE.Color('#4c0519'),
      emissiveIntensity: 0.25,
      roughness: 0.48,
      sheen: 0.8,
      sheenColor: new THREE.Color('#fda4af'),
      transparent: true,
      opacity: 0.72,
      side: THREE.DoubleSide
    });
    const wallMesh = new THREE.Mesh(wallGeo, wallMat);
    wallMesh.position.set(1.3, 0, 0);
    this.rootObject.add(wallMesh);

    // Deeper Decidua Basalis translucent backdrop slab behind the epithelium
    const stromaGeo = createOrganicSphereGeometry(5.6, 28, 22, (nx, ny) => {
      return Math.sin(nx * 4 + ny * 3) * 0.16;
    });
    stromaGeo.scale(0.65, 1.05, 1.0);
    const stromaMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#701029'),
      emissive: new THREE.Color('#3b0716'),
      emissiveIntensity: 0.22,
      roughness: 0.65,
      transparent: true,
      opacity: 0.55
    });
    const stromaMesh = new THREE.Mesh(stromaGeo, stromaMat);
    stromaMesh.position.set(4.9, 0, 0);
    this.rootObject.add(stromaMesh);

    // 2. Coiled Maternal Spiral Arteries inside the Stroma with live erythrocyte flow
    const arteryMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#dc2626'),
      emissive: new THREE.Color('#991b1b'),
      emissiveIntensity: 0.45,
      roughness: 0.28,
      clearcoat: 0.5
    });
    [
      [-2.8, 0.8],
      [-1.1, -0.9],
      [1.2, 0.7],
      [2.8, -0.6]
    ].forEach(([yOff, zOff], idx) => {
      const pts = [];
      for (let s = 0; s <= 18; s++) {
        const u = s / 18;
        pts.push(
          new THREE.Vector3(
            6.6 - u * 4.4,
            yOff + Math.sin(u * Math.PI * 5 + idx) * 0.36,
            zOff + Math.cos(u * Math.PI * 5 + idx) * 0.32
          )
        );
      }
      const artCurve = new THREE.CatmullRomCurve3(pts);
      const artGeo = createTaperedTubeGeometry(artCurve, 32, 10, (t) => 0.14 - t * 0.03);
      this.rootObject.add(new THREE.Mesh(artGeo, arteryMat));

      const flow = new CurveFlowSystem(artCurve, 22, {
        color: '#ff3b6b',
        size: 0.16,
        speed: 0.35,
        jitter: 0.04
      });
      this.rootObject.add(flow.points);
      this.arteryFlows.push(flow);
    });

    // 3. Burrowing Blastocyst & Internal Bilaminar Embryonic Disc
    this.embryoGroup = new THREE.Group();

    // Inner Cytotrophoblast shell
    const cytoGeo = new THREE.SphereGeometry(2.05, 32, 28);
    this.cytoMesh = new THREE.Mesh(cytoGeo, this.materials.get('trophoblastCell'));
    this.embryoGroup.add(this.cytoMesh);

    // Primary Yolk Sac cavity below hypoblast
    const yolkCavity = new THREE.Mesh(
      new THREE.SphereGeometry(1.15, 22, 20),
      new THREE.MeshPhysicalMaterial({
        color: '#fde047',
        emissive: '#ca8a04',
        emissiveIntensity: 0.2,
        transparent: true,
        opacity: 0.35,
        depthWrite: false
      })
    );
    yolkCavity.position.set(-0.45, -0.35, 0);
    this.embryoGroup.add(yolkCavity);

    // Amniotic Cavity dome above epiblast
    this.amnioCavity = new THREE.Mesh(
      new THREE.SphereGeometry(0.75, 20, 18),
      this.materials.get('amnioticSac')
    );
    this.amnioCavity.position.set(0.35, 0.55, 0);
    this.embryoGroup.add(this.amnioCavity);

    // Bilaminar Embryonic Disc (Blue Epiblast + Golden Hypoblast — rotated toward invasion pole)
    this.bilaminarGroup = new THREE.Group();
    this.bilaminarGroup.position.set(0.15, 0.05, 0);
    this.bilaminarGroup.rotation.z = -Math.PI * 0.25;

    const epiGeo = new THREE.CylinderGeometry(0.92, 0.88, 0.24, 24);
    const epiMesh = new THREE.Mesh(epiGeo, this.materials.get('ectoderm'));
    epiMesh.position.set(0, 0.14, 0);
    this.bilaminarGroup.add(epiMesh);

    const hypoGeo = new THREE.CylinderGeometry(0.88, 0.84, 0.22, 24);
    const hypoMesh = new THREE.Mesh(hypoGeo, this.materials.get('endoderm'));
    hypoMesh.position.set(0, -0.14, 0);
    this.bilaminarGroup.add(hypoMesh);
    this.embryoGroup.add(this.bilaminarGroup);

    // 4. Invasive Syncytiotrophoblast Multinucleated Pseudopodia (branching coral roots)
    const syncMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#fb7185'),
      emissive: new THREE.Color('#be123c'),
      emissiveIntensity: 0.38,
      roughness: 0.35,
      clearcoat: 0.45
    });

    const tendrilCount = 12;
    for (let i = 0; i < tendrilCount; i++) {
      const phi = (i / tendrilCount) * Math.PI * 2;
      const spreadY = Math.sin(phi) * 2.15;
      const spreadZ = Math.cos(phi) * 1.95;
      const reach = 2.6 + (i % 3) * 0.65;

      const tCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(1.2, spreadY * 0.35, spreadZ * 0.35),
        new THREE.Vector3(1.2 + reach * 0.5, spreadY * 0.82, spreadZ * 0.78),
        new THREE.Vector3(1.2 + reach, spreadY * 1.15, spreadZ * 1.05)
      ]);
      const tGeo = createTaperedTubeGeometry(
        tCurve,
        18,
        10,
        (u) => THREE.MathUtils.lerp(0.42, 0.11, u) + Math.sin(u * Math.PI * 3) * 0.06
      );
      const tMesh = new THREE.Mesh(tGeo, syncMat);
      this.embryoGroup.add(tMesh);
      this.tendrils.push(tMesh);
    }

    this.rootObject.add(this.embryoGroup);

    // 5. Maternal Blood Lacunae Pools (crimson pools filling between syncytiotrophoblast trabeculae)
    const lacunaMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#dc2626'),
      emissive: new THREE.Color('#ef4444'),
      emissiveIntensity: 0.55,
      roughness: 0.18,
      clearcoat: 0.85,
      transparent: true,
      opacity: 0.88
    });
    [
      [2.45, 1.55, 0.6],
      [2.85, -1.45, 0.8],
      [3.15, 0.35, -1.1],
      [2.65, 1.1, -0.95],
      [3.25, -0.65, 0.25],
      [2.95, 2.1, -0.25],
      [2.75, -2.05, -0.4]
    ].forEach(([x, y, z], i) => {
      const geo = createOrganicSphereGeometry(0.55, 16, 14, (nx, ny) => {
        return Math.sin(nx * 5 + i) * Math.cos(ny * 4) * 0.08;
      });
      geo.scale(1.3, 0.85, 0.9);
      const pool = new THREE.Mesh(geo, lacunaMat);
      pool.position.set(x, y, z);
      this.rootObject.add(pool);
      this.lacunaePools.push(pool);
    });

    // 6. Soft Radiant hCG Hormonal Signal Rings (replaces old wireframe sphere!)
    const hcgTex = createRadialGlowTexture('#00f0ff');
    this.hcgGlow = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: hcgTex,
        transparent: true,
        opacity: 0.0,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    );
    this.hcgGlow.scale.set(8.5, 8.5, 1);
    this.rootObject.add(this.hcgGlow);

    for (let i = 0; i < 3; i++) {
      const ringGeo = new THREE.RingGeometry(2.1, 2.24, 48);
      const ringMat = new THREE.MeshBasicMaterial({
        color: '#00f0ff',
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
        depthWrite: false
      });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      this.rootObject.add(ring);
      this.hcgRings.push({ mesh: ring, mat: ringMat, offset: i / 3 });
    }
  }

  update(delta, stageTime, elapsed) {
    const t = stageTime % this.cycleDuration;

    const apposeT = easeInOutCubic(phaseT(t, 0.0, 3.4));
    const invadeT = easeInOutCubic(phaseT(t, 3.4, 10.2));
    const lacunaT = smoothstep(8.2, 12.2, t);
    const hcgT = smoothstep(9.2, 12.5, t);

    // 1. Blastocyst rolls into apposition (x = -4.2 → -1.8) then burrows into stroma (x = -1.8 → +0.35)
    let ex = THREE.MathUtils.lerp(-4.2, -1.75, apposeT);
    ex = THREE.MathUtils.lerp(ex, 0.35, invadeT);
    this.embryoGroup.position.set(ex, Math.sin(elapsed * 1.1) * 0.08, 0);
    // Rotates to orient embryonic pole directly toward endometrium during Phase 1
    this.embryoGroup.rotation.z = THREE.MathUtils.lerp(-0.9, 0.0, apposeT);

    // 2. Syncytiotrophoblast roots sprout & invade deep into stroma during Phases 2–3
    const rootGrow = smoothstep(3.0, 9.8, t);
    this.tendrils.forEach((m, idx) => {
      const wave = 1.0 + Math.sin(elapsed * 2.2 + idx) * 0.04;
      const sx = Math.max(0.01, rootGrow * wave);
      m.scale.set(sx, sx, sx);
      m.visible = rootGrow > 0.02;
    });

    // Bilaminar disc becomes clearly defined during interstitial implantation
    const discScale = 0.45 + smoothstep(5.5, 9.5, t) * 0.55;
    this.bilaminarGroup.scale.setScalar(discScale);

    // 3. Maternal Spiral Arteries pump blood corpuscles continuously
    this.arteryFlows.forEach((flow) => flow.update(delta, elapsed, 0.8 + lacunaT * 0.8));

    // 4. Maternal Blood Lacunae fill and pulse smoothly in Phase 4
    this.lacunaePools.forEach((pool, idx) => {
      const s = lacunaT * (1.0 + Math.sin(elapsed * 2.4 + idx) * 0.08);
      pool.scale.set(Math.max(0.01, s * 1.3), Math.max(0.01, s * 0.85), Math.max(0.01, s * 0.9));
      pool.visible = lacunaT > 0.02;
    });

    // 5. Soft hCG Hormonal Signal Rings expanding outward into maternal circulation
    this.hcgGlow.position.copy(this.embryoGroup.position);
    this.hcgGlow.material.opacity = hcgT * (0.35 + Math.sin(elapsed * 3.0) * 0.1);

    this.hcgRings.forEach((r) => {
      const cycle = (elapsed * 0.42 + r.offset) % 1;
      const sc = 0.9 + cycle * 2.3;
      r.mesh.position.copy(this.embryoGroup.position);
      r.mesh.scale.setScalar(sc);
      r.mat.opacity = hcgT * Math.sin(cycle * Math.PI) * 0.55;
    });
  }
}
