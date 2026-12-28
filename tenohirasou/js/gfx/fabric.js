// Fabric: one clay material that colours a whole dressed figure.
// Every vertex carries `pal` (layer * SLOTS + slot). Layer 0 is the skin, each worn item gets
// its own layer; slot 0 of a layer is the cloth (it can carry a printed pattern), slots 1-2 are
// the item's second and accent colours, 3-5 are fixed trims (light, dark, metal).
// `pmap` (centre x, centre z, repeats around, rows per unit) lets the pattern wrap each piece.
import * as THREE from '../three.js';
import { clayPatch } from './clay.js';

export const SLOTS = 6;
export const LAYERS = 14;
export const PATTERN_IDS = ['solid', 'border', 'stripe', 'gingham', 'tartan', 'dot', 'flower', 'star', 'heart', 'camo', 'argyle', 'ichimatsu', 'leopard'];

const FRAG_HEAD = `
varying float vPal;
varying vec4 vPmap;
varying vec3 vObjN;
uniform vec3 uPal[${SLOTS * LAYERS}];
uniform vec2 uLay[${LAYERS}];
float fabAA(float e, float x){ float w = clamp(fwidth(x) * 0.75, 0.0005, 0.2); return smoothstep(e - w, e + w, x); }
float fabStar(vec2 p){
  float a = atan(p.x, p.y), r = length(p);
  float k = abs(fract(a / 1.2566371 + 0.5) - 0.5) * 2.0;
  return r - mix(0.34, 0.15, k);
}
float fabHeart(vec2 p){
  p.y += 0.06; p.x = abs(p.x);
  float d = length(p - vec2(0.12, 0.1)) - 0.16;
  float t = max(abs(p.x + p.y * 0.0) + (-p.y) * 1.0 - 0.27, p.y - 0.1);
  return min(d, t * 0.7);
}
vec3 fabricColor(vec3 pos, vec3 nrm, int idx, int layer) {
  vec3 base = uPal[idx];
  int pat = int(uLay[layer].x + 0.5);
  if (idx != layer * ${SLOTS} || pat == 0) return base;
  vec3 c1 = uPal[layer * ${SLOTS} + 1], c2 = uPal[layer * ${SLOTS} + 2];
  vec2 q = pos.xz - vPmap.xy;
  float sc = abs(vPmap.w);
  vec2 uv = (vPmap.w < 0.0 && nrm.y > 0.8) ? q * sc : vec2(atan(q.x, q.y) / 6.2831853 * vPmap.z, pos.y * sc);
  float m1 = 0.0, m2 = 0.0;
  if (pat == 1) { m1 = fabAA(0.5, abs(fract(uv.y * 0.75) - 0.5) * 2.0); }
  else if (pat == 2) { m1 = fabAA(0.62, abs(fract(uv.x) - 0.5) * 2.0); }
  else if (pat == 3) { m1 = (fabAA(0.5, abs(fract(uv.x) - 0.5) * 2.0) + fabAA(0.5, abs(fract(uv.y) - 0.5) * 2.0)) * 0.5; }
  else if (pat == 4) {
    vec2 t = uv * 0.5;
    m1 = (fabAA(0.5, abs(fract(t.x) - 0.5) * 2.0) + fabAA(0.5, abs(fract(t.y) - 0.5) * 2.0)) * 0.42;
    m2 = max(fabAA(0.86, abs(fract(t.x + 0.25) - 0.5) * 2.0), fabAA(0.86, abs(fract(t.y + 0.25) - 0.5) * 2.0));
  }
  else if (pat >= 5 && pat <= 8) {
    vec2 g = uv * (pat == 5 ? 1.0 : 0.5);
    g.x += floor(g.y) * 0.5;
    vec2 c = fract(g) - 0.5;
    if (pat == 5) m1 = 1.0 - fabAA(0.27, length(c));
    else if (pat == 6) {
      float a = atan(c.y, c.x), r = length(c);
      m1 = 1.0 - fabAA(0.0, r - (0.25 + 0.11 * cos(a * 5.0)));
      m2 = 1.0 - fabAA(0.1, r);
    }
    else if (pat == 7) m1 = 1.0 - fabAA(0.0, fabStar(c));
    else m1 = 1.0 - fabAA(0.0, fabHeart(c));
  }
  else if (pat == 9) {
    float n1 = clayNoise(pos * 15.0 + 3.1), n2 = clayNoise(pos * 21.0 - 7.7);
    m1 = fabAA(0.52, n1); m2 = fabAA(0.6, n2);
  }
  else if (pat == 10) {
    vec2 d = vec2(uv.x * 0.5 + uv.y * 0.36, uv.x * 0.5 - uv.y * 0.36);
    m1 = mod(floor(d.x) + floor(d.y), 2.0);
    float l = min(abs(fract(d.x + 0.5) - 0.5), abs(fract(d.y + 0.5) - 0.5));
    m2 = 1.0 - fabAA(0.045, l);
  }
  else if (pat == 11) { vec2 t = uv * 0.5; m1 = mod(floor(t.x) + floor(t.y), 2.0); }
  else if (pat == 12) {
    vec2 g = uv; g.x += floor(g.y) * 0.5;
    vec2 id = floor(g), c = fract(g) - 0.5;
    vec2 j = vec2(fract(sin(dot(id, vec2(12.9898, 78.233))) * 43758.5453), fract(sin(dot(id, vec2(39.346, 11.135))) * 24634.6345)) - 0.5;
    c -= j * 0.3;
    float a = atan(c.y, c.x);
    float r = length(c) * (1.0 + 0.28 * sin(a * 3.0 + j.x * 20.0));
    m1 = 1.0 - fabAA(0.14, r);
    m2 = (1.0 - fabAA(0.3, r)) * (1.0 - m1) * smoothstep(-0.75, -0.55, sin(a * 2.0 + j.y * 30.0));
  }
  return mix(mix(base, c1, m1), c2, m2);
}`;

