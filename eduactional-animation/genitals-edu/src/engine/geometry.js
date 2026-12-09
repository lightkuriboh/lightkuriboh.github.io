// Real-Time Procedural Anatomical Mesh Synthesis & Continuous Morph Engine (Sculpted v2)
// Unified Week 7 -> Adult, 46,XX <-> 46,XY, NO-cGMP hemodynamics, and 7 clinical correlates.
// All internal gonadal/cord/erectile organs sit strictly enclosed inside the superficial dermal envelope.

import {
  clamp,
  lerp,
  smoothstep,
  v3Add,
  v3Sub,
  v3Scale,
  v3Cross,
  v3Normalize,
  v3Lerp,
  cubicBezier3,
  cubicBezier3Deriv
} from './math.js';

const STRIDE = 16;
const TWO_PI = Math.PI * 2;

function createGridIndices(nu, nv, flip = false) {
  const cols = nu + 1;
  const idx = new Uint16Array(nu * nv * 6);
  let k = 0;
  for (let j = 0; j < nv; j++) {
    for (let i = 0; i < nu; i++) {
      const a = j * cols + i;
      const b = a + 1;
      const c = a + cols;
      const d = c + 1;
      if (!flip) {
        idx[k++] = a; idx[k++] = b; idx[k++] = d;
        idx[k++] = a; idx[k++] = d; idx[k++] = c;
      } else {
        idx[k++] = a; idx[k++] = d; idx[k++] = b;
        idx[k++] = a; idx[k++] = c; idx[k++] = d;
      }
    }
  }
  return idx;
}

function computeSmoothNormals(verts, indices, nu, nv, wrapU = false) {
  const vCount = verts.length / STRIDE;
  for (let i = 0; i < vCount; i++) {
    const o = i * STRIDE;
    verts[o + 3] = 0; verts[o + 4] = 0; verts[o + 5] = 0;
  }

  for (let k = 0; k < indices.length; k += 3) {
    const ia = indices[k] * STRIDE;
    const ib = indices[k + 1] * STRIDE;
    const ic = indices[k + 2] * STRIDE;
    const ax = verts[ia], ay = verts[ia + 1], az = verts[ia + 2];
    const ux = verts[ib] - ax, uy = verts[ib + 1] - ay, uz = verts[ib + 2] - az;
    const vx = verts[ic] - ax, vy = verts[ic + 1] - ay, vz = verts[ic + 2] - az;
    const nx = uy * vz - uz * vy;
    const ny = uz * vx - ux * vz;
    const nz = ux * vy - uy * vx;

    verts[ia + 3] += nx; verts[ia + 4] += ny; verts[ia + 5] += nz;
    verts[ib + 3] += nx; verts[ib + 4] += ny; verts[ib + 5] += nz;
    verts[ic + 3] += nx; verts[ic + 4] += ny; verts[ic + 5] += nz;
  }

  if (wrapU) {
    const cols = nu + 1;
    for (let j = 0; j <= nv; j++) {
      const o0 = (j * cols) * STRIDE;
      const o1 = (j * cols + nu) * STRIDE;
      const nx = verts[o0 + 3] + verts[o1 + 3];
      const ny = verts[o0 + 4] + verts[o1 + 4];
      const nz = verts[o0 + 5] + verts[o1 + 5];
      verts[o0 + 3] = verts[o1 + 3] = nx;
      verts[o0 + 4] = verts[o1 + 4] = ny;
      verts[o0 + 5] = verts[o1 + 5] = nz;
    }
  }

  for (let i = 0; i < vCount; i++) {
    const o = i * STRIDE;
    const nx = verts[o + 3], ny = verts[o + 4], nz = verts[o + 5];
    const len = Math.hypot(nx, ny, nz);
    if (len > 1e-8) {
      verts[o + 3] = nx / len;
      verts[o + 4] = ny / len;
      verts[o + 5] = nz / len;
    } else {
      verts[o + 3] = 0; verts[o + 4] = 0; verts[o + 5] = 1;
    }
  }
}

class ProceduralMesh {
  constructor(name, nu, nv, opts = {}) {
    this.name = name;
    this.nu = nu;
    this.nv = nv;
    this.wrapU = !!opts.wrapU;
    this.flip = !!opts.flip;
    this.layer = opts.layer || 'superficial';
    this.cuttable = opts.cuttable ?? 0;
    this.fadeMode = opts.fadeMode || 'opaque';
    this.visible = true;
    this.vertices = new Float32Array((nu + 1) * (nv + 1) * STRIDE);
    this.indices = createGridIndices(nu, nv, this.flip);
  }

  fill(evalFn) {
    const { nu, nv, vertices } = this;
    const cols = nu + 1;
    const out = {
      x: 0, y: 0, z: 0, u: 0, v: 0,
      thickness: 1, mucosa: 0, rugae: 0, vascular: 0,
      kind: 0, origin: 0, struct: 1, pigAo: 0
    };

    for (let j = 0; j <= nv; j++) {
      const vf = j / nv;
      for (let i = 0; i <= nu; i++) {
        const uf = i / nu;
        evalFn(uf, vf, out);
        const o = (j * cols + i) * STRIDE;
        vertices[o] = out.x;
        vertices[o + 1] = out.y;
        vertices[o + 2] = out.z;
        vertices[o + 6] = out.u;
        vertices[o + 7] = out.v;
        vertices[o + 8] = out.thickness;
        vertices[o + 9] = out.mucosa;
        vertices[o + 10] = out.rugae;
        vertices[o + 11] = out.vascular;
        vertices[o + 12] = out.kind;
        vertices[o + 13] = out.origin;
        vertices[o + 14] = out.struct;
        vertices[o + 15] = out.pigAo;
      }
    }
    computeSmoothNormals(vertices, this.indices, nu, nv, this.wrapU);
  }
}

function buildCurveFrame(tangent, hintUp = [0, 1, 0]) {
  const T = v3Normalize(tangent);
  let B = v3Cross(hintUp, T);
  if (Math.hypot(B[0], B[1], B[2]) < 1e-4) {
    B = v3Cross([1, 0, 0], T);
  }
  B = v3Normalize(B);
  const N = v3Normalize(v3Cross(T, B));
  return { T, N, B };
}

export class AnatomyMorphEngine {
  constructor() {
    this.meshes = {
      pelvicMount: new ProceduralMesh('pelvicMount', 38, 38, { layer: 'superficial', cuttable: 2, fadeMode: 'soft', flip: false }),
      labioscrotalL: new ProceduralMesh('labioscrotalL', 34, 38, { layer: 'superficial', cuttable: 1, fadeMode: 'superficial', flip: true }),
      labioscrotalR: new ProceduralMesh('labioscrotalR', 34, 38, { layer: 'superficial', cuttable: 1, fadeMode: 'superficial', flip: false }),
      tubercleShaft: new ProceduralMesh('tubercleShaft', 30, 30, { layer: 'superficial', cuttable: 2, fadeMode: 'superficial', wrapU: true, flip: true }),
      glans: new ProceduralMesh('glans', 30, 24, { layer: 'vestibule', cuttable: 0, fadeMode: 'soft', wrapU: true, flip: true }),
      prepuce: new ProceduralMesh('prepuce', 30, 18, { layer: 'superficial', cuttable: 2, fadeMode: 'superficial', wrapU: false, flip: true }),
      ugFoldL: new ProceduralMesh('ugFoldL', 20, 36, { layer: 'vestibule', cuttable: 2, fadeMode: 'soft', flip: true }),
      ugFoldR: new ProceduralMesh('ugFoldR', 20, 36, { layer: 'vestibule', cuttable: 2, fadeMode: 'soft', flip: false }),
      vestibule: new ProceduralMesh('vestibule', 24, 26, { layer: 'vestibule', cuttable: 0, fadeMode: 'soft', flip: true }),
      spongyUrethra: new ProceduralMesh('spongyUrethra', 12, 24, { layer: 'internal', cuttable: 0, fadeMode: 'opaque', wrapU: true, flip: true }),
      cavernosaL: new ProceduralMesh('cavernosaL', 14, 28, { layer: 'internal', cuttable: 0, fadeMode: 'opaque', wrapU: true, flip: true }),
      cavernosaR: new ProceduralMesh('cavernosaR', 14, 28, { layer: 'internal', cuttable: 0, fadeMode: 'opaque', wrapU: true, flip: true }),
      spongiosumL: new ProceduralMesh('spongiosumL', 14, 24, { layer: 'internal', cuttable: 0, fadeMode: 'opaque', wrapU: true, flip: true }),
      spongiosumR: new ProceduralMesh('spongiosumR', 14, 24, { layer: 'internal', cuttable: 0, fadeMode: 'opaque', wrapU: true, flip: true }),
      gonadL: new ProceduralMesh('gonadL', 18, 16, { layer: 'internal', cuttable: 0, fadeMode: 'opaque', wrapU: true, flip: false }),
      gonadR: new ProceduralMesh('gonadR', 18, 16, { layer: 'internal', cuttable: 0, fadeMode: 'opaque', wrapU: true, flip: false }),
      epididymisL: new ProceduralMesh('epididymisL', 10, 20, { layer: 'internal', cuttable: 0, fadeMode: 'opaque', wrapU: true, flip: true }),
      epididymisR: new ProceduralMesh('epididymisR', 10, 20, { layer: 'internal', cuttable: 0, fadeMode: 'opaque', wrapU: true, flip: true }),
      cordL: new ProceduralMesh('cordL', 10, 20, { layer: 'internal', cuttable: 0, fadeMode: 'opaque', wrapU: true, flip: true }),
      cordR: new ProceduralMesh('cordR', 10, 20, { layer: 'internal', cuttable: 0, fadeMode: 'opaque', wrapU: true, flip: true }),
      pampiniformL: new ProceduralMesh('pampiniformL', 8, 54, { layer: 'internal', cuttable: 0, fadeMode: 'opaque', wrapU: true, flip: true }),
      pampiniformR: new ProceduralMesh('pampiniformR', 8, 54, { layer: 'internal', cuttable: 0, fadeMode: 'opaque', wrapU: true, flip: true }),
      gubernaculumL: new ProceduralMesh('gubernaculumL', 8, 16, { layer: 'internal', cuttable: 0, fadeMode: 'opaque', wrapU: true, flip: true }),
      gubernaculumR: new ProceduralMesh('gubernaculumR', 8, 16, { layer: 'internal', cuttable: 0, fadeMode: 'opaque', wrapU: true, flip: true }),
      glandL: new ProceduralMesh('glandL', 10, 10, { layer: 'internal', cuttable: 0, fadeMode: 'opaque', wrapU: true, flip: false }),
      glandR: new ProceduralMesh('glandR', 10, 10, { layer: 'internal', cuttable: 0, fadeMode: 'opaque', wrapU: true, flip: false }),
      prostateSkene: new ProceduralMesh('prostateSkene', 14, 12, { layer: 'internal', cuttable: 0, fadeMode: 'opaque', wrapU: true, flip: true }),
      pubicArch: new ProceduralMesh('pubicArch', 12, 30, { layer: 'internal', cuttable: 0, fadeMode: 'opaque', wrapU: true, flip: true }),
      dorsalBundle: new ProceduralMesh('dorsalBundle', 8, 22, { layer: 'internal', cuttable: 0, fadeMode: 'opaque', wrapU: true, flip: true })
    };

    this.meshList = Object.values(this.meshes);
    this.anchors = {};
    this.telemetry = { leftLowerMm: 9.0, arterialFlowMlMin: 12, icpMmHg: 12, cGmpIndex: 1.0 };
  }

