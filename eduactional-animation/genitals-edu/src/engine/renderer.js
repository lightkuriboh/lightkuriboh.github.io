// Zero-dependency WebGL2 Renderer
// Supports dual-pass opaque + translucent rendering, smooth cutaway clipping,
// GPU exact-structure ID picking, damped orbit/pan/zoom camera, and 3D pin projection.

import {
  clamp,
  mat4Perspective,
  mat4LookAt,
  mat4Multiply,
  projectPoint
} from './math.js';
import {
  MAIN_VERTEX_SHADER,
  MAIN_FRAGMENT_SHADER,
  PICK_VERTEX_SHADER,
  PICK_FRAGMENT_SHADER
} from './shaders.js';

const FLOATS_PER_VERT = 16;
const STRIDE_BYTES = FLOATS_PER_VERT * 4;

function compileShader(gl, type, source) {
  const sh = gl.createShader(type);
  gl.shaderSource(sh, source);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(sh);
    gl.deleteShader(sh);
    throw new Error(`Shader compile error: ${log}`);
  }
  return sh;
}

function createProgram(gl, vsSrc, fsSrc) {
  const vs = compileShader(gl, gl.VERTEX_SHADER, vsSrc);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, fsSrc);
  const prog = gl.createProgram();
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    const log = gl.getProgramInfoLog(prog);
    gl.deleteProgram(prog);
    throw new Error(`Program link error: ${log}`);
  }
  return prog;
}

export class AtlasRenderer {
  constructor(canvas, callbacks = {}) {
    this.canvas = canvas;
    this.callbacks = callbacks;

    const gl = canvas.getContext('webgl2', {
      antialias: true,
      alpha: true,
      premultipliedAlpha: false,
      powerPreference: 'high-performance'
    });
    if (!gl) {
      throw new Error('WebGL2 is not supported by this browser.');
    }
    this.gl = gl;

    this.mainProg = createProgram(gl, MAIN_VERTEX_SHADER, MAIN_FRAGMENT_SHADER);
    this.pickProg = createProgram(gl, PICK_VERTEX_SHADER, PICK_FRAGMENT_SHADER);

    this.mainLoc = this._collectUniforms(this.mainProg, [
      'uViewProj', 'uCameraPos', 'uTime', 'uSexMorph', 'uStage', 'uArousal',
      'uRenderMode', 'uPhototype', 'uAlpha', 'uCuttable', 'uCutaway',
      'uCutawayMode', 'uCutCenter', 'uCutRadii', 'uSelectedStructure',
      'uHoveredStructure', 'uHighlightOrigin', 'uIsBackfacePass'
    ]);

    this.pickLoc = this._collectUniforms(this.pickProg, [
      'uViewProj', 'uCuttable', 'uCutaway', 'uCutawayMode', 'uCutCenter', 'uCutRadii'
    ]);

    // GPU Mesh Records
    this.gpuMeshes = [];
    this.cutCenter = [0, -3.0, 2.3];
    this.cutRadii = [3.1, 3.4, 2.6];

    // Offscreen 1x1 / low-res Picking FBO
    this.pickFbo = null;
    this.pickTex = null;
    this.pickDepth = null;
    this.pickW = 256;
    this.pickH = 256;
    this._initPickFbo();

    // Camera (damped spherical orbit around anatomical specimen center)
    this.camera = {
      yaw: 0.36,
      pitch: 0.08,
      dist: 23.0,
      target: [0.0, -1.35, 0.6],
      goalYaw: 0.36,
      goalPitch: 0.08,
      goalDist: 23.0,
      goalTarget: [0.0, -1.35, 0.6]
    };

    this.viewProj = new Float32Array(16);
    this.cameraPos = [0, 0, 18];
    this.startTime = performance.now();
    this.lastPickTime = 0;
    this.hoveredStructure = 0;

    this._setupPointerControls();
    this._setupKeyboardControls();
    this.resize();
  }

  _collectUniforms(prog, names) {
    const out = {};
    for (const n of names) {
      out[n] = this.gl.getUniformLocation(prog, n);
    }
    return out;
  }

  _initPickFbo() {
    const gl = this.gl;
    this.pickFbo = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.pickFbo);