export function fabricMaterial({ detail = true } = {}) {
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.88, metalness: 0, side: THREE.DoubleSide });
  const u = {
    uPal: { value: new Float32Array(SLOTS * LAYERS * 3).fill(1) },
    uLay: { value: new Float32Array(LAYERS * 2) },
  };
  for (let i = 0; i < LAYERS; i++) u.uLay.value[i * 2 + 1] = 0.88;
  m.userData.u = u;
  m.onBeforeCompile = (shader) => {
    clayPatch(shader, detail ? 0.0035 : 0, 26, detail ? 0.07 : 0);
    shader.uniforms.uPal = u.uPal;
    shader.uniforms.uLay = u.uLay;
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float pal;\nattribute vec4 pmap;\nvarying float vPal;\nvarying vec4 vPmap;\nvarying vec3 vObjN;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvPal = pal; vPmap = pmap; vObjN = normal;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <color_fragment>', `#include <color_fragment>
int fabIdx = int(vPal + 0.5);
int fabLayer = fabIdx / ${SLOTS};
diffuseColor.rgb = fabricColor(vClayPos, vObjN, fabIdx, fabLayer);`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = uLay[fabLayer].y;');
    // the pattern code uses clayNoise (declared by the clay patch), so it goes right before main()
    const at = shader.fragmentShader.indexOf('void main()');
    shader.fragmentShader = shader.fragmentShader.slice(0, at) + FRAG_HEAD + '\n' + shader.fragmentShader.slice(at);
  };
  m.customProgramCacheKey = () => `fabric-v2:${detail ? 1 : 0}`;
  return m;
}

const _c = new THREE.Color();
// colours: array of up to SLOTS hex strings for one layer
export function setLayer(mat, layer, colors, pattern = 0, rough = 0.88) {
  const u = mat.userData.u;
  for (let s = 0; s < SLOTS; s++) {
    _c.set(colors[s] || colors[0] || '#ffffff');
    u.uPal.value.set([_c.r, _c.g, _c.b], (layer * SLOTS + s) * 3);
  }
  u.uLay.value[layer * 2] = pattern;
  u.uLay.value[layer * 2 + 1] = rough;
}
