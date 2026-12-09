/**
 * THE GENESIS OF LIFE — Procedural Organic Geometry & Animation Utilities
 * Reusable builders for tapered organic tubes, smooth embryonic bodies,
 * sculpted paddles/digits, detailed 3D spermatozoa, vascular blood flows,
 * high-DPI 3D clinical label sprites, and smooth phase-easing math.
 */

import * as THREE from 'three';

export function clamp01(v) {
  return Math.max(0, Math.min(1, v));
}

export function smoothstep(edge0, edge1, x) {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

export function easeOutCubic(t) {
  const c = clamp01(t);
  return 1 - Math.pow(1 - c, 3);
}

export function easeInOutCubic(t) {
  const c = clamp01(t);
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
}

export function phaseT(time, start, end) {
  if (end <= start) return time >= end ? 1 : 0;
  return clamp01((time - start) / (end - start));
}

/**
 * Generates a smooth variable-radius tube along a THREE.Curve with optional
 * elliptical cross-section, dorsal/ventral sculpting, organic noise, and
 * rounded hemispherical end caps.
 *
 * @param {THREE.Curve} curve
 * @param {number} tubularSegments
 * @param {number} radialSegments
 * @param {(t: number, angle: number) => number} radiusFn - returns radius at curve t in [0,1] and radial angle
 * @param {object} [options]
 * @param {boolean} [options.capStart=true]
 * @param {boolean} [options.capEnd=true]
 * @param {number} [options.capRings=5]
 * @param {number} [options.aspectN=1.0] - scale along normal axis
 * @param {number} [options.aspectB=1.0] - scale along binormal axis
 * @param {boolean} [options.openTheta=false] - if true, spans thetaStart..thetaStart+thetaLength (cutaway!)
 * @param {number} [options.thetaStart=0]
 * @param {number} [options.thetaLength=Math.PI * 2]
 */
export function createTaperedTubeGeometry(
  curve,
  tubularSegments = 48,
  radialSegments = 24,
  radiusFn = () => 1,
  options = {}
) {
  const {
    capStart = true,
    capEnd = true,
    capRings = 5,
    aspectN = 1.0,
    aspectB = 1.0,
    openTheta = false,
    thetaStart = 0,
    thetaLength = Math.PI * 2
  } = options;

  const frames = curve.computeFrenetFrames(tubularSegments, false);
  const vertices = [];
  const uvs = [];
  const indices = [];

  const rings = [];

  // Build start dome cap rings
  if (capStart && !openTheta) {
    const p0 = curve.getPointAt(0);
    const T0 = frames.tangents[0];
    const N0 = frames.normals[0];
    const B0 = frames.binormals[0];
    const r0 = radiusFn(0, 0);
    for (let c = 0; c < capRings; c++) {
      const phi = (c / capRings) * (Math.PI * 0.5); // 0 = pole, PI/2 = rim
      const sinPhi = Math.sin(phi);
      const cosPhi = Math.cos(phi);
      const ring = [];
      for (let j = 0; j <= radialSegments; j++) {
        const v = j / radialSegments;
        const theta = thetaStart + v * thetaLength;
        const rLocal = radiusFn(0, theta) * sinPhi;
        const cosT = Math.cos(theta);
        const sinT = Math.sin(theta);
        const vx =
          p0.x -
          T0.x * r0 * cosPhi * 0.85 +
          rLocal * (cosT * aspectN * N0.x + sinT * aspectB * B0.x);
        const vy =
          p0.y -
          T0.y * r0 * cosPhi * 0.85 +
          rLocal * (cosT * aspectN * N0.y + sinT * aspectB * B0.y);
        const vz =
          p0.z -
          T0.z * r0 * cosPhi * 0.85 +
          rLocal * (cosT * aspectN * N0.z + sinT * aspectB * B0.z);
        ring.push(vertices.length / 3);
        vertices.push(vx, vy, vz);
        uvs.push(0, v);
      }
      rings.push(ring);
    }
  }

  // Main tubular rings
  for (let i = 0; i <= tubularSegments; i++) {
    const u = i / tubularSegments;
    const p = curve.getPointAt(u);
    const N = frames.normals[i];
    const B = frames.binormals[i];
    const ring = [];
    for (let j = 0; j <= radialSegments; j++) {
      const v = j / radialSegments;
      const theta = thetaStart + v * thetaLength;
      const r = radiusFn(u, theta);
      const cosT = Math.cos(theta);
      const sinT = Math.sin(theta);
      const vx = p.x + r * (cosT * aspectN * N.x + sinT * aspectB * B.x);
      const vy = p.y + r * (cosT * aspectN * N.y + sinT * aspectB * B.y);
      const vz = p.z + r * (cosT * aspectN * N.z + sinT * aspectB * B.z);
      ring.push(vertices.length / 3);
      vertices.push(vx, vy, vz);
      uvs.push(u, v);
    }
    rings.push(ring);
  }

  // End dome cap rings
  if (capEnd && !openTheta) {
    const p1 = curve.getPointAt(1);
    const T1 = frames.tangents[tubularSegments];
    const N1 = frames.normals[tubularSegments];
    const B1 = frames.binormals[tubularSegments];
    const r1 = radiusFn(1, 0);
    for (let c = 1; c <= capRings; c++) {
      const phi = (c / capRings) * (Math.PI * 0.5); // 0 = rim, PI/2 = pole
      const cosPhi = Math.cos(phi);
      const sinPhi = Math.sin(phi);
      const ring = [];
      for (let j = 0; j <= radialSegments; j++) {
        const v = j / radialSegments;
        const theta = thetaStart + v * thetaLength;
        const rLocal = radiusFn(1, theta) * cosPhi;
        const cosT = Math.cos(theta);
        const sinT = Math.sin(theta);
        const vx =
          p1.x +
          T1.x * r1 * sinPhi * 0.85 +
          rLocal * (cosT * aspectN * N1.x + sinT * aspectB * B1.x);
        const vy =
          p1.y +
          T1.y * r1 * sinPhi * 0.85 +
          rLocal * (cosT * aspectN * N1.y + sinT * aspectB * B1.y);
        const vz =
          p1.z +
          T1.z * r1 * sinPhi * 0.85 +
          rLocal * (cosT * aspectN * N1.z + sinT * aspectB * B1.z);
        ring.push(vertices.length / 3);
        vertices.push(vx, vy, vz);
        uvs.push(1, v);
      }
      rings.push(ring);
    }
  }

  for (let i = 0; i < rings.length - 1; i++) {
    const rA = rings[i];
    const rB = rings[i + 1];
    for (let j = 0; j < radialSegments; j++) {
      const a = rA[j];
      const b = rB[j];
      const c = rB[j + 1];
      const d = rA[j + 1];
      indices.push(a, b, d);
      indices.push(b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Generates an organically perturbed sphere geometry with clean smooth normals.
 */
export function createOrganicSphereGeometry(
  radius = 1,
  widthSegments = 32,
  heightSegments = 24,
  displaceFn = null
) {
  const geo = new THREE.SphereGeometry(radius, widthSegments, heightSegments);
  if (typeof displaceFn === 'function') {
    const pos = geo.attributes.position;
    const v = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i);
      const len = v.length() || 1;
      const nx = v.x / len;
      const ny = v.y / len;
      const nz = v.z / len;
      const delta = displaceFn(nx, ny, nz, v);
      v.multiplyScalar(1 + delta / radius);
      pos.setXYZ(i, v.x, v.y, v.z);
    }
    pos.needsUpdate = true;
    geo.computeVertexNormals();
  }
  return geo;
}

/**
 * Builds a biologically realistic 3D spermatozoon facing +X:
 * - Flattened pyriform (teardrop) head
 * - Translucent luminous acrosomal cap over anterior 2/3 of head
 * - Helical amber mitochondrial midpiece
 * - Smooth animated flagellum (line + tapered principal piece)
 */
export function createDetailedSperm(materials, options = {}) {
  const {
    scale = 1.0,
    tailSegments = 26,
    tailLength = 2.9,
    capacitated = false
  } = options;

  const group = new THREE.Group();
  group.scale.setScalar(scale);

  // 1. Flattened pyriform head (narrower anteriorly, wider posteriorly)
  const headGeo = createOrganicSphereGeometry(0.28, 16, 14, (nx, ny, nz) => {
    const taper = nx > 0 ? -0.1 * nx : 0.04 * Math.abs(nx);
    return taper;
  });
  headGeo.scale(1.45, 0.85, 0.48);
  const headMesh = new THREE.Mesh(headGeo, materials.get('spermHead'));
  group.add(headMesh);

  // 2. Translucent Acrosomal Cap draped over anterior two-thirds
  const acrosomeGeo = new THREE.SphereGeometry(
    0.305,
    16,
    12,
    -Math.PI * 0.45,
    Math.PI * 0.9,
    0,
    Math.PI
  );
  acrosomeGeo.scale(1.48, 0.88, 0.52);
  const acrosomeMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(capacitated ? '#38bdf8' : '#7dd3fc'),
    emissive: new THREE.Color('#00f0ff'),
    emissiveIntensity: capacitated ? 0.85 : 0.4,
    roughness: 0.15,
    transparent: true,
    opacity: capacitated ? 0.85 : 0.55,
    depthWrite: false
  });
  const acrosomeMesh = new THREE.Mesh(acrosomeGeo, acrosomeMat);
  acrosomeMesh.position.set(0.05, 0, 0);
  group.add(acrosomeMesh);

  // 3. Neck & Helical Mitochondrial Midpiece
  const midCurve = new THREE.LineCurve3(
    new THREE.Vector3(-0.34, 0, 0),
    new THREE.Vector3(-0.88, 0, 0)
  );
  const midGeo = createTaperedTubeGeometry(
    midCurve,
    10,
    10,
    (t) => THREE.MathUtils.lerp(0.11, 0.075, t) + Math.sin(t * Math.PI * 8) * 0.012,
    { capStart: true, capEnd: true, capRings: 3 }
  );
  const midMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#fbbf24'),
    emissive: new THREE.Color('#d97706'),
    emissiveIntensity: 0.55,
    roughness: 0.3
  });
  const midMesh = new THREE.Mesh(midGeo, midMat);
  group.add(midMesh);

  // 4. Tapered 3D Flagellum (dynamic BufferGeometry ribbon/tube line pair for visibility)
  const tailPos = new Float32Array(tailSegments * 3);
  const tailGeo = new THREE.BufferGeometry();
  tailGeo.setAttribute('position', new THREE.BufferAttribute(tailPos, 3));
  const tailLine = new THREE.Line(tailGeo, materials.get('spermTail'));
  group.add(tailLine);

  // Secondary slightly offset core filament for thicker readable silhouette in WebGL
  const tailPos2 = new Float32Array(tailSegments * 3);
  const tailGeo2 = new THREE.BufferGeometry();
  tailGeo2.setAttribute('position', new THREE.BufferAttribute(tailPos2, 3));
  const tailLine2 = new THREE.Line(
    tailGeo2,
    new THREE.LineBasicMaterial({
      color: new THREE.Color('#e0f2fe'),
      transparent: true,
      opacity: 0.65
    })
  );
  group.add(tailLine2);

  group.userData = {
    headMesh,
    acrosomeMesh,
    acrosomeMat,
    midMesh,
    tailLine,
    tailLine2,
    tailSegments,
    tailLength
  };

  return group;
}

