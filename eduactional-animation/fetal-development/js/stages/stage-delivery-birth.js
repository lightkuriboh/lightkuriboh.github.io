/**
 * ADVANCED STAGE 17: Week 40 — Labor Stage 2: Cardinal Movements & Delivery of the Newborn
 * Clean clinical obstetric cutaway along the J-shaped Curve of Carus:
 * 1. Descent & Flexion: Contracting uterine fundus guides flexed fetal head into pelvic canal.
 * 2. Internal Rotation & Extension: Head rotates occiput-anterior and extends smoothly beneath
 *    the translucent pubic symphysis arch.
 * 3. External Rotation, Expulsion & First Breath: Newborn emerges smoothly, stretches limbs,
 *    and luminous oxygenated cyan air inflates both lungs for the first neonatal breath!
 */

import * as THREE from 'three';
import {
  createTaperedTubeGeometry,
  createOrganicSphereGeometry,
  createClinicalBannerSprite,
  createRadialGlowTexture,
  smoothstep,
  easeInOutCubic,
  phaseT
} from '../scene/geometry-utils.js';
import { createSculptedFetus } from '../scene/fetus-builder.js';

export class StageDeliveryBirth {
  constructor(materials) {
    this.materials = materials;
    this.rootObject = new THREE.Group();
    this.cycleDuration = 15.5;

    this.buildScene();
  }

  getPhaseInfo(stageTime) {
    const t = stageTime % this.cycleDuration;
    if (t < 5.0) {
      return {
        step: 1,
        total: 3,
        label: 'Descent & Flexion: Uterine Contractions Guide Flexed Vertex Down the Pelvic Axis',
        cycleProgress: t / this.cycleDuration
      };
    } else if (t < 10.2) {
      return {
        step: 2,
        total: 3,
        label: 'Internal Rotation & Extension: Head Pivots Beneath the Pubic Arch Along the Curve of Carus',
        cycleProgress: t / this.cycleDuration
      };
    } else {
      return {
        step: 3,
        total: 3,
        label: 'Delivery & First Breath: Newborn Emerges; Lungs Aerate & Neonatal Circulation Begins',
        cycleProgress: t / this.cycleDuration
      };
    }
  }

