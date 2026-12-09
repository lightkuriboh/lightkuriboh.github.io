/**
 * STAGE 12: Week 7 — The Little Human (Carnegie Stages 20–22, ~11–13.5 mm CRL)
 * Showpiece finale floating inside a shimmering iridescent Amniotic Sac:
 * - Sculpted continuous human embryonic head, soft facial profile (forehead, smooth nasal bridge,
 *   fused upper lip, jaw — NO cone nose!), bilateral recessed dark pigmented eyes with forming
 *   upper & lower eyelid folds, and bilateral sculpted external ears (auricles).
 * - Smoothly rounded rump with receded coccyx (fixes giant tail ball bug!).
 * - Bilateral bent upper limbs with organic palms and 5 distinct separated slender fingers,
 *   animating apoptosis as translucent interdigital webbing dissolves away!
 * - Bilateral bent lower limbs with knees, calves & organic foot plates with 5 toe rays
 *   (fixes missing left leg & left ear bugs!).
 * - Internal 4-chambered heart beating energetically at ~155 BPM + translucent cerebral hemispheres.
 * - Helically twisted Umbilical Cord (2 twisting red arteries + 1 blue-violet vein with flowing
 *   erythrocytes inside translucent Wharton's jelly) rooted in a branching Chorionic Villi Placenta!
 */

import * as THREE from 'three';
import {
  createTaperedTubeGeometry,
  createOrganicSphereGeometry,
  CurveFlowSystem,
  smoothstep,
  easeInOutCubic,
  phaseT
} from '../scene/geometry-utils.js';

export class StageWeek7Blueberry {
  constructor(materials) {
    this.materials = materials;
    this.rootObject = new THREE.Group();
    this.cycleDuration = 13.5;

    this.webMeshes = [];
    this.heartChambers = [];
    this.umbilicalFlows = [];
    this.armGroups = [];
    this.legGroups = [];

    this.buildScene();
  }

  getPhaseInfo(stageTime) {
    const t = stageTime % this.cycleDuration;
    if (t < 4.5) {
      return {
        step: 1,
        total: 3,
        label: 'Days 43–45 Apoptosis: Interdigital Tissue Dissolves to Separate 5 Distinct Fingers',
        cycleProgress: t / this.cycleDuration
      };
    } else if (t < 9.0) {
      return {
        step: 2,
        total: 3,
        label: 'Days 46–47 Facial Refinement: Eyelid Folds, Nasal Profile & Bilateral Ears Sculpt',
        cycleProgress: t / this.cycleDuration
      };
    } else {
      return {
        step: 3,
        total: 3,
        label: 'Days 48–49 Weightless Wonder: Spontaneous Micro-Twitches & 155 BPM Placental Flow',
        cycleProgress: t / this.cycleDuration
      };
    }
  }