  _deriveParams(state) {
    const s = clamp(state.sexMorph, 0, 1);
    const t = clamp(state.stage, 0, 1);
    const a = clamp(state.arousal, 0, 1);
    const clin = state.clinicalId || null;
    const clinVar = state.clinicalVariant || null;

    const div = smoothstep(0.03, 0.42, t);
    const mat = smoothstep(0.0, 1.0, t);
    const pubertal = smoothstep(0.75, 1.0, t);

    let sExt = lerp(0.42, s, div);
    let sGonad = s;
    let zipper = smoothstep(0.16, 0.88, sExt) * smoothstep(0.10, 0.48, t);
    let scrotalFusion = smoothstep(0.28, 0.90, sExt) * smoothstep(0.16, 0.54, t);

    const baseDescent = smoothstep(0.12, 0.78, t);
    let descentL = sGonad > 0.35 ? baseDescent * smoothstep(0.32, 0.68, sGonad) : 0.0;
    let descentR = descentL;

    let hypospadias = 0.0;
    let varicoceleL = 0.0;
    let priapism = 0.0;
    let bifidScrotum = 0.0;

    if (clin === 'hypospadias') {
      hypospadias = 1.0;
      zipper = 0.46;
    } else if (clin === 'srd5a2') {
      sGonad = 1.0;
      if (clinVar === 'puberty') {
        sExt = 0.76; zipper = 0.56; scrotalFusion = 0.58; bifidScrotum = 0.48;
        descentL = 0.92; descentR = 0.90;
      } else {
        sExt = 0.34; zipper = 0.22; scrotalFusion = 0.28; bifidScrotum = 0.82;
        descentL = 0.62; descentR = 0.58;
      }
    } else if (clin === 'cais') {
      sExt = 0.0; sGonad = 1.0; zipper = 0.0; scrotalFusion = 0.0;
      descentL = 0.44; descentR = 0.47;
    } else if (clin === 'cah') {
      sExt = 0.58; sGonad = 0.0; zipper = 0.36; scrotalFusion = 0.38;
      descentL = 0.0; descentR = 0.0;
    } else if (clin === 'cryptorchidism') {
      sExt = 1.0; sGonad = 1.0; descentL = 0.96; descentR = 0.42;
    } else if (clin === 'varicocele') {
      sExt = 1.0; sGonad = 1.0; descentL = 1.0; descentR = 1.0; varicoceleL = 1.0;
    } else if (clin === 'hemodynamics_clinical') {
      if (clinVar !== 'ed') priapism = 1.0;
    }

    const aEff = a * smoothstep(0.35, 0.92, t);
    const glansArousal = priapism > 0.5 ? 0.22 : aEff;
    const cavArousal = priapism > 0.5 ? 1.0 : aEff;
    const stageScale = lerp(0.76, 1.0, mat);

    const asymCm = 0.90 * smoothstep(0.45, 0.95, descentL) * smoothstep(0.45, 0.95, descentR) * (0.55 + 0.45 * pubertal) + varicoceleL * 0.28;

    const baseFlow = 8 + 68 * Math.pow(cavArousal, 1.35) * (priapism > 0.5 ? 0.18 : 1.0);
    const icp = 10 + 96 * Math.pow(cavArousal, 1.2) + priapism * 18;
    const cGmp = 1.0 + 8.5 * cavArousal;

    this.telemetry = {
      leftLowerMm: descentL > 0.5 ? Math.round((asymCm * 10 + (descentL - descentR) * 32) * 10) / 10 : 0.0,
      arterialFlowMlMin: Math.round(baseFlow),
      icpMmHg: Math.round(icp),
      cGmpIndex: Number(cGmp.toFixed(1)),
      isIndifferent: t < 0.05
    };

    return {
      s, t, a, aEff, glansArousal, cavArousal, div, mat, pubertal, stageScale,
      sExt, sGonad, zipper, scrotalFusion, descentL, descentR,
      hypospadias, varicoceleL, priapism, bifidScrotum, asymCm
    };
  }

  update(state) {
    const P = this._deriveParams(state);

    // 1. Live Gonad 3D centers — strictly positioned INSIDE the pelvic/inguinal/scrotal envelope!
    const cremasterLift = P.aEff * 0.55 * P.scrotalFusion;

    const evalGonadPos = (side, descent) => {
      const highPos = [side * 2.10, 2.35, -2.20];  // Deep intrapelvic (Ovary / Wk 7 ridge)
      const ingPos = [side * 1.95, 0.95, -1.35];   // Inguinal canal (strictly posterior to abdominal wall!)
      const extraDrop = side > 0 ? P.asymCm : 0.0; // Left testis ~9 mm naturally lower!
      // Slightly deeper pendulous drop + wider inter-testicular septal space (x=±1.30) so BOTH distinct ovoid testes clearly shape the scrotum!
      const scrotalY = lerp(-3.45, -4.15, P.pubertal) - extraDrop + cremasterLift;
      const scrotalPos = [
        side * lerp(1.36, 1.30, P.scrotalFusion),
        scrotalY,
        lerp(0.55, 0.72, P.pubertal) - P.aEff * 0.08
      ];
      if (descent < 0.5) return v3Lerp(highPos, ingPos, descent * 2.0);
      return v3Lerp(ingPos, scrotalPos, (descent - 0.5) * 2.0);
    };

    const leftGonadPos = evalGonadPos(1, P.descentL);
    const rightGonadPos = evalGonadPos(-1, P.descentR);

    // 2. Continuous Genital Tubercle / Clitoris <-> Penis 3D spine curve
    const spine = this._computeTubercleSpine(P);

    // 3. Build all 29 sculpted procedural meshes
    this._buildPelvicMount(P);
    this._buildLabioscrotal(P, spine, 1, leftGonadPos, this.meshes.labioscrotalL);
    this._buildLabioscrotal(P, spine, -1, rightGonadPos, this.meshes.labioscrotalR);
    this._weldLabioscrotalMidline(this.meshes.labioscrotalL, this.meshes.labioscrotalR);
    this._buildTubercleShaft(P, spine);
    this._buildGlans(P, spine);
    this._buildPrepuce(P, spine);
    this._buildUrogenitalFold(P, spine, 1, this.meshes.ugFoldL);
    this._buildUrogenitalFold(P, spine, -1, this.meshes.ugFoldR);
    this._buildVestibule(P);
    this._buildSpongyUrethra(P, spine);
    this._buildCorporaCavernosa(P, spine, 1, this.meshes.cavernosaL);
    this._buildCorporaCavernosa(P, spine, -1, this.meshes.cavernosaR);
    this._buildCorpusSpongiosum(P, spine, 1, this.meshes.spongiosumL);
    this._buildCorpusSpongiosum(P, spine, -1, this.meshes.spongiosumR);
    this._buildGonad(P, 1, leftGonadPos, this.meshes.gonadL);
    this._buildGonad(P, -1, rightGonadPos, this.meshes.gonadR);
    this._buildEpididymis(P, 1, leftGonadPos, this.meshes.epididymisL);
    this._buildEpididymis(P, -1, rightGonadPos, this.meshes.epididymisR);
    this._buildSpermaticCord(P, 1, leftGonadPos, this.meshes.cordL, this.meshes.pampiniformL);
    this._buildSpermaticCord(P, -1, rightGonadPos, this.meshes.cordR, this.meshes.pampiniformR);
    this._buildGubernaculum(P, 1, leftGonadPos, this.meshes.gubernaculumL);
    this._buildGubernaculum(P, -1, rightGonadPos, this.meshes.gubernaculumR);
    this._buildAccessoryGlands(P);
    this._buildPubicArchAndBundle(P, spine);

    this._updateAnchors(P, spine, leftGonadPos, rightGonadPos);

    const cutCenterY = lerp(-0.2, (leftGonadPos[1] + rightGonadPos[1]) * 0.5 + 0.15, Math.max(P.descentL, P.descentR));
    const cutBounds = {
      center: [P.varicoceleL > 0.5 ? 0.85 : 0.0, cutCenterY, lerp(1.5, 2.35, P.scrotalFusion)],
      radii: [3.2, 3.6, 2.6]
    };

    return { meshes: this.meshList, anchors: this.anchors, cutBounds, telemetry: this.telemetry };
  }

  _computeTubercleSpine(P) {
    // Subcutaneous clitoral body sits cleanly tucked behind mons/hood in XX;
    // Penile root emerges smoothly from pubic arch at y ≈ +1.25 in XY!
    const rootY = lerp(1.62, 1.18, P.sExt) * P.stageScale;
    const rootZ = lerp(-0.18, 0.72, P.sExt);
    const p0 = [0, rootY, rootZ];

    const wk7Len = 1.15;
    const xxLen = (0.98 + 0.22 * P.cavArousal) * P.stageScale;
    const xyFlaccidLen = lerp(3.2, 5.2, P.pubertal) * P.stageScale;
    const xyErectLen = lerp(4.4, 7.6, P.pubertal) * P.stageScale;
    const xyLen = lerp(xyFlaccidLen, xyErectLen, P.cavArousal);

    const adultLen = lerp(xxLen, xyLen, Math.pow(P.sExt, 1.18));
    const L = lerp(wk7Len, adultLen, smoothstep(0.0, 0.55, P.t));

    // Gravity-draped flaccid angle (-56 deg) resting naturally in front of scrotum; elevates to +20 deg erect
    const wk7Angle = -0.35;
    const xxAngle = -0.58 + P.cavArousal * 0.18;
    const xyAngle = lerp(-0.96, 0.36, Math.pow(P.cavArousal, 0.85)) - P.hypospadias * 0.22;
    const baseAngle = lerp(wk7Angle, lerp(xxAngle, xyAngle, P.sExt), smoothstep(0.0, 0.45, P.t));

    const gravitySag = P.sExt * (1.0 - P.cavArousal) * 0.92 * smoothstep(0.2, 0.9, P.t) + P.hypospadias * 0.36;
    const erectLift = P.sExt * P.cavArousal * 0.48;
    // Clear the anterior scrotal wall cleanly when flaccid
    const forwardClear = P.sExt * (1.0 - P.cavArousal) * 1.48 * P.stageScale;

    const p1 = [
      0,
      p0[1] + Math.sin(baseAngle + 0.34) * L * 0.36 + erectLift * 0.2,
      p0[2] + Math.cos(baseAngle + 0.34) * L * 0.38 + forwardClear * 0.72
    ];
    const p2 = [
      0,
      p0[1] + Math.sin(baseAngle - 0.05) * L * 0.72 - gravitySag * 0.45 + erectLift * 0.48,
      p0[2] + Math.cos(baseAngle - 0.05) * L * 0.72 + forwardClear * 1.02
    ];
    const p3 = [
      0,
      p0[1] + Math.sin(baseAngle - 0.18) * L - gravitySag * 0.82 + erectLift * 0.78,
      p0[2] + Math.cos(baseAngle - 0.18) * L + forwardClear * 0.94
    ];

    const wk7Rad = 0.50;
    const xxRad = (0.28 + 0.07 * P.cavArousal) * P.stageScale;
    const xyRad = lerp(0.80, 1.24, P.pubertal) * (1.0 + 0.24 * P.cavArousal) * P.stageScale;
    const baseRad = lerp(wk7Rad, lerp(xxRad, xyRad, Math.pow(P.sExt, 0.94)), smoothstep(0.0, 0.55, P.t));

    const glansLen = lerp(0.62, lerp(0.48 + 0.14 * P.glansArousal, (1.38 + 0.72 * P.pubertal) * (1.0 + 0.18 * P.glansArousal), P.sExt), smoothstep(0.0, 0.55, P.t)) * P.stageScale;

    return {
      p0, p1, p2, p3, L, baseRad, glansLen,
      evalPos: (u) => cubicBezier3(p0, p1, p2, p3, u),
      evalDeriv: (u) => cubicBezier3Deriv(p0, p1, p2, p3, u)
    };
  }

