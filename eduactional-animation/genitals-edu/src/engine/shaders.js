// WebGL2 GLSL ES 3.00 Shaders — Museum-Grade Realistic Tissue & Embryology Clay Pipeline
// Uses `flat` integer varyings for originId/structureId/tissueKind (zero boundary interpolation artifacts!)

export const MAIN_VERTEX_SHADER = `#version 300 es
precision highp float;

layout(location = 0) in vec3 aPosition;
layout(location = 1) in vec3 aNormal;
layout(location = 2) in vec2 aUv;
layout(location = 3) in vec4 aTissue; // x: thickness, y: mucosa, z: rugae, w: vascular
layout(location = 4) in vec4 aMeta;   // x: tissueKind, y: originId, z: structureId, w: pigmentAo

uniform mat4 uViewProj;
uniform float uTime;
uniform float uArousal;

out vec3 vWorldPos;
out vec3 vNormal;
out vec2 vUv;
out vec4 vTissue;
out float vPigAo;
flat out int vKind;
flat out int vOriginId;
flat out int vStructId;

void main() {
  float pulseRate = mix(1.05, 1.55, uArousal) * 6.2831853;
  float pulseWave = pow(max(0.0, sin(uTime * pulseRate)), 4.0);
  float pulseAmp = aTissue.w * uArousal * 0.015 * pulseWave;
  vec3 pos = aPosition + normalize(aNormal) * pulseAmp;

  vWorldPos = pos;
  vNormal = normalize(aNormal);
  vUv = aUv;
  vTissue = aTissue;
  vPigAo = aMeta.w;
  vKind = int(floor(aMeta.x + 0.5));
  vOriginId = int(floor(aMeta.y + 0.5));
  vStructId = int(floor(aMeta.z + 0.5));

  gl_Position = uViewProj * vec4(pos, 1.0);
}
`;

