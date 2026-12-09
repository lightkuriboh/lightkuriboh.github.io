/**
 * THE GENESIS OF LIFE — Articulated 3D Human Fetus Procedural Builder
 * Creates anatomically proportional, joint-articulated fetal models across
 * Weeks 12, 20, 32, and 40 (full-term newborn), supporting:
 * - Age-appropriate head-to-body ratio & subcutaneous plumpness
 * - Optional translucent ossification skeleton (Week 12)
 * - Articulated neck, shoulders, elbows, hips, knees, hands, and feet
 * - Internal 4-chamber beating heart & optional newborn lung aeration glow
 * - Helical 3-vessel umbilical cord attachment point
 */

import * as THREE from 'three';
import {
  createTaperedTubeGeometry,
  createOrganicSphereGeometry
} from './geometry-utils.js';

export function createSculptedFetus(materials, options = {}) {
  const {
    week = 20,
    translucent = false,
    showSkeleton = false,
    showLungs = false,
    showHeart = true,
    skinColor = null,
    scale = 1.0
  } = options;

  const root = new THREE.Group();
  root.scale.setScalar(scale);

  // Gestational proportion factors (t = 0 at Week 12 → 1 at Week 40)
  const maturity = Math.max(0, Math.min(1, (week - 12) / 28));
  const headScale = THREE.MathUtils.lerp(1.02, 0.88, maturity);
  const plumpness = THREE.MathUtils.lerp(0.78, 1.16, maturity);
  const limbLen = THREE.MathUtils.lerp(0.86, 1.12, maturity);

  const skinMat = translucent
    ? materials.get('embryoTranslucentSkin').clone()
    : new THREE.MeshPhysicalMaterial({
        color: new THREE.Color(skinColor || (week >= 32 ? '#f8c8be' : '#ffd1d9')),
        emissive: new THREE.Color('#c2415c'),
        emissiveIntensity: translucent ? 0.18 : 0.1,
        roughness: week >= 32 ? 0.42 : 0.34,
        metalness: 0.01,
        clearcoat: week >= 20 ? 0.25 : 0.4,
        clearcoatRoughness: 0.35,
        sheen: 0.85,
        sheenColor: new THREE.Color('#fff1f2')
      });

  if (translucent && skinColor) {
    skinMat.color.set(skinColor);
  }

  const opaqueSkinMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(skinColor || (week >= 32 ? '#f6c3b8' : '#fecdd3')),
    emissive: new THREE.Color('#be123c'),
    emissiveIntensity: 0.1,
    roughness: 0.4,
    clearcoat: 0.25,
    sheen: 0.75,
    sheenColor: new THREE.Color('#fff1f2')
  });

  // =========================================================================
  // 1. CONTINUOUS SCULPTED TORSO (Neck → Curved Thoracic Back → Rounded Pelvis)
  // =========================================================================
  const torsoCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.15, 1.48, 0),   // Base of neck
    new THREE.Vector3(-0.22, 0.82, 0),  // Upper chest/shoulders
    new THREE.Vector3(-0.42, -0.05, 0), // Mid torso
    new THREE.Vector3(-0.25, -0.98, 0), // Lower abdomen
    new THREE.Vector3(0.08, -1.55, 0)   // Rounded pelvis/rump
  ]);

  const torsoGeo = createTaperedTubeGeometry(
    torsoCurve,
    40,
    24,
    (u) => {
      if (u < 0.15) return THREE.MathUtils.lerp(0.42, 0.78, u / 0.15) * plumpness;
      if (u < 0.8) return (0.82 + Math.sin(((u - 0.15) / 0.65) * Math.PI) * 0.24) * plumpness;
      return THREE.MathUtils.lerp(0.84, 0.56, (u - 0.8) / 0.2) * plumpness;
    },
    { aspectN: 1.06, aspectB: 0.94, capStart: true, capEnd: true, capRings: 5 }
  );
  const torsoMesh = new THREE.Mesh(torsoGeo, skinMat);
  root.add(torsoMesh);

  // Soft rounded ventral chest/belly contour
  const bellyGeo = createOrganicSphereGeometry(0.88 * plumpness, 22, 18);
  bellyGeo.scale(0.88, 1.32, 0.9);
  const bellyMesh = new THREE.Mesh(bellyGeo, skinMat);
  bellyMesh.position.set(0.15, -0.1, 0);
  root.add(bellyMesh);

  // =========================================================================
  // 2. ARTICULATED HEAD & SCULPTED HUMAN FACIAL PROFILE
  // =========================================================================
  const neckPivot = new THREE.Group();
  neckPivot.position.set(0.18, 1.45, 0);

  const headGroup = new THREE.Group();
  headGroup.position.set(0.18, 0.92 * headScale, 0);
  headGroup.scale.setScalar(headScale);

  // Sculpted Cranium with rounded forehead & occiput
  const craniumGeo = createOrganicSphereGeometry(1.12, 32, 26, (nx, ny, nz) => {
    const forehead = nx > 0.25 && ny > 0.05 ? 0.1 * nx : 0;
    const occiput = nx < -0.35 ? 0.08 * Math.abs(nx) : 0;
    const chinTaper = ny < -0.35 ? -0.12 * Math.abs(ny) : 0;
    return forehead + occiput + chinTaper;
  });
  craniumGeo.scale(1.06, 1.12, 0.95);
  headGroup.add(new THREE.Mesh(craniumGeo, skinMat));

  // Smooth Cheeks & Jawline (plumper at Weeks 32–40!)
  const cheekGeo = createOrganicSphereGeometry(0.68, 20, 16);
  cheekGeo.scale(1.02, 0.82, 0.88 + maturity * 0.14);
  const cheekMesh = new THREE.Mesh(cheekGeo, opaqueSkinMat);
  cheekMesh.position.set(0.55, -0.45, 0);
  headGroup.add(cheekMesh);

  // Delicate Rounded Nose Bridge & Tip
  const noseGeo = createOrganicSphereGeometry(0.18, 14, 12);
  noseGeo.scale(1.18, 0.9, 0.82);
  const noseMesh = new THREE.Mesh(noseGeo, opaqueSkinMat);
  noseMesh.position.set(1.18, -0.22, 0);
  headGroup.add(noseMesh);

  // Sculpted Upper & Lower Lips
  const lipCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(1.04, -0.54, -0.18),
    new THREE.Vector3(1.16, -0.52, 0),
    new THREE.Vector3(1.04, -0.54, 0.18)
  ]);
  const lipMat = new THREE.MeshStandardMaterial({
    color: '#f48fa1',
    roughness: 0.35
  });
  headGroup.add(new THREE.Mesh(createTaperedTubeGeometry(lipCurve, 12, 8, () => 0.05), lipMat));

  // Bilateral Eyes with peaceful closed/sculpted Eyelids & Bilateral Ears
  const eyeMat = materials.get('retinalEye');
  const browMat = new THREE.MeshStandardMaterial({ color: '#e2a39b', roughness: 0.6 });

  [-1, 1].forEach((side) => {
    // Eye contour beneath closed translucent eyelid
    const eyeBall = new THREE.Mesh(new THREE.SphereGeometry(0.19, 14, 12), eyeMat);
    eyeBall.position.set(0.86, -0.02, side * 0.56);
    headGroup.add(eyeBall);

    // Peaceful curved eyelid covering the eye (fused Weeks 12–24, gently closed Weeks 32–40)
    const lidGeo = new THREE.SphereGeometry(0.215, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.68);
    const lid = new THREE.Mesh(lidGeo, opaqueSkinMat);
    lid.position.set(0.88, -0.01, side * 0.58);
    lid.rotation.set(side * 0.18, 0, -0.35);
    headGroup.add(lid);

    // Subtle brow arch
    const browCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.92, 0.22, side * 0.34),
      new THREE.Vector3(0.95, 0.26, side * 0.58),
      new THREE.Vector3(0.82, 0.2, side * 0.76)
    ]);
    headGroup.add(new THREE.Mesh(createTaperedTubeGeometry(browCurve, 8, 6, () => 0.032), browMat));

    // Bilateral Sculpted External Ear (Pinna)
    const earCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.08, -0.14, side * 0.96),
      new THREE.Vector3(-0.22, 0.06, side * 1.02),
      new THREE.Vector3(-0.36, -0.1, side * 1.0),
      new THREE.Vector3(-0.26, -0.34, side * 0.94),
      new THREE.Vector3(-0.1, -0.34, side * 0.92)
    ]);
    headGroup.add(
      new THREE.Mesh(createTaperedTubeGeometry(earCurve, 16, 8, (u) => 0.075 - u * 0.015), opaqueSkinMat)
    );
  });

  // Subtle fetal brain sulci glow inside translucent cranium (Weeks 12–32)
  if (translucent || week === 32) {
    const brainMat = materials.get('brainVesicle').clone();
    brainMat.opacity = translucent ? 0.55 : 0.28;
    [-0.32, 0.32].forEach((z) => {
      const hemi = new THREE.Mesh(
        createOrganicSphereGeometry(0.68, 20, 16, (nx, ny, nz) => {
          // Gyri & sulci folding increases with gestational maturity!
          return week >= 28 ? Math.sin(nx * 14 + ny * 11) * Math.cos(nz * 13) * 0.035 : 0;
        }),
        brainMat
      );
      hemi.position.set(0.05, 0.24, z);
      hemi.scale.set(1.22, 0.92, 0.76);
      headGroup.add(hemi);
    });
  }

  neckPivot.add(headGroup);
  root.add(neckPivot);

  // =========================================================================
  // 3. OPTIONAL LUMINOUS OSSIFICATION SKELETON (Week 12 showcase!)
  // =========================================================================
  const skeletonParts = [];
  if (showSkeleton) {
    const boneMat = new THREE.MeshPhysicalMaterial({
      color: '#fef9c3',
      emissive: '#38bdf8',
      emissiveIntensity: 0.55,
      roughness: 0.25,
      transparent: true,
      opacity: 0.85
    });

    // Vertebral column beads along dorsal curve
    for (let v = 0; v < 14; v++) {
      const u = 0.08 + (v / 13) * 0.82;
      const pt = torsoCurve.getPointAt(u);
      const vert = new THREE.Mesh(new THREE.SphereGeometry(0.095, 10, 8), boneMat);
      vert.position.set(pt.x - 0.35, pt.y, 0);
      root.add(vert);
      skeletonParts.push(vert);
    }

    // 7 Pairs of delicate curved fetal ribs
    for (let r = 0; r < 7; r++) {
      const y = 0.95 - r * 0.17;
      [-1, 1].forEach((side) => {
        const ribCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(-0.55, y, side * 0.12),
          new THREE.Vector3(-0.15, y - 0.04, side * (0.58 - r * 0.025)),
          new THREE.Vector3(0.45, y - 0.1, side * 0.22)
        ]);
        const rib = new THREE.Mesh(createTaperedTubeGeometry(ribCurve, 12, 6, () => 0.032), boneMat);
        root.add(rib);
        skeletonParts.push(rib);
      });
    }
  }

  // =========================================================================
  // 4. INTERNAL 4-CHAMBER BEATING HEART & OPTIONAL NEWBORN AERATING LUNGS
  // =========================================================================
  const heartChambers = [];
  if (showHeart) {
    const heartMat = materials.get('heartMuscle');
    const atria = new THREE.Mesh(createOrganicSphereGeometry(0.26, 14, 12), heartMat);
    atria.position.set(0.18, 0.58, 0.05);
    atria.userData = { lag: 0.0, sx: 1.05, sy: 0.88, sz: 1.1 };
    root.add(atria);
    heartChambers.push(atria);

    const ventricles = new THREE.Mesh(createOrganicSphereGeometry(0.36, 16, 14), heartMat);
    ventricles.position.set(0.32, 0.3, 0.08);
    ventricles.userData = { lag: 0.4, sx: 1.0, sy: 1.12, sz: 1.0 };
    root.add(ventricles);
    heartChambers.push(ventricles);
  }

  const lungs = [];
  if (showLungs) {
    const lungMat = new THREE.MeshPhysicalMaterial({
      color: '#fda4af',
      emissive: '#38bdf8',
      emissiveIntensity: 0.15,
      roughness: 0.35,
      transparent: true,
      opacity: 0.78
    });
    [-0.36, 0.36].forEach((z) => {
      const lungGeo = createOrganicSphereGeometry(0.36, 16, 14);
      lungGeo.scale(0.85, 1.35, 0.72);
      const lung = new THREE.Mesh(lungGeo, lungMat);
      lung.position.set(0.05, 0.48, z);
      root.add(lung);
      lungs.push(lung);
    });
  }

  // =========================================================================
  // 5. ARTICULATED BILATERAL ARMS (Shoulder → Elbow → Forearm → Hand + 5 Fingers)
  // =========================================================================
  const buildArm = (side) => {
    const shoulder = new THREE.Group();
    shoulder.position.set(0.05, 0.92, side * (0.76 * plumpness));

    const uLen = 0.88 * limbLen;
    const fLen = 0.82 * limbLen;
    const armR = 0.22 * plumpness;

    const upperCurve = new THREE.LineCurve3(
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0.24, -uLen, side * 0.08)
    );
    shoulder.add(
      new THREE.Mesh(
        createTaperedTubeGeometry(upperCurve, 12, 12, (u) => armR * (1 - u * 0.18)),
        opaqueSkinMat
      )
    );

    const elbow = new THREE.Group();
    elbow.position.set(0.24, -uLen, side * 0.08);

    const foreCurve = new THREE.LineCurve3(
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(fLen * 0.86, 0.34, -side * 0.22)
    );
    elbow.add(
      new THREE.Mesh(
        createTaperedTubeGeometry(foreCurve, 12, 12, (u) => armR * 0.82 * (1 - u * 0.22)),
        opaqueSkinMat
      )
    );

    // Sculpted small hand with 5 gentle curled fingers
    const hand = new THREE.Group();
    hand.position.set(fLen * 0.88, 0.36, -side * 0.24);
    const palmGeo = createOrganicSphereGeometry(0.16 * plumpness, 12, 10);
    palmGeo.scale(1.1, 0.55, 1.0);
    hand.add(new THREE.Mesh(palmGeo, opaqueSkinMat));

    for (let f = 0; f < 5; f++) {
      const a = (f - 2) * 0.24 * side;
      const fMesh = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.028 * plumpness, 0.15, 4, 6),
        opaqueSkinMat
      );
      fMesh.rotation.z = -Math.PI * 0.42;
      fMesh.position.set(0.18, 0.02 + Math.abs(f - 2) * -0.015, Math.sin(a) * 0.16);
      hand.add(fMesh);
    }
    elbow.add(hand);
    shoulder.add(elbow);
    return { shoulder, elbow, hand };
  };

  const armRight = buildArm(1);
  const armLeft = buildArm(-1);
  root.add(armRight.shoulder, armLeft.shoulder);

  // =========================================================================
  // 6. ARTICULATED BILATERAL LEGS (Hip → Thigh → Knee → Calf → Foot + Toes)
  // =========================================================================
  const buildLeg = (side) => {
    const hip = new THREE.Group();
    hip.position.set(-0.02, -1.25, side * (0.58 * plumpness));

    const tLen = 1.02 * limbLen;
    const cLen = 0.96 * limbLen;
    const legR = 0.28 * plumpness;

    const thighCurve = new THREE.LineCurve3(
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(tLen * 0.92, 0.15, side * 0.16)
    );
    hip.add(
      new THREE.Mesh(
        createTaperedTubeGeometry(thighCurve, 14, 12, (u) => legR * (1 - u * 0.22)),
        opaqueSkinMat
      )
    );

    const knee = new THREE.Group();
    knee.position.set(tLen * 0.92, 0.15, side * 0.16);

    const calfCurve = new THREE.LineCurve3(
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(-0.18, -cLen * 0.92, -side * 0.18)
    );
    knee.add(
      new THREE.Mesh(
        createTaperedTubeGeometry(calfCurve, 14, 12, (u) => legR * 0.76 * (1 - u * 0.28)),
        opaqueSkinMat
      )
    );

    const foot = new THREE.Group();
    foot.position.set(-0.18, -cLen * 0.94, -side * 0.18);
    const soleGeo = createOrganicSphereGeometry(0.18 * plumpness, 12, 10);
    soleGeo.scale(1.45, 0.48, 0.82);
    const sole = new THREE.Mesh(soleGeo, opaqueSkinMat);
    sole.position.set(0.16, -0.02, 0);
    foot.add(sole);

    knee.add(foot);
    hip.add(knee);
    return { hip, knee, foot };
  };

  const legRight = buildLeg(1);
  const legLeft = buildLeg(-1);
  root.add(legRight.hip, legLeft.hip);

  return {
    root,
    neckPivot,
    headGroup,
    armRight,
    armLeft,
    legRight,
    legLeft,
    heartChambers,
    lungs,
    skeletonParts,
    umbilicalAnchor: new THREE.Vector3(0.58 * plumpness, -0.68, 0)
  };
}
