/**
 * STAGE: Menstruation & Endometrial Reset (Alternate Branch — 4-Phase Progression)
 * Coronal cutaway of the uterus, fallopian tube, and ovary showing:
 * 1. Unfertilized oocyte degeneration & Corpus Luteum → Corpus Albicans regression.
 * 2. Progesterone drop & coiled spiral artery vasospasm (ischemia).
 * 3. Detachment of the thickened Stratum Functionale lining.
 * 4. Menses shedding down through the cervical canal while Stratum Basale remains intact.
 */

import * as THREE from 'three';
import {
  createTaperedTubeGeometry,
  createOrganicSphereGeometry,
  smoothstep,
  phaseT
} from '../scene/geometry-utils.js';

export class StageMenstruation {
  constructor(materials) {
    this.materials = materials;
    this.rootObject = new THREE.Group();
    this.cycleDuration = 13.0;

    this.eggFragments = [];
    this.spiralArteries = [];
    this.sheddingSheets = [];
    this.bloodDrops = [];

    this.buildScene();
  }

  getPhaseInfo(stageTime) {
    const t = stageTime % this.cycleDuration;
    if (t < 3.2) {
      return {
        step: 1,
        total: 4,
        label: 'No Fertilization: Oocyte Degenerates & Corpus Luteum Regresses to Corpus Albicans',
        cycleProgress: t / this.cycleDuration
      };
    } else if (t < 6.2) {
      return {
        step: 2,
        total: 4,
        label: 'Progesterone Drop: Coiled Spiral Arteries Constrict (Vasospasm & Ischemia)',
        cycleProgress: t / this.cycleDuration
      };
    } else if (t < 9.5) {
      return {
        step: 3,
        total: 4,
        label: 'Endometrial Sloughing: Stratum Functionale Peels Away From the Basal Layer',
        cycleProgress: t / this.cycleDuration
      };
    } else {
      return {
        step: 4,
        total: 4,
        label: 'Menstrual Flow: Endometrial Tissue & Blood Flush Through the Cervical Canal',
        cycleProgress: t / this.cycleDuration
      };
    }
  }

