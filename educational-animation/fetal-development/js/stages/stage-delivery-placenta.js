/**
 * ADVANCED STAGE 18: Week 40 — Labor Stage 3: Placental Separation & Delivery
 * Clean medical coronal cutaway illustrating postpartum third-stage physiology:
 * 1. Uterine Involution: Strong oxytocin-driven myometrial contraction shrinks the empty
 *    uterus dramatically, shearing the non-contractile placenta from the decidua basalis
 *    and clamping maternal spiral arteries ("living ligatures") for hemostasis.
 * 2. Schultze Descent: Separated discoid placenta inverts gently and descends through the
 *    dilated cervix, trailing the umbilical cord and translucent chorioamniotic membranes.
 * 3. Delivery Complete: Placenta exits cleanly while the contracted fundus maintains firm tone.
 */

import * as THREE from 'three';
import {
  createTaperedTubeGeometry,
  createOrganicSphereGeometry,
  createClinicalBannerSprite,
  smoothstep,
  easeInOutCubic,
  phaseT
} from '../scene/geometry-utils.js';

export class StageDeliveryPlacenta {
  constructor(materials) {
    this.materials = materials;
    this.rootObject = new THREE.Group();
    this.cycleDuration = 13.5;

    this.spiralArteries = [];
    this.buildScene();
  }

  getPhaseInfo(stageTime) {
    const t = stageTime % this.cycleDuration;
    if (t < 4.5) {
      return {
        step: 1,
        total: 3,
        label: 'Placental Separation: Uterus Contracts Smaller, Shearing Placenta & Clamping Spiral Arteries',
        cycleProgress: t / this.cycleDuration
      };
    } else if (t < 9.5) {
      return {
        step: 2,
        total: 3,
        label: 'Placental Descent (Schultze Mechanism): Detached Disc & Membranes Glide Through Cervix',
        cycleProgress: t / this.cycleDuration
      };
    } else {
      return {
        step: 3,
        total: 3,
        label: 'Stage 3 Complete: Placenta Delivered; Firm Uterine Involution Ensures Hemostasis',
        cycleProgress: t / this.cycleDuration
      };
    }
  }