export const MAIN_FRAGMENT_SHADER = `#version 300 es
precision highp float;

in vec3 vWorldPos;
in vec3 vNormal;
in vec2 vUv;
in vec4 vTissue;
in float vPigAo;
flat in int vKind;
flat in int vOriginId;
flat in int vStructId;

uniform vec3 uCameraPos;
uniform float uTime;
uniform float uSexMorph;
uniform float uStage;
uniform float uArousal;
uniform int uRenderMode;
uniform int uPhototype;
uniform float uAlpha;
uniform int uCuttable;
uniform float uCutaway;
uniform int uCutawayMode;
uniform vec3 uCutCenter;
uniform vec3 uCutRadii;
uniform int uSelectedStructure;
uniform int uHoveredStructure;
uniform int uHighlightOrigin;
uniform float uIsBackfacePass;

out vec4 fragColor;

float hash31(vec3 p) {
  p = fract(p * 0.1031);
  p += dot(p, p.yzx + 33.33);
  return fract((p.x + p.y) * p.z);
}

float noise3D(vec3 x) {
  vec3 i = floor(x);
  vec3 f = fract(x);
  f = f * f * (3.0 - 2.0 * f);

  float n000 = hash31(i + vec3(0.0, 0.0, 0.0));
  float n100 = hash31(i + vec3(1.0, 0.0, 0.0));
  float n010 = hash31(i + vec3(0.0, 1.0, 0.0));
  float n110 = hash31(i + vec3(1.0, 1.0, 0.0));
  float n001 = hash31(i + vec3(0.0, 0.0, 1.0));
  float n101 = hash31(i + vec3(1.0, 0.0, 1.0));
  float n011 = hash31(i + vec3(0.0, 1.0, 1.0));
  float n111 = hash31(i + vec3(1.0, 1.0, 1.0));

  float nx00 = mix(n000, n100, f.x);
  float nx10 = mix(n010, n110, f.x);
  float nx01 = mix(n001, n101, f.x);
  float nx11 = mix(n011, n111, f.x);
  return mix(mix(nx00, nx10, f.y), mix(nx01, nx11, f.y), f.z);
}

float fbm3(vec3 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 3; i++) {
    v += a * noise3D(p);
    p = p * 2.05 + vec3(13.1, 7.7, 4.3);
    a *= 0.5;
  }
  return v;
}

vec3 perturbNormal(vec3 N, vec3 pos, float heightVal, float strength) {
  vec3 dPosX = dFdx(pos);
  vec3 dPosY = dFdy(pos);
  float dHdx = dFdx(heightVal);
  float dHdy = dFdy(heightVal);
  vec3 r1 = cross(dPosY, N);
  vec3 r2 = cross(N, dPosX);
  float det = dot(dPosX, r1);
  if (abs(det) < 1e-7) return N;
  vec3 surfGrad = sign(det) * (dHdx * r1 + dHdy * r2);
  return normalize(abs(det) * N - strength * surfGrad);
}

float D_GGX(float NdotH, float rough) {
  float a = rough * rough;
  float a2 = a * a;
  float d = (NdotH * NdotH) * (a2 - 1.0) + 1.0;
  return a2 / (3.14159265 * d * d + 1e-5);
}

float G_SchlickGGX(float NdotV, float NdotL, float rough) {
  float k = (rough + 1.0);
  k = (k * k) * 0.125;
  return (NdotV / (NdotV * (1.0 - k) + k)) * (NdotL / (NdotL * (1.0 - k) + k));
}

float F_Schlick(float cosTheta, float F0) {
  return F0 + (1.0 - F0) * pow(clamp(1.0 - cosTheta, 0.0, 1.0), 5.0);
}

vec3 clayColorForOrigin(int oid) {
  if (oid == 1) return vec3(0.84, 0.50, 0.22); // Genital Tubercle (Terracotta-Amber)
  if (oid == 2) return vec3(0.82, 0.30, 0.44); // Urogenital Folds (Rose-Coral)
  if (oid == 3) return vec3(0.20, 0.54, 0.69); // Labioscrotal Swellings (Cerulean)
  if (oid == 4) return vec3(0.50, 0.34, 0.76); // Urogenital Sinus (Royal Violet)
  if (oid == 5) return vec3(0.24, 0.62, 0.44); // Gonads & Gubernaculum (Emerald)
  return vec3(0.50, 0.49, 0.47);               // Neutral Warm Alabaster Pelvic Frame
}

float evalCutawaySDF(vec3 p) {
  if (uCutaway <= 0.005 || uCuttable == 0) return 1.0;

  if (uCutawayMode == 0) {
    if (uCuttable == 1) {
      vec3 q = (p - uCutCenter) / max(uCutRadii, vec3(0.1));
      float d = length(q) - (0.30 + uCutaway * 1.15);
      float frontKeep = smoothstep(-0.25, 0.22, q.z);
      return mix(1.0, d, frontKeep);
    }
    return 1.0;
  } else if (uCutawayMode == 1) {
    float planeX = mix(5.5, -0.04, uCutaway);
    return planeX - p.x;
  } else {
    vec3 center = vec3(0.0, -0.8, 3.0);
    vec3 radii = vec3(4.8, 6.2, 4.6);
    vec3 q = (p - center) / radii;
    float d = length(q) - (0.35 + uCutaway * 1.25);
    float frontMask = smoothstep(-0.45, 0.15, q.z);
    return mix(1.0, d, frontMask);
  }
}

vec3 acesToneMap(vec3 x) {
  const float a = 2.51;
  const float b = 0.03;
  const float c = 2.43;
  const float d = 0.59;
  const float e = 0.14;
  return clamp((x * (a * x + b)) / (x * (c * x + d) + e), 0.0, 1.0);
}

void main() {
  float cutSdf = evalCutawaySDF(vWorldPos);
  if (cutSdf < 0.0) discard;
  float cutRim = (uCutaway > 0.005 && uCuttable > 0) ? (1.0 - smoothstep(0.0, 0.10, cutSdf)) : 0.0;

  vec3 N = normalize(vNormal);
  if (!gl_FrontFacing) N = -N;
  vec3 V = normalize(uCameraPos - vWorldPos);

  float thickness = clamp(vTissue.x, 0.04, 1.0);
  float mucosa = clamp(vTissue.y, 0.0, 1.0);
  float rugaeW = clamp(vTissue.z, 0.0, 1.0);
  float vascW = clamp(vTissue.w, 0.0, 1.0);

  int kind = vKind;
  int originId = vOriginId;
  int structId = vStructId;
  float pigAo = vPigAo;

  // Silky fine epidermal micro-grain & capillary skin variation
  float grainFine = noise3D(vWorldPos * 30.0);
  float grainPore = noise3D(vWorldPos * 62.0);
  float mottle = fbm3(vWorldPos * 1.85);
  float microMottle = fbm3(vWorldPos * 5.0);

  // Authentic Dual-Zone Scrotal Dermal Micro-Texture:
  // 1) Upper pendulous neck (vUv.y < 0.52): vertical gravity-tension pleats streaming down from penoscrotal web
  // 2) Lower testis-weighted domes (vUv.y >= 0.45): fine, shallow, organically branching transverse skin rugae stretched over the testes!
  float dartosTight = 1.0 + uArousal * 0.35;
  float warp = fbm3(vWorldPos * 2.1 + vec3(0.0, 2.3, 1.1)) * 3.4;

  float neckZone = (1.0 - smoothstep(0.32, 0.64, vUv.y));
  float testisZone = smoothstep(0.38, 0.68, vUv.y);

  // Subtle vertical suspension skin pleats along upper stalk
  float vertPleat = sin(vUv.x * 44.0 + warp * 0.85) * 0.65 + sin(vUv.x * 86.0 - warp * 0.5) * 0.35;
  float vertHeight = (vertPleat * 0.5 + 0.5) * neckZone;

  // Fine stretched transverse micro-rugae over heavy lower testis lobes (realistic fine wrinkles, NOT chunky dark stripes!)
  float r1 = sin(vUv.y * 86.0 * dartosTight + warp * 1.15 + cos(vUv.x * 14.0) * 0.9);
  float r2 = sin(vUv.y * 158.0 * dartosTight - warp * 0.85);
  float r3 = sin(vUv.x * 36.0 + vUv.y * 28.0 + warp) * 0.25;
  float fineRugae = clamp(0.56 * r1 + 0.30 * r2 + r3, -1.0, 1.0);
  float transHeight = pow(fineRugae * 0.5 + 0.5, 1.15) * (0.28 + 0.72 * testisZone);

  float rugaeHeight = clamp(vertHeight * 0.55 + transHeight * 0.85, 0.0, 1.0) * rugaeW;

  float microRelief = (grainFine * 0.55 + grainPore * 0.45);
  float microStrength = (kind == 0) ? 0.008 : (kind == 1 ? 0.0038 : 0.0055);
  float bumpHeight = microRelief * microStrength + rugaeHeight * (0.095 + 0.055 * uArousal);
  if (uRenderMode == 1) {
    bumpHeight = microRelief * 0.0025 + rugaeHeight * 0.05;
  }
  N = perturbNormal(N, vWorldPos, bumpHeight, 1.0);

  float creaseAo = clamp(1.0 + min(0.0, pigAo) * 0.85, 0.28, 1.0);
  // Subtle natural dermal crease shading (no exaggerated dark zebra stripes!)
  float rugaeAo = 1.0 - rugaeW * (1.0 - rugaeHeight) * (0.14 + 0.10 * uArousal);
  float ao = creaseAo * rugaeAo;

  // Authentic living human dermal & muted rose-mauve mucosal phototype palettes
  vec3 skinBase, skinHyper, mucosaBase, glansBase;
  if (uPhototype == 0) {
    skinBase   = vec3(0.55, 0.31, 0.23);
    skinHyper  = vec3(0.32, 0.16, 0.12);
    mucosaBase = vec3(0.50, 0.20, 0.21);
    glansBase  = vec3(0.41, 0.18, 0.20);
  } else if (uPhototype == 1) {
    skinBase   = vec3(0.38, 0.21, 0.14);
    skinHyper  = vec3(0.21, 0.105, 0.075);
    mucosaBase = vec3(0.42, 0.15, 0.17);
    glansBase  = vec3(0.31, 0.12, 0.145);
  } else {
    skinBase   = vec3(0.16, 0.085, 0.06);
    skinHyper  = vec3(0.09, 0.045, 0.035);
    mucosaBase = vec3(0.30, 0.11, 0.13);
    glansBase  = vec3(0.19, 0.078, 0.095);
  }

  float fetalRosy = 1.0 - smoothstep(0.0, 0.62, uStage);
  skinBase = mix(skinBase, vec3(0.62, 0.33, 0.30), fetalRosy * 0.58);

  vec3 albedo = skinBase;
  float rough = 0.54;
  float sssAmount = 0.78;
  float wetClearcoat = 0.0;

  if (uRenderMode == 1) {
    albedo = clayColorForOrigin(originId) * (0.93 + 0.14 * mottle);
    rough = 0.76;
    sssAmount = 0.14;
    wetClearcoat = 0.0;
  } else {
    float hyperPigment = clamp(max(0.0, pigAo), 0.0, 1.0) * (0.35 + 0.65 * smoothstep(0.58, 1.0, uStage));
    if (kind == 0) {
      albedo = mix(skinBase, skinHyper, clamp(hyperPigment * 0.86 + rugaeW * 0.38, 0.0, 0.92));
      vec3 toneVar = mix(vec3(0.93, 0.89, 0.88), vec3(1.06, 1.01, 0.99), mottle * 0.65 + microMottle * 0.35);
      albedo *= toneVar;
      albedo *= (0.94 + 0.12 * rugaeHeight);
      rough = mix(0.56, 0.42, mucosa * 0.45 + rugaeHeight * 0.16 + uArousal * 0.12 * vascW);
      sssAmount = mix(0.76, 0.96, 1.0 - thickness);
      wetClearcoat = mucosa * (0.42 + 0.48 * uArousal);
    } else if (kind == 1) {
      albedo = mix(mucosaBase, glansBase, uSexMorph * 0.68);
      albedo = mix(albedo, skinHyper * 0.92, hyperPigment * 0.45);
      albedo *= (0.94 + 0.12 * mottle);
      rough = mix(0.35, 0.19, mucosa * (0.55 + 0.45 * uArousal));
      sssAmount = 0.98;
      wetClearcoat = clamp(mucosa * (0.74 + 0.44 * uArousal), 0.0, 1.0);
    } else if (kind == 2) {
      vec3 tunicaCol = vec3(0.48, 0.26, 0.30);
      vec3 engorgedCol = vec3(0.34, 0.04, 0.09);
      albedo = mix(tunicaCol, engorgedCol, 0.38 + 0.60 * uArousal) * (0.92 + 0.16 * mottle);
      rough = mix(0.36, 0.20, uArousal);
      sssAmount = 0.72;
      wetClearcoat = 0.42 + 0.38 * uArousal;
    } else if (kind == 3) {
      vec3 ovaryCol = vec3(0.68, 0.56, 0.49);
      vec3 testisCol = vec3(0.68, 0.71, 0.76);
      albedo = mix(ovaryCol, testisCol, smoothstep(0.25, 0.75, uSexMorph));
      float vessel = smoothstep(0.58, 0.74, abs(microMottle - 0.5) * 2.0);
      albedo = mix(albedo, vec3(0.55, 0.22, 0.26), vessel * 0.28);
      rough = 0.24;
      sssAmount = 0.52;
      wetClearcoat = 0.68;
    } else if (kind == 4) {
      albedo = vec3(0.58, 0.40, 0.33) * (0.92 + 0.16 * mottle);
      rough = 0.40;
      sssAmount = 0.50;
      wetClearcoat = 0.34;
    } else if (kind == 5) {
      albedo = mix(vec3(0.14, 0.20, 0.46), vec3(0.22, 0.10, 0.36), uArousal * 0.55);
      rough = 0.22;
      sssAmount = 0.36;
      wetClearcoat = 0.62;
    } else if (kind == 6) {
      albedo = vec3(0.65, 0.60, 0.51) * (0.94 + 0.12 * mottle);
      rough = 0.66;
      sssAmount = 0.10;
      wetClearcoat = 0.0;
    } else {
      albedo = vec3(0.64, 0.23, 0.28);
      rough = 0.20;
      sssAmount = 0.78;
      wetClearcoat = 0.78;
    }

    float blush = vascW * uArousal;
    vec3 blushColor = mix(vec3(0.50, 0.075, 0.12), vec3(0.35, 0.04, 0.12), mucosa);
    albedo = mix(albedo, blushColor, blush * (kind == 1 ? 0.56 : 0.34));
  }

  if (cutRim > 0.01) {
    vec3 cutEdgeCol = uRenderMode == 1 ? vec3(0.86, 0.84, 0.79) : vec3(0.70, 0.44, 0.38);
    albedo = mix(albedo, cutEdgeCol, cutRim * 0.85);
    rough = mix(rough, 0.32, cutRim);
  }

  // Sculptural 3-Point Medical Studio Lighting
  vec3 L_key  = normalize(vec3(0.55, 0.62, 0.56));
  vec3 C_key  = vec3(1.12, 1.04, 0.98);

  vec3 L_fill = normalize(vec3(-0.78, 0.18, 0.54));
  vec3 C_fill = vec3(0.28, 0.33, 0.42);

  vec3 L_rim  = normalize(vec3(-0.28, 0.44, -0.85));
  vec3 C_rim  = vec3(0.82, 0.68, 0.64);

  vec3 L_low  = normalize(vec3(0.05, -0.88, 0.46));
  vec3 C_low  = vec3(0.16, 0.11, 0.11);

  float NdotV = max(dot(N, V), 0.001);
  vec3 wrapVec = mix(vec3(0.14, 0.10, 0.09), vec3(0.56, 0.22, 0.09), sssAmount);
  vec3 hemoTint = mix(vec3(0.92, 0.16, 0.11), vec3(0.88, 0.07, 0.11), uArousal);

  vec3 diffuseTotal = vec3(0.0);
  vec3 specTotal = vec3(0.0);

  // Key
  {
    float ndl = dot(N, L_key);
    vec3 wrapDiff = clamp((vec3(ndl) + wrapVec) / (vec3(1.0) + wrapVec), 0.0, 1.0);
    float terminator = smoothstep(-0.32, 0.14, ndl) * (1.0 - smoothstep(0.10, 0.52, ndl));
    vec3 sssGlow = hemoTint * terminator * sssAmount * (0.30 + 0.20 * uArousal);
    diffuseTotal += (albedo * wrapDiff + sssGlow * (0.25 + 0.75 * albedo)) * C_key;

    float ndlPos = max(ndl, 0.0);
    if (ndlPos > 0.0) {
      vec3 H = normalize(L_key + V);
      float ndh = max(dot(N, H), 0.0);
      float hdv = max(dot(H, V), 0.0);
      float D = D_GGX(ndh, rough);
      float G = G_SchlickGGX(NdotV, ndlPos, rough);
      float F = F_Schlick(hdv, 0.028);
      specTotal += (D * G * F / (4.0 * NdotV * ndlPos + 0.001)) * ndlPos * C_key * 0.62;

      if (wetClearcoat > 0.01) {
        float coatRough = mix(0.19, 0.065, wetClearcoat);
        float Dc = D_GGX(ndh, coatRough);
        float Gc = G_SchlickGGX(NdotV, ndlPos, coatRough);
        float Fc = F_Schlick(hdv, 0.038);
        specTotal += (Dc * Gc * Fc / (4.0 * NdotV * ndlPos + 0.001)) * ndlPos * C_key * wetClearcoat * 1.15;
      }
    }
  }

  // Fill
  {
    float ndl = dot(N, L_fill);
    vec3 wrapDiff = clamp((vec3(ndl) + wrapVec * 0.8) / (vec3(1.0) + wrapVec * 0.8), 0.0, 1.0);
    diffuseTotal += albedo * wrapDiff * C_fill;

    float ndlPos = max(ndl, 0.0);
    if (ndlPos > 0.0 && wetClearcoat > 0.05) {
      vec3 H = normalize(L_fill + V);
      float ndh = max(dot(N, H), 0.0);
      float Dc = D_GGX(ndh, mix(0.22, 0.09, wetClearcoat));
      specTotal += Dc * 0.07 * ndlPos * C_fill * wetClearcoat;
    }
  }

  // Rim + Backlit Thin-Fold Translucency
  {
    float ndl = dot(N, L_rim);
    vec3 wrapDiff = clamp((vec3(ndl) + wrapVec) / (vec3(1.0) + wrapVec), 0.0, 1.0);
    diffuseTotal += albedo * wrapDiff * C_rim * 0.52;

    float fresnelRim = pow(1.0 - NdotV, 3.2);
    specTotal += vec3(0.95, 0.82, 0.78) * fresnelRim * (0.14 + 0.22 * wetClearcoat) * max(0.15, dot(N, L_rim) + 0.45);

    if (uRenderMode == 0 && sssAmount > 0.3) {
      float thinFactor = pow(1.0 - thickness, 1.45);
      vec3 transDirRim = normalize(L_rim + N * 0.32);
      vec3 transDirKey = normalize(L_key + N * 0.40);
      float backRim = pow(clamp(dot(V, -transDirRim), 0.0, 1.0), 2.1);
      float backKey = pow(clamp(dot(V, -transDirKey), 0.0, 1.0), 2.5);
      float grazingGlow = 0.28 * thinFactor * pow(1.0 - NdotV, 1.4);
      vec3 thinTrans = hemoTint * (backRim * 1.30 + backKey * 0.70 + grazingGlow) * thinFactor * (0.62 + 0.58 * uArousal);
      diffuseTotal += thinTrans;
    }
  }

  // Inferior bounce
  {
    float ndl = clamp((dot(N, L_low) + 0.40) / 1.40, 0.0, 1.0);
    diffuseTotal += albedo * ndl * C_low;
  }

  vec3 hemi = mix(vec3(0.04, 0.035, 0.05), vec3(0.11, 0.11, 0.14), N.y * 0.5 + 0.5);
  vec3 color = (diffuseTotal + albedo * hemi) * ao + specTotal * (0.45 + 0.55 * ao);

  if (uRenderMode == 0 && kind == 0 && vascW > 0.55 && uSexMorph > 0.5) {
    float veinMask = smoothstep(0.58, 0.92, vascW) * smoothstep(0.48, 0.72, noise3D(vWorldPos * 3.5));
    color = mix(color, color * vec3(0.82, 0.87, 1.08), veinMask * (0.14 + 0.22 * uArousal));
  }

  // Soft anatomical oval vignette on pelvic mount perimeter
  if (structId == 15 || structId == 16 || structId == 17) {
    float rimFade = smoothstep(0.72, 1.04, length(vec2(vWorldPos.x / 5.4, (vWorldPos.y + 0.3) / 5.7)));
    color *= (1.0 - rimFade * 0.55);
  }

  // Homology Origin Isolation Dimming
  if (uHighlightOrigin > 0 && originId != uHighlightOrigin) {
    float luma = dot(color, vec3(0.299, 0.587, 0.114));
    color = mix(vec3(luma * 0.36), color * 0.34, 0.22);
  }

  // Selection / Hover Clinical Fresnel Rim
  if (uSelectedStructure > 0 && structId == uSelectedStructure) {
    float selFresnel = pow(1.0 - NdotV, 2.1);
    float selPulse = 0.76 + 0.24 * sin(uTime * 3.4);
    color += vec3(0.20, 0.75, 0.98) * (0.12 + selFresnel * 0.55) * selPulse;
  } else if (uHoveredStructure > 0 && structId == uHoveredStructure) {
    float hovFresnel = pow(1.0 - NdotV, 2.3);
    color += vec3(0.96, 0.98, 1.0) * (0.05 + hovFresnel * 0.26);
  }

  color = acesToneMap(color * 1.12);
  color = pow(color, vec3(1.0 / 2.2));

  float outAlpha = uAlpha;
  if (uAlpha < 0.99) {
    float edgeBoost = pow(1.0 - NdotV, 2.2) * 0.32;
    outAlpha = clamp(uAlpha + edgeBoost, 0.0, 0.95);
    if (uIsBackfacePass > 0.5) outAlpha *= 0.48;
  }

  fragColor = vec4(color, outAlpha);
}
`;