  createArmWithFreedFingers(side) {
    const group = new THREE.Group();
    const skinMat = this.materials.get('embryoSkin');

    // Continuous smooth Shoulder → Bent Elbow → Forearm reaching gently toward chest
    const armCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0.45, -0.58, side * 0.16),
      new THREE.Vector3(1.18, -0.32, -side * 0.18)
    ]);
    const armGeo = createTaperedTubeGeometry(
      armCurve,
      24,
      14,
      (u) => THREE.MathUtils.lerp(0.32, 0.21, u),
      { capStart: true, capEnd: true, capRings: 4 }
    );
    group.add(new THREE.Mesh(armGeo, skinMat));

    // Curved organic Palm
    const handGroup = new THREE.Group();
    handGroup.position.set(1.22, -0.3, -side * 0.2);
    handGroup.rotation.set(side * 0.22, -side * 0.42, 0.18);

    const palmGeo = createOrganicSphereGeometry(0.26, 16, 14);
    palmGeo.scale(1.15, 0.45, 1.05);
    const palm = new THREE.Mesh(palmGeo, skinMat);
    palm.position.set(0.18, 0, 0);
    handGroup.add(palm);

    // Translucent receding interdigital webbing (dissolves during Phase 1 Apoptosis!)
    const webGeo = createOrganicSphereGeometry(0.36, 14, 12);
    webGeo.scale(1.15, 0.16, 1.08);
    const webMat = new THREE.MeshPhysicalMaterial({
      color: '#fde68a',
      emissive: '#38bdf8',
      emissiveIntensity: 0.4,
      transparent: true,
      opacity: 0.55,
      depthWrite: false
    });
    const web = new THREE.Mesh(webGeo, webMat);
    web.position.set(0.42, 0, 0);
    handGroup.add(web);
    this.webMeshes.push({ mesh: web, mat: webMat });

    // 5 Slender, Tapered, Distinctly Separated Fingers (thumb angled + 4 curled digits!)
    const fingerSpecs = [
      { angle: -0.68, len: 0.34, r: 0.056 }, // Thumb
      { angle: -0.26, len: 0.44, r: 0.05 },  // Index
      { angle: 0.0, len: 0.49, r: 0.052 },   // Middle
      { angle: 0.25, len: 0.44, r: 0.048 },  // Ring
      { angle: 0.5, len: 0.36, r: 0.044 }    // Pinky
    ];

    fingerSpecs.forEach((spec) => {
      const a = spec.angle * side;
      const start = new THREE.Vector3(0.32, 0, Math.sin(a) * 0.2);
      const mid = new THREE.Vector3(
        0.32 + Math.cos(a) * spec.len * 0.55,
        0.02,
        Math.sin(a) * (0.2 + spec.len * 0.55)
      );
      const tip = new THREE.Vector3(
        0.32 + Math.cos(a) * spec.len,
        -0.06, // gentle natural finger curl
        Math.sin(a) * (0.2 + spec.len * 0.92)
      );
      const fCurve = new THREE.CatmullRomCurve3([start, mid, tip]);
      const fGeo = createTaperedTubeGeometry(
        fCurve,
        10,
        8,
        (u) => spec.r * (1 - u * 0.28),
        { capStart: true, capEnd: true, capRings: 3 }
      );
      handGroup.add(new THREE.Mesh(fGeo, skinMat));
    });

    group.add(handGroup);
    return group;
  }

  createLegWithToes(side) {
    const group = new THREE.Group();
    const skinMat = this.materials.get('embryoSkin');

    // Hip → Bent Knee → Calf
    const legCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0.68, -0.22, side * 0.14),
      new THREE.Vector3(0.85, -0.96, -side * 0.05)
    ]);
    const legGeo = createTaperedTubeGeometry(
      legCurve,
      20,
      14,
      (u) => THREE.MathUtils.lerp(0.36, 0.22, u),
      { capStart: true, capEnd: true, capRings: 4 }
    );
    group.add(new THREE.Mesh(legGeo, skinMat));

    // Sculpted organic Foot Plate with 5 separating toe tips
    const footGroup = new THREE.Group();
    footGroup.position.set(0.88, -1.02, -side * 0.06);
    footGroup.rotation.set(0, -side * 0.2, -0.35);

    const soleGeo = createOrganicSphereGeometry(0.28, 16, 12);
    soleGeo.scale(1.3, 0.42, 0.9);
    const sole = new THREE.Mesh(soleGeo, skinMat);
    sole.position.set(0.22, 0, 0);
    footGroup.add(sole);

    for (let tIdx = 0; tIdx < 5; tIdx++) {
      const toeZ = (tIdx - 2) * 0.085 * side;
      const toeR = tIdx === 0 ? 0.055 : 0.042;
      const toe = new THREE.Mesh(new THREE.SphereGeometry(toeR, 8, 8), skinMat);
      toe.scale.set(1.4, 0.85, 0.85);
      toe.position.set(0.56 - Math.abs(tIdx - 1) * 0.02, -0.02, toeZ);
      footGroup.add(toe);
    }

    group.add(footGroup);
    return group;
  }

  buildScene() {
    // 1. Shimmering Iridescent Amniotic Sac Bubble + Floating Amniotic Motes
    const sacGeo = new THREE.SphereGeometry(5.65, 44, 36);
    sacGeo.scale(1.12, 1.24, 1.05);
    this.amnioticSac = new THREE.Mesh(sacGeo, this.materials.get('amnioticSac'));
    this.rootObject.add(this.amnioticSac);

    const sacLight = new THREE.PointLight('#38bdf8', 1.7, 16);
    sacLight.position.set(-1.5, 2.0, 2.5);
    this.rootObject.add(sacLight);

    // Subtle suspended amniotic fluid sparkles inside the sac
    const moteCount = 95;
    const motePos = new Float32Array(moteCount * 3);
    for (let i = 0; i < moteCount; i++) {
      const r = 2.8 + Math.random() * 2.5;
      const phi = Math.acos(2 * Math.random() - 1);
      const th = Math.random() * Math.PI * 2;
      motePos[i * 3] = r * Math.sin(phi) * Math.cos(th) * 1.1;
      motePos[i * 3 + 1] = r * Math.cos(phi) * 1.2;
      motePos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(th);
    }
    const moteGeo = new THREE.BufferGeometry();
    moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
    this.amnioMotes = new THREE.Points(
      moteGeo,
      new THREE.PointsMaterial({
        color: '#bae6fd',
        size: 0.09,
        transparent: true,
        opacity: 0.55,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    );
    this.rootObject.add(this.amnioMotes);

    // 2. Sculpted 7-Week Human Embryo floating weightlessly inside
    this.embryoGroup = new THREE.Group();
    this.embryoGroup.position.set(-0.35, -0.35, 0);

    const skinMat = this.materials.get('embryoSkin');
    const transSkinMat = this.materials.get('embryoTranslucentSkin');

    // A. Continuous Tapered Torso & Smoothly Rounded Rump (NO giant tail ball!)
    const torsoCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.55, 2.02, 0),  // Neck
      new THREE.Vector3(-0.32, 1.52, 0), // Upper thoracic spine
      new THREE.Vector3(-1.18, 0.25, 0), // Mid-back
      new THREE.Vector3(-0.92, -1.25, 0),// Lower lumbar
      new THREE.Vector3(0.05, -2.02, 0), // Rounded pelvic rump
      new THREE.Vector3(0.62, -1.78, 0)  // Smooth tucked coccyx
    ]);
    const torsoGeo = createTaperedTubeGeometry(
      torsoCurve,
      56,
      28,
      (u) => {
        if (u < 0.16) return THREE.MathUtils.lerp(0.82, 1.12, u / 0.16); // Neck widening to chest
        if (u < 0.78) return 1.18 + Math.sin(((u - 0.16) / 0.62) * Math.PI) * 0.28; // Chest & abdomen
        return THREE.MathUtils.lerp(1.18, 0.58, (u - 0.78) / 0.22); // Smoothly tapered rump
      },
      { aspectN: 1.08, aspectB: 0.94, capStart: true, capEnd: true, capRings: 6 }
    );
    this.embryoGroup.add(new THREE.Mesh(torsoGeo, transSkinMat));

    // B. Sculpted Human Cranial Head & Soft Facial Profile
    const headGroup = new THREE.Group();
    headGroup.position.set(0.82, 3.02, 0);
    headGroup.rotation.z = -0.18;

    // Cranial vault (translucent so developing cerebral hemispheres glow faintly inside)
    const craniumGeo = createOrganicSphereGeometry(1.72, 36, 30, (nx, ny, nz) => {
      // Sculpt natural rounded forehead (+X, +Y), occiput (-X), subtle brow ridge
      const forehead = nx > 0.3 && ny > 0.1 ? 0.12 * nx : 0;
      const chinTaper = ny < -0.35 ? -0.14 * Math.abs(ny) : 0;
      return forehead + chinTaper;
    });
    craniumGeo.scale(1.06, 1.16, 0.96);
    headGroup.add(new THREE.Mesh(craniumGeo, transSkinMat));

    // Soft glowing cerebral hemispheres inside translucent cranium
    const brainMat = this.materials.get('brainVesicle');
    [-0.45, 0.45].forEach((z) => {
      const hemi = new THREE.Mesh(createOrganicSphereGeometry(0.84, 18, 16), brainMat);
      hemi.position.set(0.18, 0.45, z);
      hemi.scale.set(1.25, 0.95, 0.78);
      headGroup.add(hemi);
    });

    // Sculpted Lower Face (Cheeks, Fused Upper Lip, Soft Chin — smooth continuous profile!)
    const faceLowerGeo = createOrganicSphereGeometry(0.95, 22, 18);
    faceLowerGeo.scale(1.05, 0.85, 0.88);
    const faceLower = new THREE.Mesh(faceLowerGeo, skinMat);
    faceLower.position.set(0.86, -0.68, 0);
    headGroup.add(faceLower);

    // Smooth Rounded Embryonic Nose Tip & Bridge (replaces old pointy ConeGeometry!)
    const noseBridge = new THREE.Mesh(createOrganicSphereGeometry(0.26, 16, 14), skinMat);
    noseBridge.scale.set(1.15, 0.95, 0.88);
    noseBridge.position.set(1.74, -0.32, 0);
    headGroup.add(noseBridge);

    // Subtle delicate mouth lip curve
    const lipCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(1.62, -0.78, -0.22),
      new THREE.Vector3(1.74, -0.76, 0),
      new THREE.Vector3(1.62, -0.78, 0.22)
    ]);
    const lipGeo = createTaperedTubeGeometry(lipCurve, 12, 8, () => 0.065);
    headGroup.add(new THREE.Mesh(lipGeo, skinMat));

    // Bilateral Recessed Dark Pigmented Eyes + Forming Upper & Lower Eyelid Folds + Bilateral Ears!
    const eyeMat = this.materials.get('retinalEye');
    this.eyelids = [];

    [-1, 1].forEach((side) => {
      // Clearly visible dark retinal eye nestled in lateral orbit
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.3, 18, 16), eyeMat);
      eye.position.set(1.44, -0.1, side * 0.96);
      headGroup.add(eye);

      // Upper Eyelid Fold gently arching over the eye
      const upperLid = new THREE.Mesh(
        new THREE.SphereGeometry(0.33, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.42),
        skinMat
      );
      upperLid.position.set(1.45, -0.09, side * 0.97);
      upperLid.rotation.set(side * 0.14, 0, -0.28);
      headGroup.add(upperLid);
      this.eyelids.push(upperLid);

      // Lower Eyelid Fold rim
      const lowerLid = new THREE.Mesh(
        new THREE.TorusGeometry(0.31, 0.055, 8, 18, Math.PI),
        skinMat
      );
      lowerLid.position.set(1.45, -0.14, side * 0.99);
      lowerLid.rotation.set(Math.PI, side * 0.55, 0);
      headGroup.add(lowerLid);

      // Bilateral Sculpted External Ear (Auricle / Pinna — BOTH Left & Right!)
      const earCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.08, -0.2, side * 1.54),
        new THREE.Vector3(-0.24, 0.08, side * 1.62),
        new THREE.Vector3(-0.46, -0.12, side * 1.58),
        new THREE.Vector3(-0.34, -0.44, side * 1.5),
        new THREE.Vector3(-0.14, -0.46, side * 1.48)
      ]);
      const earGeo = createTaperedTubeGeometry(earCurve, 18, 10, (u) => 0.11 - u * 0.02);
      headGroup.add(new THREE.Mesh(earGeo, skinMat));
    });

    this.embryoGroup.add(headGroup);

    // C. Bilateral Bent Arms with Freed Fingers & Bilateral Bent Legs with Toes!
    [-1, 1].forEach((side) => {
      const arm = this.createArmWithFreedFingers(side);
      arm.position.set(0.08, 0.95, side * 0.96);
      arm.rotation.set(side * 0.08, -side * 0.15, 0.06);
      this.embryoGroup.add(arm);
      this.armGroups.push({ group: arm, side });

      const leg = this.createLegWithToes(side);
      leg.position.set(-0.08, -1.55, side * 0.88);
      this.embryoGroup.add(leg);
      this.legGroups.push({ group: leg, side });
    });

    // D. Translucent Ventral Thorax-Abdomen Contour + Internal 4-Chambered Heart (~155 BPM) & Liver
    const chestWallGeo = createOrganicSphereGeometry(1.42, 26, 22);
    chestWallGeo.scale(0.92, 1.32, 0.9);
    const chestWall = new THREE.Mesh(chestWallGeo, transSkinMat);
    chestWall.position.set(-0.02, 0.1, 0);
    this.embryoGroup.add(chestWall);

    const heartMat = this.materials.get('heartMuscle');
    const atria = new THREE.Mesh(createOrganicSphereGeometry(0.38, 18, 16), heartMat);
    atria.position.set(0.08, 0.98, 0);
    atria.userData = { lag: 0.0, sx: 1.08, sy: 0.85, sz: 1.15 };
    this.embryoGroup.add(atria);
    this.heartChambers.push(atria);

    const ventricles = new THREE.Mesh(createOrganicSphereGeometry(0.5, 20, 18), heartMat);
    ventricles.position.set(0.32, 0.54, 0.06);
    ventricles.userData = { lag: 0.42, sx: 1.0, sy: 1.1, sz: 1.0 };
    this.embryoGroup.add(ventricles);
    this.heartChambers.push(ventricles);

    this.heartLight = new THREE.PointLight('#ff1e6b', 2.8, 12);
    this.heartLight.position.set(0.55, 0.68, 0.85);
    this.embryoGroup.add(this.heartLight);

    const liver = new THREE.Mesh(
      createOrganicSphereGeometry(0.58, 18, 16),
      this.materials.get('liverTissue')
    );
    liver.scale.set(1.0, 0.82, 0.88);
    liver.position.set(0.1, -0.34, 0);
    this.embryoGroup.add(liver);

    this.rootObject.add(this.embryoGroup);

    // 3. Helically Twisted Umbilical Cord (2 Arteries + 1 Vein inside translucent Wharton's Jelly!)
    const cordSpine = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.02, -1.25, 0.25),
      new THREE.Vector3(-0.85, -2.05, 1.25),
      new THREE.Vector3(-2.05, -2.75, 2.2),
      new THREE.Vector3(-3.35, -3.25, 2.95)
    ]);

    // Outer translucent Wharton's jelly sheath
    const sheathGeo = createTaperedTubeGeometry(cordSpine, 40, 16, () => 0.4);
    this.rootObject.add(new THREE.Mesh(sheathGeo, this.materials.get('umbilicalCord')));

    // Build 3 helically intertwined vessels (2 red arteries + 1 violet-cyan oxygenated vein)
    const frames = cordSpine.computeFrenetFrames(48, false);
    const vesselSpecs = [
      { phase: 0, color: '#ef4444', speed: 0.42 },                  // Umbilical Artery 1
      { phase: (Math.PI * 2) / 3, color: '#f43f5e', speed: 0.42 },  // Umbilical Artery 2
      { phase: (Math.PI * 4) / 3, color: '#38bdf8', speed: -0.38 }  // Oxygenated Umbilical Vein (to embryo!)
    ];

    vesselSpecs.forEach((vSpec) => {
      const pts = [];
      for (let i = 0; i <= 48; i++) {
        const u = i / 48;
        const p = cordSpine.getPointAt(u);
        const ang = u * Math.PI * 7.5 + vSpec.phase;
        const r = 0.17;
        pts.push(
          p
            .clone()
            .addScaledVector(frames.normals[i], Math.cos(ang) * r)
            .addScaledVector(frames.binormals[i], Math.sin(ang) * r)
        );
      }
      const vCurve = new THREE.CatmullRomCurve3(pts);
      const vGeo = createTaperedTubeGeometry(vCurve, 44, 8, () => 0.075);
      const vMat = new THREE.MeshStandardMaterial({
        color: vSpec.color,
        emissive: vSpec.color,
        emissiveIntensity: 0.35,
        roughness: 0.3
      });
      this.rootObject.add(new THREE.Mesh(vGeo, vMat));

      const flow = new CurveFlowSystem(vCurve, 28, {
        color: vSpec.color,
        size: 0.15,
        speed: vSpec.speed,
        jitter: 0.02
      });
      this.rootObject.add(flow.points);
      this.umbilicalFlows.push(flow);
    });

    // 4. Curved Placental Disc & Branching Chorionic Villi Bed
    const placentaGroup = new THREE.Group();
    placentaGroup.position.set(-3.65, -3.45, 3.15);
    placentaGroup.lookAt(0, 0, 0);

    const discGeo = createOrganicSphereGeometry(2.45, 28, 22, (nx, ny) => {
      return Math.sin(nx * 6 + ny * 5) * 0.08;
    });
    discGeo.scale(1.0, 1.0, 0.35);
    placentaGroup.add(new THREE.Mesh(discGeo, this.materials.get('chorionicVilli')));

    // Branching lush Chorionic Villi fronds radiating across placental face
    const villiMat = this.materials.get('fimbriaeTissue');
    for (let v = 0; v < 18; v++) {
      const ang = (v / 18) * Math.PI * 2;
      const rad = 0.45 + (v % 3) * 0.62;
      const bx = Math.cos(ang) * rad;
      const by = Math.sin(ang) * rad;
      const vCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(bx, by, 0.45),
        new THREE.Vector3(bx * 1.12, by * 1.12, 0.95),
        new THREE.Vector3(bx * 1.2 + Math.sin(v) * 0.18, by * 1.2 + Math.cos(v) * 0.18, 1.35)
      ]);
      const vGeo = createTaperedTubeGeometry(vCurve, 10, 6, (u) => 0.14 * (1 - u * 0.65));
      placentaGroup.add(new THREE.Mesh(vGeo, villiMat));
    }

    this.rootObject.add(placentaGroup);
  }

  update(delta, stageTime, elapsed) {
    const t = stageTime % this.cycleDuration;

    // 1. Phase 1 Apoptosis: Interdigital hand webbing smoothly dissolves away to reveal 5 freed fingers!
    const apopT = easeInOutCubic(phaseT(t, 0.4, 4.4));
    this.webMeshes.forEach((w) => {
      const remain = 1.0 - apopT;
      w.mesh.visible = remain > 0.03;
      w.mat.opacity = remain * 0.55;
      w.mesh.scale.set(1.15 * (0.4 + remain * 0.6), 0.16, 1.08);
    });

    // 2. 155 BPM Vigorous 4-Chambered Heartbeat (2.58 Hz)
    const bpm = 155;
    const omega = (bpm / 60) * Math.PI * 2;
    let peak = 0;
    this.heartChambers.forEach((ch) => {
      const d = ch.userData;
      const raw = Math.sin(elapsed * omega - d.lag);
      const sys = raw > 0 ? Math.pow(raw, 2) * 0.24 : -0.04;
      if (sys > peak) peak = sys;
      ch.scale.set(d.sx * (1 + sys), d.sy * (1 + sys), d.sz * (1 + sys));
    });
    if (this.heartLight) {
      this.heartLight.intensity = 2.0 + peak * 9.5;
    }

    // 3. Umbilical Cord Arterial & Venous Blood Perfusion
    this.umbilicalFlows.forEach((flow) => flow.update(delta, elapsed, 0.8 + peak * 3.0));

    // 4. Weightless Buoyant Float + Spontaneous Neuromuscular Micro-Twitches (Phase 3 highlight)
    const twitchAmp = 0.05 + smoothstep(8.2, 10.0, t) * 0.09;
    this.embryoGroup.position.y = -0.35 + Math.sin(elapsed * 0.85) * 0.16;
    this.embryoGroup.position.x = -0.35 + Math.cos(elapsed * 0.6) * 0.12;
    this.embryoGroup.rotation.y = Math.sin(elapsed * 0.42) * 0.22;
    this.embryoGroup.rotation.z = Math.cos(elapsed * 0.36) * 0.06;

    this.armGroups.forEach((a) => {
      a.group.rotation.z = 0.06 + Math.sin(elapsed * 2.4 + a.side) * twitchAmp;
      a.group.rotation.y = -a.side * 0.15 + Math.cos(elapsed * 1.9) * twitchAmp * 0.7;
    });

    this.legGroups.forEach((l) => {
      l.group.rotation.z = Math.sin(elapsed * 1.8 + l.side * 0.8) * twitchAmp * 0.75;
    });

    // 5. Amniotic sac shimmering membrane breathing & slow fluid mote drift
    if (this.amnioticSac) {
      const sacPulse = 1.0 + Math.sin(elapsed * 0.75) * 0.015;
      this.amnioticSac.scale.set(sacPulse * 1.12, sacPulse * 1.24, sacPulse * 1.05);
      this.amnioticSac.rotation.y = elapsed * 0.025;
    }
    if (this.amnioMotes) {
      this.amnioMotes.rotation.y = -elapsed * 0.04;
    }
  }
}