    this.pickTex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, this.pickTex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, this.pickW, this.pickH, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, this.pickTex, 0);

    this.pickDepth = gl.createRenderbuffer();
    gl.bindRenderbuffer(gl.RENDERBUFFER, this.pickDepth);
    gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, this.pickW, this.pickH);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, this.pickDepth);

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }

  uploadMeshes(meshList, cutBounds) {
    const gl = this.gl;
    if (cutBounds) {
      this.cutCenter = cutBounds.center;
      this.cutRadii = cutBounds.radii;
    }

    for (let i = 0; i < meshList.length; i++) {
      const m = meshList[i];
      let gpu = this.gpuMeshes[i];

      if (!gpu) {
        const vao = gl.createVertexArray();
        gl.bindVertexArray(vao);

        const vbo = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
        gl.bufferData(gl.ARRAY_BUFFER, m.vertices, gl.DYNAMIC_DRAW);

        // layout(location = 0) vec3 aPosition
        gl.enableVertexAttribArray(0);
        gl.vertexAttribPointer(0, 3, gl.FLOAT, false, STRIDE_BYTES, 0);
        // layout(location = 1) vec3 aNormal
        gl.enableVertexAttribArray(1);
        gl.vertexAttribPointer(1, 3, gl.FLOAT, false, STRIDE_BYTES, 12);
        // layout(location = 2) vec2 aUv
        gl.enableVertexAttribArray(2);
        gl.vertexAttribPointer(2, 2, gl.FLOAT, false, STRIDE_BYTES, 24);
        // layout(location = 3) vec4 aTissue
        gl.enableVertexAttribArray(3);
        gl.vertexAttribPointer(3, 4, gl.FLOAT, false, STRIDE_BYTES, 32);
        // layout(location = 4) vec4 aMeta
        gl.enableVertexAttribArray(4);
        gl.vertexAttribPointer(4, 4, gl.FLOAT, false, STRIDE_BYTES, 48);

        const ebo = gl.createBuffer();
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ebo);
        gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, m.indices, gl.STATIC_DRAW);

        gl.bindVertexArray(null);

        gpu = {
          name: m.name,
          vao,
          vbo,
          ebo,
          vertCapacity: m.vertices.length,
          indexCount: m.indices.length,
          indexType: m.indices instanceof Uint32Array ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT,
          layer: m.layer,
          cuttable: m.cuttable,
          fadeMode: m.fadeMode,
          visible: m.visible !== false
        };
        this.gpuMeshes[i] = gpu;
      } else {
        gl.bindBuffer(gl.ARRAY_BUFFER, gpu.vbo);
        if (m.vertices.length <= gpu.vertCapacity) {
          gl.bufferSubData(gl.ARRAY_BUFFER, 0, m.vertices);
        } else {
          gl.bufferData(gl.ARRAY_BUFFER, m.vertices, gl.DYNAMIC_DRAW);
          gpu.vertCapacity = m.vertices.length;
        }
        gpu.layer = m.layer;
        gpu.cuttable = m.cuttable;
        gpu.fadeMode = m.fadeMode;
        gpu.visible = m.visible !== false;
      }
    }
  }

  setCameraPreset(preset) {
    const c = this.camera;
    if (preset === 'anterior') {
      c.goalYaw = 0.0; c.goalPitch = 0.05; c.goalDist = 23.0; c.goalTarget = [0, -1.35, 0.6];
    } else if (preset === 'oblique') {
      c.goalYaw = 0.56; c.goalPitch = 0.14; c.goalDist = 22.8; c.goalTarget = [0, -1.35, 0.7];
    } else if (preset === 'inferior') {
      c.goalYaw = 0.0; c.goalPitch = -1.02; c.goalDist = 20.5; c.goalTarget = [0, -1.5, 0.4];
    } else if (preset === 'lateral') {
      c.goalYaw = 1.46; c.goalPitch = 0.08; c.goalDist = 23.5; c.goalTarget = [0, -1.2, 1.0];
    } else if (preset === 'gonads') {
      c.goalYaw = -0.22; c.goalPitch = 0.02; c.goalDist = 19.5; c.goalTarget = [0, -2.0, 0.6];
    } else if (typeof preset === 'object' && preset) {
      if (preset.yaw !== undefined) c.goalYaw = preset.yaw;
      if (preset.pitch !== undefined) c.goalPitch = preset.pitch;
      if (preset.dist !== undefined) c.goalDist = preset.dist;
      if (preset.target) c.goalTarget = [...preset.target];
    }
  }

  resize() {
    const rect = this.canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(1, Math.round(rect.width * dpr));
    const h = Math.max(1, Math.round(rect.height * dpr));
    if (this.canvas.width !== w || this.canvas.height !== h) {
      this.canvas.width = w;
      this.canvas.height = h;
    }
  }

  _updateCamera() {
    const c = this.camera;
    const damp = 0.14;
    c.yaw += (c.goalYaw - c.yaw) * damp;
    c.pitch += (c.goalPitch - c.pitch) * damp;
    c.dist += (c.goalDist - c.dist) * damp;
    c.target[0] += (c.goalTarget[0] - c.target[0]) * damp;
    c.target[1] += (c.goalTarget[1] - c.target[1]) * damp;
    c.target[2] += (c.goalTarget[2] - c.target[2]) * damp;

    const cp = Math.cos(c.pitch);
    const sp = Math.sin(c.pitch);
    const cy = Math.cos(c.yaw);
    const sy = Math.sin(c.yaw);

    this.cameraPos = [
      c.target[0] + c.dist * cp * sy,
      c.target[1] + c.dist * sp,
      c.target[2] + c.dist * cp * cy
    ];

    const aspect = this.canvas.width / Math.max(1, this.canvas.height);
    // Automatically preserve horizontal framing on tall portrait phones/PWAs so anatomy never clips left/right
    const baseHalfTan = Math.tan(20 * Math.PI / 180);
    const fovy = aspect < 0.85
      ? 2.0 * Math.atan(baseHalfTan / Math.max(aspect * 1.18, 0.54))
      : (40 * Math.PI / 180);
    const proj = mat4Perspective(fovy, aspect, 0.3, 120.0);
    const view = mat4LookAt(this.cameraPos, c.target, [0, 1, 0]);
    this.viewProj = mat4Multiply(proj, view);
  }

  projectToScreen(worldPos) {
    const rect = this.canvas.getBoundingClientRect();
    return projectPoint(worldPos, this.viewProj, rect.width, rect.height);
  }

  _cutawayModeInt(mode) {
    if (mode === 'hemi') return 1;
    if (mode === 'deep') return 2;
    return 0;
  }

  pickAtClientPos(clientX, clientY, state) {
    const rect = this.canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return 0;
    const nx = (clientX - rect.left) / rect.width;
    const ny = 1.0 - (clientY - rect.top) / rect.height;
    if (nx < 0 || nx > 1 || ny < 0 || ny > 1) return 0;

    const gl = this.gl;
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.pickFbo);
    gl.viewport(0, 0, this.pickW, this.pickH);
    gl.enable(gl.DEPTH_TEST);
    gl.depthMask(true);
    gl.disable(gl.BLEND);
    gl.disable(gl.CULL_FACE);

    gl.clearColor(0, 0, 0, 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

    gl.useProgram(this.pickProg);
    gl.uniformMatrix4fv(this.pickLoc.uViewProj, false, this.viewProj);
    gl.uniform1f(this.pickLoc.uCutaway, state.cutaway);
    gl.uniform1i(this.pickLoc.uCutawayMode, this._cutawayModeInt(state.cutawayMode));
    gl.uniform3fv(this.pickLoc.uCutCenter, this.cutCenter);
    gl.uniform3fv(this.pickLoc.uCutRadii, this.cutRadii);

    for (const gpu of this.gpuMeshes) {
      if (!gpu.visible) continue;
      // When superficial opacity is very low (< 0.25), allow clicking straight through to internal gonads/erectile bodies!
      if (gpu.fadeMode === 'superficial' && state.opacity < 0.28) continue;
      gl.uniform1i(this.pickLoc.uCuttable, gpu.cuttable);
      gl.bindVertexArray(gpu.vao);
      gl.drawElements(gl.TRIANGLES, gpu.indexCount, gpu.indexType, 0);
    }

    const px = clamp(Math.floor(nx * this.pickW), 0, this.pickW - 1);
    const py = clamp(Math.floor(ny * this.pickH), 0, this.pickH - 1);
    const pixel = new Uint8Array(4);
    gl.readPixels(px, py, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);

    gl.bindVertexArray(null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    return pixel[0]; // structureId 0..27
  }

  render(state) {
    this.resize();
    this._updateCamera();

    const gl = this.gl;
    const elapsed = (performance.now() - this.startTime) * 0.001;
    const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

    gl.useProgram(this.mainProg);
    const L = this.mainLoc;
    gl.uniformMatrix4fv(L.uViewProj, false, this.viewProj);
    gl.uniform3fv(L.uCameraPos, this.cameraPos);
    gl.uniform1f(L.uTime, reducedMotion ? 0.0 : elapsed);
    gl.uniform1f(L.uSexMorph, state.sexMorph);
    gl.uniform1f(L.uStage, state.stage);
    gl.uniform1f(L.uArousal, state.arousal);
    gl.uniform1i(L.uRenderMode, state.renderMode === 'clay' ? 1 : 0);
    gl.uniform1i(L.uPhototype, state.phototype);
    gl.uniform1f(L.uCutaway, state.cutaway);
    gl.uniform1i(L.uCutawayMode, this._cutawayModeInt(state.cutawayMode));
    gl.uniform3fv(L.uCutCenter, this.cutCenter);
    gl.uniform3fv(L.uCutRadii, this.cutRadii);
    gl.uniform1i(L.uSelectedStructure, state.selectedStructure || 0);
    gl.uniform1i(L.uHoveredStructure, this.hoveredStructure || 0);
    gl.uniform1i(L.uHighlightOrigin, state.highlightOrigin || 0);

    // Separate meshes into opaque vs translucent for clean depth-sorted dissection
    const opaqueMeshes = [];
    const translucentMeshes = [];

    for (const gpu of this.gpuMeshes) {
      if (!gpu.visible) continue;
      let alpha = 1.0;
      if (gpu.fadeMode === 'superficial') {
        alpha = state.opacity;
      } else if (gpu.fadeMode === 'soft') {
        alpha = 0.42 + 0.58 * state.opacity;
      }
      if (alpha < 0.03) continue;
      if (alpha >= 0.99) {
        opaqueMeshes.push({ gpu, alpha: 1.0 });
      } else {
        translucentMeshes.push({ gpu, alpha });
      }
    }

    // Pass 1: Opaque geometry (internal gonads, erectile bodies, and solid exterior when opacity=1)
    gl.enable(gl.DEPTH_TEST);
    gl.depthMask(true);
    gl.disable(gl.BLEND);
    gl.disable(gl.CULL_FACE);
    gl.uniform1f(L.uIsBackfacePass, 0.0);

    for (const { gpu, alpha } of opaqueMeshes) {
      gl.uniform1f(L.uAlpha, alpha);
      gl.uniform1i(L.uCuttable, gpu.cuttable);
      gl.bindVertexArray(gpu.vao);
      gl.drawElements(gl.TRIANGLES, gpu.indexCount, gpu.indexType, 0);
    }

    // Pass 2: Translucent superficial shell (back-face pass then front-face pass for crisp glass-skin depth)
    if (translucentMeshes.length > 0) {
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.depthMask(false);
      gl.enable(gl.CULL_FACE);

      // 2a. Back faces first
      gl.cullFace(gl.FRONT);
      gl.uniform1f(L.uIsBackfacePass, 1.0);
      for (const { gpu, alpha } of translucentMeshes) {
        gl.uniform1f(L.uAlpha, alpha);
        gl.uniform1i(L.uCuttable, gpu.cuttable);
        gl.bindVertexArray(gpu.vao);
        gl.drawElements(gl.TRIANGLES, gpu.indexCount, gpu.indexType, 0);
      }

      // 2b. Front faces second
      gl.cullFace(gl.BACK);
      gl.uniform1f(L.uIsBackfacePass, 0.0);
      for (const { gpu, alpha } of translucentMeshes) {
        gl.uniform1f(L.uAlpha, alpha);
        gl.uniform1i(L.uCuttable, gpu.cuttable);
        gl.bindVertexArray(gpu.vao);
        gl.drawElements(gl.TRIANGLES, gpu.indexCount, gpu.indexType, 0);
      }

      gl.disable(gl.CULL_FACE);
      gl.depthMask(true);
      gl.disable(gl.BLEND);
    }

    gl.bindVertexArray(null);
  }

  _setupPointerControls() {
    let dragging = false;
    let panning = false;
    let moved = false;
    let startX = 0;
    let startY = 0;
    let lastX = 0;
    let lastY = 0;
    const pointers = new Map();
    let lastPinchDist = 0;

    this.canvas.addEventListener('contextmenu', (e) => e.preventDefault());

    this.canvas.addEventListener('pointerdown', (e) => {
      this.canvas.setPointerCapture(e.pointerId);
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pointers.size === 1) {
        dragging = true;
        panning = e.button === 2 || e.shiftKey;
        moved = false;
        startX = lastX = e.clientX;
        startY = lastY = e.clientY;
      } else if (pointers.size === 2) {
        const pts = [...pointers.values()];
        lastPinchDist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      }
    });

    this.canvas.addEventListener('pointermove', (e) => {
      if (pointers.has(e.pointerId)) {
        pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      }

      if (pointers.size === 2) {
        const pts = [...pointers.values()];
        const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
        if (lastPinchDist > 0) {
          const delta = (lastPinchDist - dist) * 0.04;
          this.camera.goalDist = clamp(this.camera.goalDist + delta, 8.0, 32.0);
        }
        lastPinchDist = dist;
        moved = true;
        return;
      }

      if (dragging) {
        const dx = e.clientX - lastX;
        const dy = e.clientY - lastY;
        lastX = e.clientX;
        lastY = e.clientY;
        if (Math.hypot(e.clientX - startX, e.clientY - startY) > 4) {
          moved = true;
        }
        if (panning) {
          const scale = this.camera.goalDist * 0.0014;
          const cy = Math.cos(this.camera.yaw);
          const sy = Math.sin(this.camera.yaw);
          this.camera.goalTarget[0] = clamp(this.camera.goalTarget[0] - dx * scale * cy, -5, 5);
          this.camera.goalTarget[2] = clamp(this.camera.goalTarget[2] + dx * scale * sy, -4, 5);
          this.camera.goalTarget[1] = clamp(this.camera.goalTarget[1] + dy * scale, -6, 4);
        } else {
          this.camera.goalYaw -= dx * 0.0072;
          this.camera.goalPitch = clamp(this.camera.goalPitch + dy * 0.0068, -1.32, 1.18);
        }
      } else {
        // Throttled hover picking
        const now = performance.now();
        if (now - this.lastPickTime > 65 && this.callbacks.getState) {
          this.lastPickTime = now;
          const id = this.pickAtClientPos(e.clientX, e.clientY, this.callbacks.getState());
          this.hoveredStructure = id;
          if (this.callbacks.onHover) {
            this.callbacks.onHover(id, e.clientX, e.clientY);
          }
        }
      }
    });

    const endPointer = (e) => {
      if (pointers.has(e.pointerId)) pointers.delete(e.pointerId);
      if (dragging && !moved && this.callbacks.getState && this.callbacks.onPick) {
        const id = this.pickAtClientPos(e.clientX, e.clientY, this.callbacks.getState());
        if (id > 0) {
          this.callbacks.onPick(id);
        }
      }
      if (pointers.size === 0) {
        dragging = false;
        panning = false;
      }
    };

    this.canvas.addEventListener('pointerup', endPointer);
    this.canvas.addEventListener('pointercancel', endPointer);
    this.canvas.addEventListener('pointerleave', () => {
      this.hoveredStructure = 0;
      if (this.callbacks.onHover) this.callbacks.onHover(0, 0, 0);
    });

    this.canvas.addEventListener('wheel', (e) => {
      e.preventDefault();
      const factor = Math.sign(e.deltaY) * Math.min(Math.abs(e.deltaY), 120) * 0.015;
      this.camera.goalDist = clamp(this.camera.goalDist + factor, 8.0, 32.0);
    }, { passive: false });
  }

  _setupKeyboardControls() {
    this.canvas.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') { this.camera.goalYaw -= 0.14; e.preventDefault(); }
      else if (e.key === 'ArrowRight') { this.camera.goalYaw += 0.14; e.preventDefault(); }
      else if (e.key === 'ArrowUp') { this.camera.goalPitch = clamp(this.camera.goalPitch + 0.12, -1.32, 1.18); e.preventDefault(); }
      else if (e.key === 'ArrowDown') { this.camera.goalPitch = clamp(this.camera.goalPitch - 0.12, -1.32, 1.18); e.preventDefault(); }
      else if (e.key === '+' || e.key === '=') { this.camera.goalDist = clamp(this.camera.goalDist - 1.2, 8.0, 32.0); e.preventDefault(); }
      else if (e.key === '-') { this.camera.goalDist = clamp(this.camera.goalDist + 1.2, 8.0, 32.0); e.preventDefault(); }
    });
  }
}