  buildScene() {
    // 1. J-Shaped Obstetric Birth Canal Path (Curve of Carus: descending vertically then curving forward!)
    this.birthPath = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.6, 3.2, 0),   // High uterine fundus
      new THREE.Vector3(-0.3, 0.8, 0),   // Mid-pelvic descent
      new THREE.Vector3(0.35, -1.65, 0), // Pelvic floor curve
      new THREE.Vector3(2.25, -2.55, 0), // Extension beneath pubic arch
      new THREE.Vector3(4.55, -2.15, 0)  // Newborn delivered into open air!
    ]);

    // Translucent Clinical Cutaway of Contracting Uterus + Birth Canal
    const canalGeo = createTaperedTubeGeometry(
      this.birthPath,
      44,
      26,
      (u) => {
        if (u < 0.22) return 3.35 * Math.sin(Math.max(0.25, (u / 0.22) * Math.PI * 0.5));
        if (u < 0.55) return THREE.MathUtils.lerp(3.35, 2.05, (u - 0.22) / 0.33);
        if (u < 0.82) return 2.05;
        return 2.05 * (1 - ((u - 0.82) / 0.18) * 0.08);
      },
      {
        capStart: false,
        capEnd: false,
        openTheta: true,
        thetaStart: Math.PI * 0.22,
        thetaLength: Math.PI * 1.48
      }
    );
    const canalMat = new THREE.MeshPhysicalMaterial({
      color: '#a81f47',
      emissive: '#4c0519',
      emissiveIntensity: 0.24,
      roughness: 0.45,
      transparent: true,
      opacity: 0.42,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    this.canalMesh = new THREE.Mesh(canalGeo, canalMat);
    this.rootObject.add(this.canalMesh);

    // Subtle Clinical Ivory Landmarks: Pubic Symphysis (anterior pivot arch) & Sacrum (posterior curve)
    const boneMat = new THREE.MeshPhysicalMaterial({
      color: '#e2e8f0',
      emissive: '#64748b',
      emissiveIntensity: 0.22,
      roughness: 0.45,
      transparent: true,
      opacity: 0.62
    });
    const pubisGeo = createOrganicSphereGeometry(0.68, 18, 16);
    pubisGeo.scale(1.25, 0.58, 1.45);
    const pubis = new THREE.Mesh(pubisGeo, boneMat);
    pubis.position.set(1.95, -0.35, 0);
    this.rootObject.add(pubis);

    const sacrumCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-2.65, 0.55, 0),
      new THREE.Vector3(-2.45, -1.55, 0),
      new THREE.Vector3(-1.35, -3.55, 0),
      new THREE.Vector3(0.35, -4.35, 0)
    ]);
    const sacrumGeo = createTaperedTubeGeometry(sacrumCurve, 20, 12, (u) => THREE.MathUtils.lerp(0.45, 0.16, u));
    this.rootObject.add(new THREE.Mesh(sacrumGeo, boneMat));

    // Fundal Placenta nestled cleanly inside upper uterine dome
    const placenta = new THREE.Group();
    placenta.position.set(-1.15, 2.95, -0.55);
    placenta.lookAt(0, 0, 0);
    const pGeo = createOrganicSphereGeometry(1.65, 20, 16);
    pGeo.scale(1.0, 1.0, 0.35);
    placenta.add(new THREE.Mesh(pGeo, this.materials.get('chorionicVilli')));
    this.rootObject.add(placenta);

    // 2. Full-Term Newborn Model (with aerating lungs & beating heart!)
    this.babyPivot = new THREE.Group();
    this.baby = createSculptedFetus(this.materials, {
      week: 40,
      translucent: false,
      showHeart: true,
      showLungs: true,
      skinColor: '#f6bfb4',
      scale: 1.24
    });
    this.babyPivot.add(this.baby.root);
    this.rootObject.add(this.babyPivot);

    // Soft First-Breath Vitality Halo around delivered newborn (Phase 3)
    this.breathHalo = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: createRadialGlowTexture('#38bdf8'),
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    );
    this.breathHalo.scale.set(6.5, 6.5, 1);
    this.rootObject.add(this.breathHalo);

    // Clinical Stage Banner
    const banner = createClinicalBannerSprite(
      'STAGE 2 LABOR: BIRTH & FIRST BREATH',
      'Descent → Flexion → Rotation → Extension → Delivery',
      {
        accentColor: '#00f0ff',
        borderColor: 'rgba(0, 240, 255, 0.55)',
        worldWidth: 6.2,
        width: 1120,
        height: 200
      }
    );
    banner.position.set(1.2, 5.1, 0);
    this.rootObject.add(banner);
  }

  update(delta, stageTime, elapsed) {
    const t = stageTime % this.cycleDuration;

    // 1. Travel along the J-shaped Curve of Carus (u: 0.14 → 0.94)
    const descentT = easeInOutCubic(phaseT(t, 0.4, 12.0));
    const u = THREE.MathUtils.lerp(0.14, 0.94, descentT);
    const pos = this.birthPath.getPointAt(u);
    const tang = this.birthPath.getTangentAt(u).normalize();

    this.babyPivot.position.copy(pos);

    // Align baby's head-first axis (+Y of baby root points toward vertex!) along birth path tangent!
    const angleZ = Math.atan2(tang.y, tang.x) - Math.PI * 0.5;
    this.babyPivot.rotation.z = angleZ;

    // 2. Cardinal Movements:
    // - Internal rotation (mid-pelvis: rotates around longitudinal axis to occiput-anterior)
    // - External rotation / restitution after head clears pubic arch
    const internalRot = smoothstep(3.5, 7.8, t) * 0.9;
    const restitution = smoothstep(9.2, 12.2, t) * -0.55;
    this.babyPivot.rotation.y = internalRot + restitution;

    // - Flexion (chin tucked during descent) → Extension (head extends upward clearing pubic symphysis!)
    const flexT = smoothstep(0.5, 4.5, t);
    const extendT = smoothstep(7.2, 11.2, t);
    this.baby.neckPivot.rotation.z = -0.15 - flexT * 0.35 + extendT * 0.62;

    // 3. Newborn First Breath & Limb Unfolding Reflex upon emergence (Phase 3)
    const bornT = smoothstep(10.6, 13.8, t);
    const limbUnfold = easeInOutCubic(bornT);

    // Arms & legs relax open from snug uterine tuck into gentle newborn stretch
    this.baby.armRight.shoulder.rotation.z = THREE.MathUtils.lerp(0.45, -0.15, limbUnfold) + Math.sin(elapsed * 2.8) * 0.12 * bornT;
    this.baby.armRight.elbow.rotation.z = THREE.MathUtils.lerp(0.62, 0.18, limbUnfold);
    this.baby.armLeft.shoulder.rotation.z = THREE.MathUtils.lerp(0.45, -0.1, limbUnfold) + Math.cos(elapsed * 2.5) * 0.12 * bornT;
    this.baby.armLeft.elbow.rotation.z = THREE.MathUtils.lerp(0.62, 0.22, limbUnfold);

    this.baby.legRight.hip.rotation.z = THREE.MathUtils.lerp(0.58, 0.05, limbUnfold) + Math.sin(elapsed * 2.4) * 0.14 * bornT;
    this.baby.legRight.knee.rotation.z = THREE.MathUtils.lerp(-0.78, -0.25, limbUnfold);
    this.baby.legLeft.hip.rotation.z = THREE.MathUtils.lerp(0.58, 0.08, limbUnfold) - Math.sin(elapsed * 2.4) * 0.12 * bornT;
    this.baby.legLeft.knee.rotation.z = THREE.MathUtils.lerp(-0.78, -0.28, limbUnfold);

    // Lungs aerate & glow luminous oxygenated cyan on first breath!
    const breathCycle = 1.0 + Math.sin(elapsed * 3.2) * 0.12 * bornT;
    this.baby.lungs.forEach((l) => {
      l.scale.set(0.85 * breathCycle, 1.35 * breathCycle, 0.72 * breathCycle);
      l.material.emissiveIntensity = 0.12 + bornT * 0.85;
      l.material.color.set('#fda4af').lerp(new THREE.Color('#7dd3fc'), bornT * 0.65);
    });

    this.breathHalo.position.copy(pos).add(new THREE.Vector3(0.4, 0.3, -0.4));
    this.breathHalo.material.opacity = bornT * (0.45 + Math.sin(elapsed * 3.0) * 0.12);

    // 4. 145 BPM Vigorous Newborn Heartbeat
    const omega = (145 / 60) * Math.PI * 2;
    this.baby.heartChambers.forEach((ch) => {
      const d = ch.userData;
      const raw = Math.sin(elapsed * omega - d.lag);
      const sys = raw > 0 ? Math.pow(raw, 2) * 0.22 : -0.04;
      ch.scale.set(d.sx * (1 + sys), d.sy * (1 + sys), d.sz * (1 + sys));
    });
  }
}
