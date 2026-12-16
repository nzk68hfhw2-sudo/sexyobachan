// Build-time: renders the faces of the story's four clients from full-detail character models (the owner's own files, the
// same ones the player and the residents were made from) and writes them as small pictures the dialogue box shows.
//   node tools/assets/make-faces.mjs <survivor.glb> <seated-man.glb> <woman.glb> <man.glb>
// Output: public/assets/face-kotoha.webp, face-gen.webp, face-ren.webp, face-taki.webp (256 x 256).
// The knit cap and the police cap are built here from simple shapes and fitted to the head.
import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join, normalize } from 'node:path';

const ROOT = fileURLToPath(new URL('../..', import.meta.url)), OUT = join(ROOT, 'public/assets');
const [survivor, seated, woman, man] = process.argv.slice(2);
if (!man) { console.error('usage: node tools/assets/make-faces.mjs <survivor.glb> <seated-man.glb> <woman.glb> <man.glb>'); process.exit(1); }
const SHOT = { fov: 22, turn: 0.3, size: 256, q: 0.9 };
const FACES = [
  { out: 'face-kotoha.webp', glb: woman, at: 0.905, dist: 0.62, bg: ['#ffd9a0', '#ff9a62'] },
  { out: 'face-gen.webp', glb: survivor, at: 0.905, dist: 0.64, hat: 'beanie', tint: '#e6c6ae', bg: ['#9fd8ff', '#2f6fb0'] },
  { out: 'face-ren.webp', glb: seated, at: 0.905, dist: 0.62, bg: ['#b6fff0', '#2bb5a6'] },
  { out: 'face-taki.webp', glb: man, at: 0.915, dist: 0.74, hat: 'police', hatS: 1.1, hatY: 0.047, hatZ: 0.1, hatTilt: -0.16, bg: ['#c9d2ff', '#3b4aa8'] },
];
const PAGE = String.raw`<!doctype html><meta charset="utf-8"><body style="margin:0;background:#222">
<script type="importmap">{"imports":{"three":"/node_modules/three/build/three.module.js","three/addons/":"/node_modules/three/examples/jsm/"}}</script>
<script type="module">
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
window.THREE = THREE;
const R = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
R.setSize(512, 512); R.outputColorSpace = THREE.SRGBColorSpace; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.05;
document.body.appendChild(R.domElement);
const pm = new THREE.PMREMGenerator(R);
const env = pm.fromScene(new RoomEnvironment(), 0.04).texture;
window.bust = async (url, o) => {
  const scene = new THREE.Scene(); scene.environment = env; scene.environmentIntensity = o.env ?? 0.7;
  const key = new THREE.DirectionalLight(0xfff1e0, o.key ?? 2.6); key.position.set(1.2, 1.6, 2.2); scene.add(key);
  const rim = new THREE.DirectionalLight(0x9fc8ff, 1.6); rim.position.set(-2, 1.2, -1.5); scene.add(rim);
  const g = await new GLTFLoader().loadAsync(url); const m = g.scene; scene.add(m);
  m.rotation.y = o.yaw ?? 0; m.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(m), h = box.max.y - box.min.y, c = box.getCenter(new THREE.Vector3());
  const cam = new THREE.PerspectiveCamera(o.fov ?? 22, 1, 0.01, 100);
  const ty = box.min.y + h * (o.at ?? 0.9), d = h * (o.dist ?? 1.0);
  const a = o.turn ?? 0.35;
  cam.position.set(c.x + Math.sin(a) * d + (o.dx ?? 0) * h, ty + h * (o.up ?? 0.02), c.z + Math.cos(a) * d); cam.lookAt(c.x + (o.dx ?? 0) * h, ty, c.z);
  // the head: the bounding box of everything in the top 12.5% of the figure
  const hb = new THREE.Box3(), v = new THREE.Vector3(), cut = box.max.y - h * 0.125;
  m.traverse((q) => { if (!q.isMesh) return; const pa = q.geometry.attributes.position; for (let i = 0; i < pa.count; i += 3) { v.fromBufferAttribute(pa, i).applyMatrix4(q.matrixWorld); if (v.y > cut) hb.expandByPoint(v); } });
  const hc = hb.getCenter(new THREE.Vector3()), hw = (hb.max.x - hb.min.x) / 2, hd = (hb.max.z - hb.min.z) / 2;
  if (o.tint) m.traverse((q) => { if (q.isMesh) { q.material = q.material.clone(); q.material.color.multiply(new THREE.Color(o.tint)); } });
  if (o.hat === 'beanie') {
    const wool = new THREE.MeshStandardMaterial({ color: o.hatCol ?? 0x1f3a5c, roughness: 0.95 });
    const top = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 24, 0, Math.PI * 2, 0, Math.PI * 0.5), wool);
    top.scale.set(hw * 0.97, h * 0.04, hd * 1.0); top.position.set(hc.x, box.max.y - h * 0.026, hc.z + hd * (o.hatZ ?? -0.04)); scene.add(top);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 40, 1, true), new THREE.MeshStandardMaterial({ color: o.bandCol ?? 0x17304e, roughness: 1, side: THREE.DoubleSide }));
    band.scale.set(hw * 0.99, h * 0.016, hd * 1.02); band.position.set(hc.x, box.max.y - h * 0.03, hc.z + hd * (o.hatZ ?? -0.04)); scene.add(band);
  }
  if (o.hat === 'police') {
    const navy = new THREE.MeshStandardMaterial({ color: 0x18244f, roughness: 0.7 }), blk = new THREE.MeshStandardMaterial({ color: 0x0c0c12, roughness: 0.35 }), gold = new THREE.MeshStandardMaterial({ color: 0xe9c046, roughness: 0.3, metalness: 0.8 });
    const g = new THREE.Group(); g.position.set(hc.x, box.max.y - h * (o.hatY ?? 0.022), hc.z + hd * (o.hatZ ?? -0.02)); g.rotation.x = o.hatTilt ?? -0.1; g.scale.setScalar(o.hatS ?? 1); scene.add(g);
    const bandM = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 48), navy); bandM.scale.set(hw * 0.93, h * 0.02, hd * 0.98); g.add(bandM);
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(1.22, 1.02, 1, 48), navy); crown.scale.set(hw * 0.93, h * 0.02, hd * 0.98); crown.position.y = h * 0.02; g.add(crown);
    const lid = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 12, 0, Math.PI * 2, 0, Math.PI / 2), navy); lid.scale.set(hw * 1.135, h * 0.009, hd * 1.2); lid.position.y = h * 0.031; g.add(lid);
    const visor = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 48, 1, false, -Math.PI * 0.42, Math.PI * 0.84), blk); visor.scale.set(hw * 0.9, h * 0.003, hd * 1.42); visor.position.set(0, -h * 0.011, hd * 0.02); visor.rotation.x = 0.3; g.add(visor);
    const strap = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 48, 1, true), gold); strap.scale.set(hw * 0.94, h * 0.005, hd * 0.99); strap.position.y = -h * 0.004; g.add(strap);
    const badge = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 6), gold); badge.scale.set(h * 0.011, h * 0.003, h * 0.011); badge.rotation.x = Math.PI / 2; badge.position.set(0, h * 0.02, hd * 1.08); g.add(badge);
  }
  R.setClearColor(0x000000, 0); R.render(scene, cam);
  return { h, min: box.min.toArray(), max: box.max.toArray(), tris: R.info.render.triangles };
};
window.face = async (url, o) => {
  await window.bust(url, o);
  const c = document.createElement('canvas'); c.width = c.height = o.size; const g = c.getContext('2d');
  const bg = g.createLinearGradient(0, 0, 0, o.size); bg.addColorStop(0, o.bg[0]); bg.addColorStop(1, o.bg[1]); g.fillStyle = bg; g.fillRect(0, 0, o.size, o.size);
  g.imageSmoothingQuality = 'high'; g.drawImage(R.domElement, 0, 0, o.size, o.size);
  return c.toDataURL('image/webp', o.q);
};
window.ready = true;
</script>
`;