  buildScene() {
    // 1. Ovary + Regressing Corpus Luteum → Corpus Albicans (Left Side)
    const ovaryGeo = createOrganicSphereGeometry(1.75, 28, 22, (nx, ny) => {
      return Math.sin(nx * 5) * Math.cos(ny * 5) * 0.08;
    });
    ovaryGeo.scale(1.25, 0.85, 0.78);
    const ovaryMesh = new THREE.Mesh(ovaryGeo, this.materials.get('ovaryTissue'));
    ovaryMesh.position.set(-6.4, 2.3, 0.2);
    this.rootObject.add(ovaryMesh);

    const scarGeo = createOrganicSphereGeometry(0.75, 18, 16, (nx, ny) => {
      return Math.sin(nx * 7 + ny * 6) * 0.06;
    });
    this.lutealMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#facc15'),
      emissive: new THREE.Color('#ca8a04'),
      emissiveIntensity: 0.35,
      roughness: 0.6
    });
    this.lutealScar = new THREE.Mesh(scarGeo, this.lutealMat);
    this.lutealScar.position.set(-5.7, 2.85, 0.85);
    this.rootObject.add(this.lutealScar);

    // Left & Right Fallopian Tubes connecting to Uterine Fundus
    [-1, 1].forEach((side) => {
      const tubeCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(side * 2.1 + 0.4, 3.0, 0),
        new THREE.Vector3(side * 4.0 + 0.4, 3.7, 0.1),
        new THREE.Vector3(side * 5.6 + 0.4, 3.4, 0.25),
        new THREE.Vector3(side * 6.4 + 0.4, 2.6, 0.3)
      ]);
      const tubeGeo = createTaperedTubeGeometry(
        tubeCurve,
        28,
        14,
        (t) => 0.25 + t * 0.25,
        { capStart: false, capEnd: false }
      );
      const tMat = this.materials.get('fimbriaeTissue').clone();
      tMat.transparent = true;
      tMat.opacity = 0.58;
      this.rootObject.add(new THREE.Mesh(tubeGeo, tMat));
    });

    // Right Ovary for anatomical symmetry
    const ovaryR = new THREE.Mesh(ovaryGeo, this.materials.get('ovaryTissue'));
    ovaryR.position.set(7.1, 2.3, 0.2);
    this.rootObject.add(ovaryR);

    // 2. Degenerating Unfertilized Oocyte in Left Fallopian Ampulla
    this.eggGroup = new THREE.Group();
    this.eggGroup.position.set(-3.4, 3.65, 0.3);
    for (let i = 0; i < 8; i++) {
      const fragGeo = createOrganicSphereGeometry(0.24, 12, 10);
      const fragMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color('#fde047'),
        emissive: new THREE.Color('#94a3b8'),
        emissiveIntensity: 0.2,
        transparent: true,
        opacity: 0.88
      });
      const frag = new THREE.Mesh(fragGeo, fragMat);
      const dir = new THREE.Vector3(
        Math.cos((i / 8) * Math.PI * 2),
        Math.sin((i / 8) * Math.PI * 2),
        (i % 2 === 0 ? 1 : -1) * 0.4
      ).normalize();
      frag.userData = { dir, basePos: dir.clone().multiplyScalar(0.16), mat: fragMat };
      this.eggGroup.add(frag);
      this.eggFragments.push(frag);
    }
    this.rootObject.add(this.eggGroup);

    // 3. Sculpted Pear-Shaped Coronal Uterus Cutaway (True Front-Facing Cutaway via LatheGeometry!)
    const myoPts = [];
    const basalePts = [];
    for (let i = 0; i <= 32; i++) {
      const u = i / 32;
      const y = THREE.MathUtils.lerp(-4.6, 3.95, u);
      let rMyo;
      if (u < 0.32) {
        rMyo = 1.12;
      } else if (u < 0.82) {
        rMyo = 1.12 + Math.pow((u - 0.32) / 0.5, 0.85) * 2.48;
      } else {
        const capU = (u - 0.82) / 0.18;
        rMyo = 3.6 * Math.cos(capU * Math.PI * 0.49);
      }
      myoPts.push(new THREE.Vector2(Math.max(0.02, rMyo), y));

      if (u < 0.92) {
        const rBas = Math.max(0.02, rMyo * 0.76 - 0.14);
        basalePts.push(new THREE.Vector2(rBas, y));
      }
    }

    const myoGeo = new THREE.LatheGeometry(myoPts, 36, Math.PI * 0.42, Math.PI * 1.16);
    myoGeo.scale(1.0, 1.0, 0.68);
    const myoMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#9f1239'),
      emissive: new THREE.Color('#4c0519'),
      emissiveIntensity: 0.25,
      roughness: 0.55,
      side: THREE.DoubleSide
    });
    const myoMesh = new THREE.Mesh(myoGeo, myoMat);
    myoMesh.position.set(0.4, 0, 0);
    this.rootObject.add(myoMesh);

    const basaleGeo = new THREE.LatheGeometry(basalePts, 32, Math.PI * 0.44, Math.PI * 1.12);
    basaleGeo.scale(1.0, 1.0, 0.54);
    const basaleMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#6b0f2b'),
      emissive: new THREE.Color('#3b0716'),
      emissiveIntensity: 0.3,
      roughness: 0.65,
      side: THREE.DoubleSide
    });
    const basaleMesh = new THREE.Mesh(basaleGeo, basaleMat);
    basaleMesh.position.set(0.4, 0, 0);
    this.rootObject.add(basaleMesh);

    // 4. Coiled Spiral Arteries embedded along left & right endometrial walls
    [-1, 1].forEach((side) => {
      for (let k = 0; k < 4; k++) {
        const yBase = -0.3 + k * 0.95;
        const xOuter = 0.4 + side * (1.2 + k * 0.38);
        const pts = [];
        for (let s = 0; s <= 12; s++) {
          const u = s / 12;
          pts.push(
            new THREE.Vector3(
              xOuter - side * u * 0.65,
              yBase + Math.sin(u * Math.PI * 5) * 0.16,
              -0.35 + Math.cos(u * Math.PI * 5) * 0.15
            )
          );
        }
        const artCurve = new THREE.CatmullRomCurve3(pts);
        const artGeo = createTaperedTubeGeometry(artCurve, 20, 8, () => 0.065);
        const artMat = new THREE.MeshStandardMaterial({
          color: new THREE.Color('#ef4444'),
          emissive: new THREE.Color('#dc2626'),
          emissiveIntensity: 0.55
        });
        const artMesh = new THREE.Mesh(artGeo, artMat);
        this.rootObject.add(artMesh);
        this.spiralArteries.push({ mesh: artMesh, mat: artMat });
      }
    });

    // 5. Sloughing Functional Endometrial Tissue Ribbons (peeling inward & falling!)
    const sheetMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#be123c'),
      emissive: new THREE.Color('#881337'),
      emissiveIntensity: 0.35,
      roughness: 0.35,
      clearcoat: 0.4,
      transparent: true,
      opacity: 0.92,
      side: THREE.DoubleSide
    });

    for (let i = 0; i < 14; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const row = Math.floor(i / 2);
      const startY = 2.6 - row * 0.45;
      const startX = 0.4 + side * (1.65 - row * 0.15);
      const geo = createOrganicSphereGeometry(0.36, 12, 10);
      geo.scale(0.55, 1.35, 0.38);
      const piece = new THREE.Mesh(geo, sheetMat.clone());
      piece.userData = {
        startX,
        startY,
        startZ: -0.25 + (i % 3) * 0.22,
        side,
        delay: (row / 7) * 0.35 + (i % 2) * 0.08
      };
      this.rootObject.add(piece);
      this.sheddingSheets.push(piece);
    }

    // 6. Cascading Menstrual Fluid & Tissue Flow through Cervical Canal
    const dropGeo = createOrganicSphereGeometry(0.14, 10, 10);
    dropGeo.scale(0.75, 1.6, 0.75);
    const bloodMat = this.materials.get('mensesBlood');

    for (let i = 0; i < 55; i++) {
      const drop = new THREE.Mesh(dropGeo, bloodMat);
      drop.userData = {
        phase: Math.random(),
        speed: 0.28 + Math.random() * 0.25,
        laneX: (Math.random() - 0.5) * 1.4,
        laneZ: (Math.random() - 0.5) * 0.65,
        scale: 0.55 + Math.random() * 0.75
      };
      this.rootObject.add(drop);
      this.bloodDrops.push(drop);
    }
  }

  update(delta, stageTime, elapsed) {
    const t = stageTime % this.cycleDuration;

    // 1. Oocyte degeneration & Corpus Luteum → Pale Corpus Albicans
    const degenT = smoothstep(0.4, 4.0, t);
    const paleColor = new THREE.Color('#f1f5f9');
    const yellowColor = new THREE.Color('#facc15');
    this.lutealMat.color.copy(yellowColor).lerp(paleColor, degenT);
    this.lutealMat.emissiveIntensity = 0.35 * (1 - degenT);
    const scarScale = 1.12 - degenT * 0.42;
    this.lutealScar.scale.setScalar(scarScale);

    this.eggFragments.forEach((frag, idx) => {
      const d = frag.userData;
      const spread = degenT * 0.65;
      frag.position.copy(d.basePos).addScaledVector(d.dir, spread);
      frag.scale.setScalar(1.0 - degenT * 0.55);
      d.mat.opacity = Math.max(0.12, 0.9 - degenT * 0.72);
      d.mat.color.set('#fde047').lerp(new THREE.Color('#64748b'), degenT);
      frag.rotation.y = elapsed * (0.4 + idx * 0.1);
    });

    // 2. Spiral Artery Vasospasm (Phase 2)
    const spasmT = smoothstep(3.0, 5.8, t);
    const spasmPulse = Math.sin(elapsed * 8.0) * 0.15 * spasmT;
    this.spiralArteries.forEach((art) => {
      const radiusScale = 1.0 - spasmT * 0.48 + spasmPulse;
      art.mesh.scale.set(1, radiusScale, radiusScale);
      art.mat.color.set('#ef4444').lerp(new THREE.Color('#475569'), spasmT * 0.7);
      art.mat.emissiveIntensity = 0.55 * (1 - spasmT * 0.8);
    });

    // 3. Stratum Functionale Peeling & Sloughing (Phases 3–4)
    const sloughT = phaseT(t, 5.8, 12.2);
    this.sheddingSheets.forEach((piece) => {
      const d = piece.userData;
      const localT = smoothstep(d.delay, Math.min(1, d.delay + 0.65), sloughT);
      // Peel inward toward cavity centerline, then descend into cervical canal
      const x = THREE.MathUtils.lerp(d.startX, 0.4 + d.side * 0.15, smoothstep(0, 0.55, localT));
      const y = THREE.MathUtils.lerp(d.startY, -4.4, Math.pow(localT, 1.35));
      piece.position.set(x, y, d.startZ);
      piece.rotation.z = d.side * localT * 0.85;
      piece.material.opacity = localT > 0.85 ? (1 - localT) / 0.15 : 0.92;
    });

    // 4. Menstrual flow droplets descending through cavity and cervix
    const flowIntensity = smoothstep(6.2, 8.2, t);
    this.bloodDrops.forEach((drop) => {
      const d = drop.userData;
      d.phase = (d.phase + delta * d.speed * (0.2 + flowIntensity * 1.4)) % 1;
      const u = d.phase;
      // Funnel inward from uterine cavity into narrow cervical canal
      const funnel = 1.0 - smoothstep(0.25, 0.7, u) * 0.78;
      drop.position.set(
        0.4 + d.laneX * funnel,
        2.8 - u * 7.8,
        d.laneZ * funnel
      );
      drop.visible = flowIntensity > 0.04;
      drop.scale.setScalar(d.scale * flowIntensity);
    });
  }
}