  _buildPelvicMount(P) {
    // Infinitely smooth C-infinity contoured anatomical pelvic prosection (ZERO creases/seams!)
    this.meshes.pelvicMount.fill((uf, vf, out) => {
      const sx = uf * 2.0 - 1.0; // -1..+1
      const sy = vf * 2.0 - 1.0; // -1 (posterior perineum/anal) .. +1 (superior mons/hypogastrium)

      // Smooth ovoid prosection perimeter (tapers gracefully top & bottom like an anatomical torso mount)
      const ovalPinch = 0.84 + 0.16 * Math.cos(sy * Math.PI * 0.45);
      const x = sx * 5.6 * ovalPinch;

      // Smooth curved anterior-to-inferior-to-posterior pelvic profile
      // sy = +1 -> (y=+5.6, z=-0.1); sy = 0 -> (y=+0.4, z=+0.15); sy = -1 -> (y=-5.6, z=-3.9)
      const phi = lerp(-1.32, 0.72, vf); // angle along smooth curved sagittal pelvic contour
      const y = lerp(-5.55, 5.55, vf) - Math.pow(Math.max(0, -sy), 2.2) * 0.45;
      const sagittalCurveZ = 0.35 - 2.35 * Math.pow(Math.max(0, 0.15 - sy) / 1.15, 2.05) - Math.pow(Math.max(0, sy - 0.5), 2.0) * 0.85;
      // Smooth transverse anatomical pelvis wrap (curves back posteriorly toward hips/thighs)
      const transverseCurveZ = -sx * sx * 2.45;
      let z = sagittalCurveZ + transverseCurveZ;

      // Sculpt Mons Pubis adipose cushion (gently fuller in XX, slightly flatter muscular pubis in XY)
      const monsDist = Math.hypot(x / 3.1, (y - 3.0) / 2.25);
      const monsHeight = Math.exp(-monsDist * monsDist * 1.35) * lerp(1.18, 0.78, P.sExt) * (0.68 + 0.32 * P.pubertal);
      z += monsHeight;

      // Sculpt soft anatomical genitofemoral / inguinal sulci flanking external genitalia
      const creaseX = Math.abs(x) - (2.65 + Math.max(0, y + 1.0) * 0.24);
      const creaseMask = Math.exp(-creaseX * creaseX * 1.55) * smoothstep(-4.6, -2.5, y) * (1.0 - smoothstep(2.0, 4.4, y));
      z -= creaseMask * 0.34;

      // Gentle proximal medial thigh contour beyond genitofemoral sulcus
      const thighRise = smoothstep(3.3, 5.2, Math.abs(x)) * smoothstep(-4.8, -1.2, y) * (1.0 - smoothstep(2.0, 4.8, y));
      z += thighRise * 0.48;

      // Gentle central urogenital fossa recess so vestibule / scrotal neck nestle seamlessly
      const recDist = Math.hypot(x / 1.85, (y + 1.15) / 2.65);
      z -= Math.exp(-recDist * recDist * 1.4) * 0.35;

      // Perineal raphe + radial anal dimple
      const perinealMask = smoothstep(-2.4, -3.7, y) * (1.0 - smoothstep(-5.2, -5.8, y));
      z += Math.exp(-x * x * 16.0) * perinealMask * lerp(0.04, 0.13, P.sExt);

      const analDist = Math.hypot(x / 0.78, (y + 4.85) / 0.78);
      const analDimple = Math.exp(-analDist * analDist * 2.4);
      const analAngle = Math.atan2(y + 4.85, x);
      const analRadial = Math.cos(analAngle * 10.0) * 0.035 * analDimple * (1.0 - Math.exp(-analDist * 3.0));
      z += analDimple * 0.18 + analRadial;

      let struct = 15;
      let origin = 0; // Neutral warm alabaster stone in Clay mode so blue labioscrotal swellings pop cleanly!
      let pigAo = -creaseMask * 0.34;
      if (y < -2.4 && y > -4.3 && Math.abs(x) < 2.2) {
        struct = 16;
        origin = 0;
        pigAo += Math.exp(-x * x * 14.0) * 0.32 * P.sExt;
      } else if (y <= -4.3) {
        struct = 17;
        origin = 0;
        pigAo += analDimple * 0.52 - analDimple * 0.22;
      }

      out.x = x; out.y = y; out.z = z;
      out.u = uf; out.v = vf;
      out.thickness = 0.92;
      out.mucosa = 0.02;
      out.rugae = 0.0;
      out.vascular = 0.08;
      out.kind = 0;
      out.origin = origin;
      out.struct = struct;
      out.pigAo = pigAo;
    });
  }

