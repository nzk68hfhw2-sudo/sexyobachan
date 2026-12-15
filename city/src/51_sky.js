// =====================================================================
// WEATHER — clear / rain / fog. Rain wets the roads; on 高 and up the sky is reflected in glossy things.
// =====================================================================
import './50_gfx.js'; // load order: the previous file first
import * as THREE from 'three';
import { SUN_DIR, actx, camera, renderer, scene, sfxOut, state, sun, toast } from './main.js';
import { pickNow, world } from './10_destroy.js';
import { tod, todHud, wx } from './24_time.js';
import { gfx, onFrame, onLevel } from './50_gfx.js';
import { tr } from './i18n/i18n.ts';

const KIND = {
  clear: { sunK: 1, hemiK: 1, grey: 0, fog: 0.00085, rain: 0, label: () => '',
    say: () => [tr('天気：晴れてきました', 'Weather: the sky has cleared')] },
  rain: { sunK: 0.42, hemiK: 0.8, grey: 0.85, fog: 0.0017, rain: 1, label: () => tr('雨', 'Rain'),
    say: () => [tr('天気：雨が降ってきました', 'Weather: it has started to rain')] },
  fog: { sunK: 0.55, hemiK: 0.9, grey: 0.75, fog: 0.0052, rain: 0, label: () => tr('霧', 'Fog'),
    say: () => [tr('天気：霧が出てきました。遠くが見えにくくなります', 'Weather: fog is rolling in. It is hard to see far')] },
};
export const weather = { cur: 'clear', t: 95, rain: 0, wet: 0 }; // rain: how hard it falls now (0..1); wet: how wet the ground is (dries slowly)
export function setWeather(k, snap) {
  if (!KIND[k]) return;
  weather.cur = k; weather.t = 80 + Math.random() * 90;
  const K = KIND[k]; wx.label = K.label(); todHud();
  if (snap) { wx.sunK = K.sunK; wx.hemiK = K.hemiK; wx.grey = K.grey; wx.fog = K.fog; weather.rain = K.rain; weather.wet = K.rain; }
}

// ---- rain: streaks in a box that follows the camera. All motion is in the vertex shader (no per-frame JS work).
const BOX = 70, TALL = 46;
let rainMesh = null;
function buildRain(count) {
  if (rainMesh) { scene.remove(rainMesh); rainMesh.geometry.dispose(); rainMesh.material.dispose(); rainMesh = null; }
  let s = 4242; const rnd = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; // own numbers: the city's layout uses the seeded rand()
  const pos = new Float32Array(count * 6), end = new Float32Array(count * 2);
  for (let i = 0; i < count; i++) {
    const x = rnd() * BOX, y = rnd() * TALL, z = rnd() * BOX;
    pos.set([x, y, z, x, y, z], i * 6); end[i * 2] = 0; end[i * 2 + 1] = 1;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('end', new THREE.BufferAttribute(end, 1));
  const m = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, fog: false,
    uniforms: { uT: { value: 0 }, uCam: { value: new THREE.Vector3() }, uA: { value: 0 }, uCol: { value: new THREE.Color(0xbfd0e8) } },
    vertexShader: `uniform float uT; uniform vec3 uCam; attribute float end; varying float vA;
      void main(){ vec3 p = position; float sp = 26.0 + fract(p.x * 7.13) * 10.0;
        p.y = mod(p.y - uT * sp, ${TALL.toFixed(1)}); p.x += uT * 3.0; // a little wind
        p.xz = mod(p.xz - uCam.xz, ${BOX.toFixed(1)}) - ${(BOX / 2).toFixed(1)} + uCam.xz;
        p.y += uCam.y - 14.0; p.y += end * 0.9; p.x += end * 0.1;
        vA = 1.0 - end * 0.7; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0); }`,
    fragmentShader: 'uniform float uA; uniform vec3 uCol; varying float vA; void main(){ gl_FragColor = vec4(uCol, uA * vA); }',
  });
  rainMesh = new THREE.LineSegments(g, m); rainMesh.frustumCulled = false; rainMesh.visible = false; rainMesh.renderOrder = 5;
  scene.add(rainMesh);
}

// ---- reflections of the sky (高 and up): a small environment map made from the sky dome, refreshed when the sky changes
let pmrem = null, envRT = null, envT = 0, envOn = false; const skyScene = new THREE.Scene();
function refreshEnv() {
  if (!envOn) return;
  if (!pmrem) { pmrem = new THREE.PMREMGenerator(renderer); const dome = new THREE.Mesh(scene.userData.sky.geometry, scene.userData.sky.material); skyScene.add(dome); }
  const old = envRT; envRT = pmrem.fromScene(skyScene, 0, 1, 4000);
  scene.environment = envRT.texture; if (old) old.dispose();
}
onLevel((P) => {
  buildRain(P.post ? 2600 : P.shadowSize > 1024 ? 1500 : 700);
  envOn = P.reflections;
  if (envOn) { scene.environmentIntensity = 0.32; refreshEnv(); } else { scene.environment = null; if (envRT) { envRT.dispose(); envRT = null; } }
});