const server = createServer((req, res) => {
  const u = decodeURIComponent(req.url.split('?')[0]);
  try {
    if (u === '/') { res.setHeader('content-type', 'text/html'); res.end(PAGE); return; }
    if (u.startsWith('/model/')) { res.end(readFileSync(FACES[Number(u.slice(7))].glb)); return; }
    const f = normalize(join(ROOT, u)); if (!f.startsWith(join(ROOT, 'node_modules'))) throw new Error('outside');
    res.setHeader('content-type', 'text/javascript'); res.end(readFileSync(f));
  } catch (e) { res.statusCode = 404; res.end(); }
}).listen(0, '127.0.0.1');
await new Promise((r) => server.once('listening', r));
const browser = await chromium.launch(), page = await browser.newPage({ viewport: { width: 512, height: 512 } });
page.on('pageerror', (e) => { console.error(e.message); process.exitCode = 1; });
await page.goto(`http://127.0.0.1:${server.address().port}/`); await page.waitForFunction(() => window.ready);
for (let i = 0; i < FACES.length; i++) {
  const { out, glb, ...o } = FACES[i];
  const url = await page.evaluate(([n, opt]) => window.face('/model/' + n, opt), [i, { ...SHOT, ...o }]);
  const buf = Buffer.from(url.split(',')[1], 'base64'); writeFileSync(join(OUT, out), buf);
  console.log(`${out}  ${(buf.length / 1024).toFixed(1)} KB`);
}
await browser.close(); server.close();