  _buildLabioscrotal(P, spine, side, gonadPos, mesh) {
    // Water-tight 360-degree closed parametric dome topology:
    // - Week 7: soft organic crescentic swellings
    // - 46,XX: plush smooth Labia Majora uniting seamlessly on top (Anterior Commissure) & bottom (Posterior Commissure)
    // - 46,XY: realistic gravity-draped pendulous scrotum shaped unmistakably by TWO LARGE OVOID TESTES
    //          hanging below a slender, vertically pleated upper neck with a deep inter-testicular furrow,
    //          raised median raphe cord, and a continuous penoscrotal web merging smoothly onto the ventral penile root!
    const gonadDescent = side > 0 ? P.descentL : P.descentR;
    const isHypoplastic = P.sExt > 0.7 && gonadDescent < 0.65;

    const cremasterLift = P.aEff * 0.62 * P.scrotalFusion;
    const avgGonadY = lerp(-3.45, -4.15, P.pubertal) - P.asymCm * 0.5 + cremasterLift;
    const avgGonadZ = lerp(0.55, 0.72, P.pubertal) - P.aEff * 0.08;
    const sizeScale = (0.74 + 0.26 * P.pubertal) * P.stageScale;
    const sideScale = isHypoplastic ? 0.66 : 1.0;

    // Live ventral penile shaft attachment point for the continuous penoscrotal web!
    const webSpinePos = spine.evalPos(0.24);
    const webSpineDer = spine.evalDeriv(0.24);
    const webFrame = buildCurveFrame(webSpineDer, [0, 1, 0]);
    const webAnchor = v3Add(webSpinePos, v3Scale(webFrame.N, -spine.baseRad * 0.86));

    mesh.fill((uf, vf, out) => {
      const theta = uf * Math.PI; // 0 = anterior/superior, pi/2 = lateral, pi = posterior/inferior
      const sinU = Math.sin(theta);
      const cosU = Math.cos(theta);
      const sinV = Math.sin(vf * Math.PI);

      // --- 1. Week 7 Indifferent Labioscrotal Swelling ---
      const wkY = lerp(1.55, -2.55, uf);
      const wkLatX = side * (1.25 + 1.45 * Math.pow(sinU, 0.72));
      const wkMedX = side * (0.95 + 0.35 * sinU);
      const wkX = lerp(wkLatX, wkMedX, vf);
      const wkBaseZ = 0.30 - 0.55 * Math.pow(uf, 1.5) - (wkX * wkX) * 0.06;
      const wkZ = wkBaseZ + Math.pow(sinV, 0.78) * Math.pow(sinU, 0.72) * 0.78;

      // --- 2. 46,XX Smooth Plush Labium Majus uniting seamlessly on top & bottom ---
      const xxY = lerp(3.45, -3.70, uf) * P.stageScale;
      const cleftPhase = clamp((uf - 0.15) / 0.77, 0.0, 1.0);
      const cleftBell = Math.sin(cleftPhase * Math.PI);
      const cleftOpen = Math.pow(cleftBell, 0.62);

      const xxMedX = side * (0.94 + 0.22 * P.aEff) * cleftOpen;
      const xxLatX = side * (0.28 + 2.95 * Math.pow(sinU, 0.56));
      const xxX = lerp(xxLatX, xxMedX, vf);
      const syEst = clamp(xxY / 5.55, -1, 1);
      const sxEst = clamp(xxX / 5.6, -1, 1);
      const monsD = Math.hypot(xxX / 3.1, (xxY - 3.0) / 2.25);
      const monsH = Math.exp(-monsD * monsD * 1.35) * lerp(1.18, 0.78, P.sExt) * (0.68 + 0.32 * P.pubertal);
      const xxPelvisZ = 0.35 - 2.35 * Math.pow(Math.max(0, 0.15 - syEst) / 1.15, 2.05) - sxEst * sxEst * 2.45 + monsH;

      const antBridge = (1.0 - smoothstep(0.06, 0.24, uf)) * smoothstep(0.0, 0.06, uf);
      const postBridge = smoothstep(0.84, 0.96, uf) * (1.0 - smoothstep(0.96, 1.0, uf));
      const bridgeKeep = Math.max(antBridge, postBridge * 0.72);

      const cleftProfile = Math.pow(sinV, 0.54) * (0.82 + 0.18 * vf);
      const bridgeProfile = Math.pow(Math.sin(vf * Math.PI * 0.5), 0.62) * 0.86;
      const xxCross = lerp(cleftProfile, bridgeProfile, bridgeKeep);
      const xxFullness = xxCross * (Math.pow(sinU, 0.56) + antBridge * 0.25) * (1.36 + 0.18 * P.pubertal) * P.stageScale;
      const xxZ = xxPelvisZ + xxFullness;

      // --- 3. 46,XY Testis-Weighted Gravity-Draped Pendulous Scrotum + Penoscrotal Web ---
      // Latitude runs from penoscrotal/pelvic collar (vf=0) down slender gravity-stretched neck (vf=0.15..0.52)
      // into TWO DISTINCT HEAVY OVOID TESTIS LOBES (vf=0.52..0.95) closing seamlessly underneath (vf=1.0)!
      const lat = lerp(0.10 * Math.PI, Math.PI, vf);
      const sinL = Math.sin(lat);
      const cosL = Math.cos(lat);

      const bifidGap = P.bifidScrotum * 0.44 * sinL * (1.0 - Math.pow(vf, 2.5));

      // Gravity-stretched upper scrotal stalk: slender anteriorly, with full posterior-lateral clearance so epididymis & cord stay 100% enclosed!
      const relaxWeight = (1.0 - P.aEff * 0.45) * smoothstep(0.45, 1.0, P.t);
      const testisZone = smoothstep(0.36, 0.74, vf);
      const postSupport = smoothstep(0.35, -0.45, cosU); // 0 on front, 1 on posterior-lateral side
      const neckPinchX = lerp(0.76 + 0.12 * postSupport, 0.80 + 0.10 * postSupport, smoothstep(0.0, 0.44, vf)) + testisZone * 0.28 * (0.65 + 0.35 * relaxWeight);
      const neckPinchZ = lerp(0.66 + 0.22 * postSupport, 0.72 + 0.22 * postSupport, smoothstep(0.0, 0.44, vf)) + testisZone * 0.36 * (0.65 + 0.35 * relaxWeight);

      // Smooth shared centerline curving from penoscrotal/perineal base down to the heavy testis level
      const neckY = lerp(0.35, -2.45, uf) * P.stageScale;
      const cavityCy = lerp(neckY, avgGonadY + 0.45, smoothstep(0.0, 0.46, vf));
      const cavityCz = lerp(-0.45, avgGonadZ - 0.14, smoothstep(0.0, 0.50, vf));

      // Outer dimensions conforming closely around the TWO large ovoid testes while 100% enclosing epididymides & cords behind!
      const Rx = (2.78 + 0.22 * P.pubertal) * neckPinchX * sideScale * P.stageScale;
      const Ry = (3.15 + 0.35 * P.pubertal) * sizeScale;
      const Rz = (2.15 + 0.18 * P.pubertal) * neckPinchZ * sizeScale;

      const rootSlopeY = cosU * 0.92 * Math.max(0, cosL);
      const rootSlopeZ = cosU * 0.38 * Math.max(0, cosL);
      const collarTuckZ = -Math.pow(1.0 - vf, 2.8) * 0.52 * (1.0 - Math.max(0, cosU) * 0.7);

      // Distinct individual ovoid Testis Lobe sculpting (skin visibly shaped by the two big left & right ovoid testes!)
      const lobeMask = Math.pow(sinU, 0.82) * Math.pow(Math.sin(clamp((vf - 0.34) / 0.66, 0, 1) * Math.PI), 0.82);
      const asymDropY = ((gonadPos[1] - avgGonadY) * 1.52 - (1.0 - sideScale) * 1.45) * lobeMask;
      const testisDomeZ = 0.64 * lobeMask * sideScale * (0.75 + 0.25 * relaxWeight);
      const testisDomeX = 0.34 * lobeMask * sideScale;

      // Deep realistic inter-testicular Septum Furrow + raised narrow Median Raphe Cord
      const midlineBell = Math.exp(-sinU * sinU * 6.2) * smoothstep(0.08, 0.38, vf) * Math.pow(sinL, 0.65) * (1.0 - P.bifidScrotum);
      const antMask = smoothstep(-0.15, 0.45, cosU);
      const postMask = smoothstep(-0.15, 0.45, -cosU);
      const furrowDepthZ = (0.84 * antMask - 0.34 * postMask) * midlineBell * (0.74 + 0.26 * relaxWeight);
      const furrowNotchY = 0.60 * midlineBell * smoothstep(0.54, 0.92, vf);

      // Crisp narrow raised Median Scrotal Raphe cord running vertically down the inter-testicular valley
      const rapheCord = Math.exp(-sinU * sinU * 195.0) * smoothstep(0.05, 0.20, vf) * sinL * 0.16 * (1.0 - P.bifidScrotum);
      const rapheCordZ = rapheCord * Math.sign(cosU || 1);

      // Vertical gravity-suspension skin folds streaming down the upper scrotal neck from the penoscrotal web
      const neckFoldZone = smoothstep(0.04, 0.22, vf) * (1.0 - smoothstep(0.46, 0.72, vf)) * smoothstep(0.14, 0.38, sinU);
      const vertPleats = (Math.sin(theta * 14.0 + side * 0.4) * 0.055 + Math.sin(theta * 24.0 - vf * 3.0) * 0.024)
        * neckFoldZone * (0.65 + 0.35 * relaxWeight);

      const dartosFreq = 42.0 + P.aEff * 14.0;
      const lowerRugae = Math.sin(vf * dartosFreq + cosU * 2.4 + side * 0.6) * (0.022 + 0.024 * P.aEff)
        * P.scrotalFusion * smoothstep(0.42, 0.72, vf) * sinL * sinU;

      let xyX = side * (bifidGap + sinU * sinL * Rx + testisDomeX) + side * sinU * (vertPleats + lowerRugae);
      let xyY = cavityCy + cosL * Ry + rootSlopeY + asymDropY + furrowNotchY;
      let xyZ = cavityCz + cosU * sinL * Rz + rootSlopeZ + collarTuckZ + testisDomeZ * Math.max(0, cosU + 0.35)
        - furrowDepthZ + rapheCordZ + cosU * (vertPleats + lowerRugae);

      // SMOOTH CONTINUOUS PENOSCROTAL WEB: Anterior-superior scrotal neck merges seamlessly & tangentially onto ventral penile shaft!
      const webMask = Math.pow(1.0 - smoothstep(0.0, 0.40, vf), 1.65) * Math.pow(Math.max(0, cosU), 1.45) * P.scrotalFusion;
      if (webMask > 0.001) {
        const targetWebX = side * sinU * spine.baseRad * 0.96;
        const targetWebY = webAnchor[1] + 0.22 - vf * 0.95;
        const targetWebZ = webAnchor[2] - sinU * spine.baseRad * 0.22;
        xyX = lerp(xyX, targetWebX, webMask * 0.88);
        xyY = lerp(xyY, targetWebY, webMask * 0.90);
        xyZ = lerp(xyZ, targetWebZ, webMask * 0.88);
      }

      const adultX = lerp(xxX, xyX, P.scrotalFusion);
      const adultY = lerp(xxY, xyY, P.scrotalFusion);
      const adultZ = lerp(xxZ, xyZ, P.scrotalFusion);

      const devMix = smoothstep(0.0, 0.52, P.t);
      const x = lerp(wkX, adultX, devMix);
      const y = lerp(wkY, adultY, devMix);
      const z = lerp(wkZ, adultZ, devMix);

      // Shader rugae weight: delicate vertical neck pleats + fine stretched lower testis rugae (fades cleanly at pole)
      const rugaeWeight = P.scrotalFusion * smoothstep(0.30, 0.80, P.t)
        * smoothstep(0.06, 0.24, vf)
        * (1.0 - smoothstep(0.88, 0.995, vf))
        * smoothstep(0.04, 0.16, sinU);

      const nearMidline = sinU < 0.18;
      let struct = 12;
      if (P.scrotalFusion > 0.5 ? nearMidline : vf > 0.84) struct = 13;
      else if (P.scrotalFusion > 0.5 && sinU > 0.42 && vf > 0.38 && vf < 0.90) struct = 14;

      const raphePig = (P.scrotalFusion > 0.5 && sinU < 0.12) ? 0.52 * P.scrotalFusion : 0.0;
      const scrotalPig = P.scrotalFusion * 0.24 + (1.0 - P.scrotalFusion) * vf * 0.20;
      // Soft ambient occlusion inside the inter-testicular valley (excluding the raised raphe crest itself!)
      const valleyAo = -midlineBell * 0.34 * (1.0 - Math.exp(-sinU * sinU * 140.0));
      const seamAo = -Math.pow(1.0 - vf, 3.0) * 0.22 + valleyAo;

      out.x = x; out.y = y; out.z = z;
      out.u = uf; out.v = vf;
      out.thickness = lerp(0.84, 0.52, P.scrotalFusion);
      out.mucosa = (1.0 - P.scrotalFusion) * smoothstep(0.75, 1.0, vf) * 0.34;
      out.rugae = rugaeWeight;
      out.vascular = 0.26 + lobeMask * 0.28 + (1.0 - sinU) * 0.16;
      out.kind = 0;
      out.origin = 3;
      out.struct = struct;
      out.pigAo = raphePig + scrotalPig + seamAo;
    });
  }

  _weldLabioscrotalMidline(meshL, meshR) {
    // Average vertex normals wherever Left & Right meet along the midline (x ≈ 0):
    // eliminates hairline lighting seam on the united Anterior/Posterior Labial Commissures & Scrotal Raphe!
    const vL = meshL.vertices;
    const vR = meshR.vertices;
    for (let o = 0; o < vL.length; o += STRIDE) {
      if (Math.abs(vL[o]) < 0.02 && Math.abs(vR[o]) < 0.02 &&
          Math.abs(vL[o + 1] - vR[o + 1]) < 0.02 && Math.abs(vL[o + 2] - vR[o + 2]) < 0.02) {
        const nx = vL[o + 3] + vR[o + 3];
        const ny = vL[o + 4] + vR[o + 4];
        const nz = vL[o + 5] + vR[o + 5];
        const len = Math.hypot(nx, ny, nz) || 1;
        vL[o + 3] = vR[o + 3] = nx / len;
        vL[o + 4] = vR[o + 4] = ny / len;
        vL[o + 5] = vR[o + 5] = nz / len;
      }
    }
  }