/**
 * Updates a sperm's undulating flagellum wave.
 */
export function updateSpermFlagellum(
  spermGroup,
  time,
  freq = 12,
  amp = 0.28,
  phaseOffset = 0,
  asymmetry = 0
) {
  const data = spermGroup.userData;
  if (!data || !data.tailLine) return;
  const pos = data.tailLine.geometry.attributes.position;
  const pos2 = data.tailLine2?.geometry.attributes.position;
  const count = data.tailSegments;
  const len = data.tailLength;

  for (let i = 0; i < count; i++) {
    const t = i / (count - 1);
    const envelope = Math.pow(t, 1.25);
    const x = -0.84 - t * len;
    const waveY =
      Math.sin(time * freq - t * 7.5 + phaseOffset) * amp * envelope +
      asymmetry * Math.sin(time * freq * 0.5 + phaseOffset) * envelope * 0.4;
    const waveZ =
      Math.cos(time * freq - t * 7.5 + phaseOffset) * amp * 0.45 * envelope;
    pos.setXYZ(i, x, waveY, waveZ);
    if (pos2) {
      pos2.setXYZ(i, x, waveY + 0.018 * (1 - t), waveZ);
    }
  }
  pos.needsUpdate = true;
  if (pos2) pos2.needsUpdate = true;
}