  buildScene() {
    // 1. Contracting Postpartum Uterus Coronal Cutaway
    const uPts = [];
    for (let i = 0; i <= 32; i++) {
      const u = i / 32;
      const y = THREE.MathUtils.lerp(-4.8, 4.4, u);
      let r;
      if (u < 0.24) {
        r = 1.45; // Still-dilated postpartum cervix & birth canal
      } else if (u < 0.84) {
        const bodyU = (u - 0.24) / 0.6;
        r = 1.45 + Math.sin(bodyU * Math.PI * 0.85) * 3.15;
      } else {
        const capU = (u - 0.84) / 0.16;
        r = 2.85 * Math.cos(capU * Math.PI * 0.49);
      }
      uPts.push(new THREE.Vector2(Math.max(0.05, r), y));
    }
    const uterusGeo = new THREE.LatheGeometry(uPts, 36, Math.PI * 0.42, Math.PI * 1.16);
    uterusGeo.scale(1.0, 1.0, 0.78);
    this.uterusMat = this.materials.get('endometriumWall').clone();
    this.uterusMat.transparent = true;
    this.uterusMat.opacity = 0.62;
    this.uterusGroup = new THREE.Group();
    this.uterusMesh = new THREE.Mesh(uterusGeo, this.uterusMat);
    this.uterusGroup.add(this.uterusMesh);

    // Maternal Spiral Arteries along placental bed (visibly clamp/dim as uterine "living ligatures" engage!)
    for (let i = 0; i < 6; i++) {
      const yBase = 1.3 + (i % 3) * 0.72;
      const xBase = -2.2 + Math.floor(i / 3) * 1.1;
      const pts = [];
      for (let s = 0; s <= 10; s++) {
        const u = s / 10;
        pts.push(
          new THREE.Vector3(
            xBase + Math.sin(u * Math.PI * 4) * 0.12,
            yBase + u * 0.45,
            -1.45 + u * 0.6
          )
        );
      }
      const artMat = new THREE.MeshStandardMaterial({
        color: '#ef4444',
        emissive: '#dc2626',
        emissiveIntensity: 0.65
      });
      const art = new THREE.Mesh(createTaperedTubeGeometry(new THREE.CatmullRomCurve3(pts), 14, 6, () => 0.075), artMat);
      this.uterusGroup.add(art);
      this.spiralArteries.push({ mesh: art, mat: artMat });
    }

    this.rootObject.add(this.uterusGroup);

    // 2. Separating & Descending Discoid Placenta + Trailing Membranes + Umbilical Cord
    this.placentaAssembly = new THREE.Group();

    const discGeo = createOrganicSphereGeometry(2.1, 28, 22, (nx, ny) => Math.sin(nx * 7 + ny * 6) * 0.08);
    discGeo.scale(1.0, 1.0, 0.36);
    this.placentaDisc = new THREE.Mesh(discGeo, this.materials.get('chorionicVilli'));
    this.placentaAssembly.add(this.placentaDisc);

    // Branching chorionic surface vessels radiating from umbilical insertion
    const vesselMat = new THREE.MeshStandardMaterial({
      color: '#38bdf8',
      emissive: '#0284c7',
      emissiveIntensity: 0.45
    });
    for (let v = 0; v < 7; v++) {
      const a = (v / 7) * Math.PI * 2;
      const vCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0, 0.42),
        new THREE.Vector3(Math.cos(a) * 0.9, Math.sin(a) * 0.9, 0.36),
        new THREE.Vector3(Math.cos(a) * 1.65, Math.sin(a) * 1.65, 0.22)
      ]);
      this.placentaAssembly.add(
        new THREE.Mesh(createTaperedTubeGeometry(vCurve, 12, 6, (u) => 0.07 * (1 - u * 0.5)), vesselMat)
      );
    }

    // Trailing Translucent Amniotic & Chorionic Membranes draped behind the placenta
    const memGeo = new THREE.ConeGeometry(1.75, 3.2, 24, 1, true);
    memGeo.translate(0, 1.6, 0);
    const memMat = this.materials.get('amnioticSac').clone();
    memMat.opacity = 0.28;
    this.membranes = new THREE.Mesh(memGeo, memMat);
    this.membranes.position.set(0, 0.2, -0.15);
    this.placentaAssembly.add(this.membranes);

    // Trailing Clamped Umbilical Cord descending out ahead of the placenta
    const cordCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0.42),
      new THREE.Vector3(0.35, -1.25, 0.65),
      new THREE.Vector3(-0.22, -2.55, 0.45),
      new THREE.Vector3(0.12, -3.75, 0.55)
    ]);
    this.placentaAssembly.add(
      new THREE.Mesh(
        createTaperedTubeGeometry(cordCurve, 28, 12, () => 0.22),
        this.materials.get('umbilicalCord')
      )
    );

    this.rootObject.add(this.placentaAssembly);

    // Subtle green-cyan Hemostasis indicator banner above fundus
    const banner = createClinicalBannerSprite(
      'STAGE 3 LABOR: PLACENTAL DELIVERY',
      'Uterine Involution → Separation → Complete Expulsion',
      {
        accentColor: '#34d399',
        borderColor: 'rgba(52, 211, 153, 0.55)',
        worldWidth: 5.8,
        width: 920,
        height: 190
      }
    );
    banner.position.set(0, 5.25, 0);
    this.rootObject.add(banner);
  }

  update(delta, stageTime, elapsed) {
    const t = stageTime % this.cycleDuration;

    const sepT = easeInOutCubic(phaseT(t, 0.6, 4.8));      // Uterus contracts smaller & shears placenta off wall
    const descendT = easeInOutCubic(phaseT(t, 4.4, 11.2)); // Placenta slides out through cervix
    const involuteT = smoothstep(9.5, 12.6, t);            // Final firm hemostatic contraction

    // 1. Uterine Involution: muscular fundus shrinks down dramatically (~40% smaller!)
    const uScaleX = THREE.MathUtils.lerp(1.0, 0.66, sepT * 0.6 + involuteT * 0.4);
    const uScaleY = THREE.MathUtils.lerp(1.0, 0.72, sepT * 0.6 + involuteT * 0.4);
    this.uterusGroup.scale.set(uScaleX, uScaleY, uScaleX);
    this.uterusGroup.position.y = THREE.MathUtils.lerp(0.2, 0.95, sepT * 0.6 + involuteT * 0.4);

    // Living-ligature hemostasis: maternal spiral arteries constrict closed to stop bleeding!
    this.spiralArteries.forEach((art) => {
      const clamp = 1.0 - sepT * 0.55 - involuteT * 0.3;
      art.mesh.scale.set(clamp, 1, clamp);
      art.mat.emissiveIntensity = Math.max(0.08, 0.65 * clamp);
    });

    // 2. Placental Shearing & Schultze Descent out through the cervical canal!
    const px = THREE.MathUtils.lerp(-1.45, 0.05, smoothstep(0, 0.45, sepT));
    const py = THREE.MathUtils.lerp(2.15, -4.65, descendT);
    const pz = THREE.MathUtils.lerp(-0.45, 0.35, sepT);
    this.placentaAssembly.position.set(px, py, pz);

    // Schultze mechanism: placenta gently folds/turns fetal-surface-downward as it passes the cervix
    this.placentaAssembly.rotation.x = THREE.MathUtils.lerp(0.25, Math.PI * 0.48, smoothstep(0.15, 0.65, descendT));
    this.placentaAssembly.rotation.y = Math.sin(elapsed * 0.6) * 0.12;
    // Slight compression while passing through cervix, then expands on exit
    const pinch = 1.0 - Math.sin(descendT * Math.PI) * 0.24;
    this.placentaDisc.scale.set(pinch, pinch, 0.36);
  }
}