  _buildTubercleShaft(P, spine) {
    // In 46,XX adult, the clitoral body is mostly subcutaneous beneath mons & hood — keep sleek and tucked!
    this.meshes.tubercleShaft.fill((uf, vf, out) => {
      const theta = uf * TWO_PI;
      const center = spine.evalPos(vf);
      const deriv = spine.evalDeriv(vf);
      const { N, B } = buildCurveFrame(deriv, [0, 1, 0]);

      // Smooth organic pubo-penile root collar + subtle continuous ventral penoscrotal web flare (no abrupt bump!)
      const cosT = Math.cos(theta);
      const sinT = Math.sin(theta);

      const rootBell = Math.exp(-vf * 6.0);
      const ventralWebFlare = Math.exp(-vf * 3.0) * Math.pow(Math.max(0, -cosT), 1.6) * 0.22 * P.scrotalFusion;
      const rootFlare = 1.0 + rootBell * lerp(0.24, 0.48, P.sExt) + ventralWebFlare;
      const neckTaper = 1.0 - smoothstep(0.82, 1.0, vf) * 0.10;
      const rBase = spine.baseRad * rootFlare * neckTaper;

      // Subtle transverse compression creases at the flaccid dorsal-lateral root & fine shaft folds
      const rootCrease = Math.sin(vf * 38.0) * 0.022 * Math.exp(-vf * 4.5) * (1.0 - P.cavArousal * 0.7) * P.sExt;
      const rx = rBase * (1.04 + 0.06 * Math.max(0, cosT) + rootCrease);
      const ry = rBase * (0.94 + rootCrease);

      const dorsalDist = theta > Math.PI ? theta - TWO_PI : theta;
      const dorsalGroove = -Math.exp(-dorsalDist * dorsalDist * 18.0) * 0.028 * P.sExt;
      const dorsalVein = Math.exp(-dorsalDist * dorsalDist * 75.0) * (0.02 + 0.032 * P.cavArousal) * P.sExt * smoothstep(0.15, 0.85, vf);

      const ventDist = Math.abs(theta - Math.PI);
      const spongiosumBulge = Math.exp(-ventDist * ventDist * 2.8) * 0.11 * P.sExt * (1.0 - P.hypospadias * 0.6);
      const rapheSeam = Math.exp(-ventDist * ventDist * 45.0) * 0.032 * P.zipper * (1.0 - P.hypospadias * smoothstep(0.45, 0.60, vf));
      const hypoGroove = P.hypospadias * smoothstep(0.42, 0.56, vf) * Math.exp(-ventDist * ventDist * 8.0) * 0.28 * rBase;

      const radMod = 1.0 + dorsalGroove + dorsalVein + spongiosumBulge + rapheSeam;
      const pos = v3Add(center, v3Add(v3Scale(B, sinT * rx * radMod), v3Scale(N, cosT * ry * radMod + hypoGroove)));

      let struct = 3;
      let origin = 1;
      let kind = 0;
      let mucosa = 0.06;
      let pigAo = 0.22 * P.sExt;

      if (ventDist < 0.34 && P.sExt > 0.45) {
        if (P.hypospadias > 0.5 && vf > 0.46) {
          struct = vf < 0.62 ? 10 : 8;
          origin = 2;
          kind = 1;
          mucosa = 0.92;
          pigAo = -0.38;
        } else if (ventDist < 0.18 && P.zipper > 0.35) {
          struct = 11;
          origin = 2;
          pigAo = 0.62;
        }
      }

      out.x = pos[0]; out.y = pos[1]; out.z = pos[2];
      out.u = uf; out.v = vf;
      out.thickness = lerp(0.54, 0.72, P.sExt);
      out.mucosa = mucosa;
      out.rugae = 0.0;
      out.vascular = Math.abs(dorsalDist) < 0.26 ? 0.85 : 0.34;
      out.kind = kind;
      out.origin = origin;
      out.struct = struct;
      out.pigAo = pigAo;
    });
  }

  _buildGlans(P, spine) {
    const endPos = spine.evalPos(1.0);
    const endDeriv = spine.evalDeriv(1.0);
    const { T, N, B } = buildCurveFrame(endDeriv, [0, 1, 0]);
    const gLen = spine.glansLen;
    const gRad = spine.baseRad * lerp(1.02, 1.04 + 0.06 * P.glansArousal, P.sExt);

    this.meshes.glans.fill((uf, vf, out) => {
      const theta = uf * TWO_PI;
      const cosT = Math.cos(theta);
      const sinT = Math.sin(theta);

      // Authentic sleek oblique corona slant with smooth transition (no overlap fold!)
      const obliqueShift = (-cosT * 0.17 * P.sExt) * (1.0 - smoothstep(0.35, 0.90, vf));
      const frenularNotch = Math.exp(-Math.pow(theta - Math.PI, 2) * 10.0) * (1.0 - smoothstep(0.0, 0.34, vf)) * 0.12 * P.sExt;
      const sAlong = (vf * 1.04 - 0.04 + obliqueShift + frenularNotch) * gLen;

      let profile;
      if (vf < 0.18) {
        const k = vf / 0.18;
        profile = lerp(0.88, 1.11, smoothstep(0, 1, k));
      } else {
        const k = (vf - 0.18) / 0.82;
        const coronaRidge = Math.exp(-k * k * 24.0) * 0.08 * (0.4 + 0.6 * P.sExt);
        profile = Math.pow(Math.max(0.0, 1.0 - Math.pow(k, 1.68)), 0.56) * 1.03 + coronaRidge;
      }

      const rx = gRad * profile * (0.98 - 0.06 * smoothstep(0.55, 1.0, vf));
      const ry = gRad * profile * (0.94 + 0.08 * smoothstep(0.55, 1.0, vf));

      const nearTip = smoothstep(0.84, 1.0, vf);
      const slitMask = Math.exp(-sinT * sinT * 38.0) * nearTip * (1.0 - P.hypospadias * 0.75) * P.sExt;
      const meatusIndent = slitMask * 0.18 * gLen;
      const tipSlope = -Math.pow(vf, 2.0) * 0.12 * gRad * P.sExt;

      const pos = v3Add(
        endPos,
        v3Add(
          v3Scale(T, sAlong - meatusIndent),
          v3Add(v3Scale(B, sinT * rx), v3Scale(N, cosT * ry + tipSlope))
        )
      );

      let struct = 1;
      let pigAo = 0.0;
      if (vf < 0.28) {
        struct = 2;
        pigAo = vf < 0.11 ? -0.52 : 0.18;
      } else if (vf > 0.88 && P.sExt > 0.5 && P.hypospadias < 0.5) {
        struct = 10;
        pigAo = -slitMask * 0.72;
      }

      out.x = pos[0]; out.y = pos[1]; out.z = pos[2];
      out.u = uf; out.v = vf;
      out.thickness = lerp(0.32, 0.50, P.sExt);
      out.mucosa = 0.90 + 0.10 * P.glansArousal;
      out.rugae = 0.0;
      out.vascular = 0.96;
      out.kind = 1;
      out.origin = 1;
      out.struct = struct;
      out.pigAo = pigAo;
    });
  }

  _buildPrepuce(P, spine) {
    // Embryologically, prepuce only grows forward starting around Week 12-16!
    const prepDev = smoothstep(0.24, 0.62, P.t);
    this.meshes.prepuce.visible = prepDev > 0.03;
    if (!this.meshes.prepuce.visible) return;

    const endPos = spine.evalPos(0.92);
    const endDeriv = spine.evalDeriv(0.92);
    const { T, N, B } = buildCurveFrame(endDeriv, [0, 1, 0]);

    // Delicate arched clitoral hood in XX (~185 deg) -> snug tapered foreskin sleeve in XY (~356 deg; dorsal hood in Hypospadias)
    const fullWrap = lerp(0.52, 0.99, smoothstep(0.24, 0.84, P.sExt)) * (1.0 - P.hypospadias * 0.44);
    const maxAngle = Math.PI * fullWrap;
    const retractShift = P.sExt * P.cavArousal * 0.48 * spine.glansLen;

    this.meshes.prepuce.fill((uf, vf, out) => {
      const symU = uf * 2.0 - 1.0;
      const theta = symU * maxAngle;
      const cosT = Math.cos(theta);
      const sinT = Math.sin(theta);

      // Outer skin (vf=0..0.5) smoothly folds around thin translucent preputial orifice (vf=0.5) into inner mucosa (vf=0.5..1)
      const isInner = smoothstep(0.45, 0.58, vf);
      const foldSin = Math.sin(vf * Math.PI);

      // Length covers retroglandular sulcus and proximal corona gently so glans apex & corona remain clearly visible!
      const hoodLen = lerp(spine.glansLen * 1.05, spine.glansLen * 0.72, P.sExt) * prepDev * (1.0 + P.hypospadias * 0.30);
      const edgeTaper = lerp(1.0, 0.52, Math.pow(Math.abs(symU), 1.4) * (1.0 - P.sExt * 0.65));
      const sAlong = -0.26 * spine.glansLen - retractShift + foldSin * hoodLen * edgeTaper;

      // Taper flush onto shaft proximally (vf=0 -> 1.01*R), arch cleanly over corona (1.17*R) with zero z-clip!
      const outerProfile = lerp(1.01, 1.17, Math.sin(clamp(vf * 2.0, 0, 1) * Math.PI * 0.72)) * (1.0 - Math.pow(foldSin, 2.4) * 0.05);
      const innerProfile = lerp(1.09, 0.96, smoothstep(0.5, 1.0, vf));
      const r = spine.baseRad * lerp(outerProfile, innerProfile, isInner);

      // In XX, lateral edges of clitoral hood sweep cleanly down toward anterior labia minora!
      const xxFlare = (1.0 - P.sExt) * Math.pow(Math.abs(symU), 1.5);
      const pos = v3Add(
        endPos,
        v3Add(
          v3Scale(T, sAlong - xxFlare * 0.22),
          v3Add(v3Scale(B, sinT * (r + xxFlare * 0.16)), v3Scale(N, cosT * r - xxFlare * 0.24))
        )
      );

      const rimFactor = Math.exp(-Math.pow((vf - 0.5) * 5.0, 2));
      const isFrenulum = Math.abs(symU) > 0.85 && vf > 0.35 && vf < 0.75;

      out.x = pos[0]; out.y = pos[1]; out.z = pos[2];
      out.u = uf; out.v = vf;
      out.thickness = lerp(0.48, 0.10, rimFactor);
      out.mucosa = lerp(0.16, 0.88, isInner + rimFactor * 0.45);
      out.rugae = 0.0;
      out.vascular = 0.54 + rimFactor * 0.36;
      out.kind = isInner > 0.5 ? 1 : 0;
      out.origin = 1;
      out.struct = isFrenulum ? 6 : 5;
      out.pigAo = rimFactor * 0.20 - isInner * 0.18;
    });
  }