// ---- the sea: ripples that drift (中 and up). The pattern is worked out here once — sums of waves that wrap, so it tiles —
// and used as a normal map; on 低 the water stays a flat sheet.
let ripple = null;
function rippleMap() {
  const S = 128, d = new Uint8Array(S * S * 4), W = [[1, 2, 1], [3, -1, 0.6], [-2, 5, 0.35], [6, 3, 0.22], [-7, -4, 0.16]], k = 6.283185 / S;
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    let nx = 0, ny = 0;
    for (const [a, b, amp] of W) { const c = Math.cos((a * x + b * y) * k + a * b) * amp; nx -= c * a; ny -= c * b; }
    const l = Math.hypot(nx * 0.22, ny * 0.22, 1), o = (y * S + x) * 4;
    d[o] = (nx * 0.22 / l * 0.5 + 0.5) * 255; d[o + 1] = (ny * 0.22 / l * 0.5 + 0.5) * 255; d[o + 2] = (1 / l * 0.5 + 0.5) * 255; d[o + 3] = 255;
  }
  const t = new THREE.DataTexture(d, S, S); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.repeat.set(300, 300); t.needsUpdate = true;
  return t;
}
onLevel((P, level) => {
  const m = scene.userData.sea.material, want = level !== 'low';
  if (want === !!m.normalMap) return;
  if (want && !ripple) ripple = rippleMap();
  m.normalMap = want ? ripple : null; m.normalScale.set(0.55, 0.55); m.needsUpdate = true;
});

// ---- the sound of rain: looping noise through a low-pass, volume follows how hard it rains
let rainSnd = null;
function rainSound(level) {
  if (!actx) return;
  if (!rainSnd) {
    if (level <= 0) return;
    const buf = actx.createBuffer(1, actx.sampleRate * 2, actx.sampleRate), a = buf.getChannelData(0); let last = 0;
    for (let i = 0; i < a.length; i++) { last = last * 0.7 + (Math.random() * 2 - 1) * 0.3; a[i] = last; }
    const src = actx.createBufferSource(); src.buffer = buf; src.loop = true;
    const lp = actx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 5200;
    const g = actx.createGain(); g.gain.value = 0; src.connect(lp).connect(g).connect(sfxOut()); src.start();
    rainSnd = g;
  }
  rainSnd.gain.value = level * 0.16;
}

const DRY = { road: new THREE.Color(0x4d4f58), ground: 0.95 }, WET = new THREE.Color(0x2c2e36);
let simT = 0;
onFrame((dt) => {
  simT += dt;
  if (state === 'play') {
    weather.t -= dt;
    if (weather.t <= 0) {
      const r = Math.random(), k = weather.cur !== 'clear' ? (r < 0.75 ? 'clear' : r < 0.9 ? 'rain' : 'fog') : r < 0.6 ? 'rain' : 'fog';
      setWeather(k); toast(pickNow(KIND[k].say()));
    }
  }
  const K = KIND[weather.cur], a = 1 - Math.exp(-dt * 0.35);
  wx.sunK += (K.sunK - wx.sunK) * a; wx.hemiK += (K.hemiK - wx.hemiK) * a; wx.grey += (K.grey - wx.grey) * a; wx.fog += (K.fog - wx.fog) * a;
  weather.rain += (K.rain - weather.rain) * a;
  weather.wet += ((weather.rain > 0.3 ? 1 : 0) - weather.wet) * (1 - Math.exp(-dt * (weather.rain > 0.3 ? 0.12 : 0.03))); // wet in ~10 s, dry in ~40 s
  // the night sky: stars and the moon come out as it gets dark, and clouds cover them
  const sk = scene.userData.sky.material.uniforms; sk.night.value += ((tod.cur === 1 ? 1 - wx.grey : 0) - sk.night.value) * (1 - Math.exp(-dt * 0.5));
  if (ripple) { ripple.offset.x = simT * 0.011; ripple.offset.y = simT * 0.007; }
  // rain streaks
  const show = weather.rain > 0.02;
  if (rainMesh) {
    rainMesh.visible = show && !world.indoor;
    if (show) { const u = rainMesh.material.uniforms; u.uT.value = simT; u.uCam.value.copy(camera.position); u.uA.value = weather.rain * (tod.cur === 1 ? 0.3 : 0.42); }
  }
  rainSound(weather.rain);
  // wet ground: darker and glossier
  const w = weather.wet, road = scene.userData.roadMat, ground = scene.userData.groundMat;
  road.color.copy(DRY.road).lerp(WET, w); road.roughness = 0.9 - w * 0.62; road.metalness = w * 0.12;
  ground.roughness = DRY.ground - w * 0.45;
  // the air pass (高 and up): haze follows the weather, and glows toward the light
  if (gfx.air) { const u = gfx.air.uniforms; u.uHaze.value = 0.00028 + wx.grey * 0.0004 + Math.max(0, wx.fog - 0.00085) * 0.9; u.uFogCol.value.copy(scene.fog.color); u.uSun.value.copy(SUN_DIR); u.uSunCol.value.copy(sun.color).multiplyScalar(Math.min(1.3, sun.intensity / 2.4)); }
  // keep the reflected sky in step with the real one (cheap, but not free: every 2 s while something is changing)
  if (envOn) { envT -= dt; if (envT <= 0) { envT = 2; refreshEnv(); } }
});
export function weatherInfo() { return { kind: weather.cur, rain: Math.round(weather.rain * 100) / 100, wet: Math.round(weather.wet * 100) / 100, env: !!scene.environment, fog: scene.fog.density }; }
