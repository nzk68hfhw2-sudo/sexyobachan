// Clay look: matte material with procedural fingerprint-like grain (no textures needed).
import * as THREE from '../three.js';

const CLAY_KEY = 'clay-v1';

export function clayPatch(shader, amp, freq, mottle) {
  shader.uniforms.uClayAmp = { value: amp };
  shader.uniforms.uClayFreq = { value: freq };
  shader.uniforms.uClayMottle = { value: mottle };
  shader.vertexShader = shader.vertexShader
    .replace('#include <common>', '#include <common>\nvarying vec3 vClayPos;')
    .replace('#include <begin_vertex>', '#include <begin_vertex>\nvClayPos = transformed;');
  shader.fragmentShader = shader.fragmentShader
    .replace('#include <common>', `#include <common>
varying vec3 vClayPos;
uniform float uClayAmp;
uniform float uClayFreq;
uniform float uClayMottle;
float clayHash(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float clayNoise(vec3 x){
  vec3 i = floor(x); vec3 f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(clayHash(i), clayHash(i + vec3(1,0,0)), f.x), mix(clayHash(i + vec3(0,1,0)), clayHash(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(clayHash(i + vec3(0,0,1)), clayHash(i + vec3(1,0,1)), f.x), mix(clayHash(i + vec3(0,1,1)), clayHash(i + vec3(1,1,1)), f.x), f.y), f.z);
}`)
    .replace('#include <color_fragment>', `#include <color_fragment>
float clayH = clayNoise(vClayPos * uClayFreq) * 0.65 + clayNoise(vClayPos * uClayFreq * 2.9) * 0.35;
diffuseColor.rgb *= 1.0 - uClayMottle * 0.5 + uClayMottle * clayH;`)
    .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
{
  vec3 cdx = dFdx(-vViewPosition), cdy = dFdy(-vViewPosition);
  vec2 cdH = vec2(dFdx(clayH), dFdy(clayH)) * uClayAmp;
  vec3 cR1 = cross(cdy, normal), cR2 = cross(normal, cdx);
  float cDet = dot(cdx, cR1);
  vec3 cGrad = sign(cDet) * (cdH.x * cR1 + cdH.y * cR2);
  normal = normalize(abs(cDet) * normal - cGrad);
}`);
}

// opts: rough, detail (grain on/off), amp, freq, mottle, map, side, transparent, opacity
export function clayMaterial(color, opts = {}) {
  const m = new THREE.MeshStandardMaterial({
    color: new THREE.Color(color),
    roughness: opts.rough ?? 0.88,
    metalness: 0,
    side: opts.side ?? THREE.FrontSide,
  });
  if (opts.map) m.map = opts.map;
  if (opts.transparent) { m.transparent = true; m.opacity = opts.opacity ?? 1; m.depthWrite = false; }
  if (opts.detail !== false) {
    const amp = opts.amp ?? 0.0035, freq = opts.freq ?? 26, mottle = opts.mottle ?? 0.07;
    m.onBeforeCompile = (shader) => clayPatch(shader, amp, freq, mottle);
    m.customProgramCacheKey = () => `${CLAY_KEY}:${amp}:${freq}:${mottle}`;
  }
  return m;
}

export function setColor(mat, hex) { mat.color.set(hex); }

// Small soft radial texture used for blob shadows under characters / props.
let _shadowTex = null;
export function blobShadowTexture() {
  if (_shadowTex) return _shadowTex;
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const x = c.getContext('2d');
  const g = x.createRadialGradient(32, 32, 2, 32, 32, 31);
  g.addColorStop(0, 'rgba(60,35,20,0.55)');
  g.addColorStop(0.6, 'rgba(60,35,20,0.22)');
  g.addColorStop(1, 'rgba(60,35,20,0)');
  x.fillStyle = g; x.fillRect(0, 0, 64, 64);
  _shadowTex = new THREE.CanvasTexture(c);
  _shadowTex.colorSpace = THREE.SRGBColorSpace;
  return _shadowTex;
}