  _buildUrogenitalFold(P, spine, side, mesh) {
    // SIGNATURE ZIPPERING MORPH:
    // Week 7: Delicate urethral folds flanking urethral groove
    // 46,XX: Thin, gracefully scalloped, backlit hemoglobin-translucent Labia Minora
    // 46,XY: Posterior-to-anterior zippering wave fuses them neatly into ventral penile skin & median raphe!
    mesh.fill((uf, vf, out) => {
      const sinV = Math.sin(vf * Math.PI);
      const freeEdge = Math.sin(uf * Math.PI);
      const localZip = smoothstep(0.0, 0.24, P.zipper - (1.0 - vf) * 0.76);

      // --- 1. 46,XX Delicate Translucent Labium Minus (strictly nestled INSIDE the pudendal cleft — ZERO Majora intersection!) ---
      // Smoothly tucks medially as scrotalFusion rises during intermediate XX->XY morphing so it never clips fusing swellings
      const morphTuck = 1.0 - P.scrotalFusion * 0.45;
      const baseX = side * (0.14 + 0.44 * Math.pow(sinV, 0.78) + P.aEff * 0.08 * sinV) * morphTuck;
      const baseY = lerp(1.18, -2.95, vf) * P.stageScale;
      const syEst = clamp(baseY / 5.55, -1, 1);
      const baseZ = 0.30 - 1.80 * Math.pow(Math.max(0, 0.15 - syEst) / 1.15, 2.05) + 0.16 * sinV;

      // Delicate biological scalloped contour (subtle natural L/R asymmetry)
      const scallop = (Math.sin(vf * 16.0 + side * 1.2) * 0.10 + Math.sin(vf * 29.0 - side * 0.7) * 0.04) * sinV;
      const verticalLobe = Math.pow(sinV, 0.70) * lerp(1.10, 0.65, vf);
      const petalProj = (0.98 + 0.22 * P.pubertal) * verticalLobe * (1.0 + 0.24 * P.aEff) * (1.0 + scallop) * P.stageScale;

      const foldHalfThick = lerp(0.11, 0.040, Math.pow(freeEdge, 0.85)) * (1.0 + 0.26 * P.aEff);
      const sideOffset = (uf * 2.0 - 1.0) * foldHalfThick;
      // Gentle eversion strictly bounded inside the Labia Majora inner wall (max |x| ~ 0.74 cm vs Majora inner wall >= 0.94 cm!)
      const eversionX = side * freeEdge * (0.07 + 0.09 * P.aEff) * sinV * morphTuck;

      const xxX = baseX + side * sideOffset + eversionX;
      const xxY = baseY - freeEdge * 0.12 * sinV;
      const xxZ = baseZ + freeEdge * petalProj;

      // --- 2. Week 7 Indifferent Urogenital Fold ---
      const wkX = side * (0.28 + 0.24 * sinV) + side * (uf - 0.5) * 0.18;
      const wkY = lerp(1.05, -2.05, vf);
      const wkZ = 0.35 - 0.55 * Math.pow(vf, 1.4) + freeEdge * 0.44 * sinV;

      // --- 3. Zippered 46,XY Ventral Shaft Seam ---
      const spineU = clamp(1.0 - vf * 0.96, 0.0, 0.98);
      const spPos = spine.evalPos(spineU);
      const spDeriv = spine.evalDeriv(spineU);
      const { N, B } = buildCurveFrame(spDeriv, [0, 1, 0]);
      const ventAngle = Math.PI + side * lerp(0.50, 0.02, localZip) * (0.28 + 0.72 * uf);
      const rAttach = spine.baseRad * (0.985 + 0.03 * freeEdge * (1.0 - localZip));
      const zipPos = v3Add(spPos, v3Add(v3Scale(B, Math.sin(ventAngle) * rAttach), v3Scale(N, Math.cos(ventAngle) * rAttach)));

      const devMix = smoothstep(0.0, 0.48, P.t);
      const x = lerp(lerp(wkX, xxX, devMix), zipPos[0], localZip);
      const y = lerp(lerp(wkY, xxY, devMix), zipPos[1], localZip);
      const z = lerp(lerp(wkZ, xxZ, devMix), zipPos[2], localZip);

      // Extremely low thickness on free rim of labia minora -> luminous backlit hemoglobin translucency!
      const thinness = lerp(0.46, 0.06, Math.pow(freeEdge, 0.85) * (1.0 - localZip * 0.78));
      const isInnerMucosa = 1.0 - smoothstep(0.32, 0.68, uf);

      let struct = 7;
      if (vf < 0.14) struct = 6;
      else if (vf > 0.88 || (localZip > 0.75 && uf < 0.35)) struct = 11;

      out.x = x; out.y = y; out.z = z;
      out.u = uf; out.v = vf;
      out.thickness = thinness;
      out.mucosa = lerp(0.38, 0.96, isInnerMucosa * (1.0 - localZip * 0.78));
      out.rugae = 0.0;
      out.vascular = 0.88;
      out.kind = localZip > 0.75 ? 0 : 1;
      out.origin = 2;
      out.struct = struct;
      out.pigAo = freeEdge * 0.32 * (1.0 - isInnerMucosa) + localZip * 0.42;
    });
  }

  _buildVestibule(P) {
    this.meshes.vestibule.visible = P.zipper < 0.92;
    if (!this.meshes.vestibule.visible) return;

    const openness = 1.0 - smoothstep(0.35, 0.92, P.zipper);

    this.meshes.vestibule.fill((uf, vf, out) => {
      const sx = uf * 2.0 - 1.0;
      const sinV = Math.sin(vf * Math.PI);

      const halfW = (0.20 + 0.42 * Math.pow(sinV, 0.76)) * openness * P.stageScale;
      const x = sx * halfW;
      const y = lerp(1.08, -2.90, vf) * P.stageScale;

      const syEst = clamp(y / 5.55, -1, 1);
      const baseZ = 0.35 - 2.05 * Math.pow(Math.max(0, 0.15 - syEst) / 1.15, 2.05);
      let z = baseZ - (1.0 - sx * sx) * 0.32 * openness;

      // External Urethral Meatus (small moist rosette just below clitoral glans)
      const uDist = Math.hypot(x / 0.22, (y - 0.08 * P.stageScale) / 0.24);
      const uRosette = Math.exp(-Math.pow(uDist - 0.78, 2) * 5.0) * 0.10;
      const uOrifice = Math.exp(-uDist * uDist * 4.8) * 0.28;

      // Vaginal Introitus & Contoured Hymenal Margin
      const vDist = Math.hypot(x / (0.56 * openness + 0.08), (y + 1.62 * P.stageScale) / (1.02 * P.stageScale));
      const hymenRim = Math.exp(-Math.pow(vDist - 0.94, 2) * 6.5) * (0.13 + 0.035 * Math.sin(Math.atan2(y + 1.62, x) * 6.0));
      const canalRecess = Math.exp(-vDist * vDist * 2.5) * 1.10 * openness;

      z += uRosette - uOrifice + hymenRim - canalRecess;

      let struct = 18;
      let pigAo = -canalRecess * 0.78 - uOrifice * 0.85;
      if (uDist < 0.92) struct = 10;
      else if (vDist < 1.18) struct = 19;

      out.x = x; out.y = y; out.z = z;
      out.u = uf; out.v = vf;
      out.thickness = 0.45;
      out.mucosa = 0.98;
      out.rugae = 0.0;
      out.vascular = 0.92;
      out.kind = 1;
      out.origin = 4;
      out.struct = struct;
      out.pigAo = pigAo;
    });
  }

  _buildSpongyUrethra(P, spine) {
    this.meshes.spongyUrethra.fill((uf, vf, out) => {
      const theta = uf * TWO_PI;
      const endFrac = P.hypospadias > 0.5 ? 0.50 : 1.0;

      let center, deriv;
      if (P.sExt > 0.35) {
        if (vf < 0.28) {
          const k = vf / 0.28;
          const pA = [0, -0.5, -2.1];
          const pB = [0, -1.85, -0.9];
          const pC = [0, -0.7, 0.25];
          const pD = spine.evalPos(0.05);
          center = cubicBezier3(pA, pB, pC, pD, k);
          deriv = cubicBezier3Deriv(pA, pB, pC, pD, k);
        } else {
          const k = ((vf - 0.28) / 0.72) * endFrac;
          const sp = spine.evalPos(clamp(k, 0, 1));
          const sd = spine.evalDeriv(clamp(k, 0, 1));
          const { N } = buildCurveFrame(sd, [0, 1, 0]);
          center = v3Add(sp, v3Scale(N, -spine.baseRad * 0.46));
          deriv = sd;
        }
      } else {
        const pStart = [0, 0.75, -2.2];
        const pEnd = [0, 0.08 * P.stageScale, 0.10];
        center = v3Lerp(pStart, pEnd, vf);
        deriv = v3Sub(pEnd, pStart);
      }

      const { N, B } = buildCurveFrame(deriv, [0, 1, 0]);
      const rad = lerp(0.16, 0.21, P.sExt) * P.stageScale;
      const pos = v3Add(center, v3Add(v3Scale(B, Math.sin(theta) * rad), v3Scale(N, Math.cos(theta) * rad)));

      out.x = pos[0]; out.y = pos[1]; out.z = pos[2];
      out.u = uf; out.v = vf;
      out.thickness = 0.5; out.mucosa = 0.9; out.rugae = 0; out.vascular = 0.5;
      out.kind = 7; out.origin = 2; out.struct = 8; out.pigAo = 0;
    });
  }

  _buildCorporaCavernosa(P, spine, side, mesh) {
    const cruraAnchor = [side * 2.35, -2.55 * P.stageScale, -2.15];
    const unionPt = [side * spine.baseRad * 0.34, spine.p0[1] - 0.15, spine.p0[2] - 0.25];

    mesh.fill((uf, vf, out) => {
      const theta = uf * TWO_PI;
      let center, deriv, rad;

      if (vf < 0.36) {
        const k = vf / 0.36;
        const c1 = [side * 1.95, -1.45 * P.stageScale, -1.55];
        const c2 = [side * 1.05, 0.35 * P.stageScale, -0.75];
        center = cubicBezier3(cruraAnchor, c1, c2, unionPt, k);
        deriv = cubicBezier3Deriv(cruraAnchor, c1, c2, unionPt, k);
        const crusTaper = smoothstep(0.0, 0.25, k);
        rad = lerp(0.24, 0.40, P.sExt) * (0.45 + 0.55 * crusTaper) * (1.0 + 0.26 * P.cavArousal) * P.stageScale;
      } else {
        const k = (vf - 0.36) / 0.64;
        const sp = spine.evalPos(k);
        const sd = spine.evalDeriv(k);
        const { N, B } = buildCurveFrame(sd, [0, 1, 0]);
        const sep = spine.baseRad * lerp(0.30, 0.35, P.sExt) * (1.0 - smoothstep(0.84, 1.0, k) * 0.45);
        center = v3Add(sp, v3Add(v3Scale(B, side * sep), v3Scale(N, spine.baseRad * 0.15)));
        deriv = sd;
        const tipCap = Math.pow(Math.max(0.0, 1.0 - Math.pow(Math.max(0, (k - 0.80) / 0.20), 2.0)), 0.5);
        rad = spine.baseRad * 0.43 * (0.94 + 0.12 * P.cavArousal) * tipCap;
      }

      const { N, B } = buildCurveFrame(deriv, [0, 1, 0]);
      const pos = v3Add(center, v3Add(v3Scale(B, Math.sin(theta) * rad), v3Scale(N, Math.cos(theta) * rad * 1.04)));

      out.x = pos[0]; out.y = pos[1]; out.z = pos[2];
      out.u = uf; out.v = vf;
      out.thickness = 0.85; out.mucosa = 0.35; out.rugae = 0; out.vascular = 1.0;
      out.kind = 2; out.origin = 1; out.struct = 4; out.pigAo = 0;
    });
  }

