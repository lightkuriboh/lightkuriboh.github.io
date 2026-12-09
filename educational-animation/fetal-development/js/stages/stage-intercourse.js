/**
 * STAGE 2: Gamete Pathways & Insemination (Clinical Two-Tract Schematic)
 * Clean, textbook-style separated anatomical diagrams:
 * 1. Left: Male Reproductive Pathway (Testes, Epididymides, Vas Deferens,
 *    Seminal Vesicles, Prostate Gland, and Schematic Urethral Pathway).
 * 2. Center: Abstract Clinical Transition ("Intercourse & Insemination").
 * 3. Right: Female Internal Reproductive Tract (Vaginal Canal, Cervix & Os,
 *    Pear-Shaped Uterus, Bilateral Fallopian Tubes, and Ovaries) with
 *    animated sperm ascending through the cervix into the uterine cavity.
 */

import * as THREE from 'three';
import {
  createTaperedTubeGeometry,
  createOrganicSphereGeometry,
  createDetailedSperm,
  updateSpermFlagellum,
  createClinicalBannerSprite,
  CurveFlowSystem,
  smoothstep,
  phaseT
} from '../scene/geometry-utils.js';

export class StageIntercourse {
  constructor(materials) {
    this.materials = materials;
    this.rootObject = new THREE.Group();
    this.cycleDuration = 15.0;

    this.vasFlows = [];
    this.urethraFlow = null;
    this.transferFlow = null;
    this.cervicalSwarm = [];
    this.heroSperm = [];

    this.buildScene();
  }

  getPhaseInfo(stageTime) {
    const t = stageTime % this.cycleDuration;
    if (t < 5.0) {
      return {
        step: 1,
        total: 3,
        label: 'Male Reproductive Pathway: Sperm Emission via Vas Deferens & Urethra',
        cycleProgress: t / this.cycleDuration
      };
    } else if (t < 8.2) {
      return {
        step: 2,
        total: 3,
        label: 'Intercourse & Insemination: Gamete Transfer to the Cervical Fornix',
        cycleProgress: t / this.cycleDuration
      };
    } else {
      return {
        step: 3,
        total: 3,
        label: 'Female Reproductive Tract: Sperm Entry Through Cervical Os & Uterine Ascent',
        cycleProgress: t / this.cycleDuration
      };
    }
  }

  reset() {
    this.heroSperm.forEach((item, i) => {
      item.progress = (i / this.heroSperm.length) * 0.65;
    });
  }