/**
 * Creates a crisp high-DPI 3D clinical text card sprite (CanvasTexture).
 */
export function createClinicalBannerSprite(title, subtitle = '', options = {}) {
  const {
    accentColor = '#00f0ff',
    borderColor = 'rgba(0, 240, 255, 0.55)',
    bgColor = 'rgba(6, 13, 30, 0.88)',
    width = 960,
    height = 240,
    worldWidth = 6.2
  } = options;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  // Rounded glassmorphic card
  const r = 32;
  ctx.clearRect(0, 0, width, height);
  ctx.beginPath();
  ctx.roundRect(12, 12, width - 24, height - 24, r);
  ctx.fillStyle = bgColor;
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = borderColor;
  ctx.stroke();

  // Subtle top accent bar
  ctx.beginPath();
  ctx.roundRect(width * 0.35, 22, width * 0.3, 6, 3);
  ctx.fillStyle = accentColor;
  ctx.fill();

  // Title text
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 44px "Outfit", "Inter", system-ui, sans-serif';
  ctx.fillText(title, width / 2, subtitle ? height * 0.44 : height * 0.52);

  if (subtitle) {
    ctx.fillStyle = '#bae6fd';
    ctx.font = '500 28px "Plus Jakarta Sans", "Inter", system-ui, sans-serif';
    ctx.fillText(subtitle, width / 2, height * 0.72);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;

  const mat = new THREE.SpriteMaterial({
    map: tex,
    transparent: true,
    opacity: 1,
    depthTest: false
  });
  const sprite = new THREE.Sprite(mat);
  const aspect = height / width;
  sprite.scale.set(worldWidth, worldWidth * aspect, 1);
  return sprite;
}

/**
 * Helper to create animated erythrocyte / particulate streams along any curve.
 */
export class CurveFlowSystem {
  constructor(curve, count, options = {}) {
    const {
      color = '#ff3b6b',
      size = 0.14,
      speed = 0.25,
      jitter = 0.05,
      blending = THREE.AdditiveBlending
    } = options;

    this.curve = curve;
    this.count = count;
    this.speed = speed;
    this.jitter = jitter;
    this.offsets = new Float32Array(count);
    this.phases = new Float32Array(count);

    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      this.offsets[i] = i / count + Math.random() * (0.5 / count);
      this.phases[i] = Math.random() * Math.PI * 2;
      const p = curve.getPointAt(this.offsets[i] % 1);
      positions[i * 3] = p.x;
      positions[i * 3 + 1] = p.y;
      positions[i * 3 + 2] = p.z;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      color: new THREE.Color(color),
      size,
      transparent: true,
      opacity: 0.9,
      blending,
      depthWrite: false
    });
    this.points = new THREE.Points(geo, mat);
  }

  update(delta, elapsed, speedMult = 1) {
    const pos = this.points.geometry.attributes.position;
    for (let i = 0; i < this.count; i++) {
      this.offsets[i] = (this.offsets[i] + delta * this.speed * speedMult) % 1;
      if (this.offsets[i] < 0) this.offsets[i] += 1;
      const p = this.curve.getPointAt(this.offsets[i]);
      const ph = this.phases[i];
      pos.setXYZ(
        i,
        p.x + Math.sin(elapsed * 3.0 + ph) * this.jitter,
        p.y + Math.cos(elapsed * 2.7 + ph) * this.jitter,
        p.z + Math.sin(elapsed * 2.3 + ph * 1.4) * this.jitter
      );
    }
    pos.needsUpdate = true;
  }
}

/**
 * Generates a gentle radial glow halo texture for soft bioluminescent sprites
 * (eliminates ugly wireframe spheres used for hCG / calcium glows!).
 */
export function createRadialGlowTexture(innerColor = '#00f0ff', outerColor = 'rgba(0, 240, 255, 0)') {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grad.addColorStop(0, innerColor);
  grad.addColorStop(0.35, innerColor + '88');
  grad.addColorStop(0.7, innerColor + '22');
  grad.addColorStop(1, outerColor);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