  _buildCorpusSpongiosum(P, spine, side, mesh) {
    const fuse = smoothstep(0.18, 0.85, P.sExt);

    mesh.fill((uf, vf, out) => {
      const theta = uf * TWO_PI;

      // XX Vestibular Bulbs tucked cleanly beneath labia majora / vestibule
      const xxP0 = [side * 1.25, -2.45 * P.stageScale, -0.85];
      const xxP1 = [side * 1.35, -1.20 * P.stageScale, -0.25];
      const xxP2 = [side * 0.85, 0.08 * P.stageScale, 0.15];
      const xxP3 = [side * 0.14, 0.92 * P.stageScale, 0.42];
      const xxPos = cubicBezier3(xxP0, xxP1, xxP2, xxP3, vf);
      const xxDer = cubicBezier3Deriv(xxP0, xxP1, xxP2, xxP3, vf);
      const xxRad = 0.48 * Math.sin(vf * Math.PI) * lerp(1.16, 0.40, vf) * (1.0 + 0.36 * P.glansArousal) * P.stageScale;

      let xyPos, xyDer, xyRad;
      if (vf < 0.32) {
        const k = vf / 0.32;
        const b0 = [side * 0.12, -2.15 * P.stageScale, -1.15];
        const b1 = [side * 0.14, -1.20 * P.stageScale, -0.35];
        const b2 = [side * 0.08, 0.15 * P.stageScale, 0.20];
        const b3 = spine.evalPos(0.05);
        xyPos = cubicBezier3(b0, b1, b2, b3, k);
        xyDer = cubicBezier3Deriv(b0, b1, b2, b3, k);
        xyRad = (0.52 * Math.sin(k * Math.PI * 0.82) + 0.22) * (1.0 + 0.16 * P.glansArousal) * P.stageScale;
      } else {
        const k = (vf - 0.32) / 0.68;
        const sp = spine.evalPos(k);
        const sd = spine.evalDeriv(k);
        const { N, B } = buildCurveFrame(sd, [0, 1, 0]);
        xyPos = v3Add(sp, v3Add(v3Scale(N, -spine.baseRad * 0.46), v3Scale(B, side * 0.05)));
        xyDer = sd;
        xyRad = spine.baseRad * 0.35 * (1.0 + 0.14 * P.glansArousal);
      }

      const center = v3Lerp(xxPos, xyPos, fuse);
      const deriv = v3Lerp(xxDer, xyDer, fuse);
      const rad = lerp(xxRad, xyRad, fuse);

      const { N, B } = buildCurveFrame(deriv, [0, 1, 0]);
      const pos = v3Add(center, v3Add(v3Scale(B, Math.sin(theta) * rad * 0.88), v3Scale(N, Math.cos(theta) * rad * 1.12)));

      out.x = pos[0]; out.y = pos[1]; out.z = pos[2];
      out.u = uf; out.v = vf;
      out.thickness = 0.78; out.mucosa = 0.4; out.rugae = 0; out.vascular = 0.94;
      out.kind = 2; out.origin = 2; out.struct = 9; out.pigAo = 0;
    });
  }

  _buildGonad(P, side, center, mesh) {
    const sizeMat = lerp(0.45, 1.0, smoothstep(0.0, 0.95, P.t));
    const rx = lerp(0.62, 0.96, P.sGonad) * sizeMat * P.stageScale;
    const ry = lerp(1.02, 1.42, P.sGonad) * sizeMat * P.stageScale;
    const rz = lerp(0.52, 1.04, P.sGonad) * sizeMat * P.stageScale;

    const tilt = P.sGonad * 0.30;
    const ct = Math.cos(tilt), st = Math.sin(tilt);

    mesh.fill((uf, vf, out) => {
      const phi = uf * TWO_PI;
      const theta = vf * Math.PI;
      const sinT = Math.sin(theta);
      const cosT = Math.cos(theta);
      const ovaryDimple = (1.0 - P.sGonad) * 0.05 * Math.sin(phi * 5.0) * Math.sin(theta * 4.0);

      const lx = Math.cos(phi) * sinT * rx * (1.0 + ovaryDimple);
      const ly0 = cosT * ry * (1.0 + ovaryDimple);
      const lz0 = Math.sin(phi) * sinT * rz * (1.0 + ovaryDimple);

      out.x = center[0] + lx;
      out.y = center[1] + (ly0 * ct - lz0 * st);
      out.z = center[2] + (ly0 * st + lz0 * ct);
      out.u = uf; out.v = vf;
      out.thickness = 0.95; out.mucosa = 0.48; out.rugae = 0; out.vascular = 0.16;
      out.kind = 3; out.origin = 5;
      out.struct = side > 0 ? 22 : 23;
      out.pigAo = 0;
    });
  }

  _buildEpididymis(P, side, gonadPos, mesh) {
    // Tightly hugs superior-posterolateral pole of testis strictly INSIDE scrotal wall!
    const scale = lerp(0.25, 1.0, smoothstep(0.15, 0.85, P.sGonad)) * lerp(0.5, 1.0, P.mat) * P.stageScale;

    mesh.fill((uf, vf, out) => {
      const theta = uf * TWO_PI;
      const ang = lerp(-0.28, Math.PI * 1.02, vf);

      const cPos = [
        gonadPos[0] + side * (0.20 + 0.32 * Math.sin(vf * Math.PI)) * scale,
        gonadPos[1] + Math.cos(ang) * 1.28 * scale,
        gonadPos[2] - 0.38 * scale - Math.sin(ang) * 0.54 * scale
      ];
      const nextAng = ang + 0.05;
      const deriv = [
        side * 0.16 * Math.cos(vf * Math.PI),
        -Math.sin(nextAng) * 1.34,
        -Math.cos(nextAng) * 0.68
      ];

      const headBulge = lerp(0.36, 0.18, smoothstep(0.0, 0.55, vf)) + smoothstep(0.75, 1.0, vf) * 0.06;
      const coilRipple = 1.0 + 0.10 * Math.sin(vf * 34.0);
      const rad = headBulge * scale * coilRipple * Math.sin(clamp(vf * 0.92 + 0.04, 0, 1) * Math.PI * 0.95);

      const { N, B } = buildCurveFrame(deriv, [0, 0, 1]);
      const pos = v3Add(cPos, v3Add(v3Scale(B, Math.sin(theta) * rad), v3Scale(N, Math.cos(theta) * rad)));

      out.x = pos[0]; out.y = pos[1]; out.z = pos[2];
      out.u = uf; out.v = vf;
      out.thickness = 0.78; out.mucosa = 0.25; out.rugae = 0; out.vascular = 0.25;
      out.kind = 4; out.origin = 5; out.struct = 24; out.pigAo = 0;
    });
  }

  _buildSpermaticCord(P, side, gonadPos, cordMesh, pampMesh) {
    // Curves strictly POSTERIORLY into the inguinal canal behind the pelvic/groin wall (NEVER pokes outside skin!)
    const showCord = P.sGonad > 0.25;
    cordMesh.visible = showCord;
    pampMesh.visible = showCord;
    if (!showCord) return;

    const ingRing = [side * 2.05, 2.85 * P.stageScale, -2.05];
    const startPt = [gonadPos[0] + side * 0.08, gonadPos[1] + 0.85 * P.stageScale, gonadPos[2] - 0.34];
    const c1 = [lerp(startPt[0], ingRing[0], 0.32) - side * 0.15, lerp(startPt[1], ingRing[1], 0.35), lerp(startPt[2], ingRing[2], 0.46) - 0.18];
    const c2 = [lerp(startPt[0], ingRing[0], 0.70), lerp(startPt[1], ingRing[1], 0.72), lerp(startPt[2], ingRing[2], 0.82) - 0.22];

    const cordRad = lerp(0.16, 0.29, P.pubertal) * smoothstep(0.25, 0.7, P.sGonad) * P.stageScale;

    cordMesh.fill((uf, vf, out) => {
      const theta = uf * TWO_PI;
      const center = cubicBezier3(startPt, c1, c2, ingRing, vf);
      const deriv = cubicBezier3Deriv(startPt, c1, c2, ingRing, vf);
      const { N, B } = buildCurveFrame(deriv, [0, 0, 1]);
      const pos = v3Add(center, v3Add(v3Scale(B, Math.sin(theta) * cordRad), v3Scale(N, Math.cos(theta) * cordRad)));

      out.x = pos[0]; out.y = pos[1]; out.z = pos[2];
      out.u = uf; out.v = vf;
      out.thickness = 0.8; out.mucosa = 0.2; out.rugae = 0; out.vascular = 0.3;
      out.kind = 4; out.origin = 5; out.struct = 25; out.pigAo = 0;
    });

    const isLeftVarico = side > 0 ? P.varicoceleL : 0.0;
    const veinRad = (0.08 + (side > 0 ? 0.02 : 0.0) + isLeftVarico * 0.125) * P.stageScale;
    const helixTurns = 6.5 + isLeftVarico * 4.5;

    pampMesh.fill((uf, vf, out) => {
      const theta = uf * TWO_PI;
      const spineCenter = cubicBezier3(startPt, c1, c2, ingRing, vf);
      const spineDeriv = cubicBezier3Deriv(startPt, c1, c2, ingRing, vf);
      const { N, B } = buildCurveFrame(spineDeriv, [0, 0, 1]);

      const varicoCluster = isLeftVarico * Math.sin(clamp(vf / 0.65, 0, 1) * Math.PI);
      const orbitR = cordRad * (1.14 + varicoCluster * 1.35) + Math.sin(vf * 29.0) * 0.10 * varicoCluster;
      const hAng = vf * helixTurns * TWO_PI + side * 1.2;

      const hCenter = v3Add(spineCenter, v3Add(v3Scale(B, Math.cos(hAng) * orbitR), v3Scale(N, Math.sin(hAng) * orbitR)));
      const hNext = hAng + 0.12;
      const nextCenter = v3Add(
        cubicBezier3(startPt, c1, c2, ingRing, Math.min(1, vf + 0.01)),
        v3Add(v3Scale(B, Math.cos(hNext) * orbitR), v3Scale(N, Math.sin(hNext) * orbitR))
      );
      const hFrame = buildCurveFrame(v3Sub(nextCenter, hCenter), [0, 0, 1]);
      const localR = veinRad * (0.85 + 0.32 * varicoCluster);

      const pos = v3Add(hCenter, v3Add(v3Scale(hFrame.B, Math.sin(theta) * localR), v3Scale(hFrame.N, Math.cos(theta) * localR)));

      out.x = pos[0]; out.y = pos[1]; out.z = pos[2];
      out.u = uf; out.v = vf;
      out.thickness = 0.65; out.mucosa = 0.5; out.rugae = 0; out.vascular = 0.9;
      out.kind = 5; out.origin = 5; out.struct = 25; out.pigAo = 0;
    });
  }