export const PICK_VERTEX_SHADER = `#version 300 es
precision highp float;

layout(location = 0) in vec3 aPosition;
layout(location = 4) in vec4 aMeta;

uniform mat4 uViewProj;

out vec3 vWorldPos;
flat out int vStructId;

void main() {
  vWorldPos = aPosition;
  vStructId = int(floor(aMeta.z + 0.5));
  gl_Position = uViewProj * vec4(aPosition, 1.0);
}
`;

export const PICK_FRAGMENT_SHADER = `#version 300 es
precision highp float;

in vec3 vWorldPos;
flat in int vStructId;

uniform int uCuttable;
uniform float uCutaway;
uniform int uCutawayMode;
uniform vec3 uCutCenter;
uniform vec3 uCutRadii;

out vec4 fragColor;

float evalCutawaySDF(vec3 p) {
  if (uCutaway <= 0.005 || uCuttable == 0) return 1.0;
  if (uCutawayMode == 0) {
    if (uCuttable == 1) {
      vec3 q = (p - uCutCenter) / max(uCutRadii, vec3(0.1));
      float d = length(q) - (0.30 + uCutaway * 1.15);
      float frontKeep = smoothstep(-0.25, 0.22, q.z);
      return mix(1.0, d, frontKeep);
    }
    return 1.0;
  } else if (uCutawayMode == 1) {
    float planeX = mix(5.5, -0.04, uCutaway);
    return planeX - p.x;
  } else {
    vec3 center = vec3(0.0, -0.8, 3.0);
    vec3 radii = vec3(4.8, 6.2, 4.6);
    vec3 q = (p - center) / radii;
    float d = length(q) - (0.35 + uCutaway * 1.25);
    float frontMask = smoothstep(-0.45, 0.15, q.z);
    return mix(1.0, d, frontMask);
  }
}

void main() {
  if (evalCutawaySDF(vWorldPos) < 0.0) discard;
  float id = float(vStructId) / 255.0;
  fragColor = vec4(id, 0.0, 0.0, 1.0);
}
`;