  buildScene() {
    // =========================================================================
    // 1. LEFT PANEL: MALE REPRODUCTIVE PATHWAY (Clinical Sagittal Schematic)
    // =========================================================================
    this.maleGroup = new THREE.Group();
    this.maleGroup.position.set(-6.4, -0.4, 0);

    // Subtle clinical circular backplate halo for visual separation
    const maleRingGeo = new THREE.RingGeometry(4.1, 4.18, 64);
    const maleRingMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color('#38bdf8'),
      transparent: true,
      opacity: 0.22,
      side: THREE.DoubleSide
    });
    this.maleRing = new THREE.Mesh(maleRingGeo, maleRingMat);
    this.maleRing.position.set(-0.2, 0.2, -1.6);
    this.maleGroup.add(this.maleRing);

    // Panel title sprite
    const maleHeader = createClinicalBannerSprite('MALE PATHWAY', 'Testis → Vas Deferens → Urethra', {
      accentColor: '#38bdf8',
      borderColor: 'rgba(56, 189, 248, 0.45)',
      worldWidth: 4.5,
      width: 760,
      height: 190
    });
    maleHeader.position.set(-0.2, 4.65, 0);
    this.maleGroup.add(maleHeader);

    // Translucent schematic scrotal contour
    const scrotumOutlineGeo = createOrganicSphereGeometry(1.55, 24, 20);
    scrotumOutlineGeo.scale(1.05, 1.15, 0.92);
    const scrotumOutline = new THREE.Mesh(
      scrotumOutlineGeo,
      this.materials.get('clinicalTractOuter')
    );
    scrotumOutline.position.set(-1.8, -2.2, 0);
    this.maleGroup.add(scrotumOutline);

    // Paired Testes (Left & Right) + Epididymis crescents
    const testisMat = this.materials.get('clinicalMaleOrgan');
    const ductMat = this.materials.get('vasDeferens');

    [-0.58, 0.58].forEach((zOff, idx) => {
      const yOff = idx === 0 ? -2.28 : -2.08;
      const testisGeo = createOrganicSphereGeometry(0.68, 20, 18);
      testisGeo.scale(0.92, 1.18, 0.72);
      const testis = new THREE.Mesh(testisGeo, testisMat);
      testis.position.set(-1.8, yOff, zOff);
      this.maleGroup.add(testis);

      // Comma-shaped Epididymis curving posteriorly & superiorly
      const epiCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-1.85, yOff - 0.65, zOff * 1.15),
        new THREE.Vector3(-2.45, yOff - 0.15, zOff * 1.25),
        new THREE.Vector3(-2.35, yOff + 0.55, zOff * 1.1),
        new THREE.Vector3(-1.75, yOff + 0.78, zOff * 0.95)
      ]);
      const epiGeo = createTaperedTubeGeometry(
        epiCurve,
        20,
        10,
        (t) => THREE.MathUtils.lerp(0.11, 0.2, smoothstep(0, 1, t))
      );
      const epiMesh = new THREE.Mesh(epiGeo, ductMat);
      this.maleGroup.add(epiMesh);

      // Ascending Vas Deferens looping over pelvic arch to ejaculatory duct
      const vasCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-2.42, yOff - 0.2, zOff * 1.18),
        new THREE.Vector3(-2.95, 0.4, zOff * 0.9),
        new THREE.Vector3(-2.35, 2.35, zOff * 0.6),
        new THREE.Vector3(-0.75, 2.65, zOff * 0.35),
        new THREE.Vector3(0.35, 1.45, zOff * 0.18),
        new THREE.Vector3(0.1, 0.45, 0)
      ]);
      const vasGeo = createTaperedTubeGeometry(vasCurve, 40, 10, () => 0.085);
      const vasMesh = new THREE.Mesh(vasGeo, ductMat);
      this.maleGroup.add(vasMesh);

      const flow = new CurveFlowSystem(vasCurve, 28, {
        color: '#38bdf8',
        size: 0.16,
        speed: 0.38,
        jitter: 0.03
      });
      this.maleGroup.add(flow.points);
      this.vasFlows.push(flow);
    });

    // Translucent Bladder reference silhouette (clinical orientation)
    const bladderGeo = createOrganicSphereGeometry(1.15, 22, 18);
    bladderGeo.scale(1.1, 0.9, 0.85);
    const bladderMesh = new THREE.Mesh(bladderGeo, this.materials.get('clinicalTractOuter'));
    bladderMesh.position.set(-0.95, 1.5, 0);
    this.maleGroup.add(bladderMesh);

    // Seminal Vesicles (paired lobulated glands posterior to bladder)
    const glandMat = this.materials.get('prostateGland');
    [-0.42, 0.42].forEach((zOff) => {
      const svCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.28, 0.72, zOff * 0.5),
        new THREE.Vector3(0.75, 1.35, zOff),
        new THREE.Vector3(1.05, 1.85, zOff * 1.15)
      ]);
      const svGeo = createTaperedTubeGeometry(
        svCurve,
        16,
        10,
        (t) => 0.16 + Math.sin(t * Math.PI * 3) * 0.05 + t * 0.08
      );
      this.maleGroup.add(new THREE.Mesh(svGeo, glandMat));
    });

    // Prostate Gland (walnut-shaped surrounding prostatic urethra)
    const prostateGeo = createOrganicSphereGeometry(0.72, 20, 18);
    prostateGeo.scale(1.05, 0.92, 0.95);
    this.prostateMesh = new THREE.Mesh(prostateGeo, glandMat);
    this.prostateMesh.position.set(0.05, 0.35, 0);
    this.maleGroup.add(this.prostateMesh);

    // Schematic Urethral Pathway inside translucent clinical penile cutaway
    const urethraCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.05, 0.55, 0),
      new THREE.Vector3(-0.05, -0.45, 0),
      new THREE.Vector3(0.55, -1.05, 0),
      new THREE.Vector3(1.85, -1.0, 0),
      new THREE.Vector3(3.15, -0.82, 0)
    ]);

    // Translucent outer clinical tube contour (diagrammatic cutaway, no graphic detail)
    const outerPenileCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.45, -1.02, 0),
      new THREE.Vector3(1.75, -0.98, 0),
      new THREE.Vector3(3.15, -0.82, 0)
    ]);
    const outerPenileGeo = createTaperedTubeGeometry(
      outerPenileCurve,
      24,
      18,
      (t) => THREE.MathUtils.lerp(0.58, 0.52, t),
      { capStart: true, capEnd: true }
    );
    const outerPenileMesh = new THREE.Mesh(
      outerPenileGeo,
      this.materials.get('clinicalTractOuter')
    );
    this.maleGroup.add(outerPenileMesh);

    // Highlighted internal urethral lumen
    const urethraGeo = createTaperedTubeGeometry(urethraCurve, 32, 12, () => 0.11);
    const urethraMesh = new THREE.Mesh(urethraGeo, this.materials.get('clinicalDuct'));
    this.maleGroup.add(urethraMesh);

    this.urethraFlow = new CurveFlowSystem(urethraCurve, 36, {
      color: '#7dd3fc',
      size: 0.2,
      speed: 0.65,
      jitter: 0.03
    });
    this.maleGroup.add(this.urethraFlow.points);

    this.rootObject.add(this.maleGroup);

    // =========================================================================
    // 2. CENTER: ABSTRACT CLINICAL TRANSITION ("Intercourse & Insemination")
    // =========================================================================
    this.transitionGroup = new THREE.Group();
    this.transitionGroup.position.set(0, 0, 0);

    // Clean vertical dotted clinical divider plane
    const dividerPts = [];
    for (let i = 0; i < 18; i++) {
      dividerPts.push(new THREE.Vector3(0, -3.8 + i * 0.46, -0.8));
    }
    const dividerGeo = new THREE.BufferGeometry().setFromPoints(dividerPts);
    const dividerDots = new THREE.Points(
      dividerGeo,
      new THREE.PointsMaterial({
        color: '#64748b',
        size: 0.12,
        transparent: true,
        opacity: 0.55
      })
    );
    this.transitionGroup.add(dividerDots);

    // Abstract luminous pathway arc symbolizing gamete transfer across separated panels
    const bridgeCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-2.9, -1.2, 0),
      new THREE.Vector3(-1.1, -0.1, 0.4),
      new THREE.Vector3(1.1, -0.1, 0.4),
      new THREE.Vector3(2.9, -1.9, 0)
    ]);
    const bridgeTubeGeo = createTaperedTubeGeometry(bridgeCurve, 32, 10, (t) => {
      return 0.04 + Math.sin(t * Math.PI) * 0.03;
    });
    this.bridgeMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color('#00f0ff'),
      transparent: true,
      opacity: 0.35
    });
    this.bridgeMesh = new THREE.Mesh(bridgeTubeGeo, this.bridgeMat);
    this.transitionGroup.add(this.bridgeMesh);

    this.transferFlow = new CurveFlowSystem(bridgeCurve, 32, {
      color: '#00f0ff',
      size: 0.22,
      speed: 0.55,
      jitter: 0.08
    });
    this.transitionGroup.add(this.transferFlow.points);

    // Crisp 3D Glassmorphic Text Banner: "INTERCOURSE & INSEMINATION"
    this.transitionBanner = createClinicalBannerSprite(
      'INTERCOURSE & INSEMINATION',
      'Sperm Deposited at Posterior Fornix → Cervical Entry',
      {
        accentColor: '#00f0ff',
        borderColor: 'rgba(0, 240, 255, 0.7)',
        bgColor: 'rgba(5, 14, 34, 0.92)',
        worldWidth: 5.6,
        width: 980,
        height: 210
      }
    );
    this.transitionBanner.position.set(0, 1.45, 1.4);
    this.transitionGroup.add(this.transitionBanner);

    this.rootObject.add(this.transitionGroup);

    // =========================================================================
    // 3. RIGHT PANEL: FEMALE INTERNAL REPRODUCTIVE TRACT (Coronal Cutaway)
    // =========================================================================
    this.femaleGroup = new THREE.Group();
    this.femaleGroup.position.set(5.4, -0.3, 0);

    // Subtle clinical circular backplate halo
    const femaleRingGeo = new THREE.RingGeometry(4.35, 4.43, 64);
    const femaleRingMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color('#f43f5e'),
      transparent: true,
      opacity: 0.24,
      side: THREE.DoubleSide
    });
    this.femaleRing = new THREE.Mesh(femaleRingGeo, femaleRingMat);
    this.femaleRing.position.set(0, 0.4, -1.6);
    this.femaleGroup.add(this.femaleRing);

    const femaleHeader = createClinicalBannerSprite('FEMALE TRACT', 'Vaginal Canal → Cervix → Uterus → Tubes', {
      accentColor: '#ff2a70',
      borderColor: 'rgba(255, 42, 112, 0.5)',
      worldWidth: 4.8,
      width: 820,
      height: 190
    });
    femaleHeader.position.set(0, 4.65, 0);
    this.femaleGroup.add(femaleHeader);

    // A. Vaginal Canal, Cervix & Pear-Shaped Uterus (True Front-Facing Coronal Cutaway via LatheGeometry!)
    // LatheGeometry has phi=0 at +Z, so phiStart=0.42*PI, phiLength=1.16*PI opens cleanly toward camera (+Z)!
    const vaginalProfile = [];
    for (let i = 0; i <= 20; i++) {
      const u = i / 20;
      const y = THREE.MathUtils.lerp(-3.9, -1.42, u);
      const r = 0.88 + Math.sin(u * Math.PI * 8) * 0.045 + u * 0.24;
      vaginalProfile.push(new THREE.Vector2(r, y));
    }
    const vaginalOuterGeo = new THREE.LatheGeometry(vaginalProfile, 32, Math.PI * 0.42, Math.PI * 1.16);
    vaginalOuterGeo.scale(1.0, 1.0, 0.72);
    this.femaleGroup.add(new THREE.Mesh(vaginalOuterGeo, this.materials.get('endometriumWall')));

    // Posterior Fornix alkaline reservoir pool just below cervix
    const poolGeo = createOrganicSphereGeometry(0.95, 20, 16);
    poolGeo.scale(1.05, 0.42, 0.65);
    this.fornixPool = new THREE.Mesh(poolGeo, this.materials.get('cervicalMucus'));
    this.fornixPool.position.set(0, -1.62, 0.05);
    this.femaleGroup.add(this.fornixPool);

    // B. Cervix (projecting dome cutaway showing External Os & Cervical Canal!)
    const cervixProfile = [
      new THREE.Vector2(0.76, -1.45),
      new THREE.Vector2(0.66, -1.1),
      new THREE.Vector2(0.64, -0.55),
      new THREE.Vector2(0.76, -0.1)
    ];
    const cervixOuterGeo = new THREE.LatheGeometry(cervixProfile, 28, Math.PI * 0.42, Math.PI * 1.16);
    cervixOuterGeo.scale(1.0, 1.0, 0.72);
    this.femaleGroup.add(new THREE.Mesh(cervixOuterGeo, this.materials.get('fimbriaeTissue')));

    // Glowing cervical mucus channel (spinnbarkeit) clearly visible inside cutaway cervix!
    const cervixCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, -1.45, 0),
      new THREE.Vector3(0, -0.75, 0),
      new THREE.Vector3(0, -0.05, 0)
    ]);
    const cervicalCanalGeo = createTaperedTubeGeometry(cervixCurve, 18, 12, () => 0.24);
    this.cervicalCanalMesh = new THREE.Mesh(
      cervicalCanalGeo,
      this.materials.get('cervicalMucus')
    );
    this.femaleGroup.add(this.cervicalCanalMesh);

    // C. Pear-shaped Muscular Uterus (Front-Facing Coronal Cutaway — Myometrium + Endometrial Cavity!)
    const uterusOuterPts = [];
    const uterusInnerPts = [];
    for (let i = 0; i <= 28; i++) {
      const u = i / 28;
      const y = THREE.MathUtils.lerp(-0.12, 3.05, u);
      let rOut;
      if (u < 0.74) {
        rOut = 0.76 + Math.pow(u / 0.74, 0.78) * 1.48;
      } else {
        const capU = (u - 0.74) / 0.26;
        rOut = 2.24 * Math.cos(capU * Math.PI * 0.49);
      }
      uterusOuterPts.push(new THREE.Vector2(Math.max(0.02, rOut), y));

      if (u < 0.88) {
        const rIn = Math.max(0.02, rOut * 0.68 - 0.14);
        uterusInnerPts.push(new THREE.Vector2(rIn, y));
      }
    }
    const myometriumGeo = new THREE.LatheGeometry(uterusOuterPts, 36, Math.PI * 0.42, Math.PI * 1.16);
    myometriumGeo.scale(1.0, 1.0, 0.72);
    this.femaleGroup.add(new THREE.Mesh(myometriumGeo, this.materials.get('endometriumWall')));

    const cavityGeo = new THREE.LatheGeometry(uterusInnerPts, 28, Math.PI * 0.45, Math.PI * 1.1);
    cavityGeo.scale(1.0, 1.0, 0.56);
    this.femaleGroup.add(new THREE.Mesh(cavityGeo, this.materials.get('uterineCavity')));

    // D. Bilateral Fallopian Tubes, Fimbriae & Ovaries
    this.spermPaths = [];
    [-1, 1].forEach((side) => {
      const tubeCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(side * 1.15, 2.2, 0),
        new THREE.Vector3(side * 2.15, 2.55, 0),
        new THREE.Vector3(side * 3.05, 2.45, 0.15),
        new THREE.Vector3(side * 3.55, 1.75, 0.25)
      ]);
      const tubeGeo = createTaperedTubeGeometry(
        tubeCurve,
        28,
        14,
        (t) => 0.16 + Math.pow(t, 1.5) * 0.24,
        { capStart: false, capEnd: false }
      );
      const tubeMat = this.materials.get('fimbriaeTissue').clone();
      tubeMat.transparent = true;
      tubeMat.opacity = 0.65;
      this.femaleGroup.add(new THREE.Mesh(tubeGeo, tubeMat));

      // Delicate radiating fimbriae fingers at infundibulum
      for (let f = 0; f < 6; f++) {
        const ang = (f / 6) * Math.PI * 2;
        const fCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(side * 3.55, 1.75, 0.25),
          new THREE.Vector3(
            side * (3.72 + Math.cos(ang) * 0.22),
            1.35 + Math.sin(ang) * 0.22,
            0.25 + Math.sin(ang) * 0.22
          )
        ]);
        const fGeo = createTaperedTubeGeometry(fCurve, 8, 6, (t) => 0.08 * (1 - t * 0.6));
        this.femaleGroup.add(new THREE.Mesh(fGeo, this.materials.get('fimbriaeTissue')));
      }

      // Almond-shaped Ovary cradled below fimbriae
      const ovaryGeo = createOrganicSphereGeometry(0.58, 18, 16, (nx, ny, nz) => {
        return Math.sin(nx * 5) * Math.cos(ny * 5) * 0.04;
      });
      ovaryGeo.scale(1.15, 0.78, 0.72);
      const ovaryMesh = new THREE.Mesh(ovaryGeo, this.materials.get('ovaryTissue'));
      ovaryMesh.position.set(side * 3.05, 1.05, 0.2);
      this.femaleGroup.add(ovaryMesh);

      // Full continuous migration path from posterior fornix → cervix → uterus → fallopian tube!
      const migPath = new THREE.CatmullRomCurve3([
        new THREE.Vector3(side * 0.18, -1.7, 0.12),
        new THREE.Vector3(0, -1.1, 0.08),
        new THREE.Vector3(0, -0.25, 0.08),
        new THREE.Vector3(side * 0.35, 0.85, 0.1),
        new THREE.Vector3(side * 0.9, 1.9, 0.08),
        new THREE.Vector3(side * 2.1, 2.52, 0.08),
        new THREE.Vector3(side * 3.1, 2.35, 0.18)
      ]);
      this.spermPaths.push(migPath);

      const swarmFlow = new CurveFlowSystem(migPath, 65, {
        color: '#00f0ff',
        size: 0.17,
        speed: 0.28,
        jitter: 0.14
      });
      this.femaleGroup.add(swarmFlow.points);
      this.cervicalSwarm.push(swarmFlow);
    });

    // Detailed 3D hero spermatozoa swimming cleanly through cervix & uterus
    for (let i = 0; i < 12; i++) {
      const pathIdx = i % 2;
      const sp = createDetailedSperm(this.materials, {
        scale: 0.36,
        tailSegments: 16,
        tailLength: 1.9,
        capacitated: true
      });
      this.femaleGroup.add(sp);
      this.heroSperm.push({
        mesh: sp,
        path: this.spermPaths[pathIdx],
        progress: (i / 12) * 0.85,
        speed: 0.13 + (i % 4) * 0.025,
        lateralOffset: ((i % 3) - 1) * 0.14,
        phase: i * 1.1
      });
    }

    this.rootObject.add(this.femaleGroup);
  }

  update(delta, stageTime, elapsed) {
    const t = stageTime % this.cycleDuration;

    // Smooth phase emphasis weights
    const p1 = 1 - smoothstep(4.5, 5.6, t);
    const p2 = smoothstep(4.3, 5.3, t) * (1 - smoothstep(7.8, 8.8, t));
    const p3 = smoothstep(7.5, 8.6, t);

    // 1. Male Pathway Animation (active during Phase 1, gentle idle otherwise)
    const maleSpeed = 0.25 + p1 * 1.45;
    this.vasFlows.forEach((flow) => flow.update(delta, elapsed, maleSpeed));
    if (this.urethraFlow) {
      this.urethraFlow.update(delta, elapsed, 0.2 + p1 * 1.6);
    }
    if (this.prostateMesh) {
      const pulse = 1 + Math.sin(elapsed * 5.0) * 0.05 * p1;
      this.prostateMesh.scale.set(1.05 * pulse, 0.92 * pulse, 0.95 * pulse);
    }
    if (this.maleRing) {
      this.maleRing.material.opacity = 0.16 + p1 * 0.45;
    }

    // 2. Center Abstract Transition ("Intercourse & Insemination")
    if (this.transitionBanner) {
      this.transitionBanner.material.opacity = 0.32 + p2 * 0.68;
      const bs = 0.92 + p2 * 0.14;
      this.transitionBanner.scale.set(5.6 * bs, 5.6 * (210 / 980) * bs, 1);
    }
    if (this.bridgeMat) {
      this.bridgeMat.opacity = 0.15 + p2 * 0.72;
    }
    if (this.transferFlow) {
      this.transferFlow.points.material.opacity = 0.2 + p2 * 0.8;
      this.transferFlow.update(delta, elapsed, 0.3 + p2 * 1.8);
    }

    // 3. Female Internal Tract — Sperm Cervical Entry & Uterine Ascent
    const femaleSpeed = 0.35 + p3 * 1.35;
    this.cervicalSwarm.forEach((flow) => {
      flow.points.material.opacity = 0.35 + p3 * 0.65;
      flow.update(delta, elapsed, femaleSpeed);
    });

    if (this.fornixPool) {
      const fp = 1 + Math.sin(elapsed * 3.0) * 0.06 * (0.4 + p3);
      this.fornixPool.scale.set(1.05 * fp, 0.42 * fp, 0.8 * fp);
    }
    if (this.femaleRing) {
      this.femaleRing.material.opacity = 0.18 + p3 * 0.48;
    }

    // Animate 3D hero sperm oriented along the exact uterine & tubal path tangent
    const tangent = new THREE.Vector3();
    const xAxis = new THREE.Vector3(1, 0, 0);
    const quat = new THREE.Quaternion();

    this.heroSperm.forEach((item) => {
      item.progress = (item.progress + delta * item.speed * (0.35 + p3 * 1.35)) % 1;
      const pos = item.path.getPointAt(item.progress);
      item.path.getTangentAt(item.progress, tangent).normalize();

      item.mesh.position.set(
        pos.x + Math.sin(elapsed * 3.5 + item.phase) * 0.08,
        pos.y,
        pos.z + item.lateralOffset
      );
      quat.setFromUnitVectors(xAxis, tangent);
      item.mesh.quaternion.copy(quat);

      updateSpermFlagellum(item.mesh, elapsed, 14, 0.26, item.phase, 0.15);
    });
  }
}