  _buildGubernaculum(P, side, gonadPos, mesh) {
    // Strictly terminates INSIDE the scrotal dartos floor (XY) or anterior labium majus (XX)
    const xyStart = [gonadPos[0], gonadPos[1] - 1.05 * P.stageScale, gonadPos[2] - 0.05];
    const xyEnd = [gonadPos[0] * 0.94, gonadPos[1] - 1.44 * P.stageScale, gonadPos[2] - 0.10];

    const xxStart = [side * 2.05, 2.30 * P.stageScale, -2.05];
    const xxEnd = [side * 1.85, 0.45 * P.stageScale, -0.35];

    const startPt = v3Lerp(xxStart, xyStart, P.sGonad);
    const endPt = v3Lerp(xxEnd, xyEnd, P.sGonad);
    const mid1 = [lerp(startPt[0], endPt[0], 0.35), lerp(startPt[1], endPt[1], 0.35), lerp(startPt[2], endPt[2], 0.35)];
    const mid2 = [lerp(startPt[0], endPt[0], 0.72), lerp(startPt[1], endPt[1], 0.72), lerp(startPt[2], endPt[2], 0.72)];
    const rad = 0.13 * P.stageScale;

    mesh.fill((uf, vf, out) => {
      const theta = uf * TWO_PI;
      const center = cubicBezier3(startPt, mid1, mid2, endPt, vf);
      const deriv = cubicBezier3Deriv(startPt, mid1, mid2, endPt, vf);
      const { N, B } = buildCurveFrame(deriv, [0, 0, 1]);
      const pos = v3Add(center, v3Add(v3Scale(B, Math.sin(theta) * rad), v3Scale(N, Math.cos(theta) * rad)));

      out.x = pos[0]; out.y = pos[1]; out.z = pos[2];
      out.u = uf; out.v = vf;
      out.thickness = 0.7; out.mucosa = 0.18; out.rugae = 0; out.vascular = 0.2;
      out.kind = 4; out.origin = 5; out.struct = 26; out.pigAo = 0;
    });
  }

  _buildAccessoryGlands(P) {
    const buildPea = (mesh, side) => {
      const cx = side * lerp(1.15, 0.56, P.sExt) * P.stageScale;
      const cy = lerp(-2.15, -1.90, P.sExt) * P.stageScale;
      const cz = lerp(-0.75, -1.45, P.sExt);
      const r = lerp(0.38, 0.32, P.sExt) * (1.0 + 0.14 * P.aEff) * P.stageScale;

      mesh.fill((uf, vf, out) => {
        const phi = uf * TWO_PI;
        const th = vf * Math.PI;
        out.x = cx + Math.cos(phi) * Math.sin(th) * r;
        out.y = cy + Math.cos(th) * r * 1.1;
        out.z = cz + Math.sin(phi) * Math.sin(th) * r;
        out.u = uf; out.v = vf;
        out.thickness = 0.72; out.mucosa = 0.35; out.rugae = 0; out.vascular = 0.45;
        out.kind = 4; out.origin = 4; out.struct = 20; out.pigAo = 0;
      });
    };
    buildPea(this.meshes.glandL, 1);
    buildPea(this.meshes.glandR, -1);

    const pRadX = lerp(0.50, 1.24, P.sExt) * (0.55 + 0.45 * P.pubertal) * P.stageScale;
    const pRadY = lerp(0.40, 0.98, P.sExt) * (0.55 + 0.45 * P.pubertal) * P.stageScale;
    const pRadZ = lerp(0.42, 0.90, P.sExt) * (0.55 + 0.45 * P.pubertal) * P.stageScale;
    const pCenter = [0, lerp(0.25, -0.55, P.sExt) * P.stageScale, -2.25];

    this.meshes.prostateSkene.fill((uf, vf, out) => {
      const phi = uf * TWO_PI;
      const th = vf * Math.PI;
      const lobe = 1.0 - Math.exp(-Math.pow(Math.cos(phi), 2) * 14.0) * 0.10 * P.sExt;
      out.x = pCenter[0] + Math.sin(phi) * Math.sin(th) * pRadX * lobe;
      out.y = pCenter[1] + Math.cos(th) * pRadY;
      out.z = pCenter[2] + Math.cos(phi) * Math.sin(th) * pRadZ;
      out.u = uf; out.v = vf;
      out.thickness = 0.9; out.mucosa = 0.2; out.rugae = 0; out.vascular = 0.3;
      out.kind = 4; out.origin = 4; out.struct = 21; out.pigAo = 0;
    });
  }

  _buildPubicArchAndBundle(P, spine) {
    const archW = lerp(3.25, 2.70, P.sExt) * P.stageScale;

    this.meshes.pubicArch.fill((uf, vf, out) => {
      const theta = uf * TWO_PI;
      const s = vf * 2.0 - 1.0;

      const center = [
        s * archW,
        (2.05 - s * s * 4.95) * P.stageScale,
        -1.15 - s * s * 2.05
      ];
      const deriv = [archW, -2.0 * s * 4.95 * P.stageScale, -2.0 * s * 2.05];
      const { N, B } = buildCurveFrame(deriv, [0, 0, 1]);
      const symphThick = 0.40 + Math.exp(-s * s * 10.0) * 0.24;
      const rx = symphThick * 0.68 * P.stageScale;
      const ry = symphThick * 1.10 * P.stageScale;

      const pos = v3Add(center, v3Add(v3Scale(B, Math.sin(theta) * rx), v3Scale(N, Math.cos(theta) * ry)));
      out.x = pos[0]; out.y = pos[1]; out.z = pos[2];
      out.u = uf; out.v = vf;
      out.thickness = 1; out.mucosa = 0; out.rugae = 0; out.vascular = 0;
      out.kind = 6; out.origin = 0; out.struct = 27; out.pigAo = 0;
    });

    // Deep Dorsal Vein tucked strictly INSIDE Buck fascia beneath shaft skin (0.68 * baseRad!)
    this.meshes.dorsalBundle.fill((uf, vf, out) => {
      const theta = uf * TWO_PI;
      const sp = spine.evalPos(vf);
      const sd = spine.evalDeriv(vf);
      const { N, B } = buildCurveFrame(sd, [0, 1, 0]);
      const center = v3Add(sp, v3Scale(N, spine.baseRad * 0.66));
      const rad = (0.075 + 0.045 * P.cavArousal) * lerp(0.45, 1.0, P.sExt) * P.stageScale;

      const pos = v3Add(center, v3Add(v3Scale(B, Math.sin(theta) * rad), v3Scale(N, Math.cos(theta) * rad)));
      out.x = pos[0]; out.y = pos[1]; out.z = pos[2];
      out.u = uf; out.v = vf;
      out.thickness = 0.5; out.mucosa = 0.4; out.rugae = 0; out.vascular = 1.0;
      out.kind = 5; out.origin = 0; out.struct = 27; out.pigAo = 0;
    });
  }

  _updateAnchors(P, spine, leftGonadPos, rightGonadPos) {
    const tipPos = spine.evalPos(1.0);
    const tipDir = v3Normalize(spine.evalDeriv(1.0));
    const { N } = buildCurveFrame(tipDir, [0, 1, 0]);
    const midShaft = spine.evalPos(0.52);

    const glansCenter = v3Add(tipPos, v3Scale(tipDir, spine.glansLen * 0.62));
    const glansApex = v3Add(tipPos, v3Scale(tipDir, spine.glansLen * 1.02));
    const coronaPos = v3Add(tipPos, v3Add(v3Scale(tipDir, spine.glansLen * 0.14), v3Scale(N, spine.baseRad * 1.12)));
    const prepucePos = v3Add(spine.evalPos(0.90), v3Scale(N, spine.baseRad * 1.22));
    const frenulumPos = v3Add(tipPos, v3Scale(N, -spine.baseRad * 0.95));

    const meatusPos = P.hypospadias > 0.5
      ? v3Add(spine.evalPos(0.54), v3Scale(N, -spine.baseRad * 0.98))
      : (P.sExt > 0.45 ? glansApex : [0, 0.08 * P.stageScale, 0.65]);

    this.anchors = {
      1: glansCenter,
      2: coronaPos,
      3: v3Add(midShaft, v3Scale(N, spine.baseRad * 0.95)),
      4: [0.55, midShaft[1], midShaft[2]],
      5: prepucePos,
      6: frenulumPos,
      7: P.sExt > 0.6 ? v3Add(midShaft, v3Scale(N, -spine.baseRad)) : [0.95, -0.75 * P.stageScale, 1.05],
      8: v3Add(midShaft, v3Scale(N, -spine.baseRad * 0.48)),
      9: P.sExt > 0.6 ? [0, -1.6 * P.stageScale, -0.35] : [1.32, -1.2 * P.stageScale, 0.20],
      10: meatusPos,
      11: P.sExt > 0.5 ? v3Add(spine.evalPos(0.38), v3Scale(N, -spine.baseRad * 1.0)) : [0, -3.05 * P.stageScale, -0.45],
      12: [2.25, lerp(-0.6, leftGonadPos[1], P.scrotalFusion), lerp(1.35, 1.95, P.scrotalFusion)],
      13: [0, lerp(-1.1, (leftGonadPos[1] + rightGonadPos[1]) * 0.5, P.scrotalFusion), lerp(0.95, 2.15, P.scrotalFusion)],
      14: [-2.15, rightGonadPos[1] - 0.25, 1.75],
      15: [0, 3.65, 1.35],
      16: [0, -3.75, -1.55],
      17: [0, -4.85, -2.95],
      18: [0, -0.65 * P.stageScale, 0.45],
      19: [0, -1.65 * P.stageScale, -0.15],
      20: [lerp(1.15, 0.58, P.sExt), lerp(-2.15, -1.90, P.sExt), lerp(-0.65, -1.35, P.sExt)],
      21: [0, lerp(0.25, -0.55, P.sExt), -2.05],
      22: leftGonadPos,
      23: rightGonadPos,
      24: [leftGonadPos[0] + 0.65, leftGonadPos[1] + 0.55, leftGonadPos[2] - 0.55],
      25: [leftGonadPos[0] + 0.35, (leftGonadPos[1] + 2.4) * 0.5, (leftGonadPos[2] - 1.5) * 0.5],
      26: [lerp(1.95, leftGonadPos[0], P.sGonad), lerp(1.3, leftGonadPos[1] - 1.30, P.sGonad), lerp(-1.1, leftGonadPos[2] - 0.05, P.sGonad)],
      27: [0, 2.05 * P.stageScale, -0.85]
    };
  }
}
