// Vessel models (cones, cups, and the questionable ones)
import * as THREE from 'three';
import { RNG, TAU, rgbCss, lerp } from './util.js';
import { byId } from './data.js';
import { waffleMaps, waferMaps, dotTex, mkCanvas, canvasTex, FONT } from './tex.js';

const V2 = (x, y) => new THREE.Vector2(x, y);
function lathe(pts, seg = 40) { const g = new THREE.LatheGeometry(pts, seg); g.computeVertexNormals(); return g; }
function coneProfile(rTip, rTop, h, thick = 0.004) {
  // outside up, over the lip, inside down
  return [V2(0.0005, 0), V2(rTip, 0.004), V2(rTop * 0.985, h - 0.004), V2(rTop, h), V2(rTop - thick * 0.5, h + 0.002), V2(rTop - thick, h), V2(rTip * 0.4, h * 0.12)];
}
const cache = {};
function shared(key, fn) { return cache[key] || (cache[key] = fn()); }

function sprinkleBand(r, y0, y1, rTop, h, n, seed) {
  const g = new THREE.CapsuleGeometry(0.0022, 0.006, 2, 6), m = new THREE.MeshStandardMaterial({ roughness: 0.4 });
  const im = new THREE.InstancedMesh(g, m, n), rng = RNG(seed), d = new THREE.Object3D(), col = new THREE.Color();
  const cols = [0xff7fb0, 0xfff27a, 0x8fe0ff, 0xb8f08a, 0xffffff, 0xffa95c];
  for (let i = 0; i < n; i++) {
    const a = rng() * TAU, y = lerp(y0, y1, rng()), rr = (y / h) * rTop + 0.0035;
    d.position.set(Math.cos(a) * rr, y, Math.sin(a) * rr); d.rotation.set(rng() * 3, rng() * 3, rng() * 3); d.updateMatrix();
    im.setMatrixAt(i, d.matrix); im.setColorAt(i, col.setHex(rng.pick(cols)));
  }
  im.castShadow = true; void r;
  return im;
}

const CUP_SCALE = { cup: [1.34, 1.12], glass: [1.22, 1.08], yunomi: [1.36, 1.1], uekibachi: [1.2, 1.08] };
// returns { group, def, seatY, mouthR, rTop, rBot, h, kind, lift, inR }
// inR (cups only): the inside radius of the wall a little above the seat, where the first lap of a swirl is widest
export function buildVessel(id) {
  const def = byId[id], group = new THREE.Group();
  let rTop = 0.062, rBot = 0.006, h = 0.24, seatY, mouthR, lift = 0.03, inR = 0;
  const add = (m, cast = true) => { m.castShadow = cast; m.receiveShadow = true; group.add(m); return m; };
  switch (id) {
    case 'cone': case 'ichigocone': {
      const tint = id === 'cone' ? 0xf2c888 : 0xffb3c6, maps = waferMaps(tint);
      const mat = shared('m' + id, () => new THREE.MeshStandardMaterial({ map: maps.map, normalMap: maps.normal, normalScale: V2(0.8, 0.8), roughness: 0.78, side: THREE.DoubleSide }));
      add(new THREE.Mesh(shared('gcone', () => lathe(coneProfile(0.006, 0.062, 0.24), 40)), mat));
      const band = add(new THREE.Mesh(shared('gconeband', () => new THREE.CylinderGeometry(0.0645, 0.0625, 0.022, 40, 1, true)), mat)); band.position.y = 0.229;
      seatY = 0.228; mouthR = 0.06; break;
    }
    case 'waffle': case 'chococone': {
      rTop = 0.072; h = 0.26;
      const maps = waffleMaps(id === 'chococone');
      const mat = shared('mwaf' + id, () => new THREE.MeshStandardMaterial({ map: maps.map, normalMap: maps.normal, normalScale: V2(1.3, 1.3), roughness: 0.72, side: THREE.DoubleSide }));
      const g = shared('gwaffle', () => {
        const geo = lathe(coneProfile(0.005, 0.072, 0.26, 0.005), 48), p = geo.attributes.position;
        for (let i = 0; i < p.count; i++) { const y = p.getY(i); if (y > 0.2) { const a = Math.atan2(p.getZ(i), p.getX(i)); p.setY(i, y + Math.sin(a * 3 + 1) * 0.006 * ((y - 0.2) / 0.06) + Math.sin(a * 7) * 0.002); } }
        geo.computeVertexNormals(); return geo;
      });
      add(new THREE.Mesh(g, mat));
      // rolled seam
      const seam = add(new THREE.Mesh(shared('gseam', () => new THREE.BoxGeometry(0.004, 0.25, 0.014)), mat));
      seam.position.set(0.037, 0.13, 0); seam.rotation.z = -Math.atan2(0.067, 0.26); seam.position.x = 0.0385;
      if (id === 'chococone') {
        const cg = shared('gchocodip', () => {
          const geo = new THREE.CylinderGeometry(0.0745, 0.058, 0.062, 48, 6, true), p = geo.attributes.position;
          for (let i = 0; i < p.count; i++) { const y = p.getY(i); if (y < -0.02) { const a = Math.atan2(p.getZ(i), p.getX(i)); p.setY(i, y + Math.sin(a * 5) * 0.008 + Math.sin(a * 11 + 2) * 0.004); } }
          geo.computeVertexNormals(); return geo;
        });
        const cm = shared('mchocodip', () => new THREE.MeshPhysicalMaterial({ color: 0x4a2814, roughness: 0.28, clearcoat: 0.7, clearcoatRoughness: 0.2, side: THREE.DoubleSide }));
        const dip = add(new THREE.Mesh(cg, cm)); dip.position.y = 0.236;
        const lip = add(new THREE.Mesh(shared('gchocolip', () => new THREE.TorusGeometry(0.0725, 0.0045, 8, 48)), cm)); lip.rotation.x = Math.PI / 2; lip.position.y = 0.264;
        group.add(sprinkleBand(0.074, 0.215, 0.262, 0.0745, 0.262, 70, 5));
      }
      seatY = 0.248; mouthR = 0.07; break;
    }
    case 'cup': {
      rTop = 0.08; rBot = 0.058; h = 0.085; lift = 0;
      const tex = shared('tcup', () => { const t = dotTex(0xfff6fa, 0xff9fc0, 6); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(4, 1); return t; });
      const mat = shared('mcup', () => new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6, side: THREE.DoubleSide }));
      add(new THREE.Mesh(shared('gcup', () => lathe([V2(0.0005, 0.004), V2(0.056, 0.004), V2(0.058, 0), V2(0.08, 0.085), V2(0.077, 0.085), V2(0.056, 0.008), V2(0.0005, 0.008)], 44)), mat));
      const rim = add(new THREE.Mesh(shared('gcuprim', () => new THREE.TorusGeometry(0.0795, 0.004, 8, 44)), shared('mcuprim', () => new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5 })))); rim.rotation.x = Math.PI / 2; rim.position.y = 0.085;
      seatY = 0.05; mouthR = 0.075; inR = 0.073; break;
    }
    case 'glass': {
      rTop = 0.088; rBot = 0.05; h = 0.14; lift = 0;
      const mat = shared('mglass', () => new THREE.MeshPhysicalMaterial({ color: 0xeafcff, roughness: 0.03, metalness: 0, transparent: true, opacity: 0.32, envMapIntensity: 2.2, clearcoat: 1, clearcoatRoughness: 0.02, side: THREE.DoubleSide, depthWrite: false }));
      const g = shared('gglass', () => lathe([V2(0.0005, 0), V2(0.05, 0), V2(0.052, 0.006), V2(0.02, 0.012), V2(0.011, 0.03), V2(0.011, 0.05), V2(0.03, 0.062), V2(0.07, 0.09), V2(0.088, 0.14), V2(0.091, 0.143), V2(0.085, 0.138), V2(0.066, 0.094), V2(0.028, 0.068), V2(0.0005, 0.064)], 48));
      const m = add(new THREE.Mesh(g, mat)); m.renderOrder = 5;
      seatY = 0.098; mouthR = 0.078; inR = 0.077; break;
    }
    case 'yunomi': {
      rTop = 0.062; rBot = 0.052; h = 0.11; lift = 0;
      const tex = shared('tyunomi', () => {
        const c = mkCanvas(512, 128), x = c.getContext('2d'); x.fillStyle = '#f3efe2'; x.fillRect(0, 0, 512, 128);
        x.fillStyle = '#2c3f78'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `800 38px ${FONT}`;
        const k = ['鮪', '鯛', '鰤', '鮭', '鯖', '鰯', '鯵', '鰹', '氷', '鱈', '鰻', '鮎']; for (let i = 0; i < 12; i++) x.fillText(k[i], 22 + i * 42.6, i % 2 ? 44 : 84);
        x.fillStyle = '#2c3f78'; x.fillRect(0, 0, 512, 7); x.fillRect(0, 121, 512, 7);
        const t = canvasTex(c); t.wrapS = THREE.RepeatWrapping; return t;
      });
      const mat = shared('myunomi', () => new THREE.MeshPhysicalMaterial({ map: tex, roughness: 0.35, clearcoat: 0.6, clearcoatRoughness: 0.25, side: THREE.DoubleSide }));
      add(new THREE.Mesh(shared('gyunomi', () => lathe([V2(0.0005, 0.006), V2(0.04, 0.006), V2(0.042, 0), V2(0.05, 0), V2(0.054, 0.012), V2(0.062, 0.1), V2(0.062, 0.11), V2(0.056, 0.11), V2(0.049, 0.018), V2(0.0005, 0.016)], 40)), mat));
      seatY = 0.07; mouthR = 0.058; inR = 0.0545; break;
    }
    case 'chikuwa': {
      rTop = 0.044; rBot = 0.04; h = 0.2;
      const tex = shared('tchikuwa', () => {
        const c = mkCanvas(128, 256), x = c.getContext('2d'), r = RNG(8); x.fillStyle = '#f6e7c9'; x.fillRect(0, 0, 128, 256);
        for (let i = 0; i < 900; i++) { const y = 60 + r() * 136, k = 1 - Math.abs(y - 128) / 68; x.fillStyle = rgbCss(r() < 0.5 ? 0xa86a2c : 0x7d4416, 0.1 + 0.5 * k * r()); x.fillRect(r() * 128, y, 2 + r() * 10, 1 + r() * 3); }
        x.strokeStyle = 'rgba(160,120,70,0.25)'; for (let i = 0; i < 30; i++) { x.beginPath(); x.moveTo(0, r() * 256); x.lineTo(128, r() * 256); x.stroke(); }
        const t = canvasTex(c); t.wrapS = THREE.RepeatWrapping; return t;
      });
      const mat = shared('mchikuwa', () => new THREE.MeshStandardMaterial({ map: tex, roughness: 0.55, side: THREE.DoubleSide }));
      const g = shared('gchikuwa', () => {
        const geo = lathe([V2(0.018, 0.004), V2(0.034, 0), V2(0.04, 0.01), V2(0.043, 0.06), V2(0.045, 0.1), V2(0.043, 0.15), V2(0.044, 0.192), V2(0.038, 0.2), V2(0.02, 0.196), V2(0.018, 0.1)], 36), p = geo.attributes.position;
        for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)), y = p.getY(i), k = 1 + Math.sin(a * 9 + y * 40) * 0.02; p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); }
        geo.computeVertexNormals(); return geo;
      });
      add(new THREE.Mesh(g, mat));
      seatY = 0.186; mouthR = 0.043; lift = 0.0; break;
    }
    case 'uekibachi': {
      rTop = 0.088; rBot = 0.055; h = 0.1; lift = 0.012;
      const mat = shared('mpot', () => new THREE.MeshStandardMaterial({ color: 0xc9734a, roughness: 0.92, side: THREE.DoubleSide }));
      add(new THREE.Mesh(shared('gpot', () => lathe([V2(0.008, 0.006), V2(0.052, 0.006), V2(0.055, 0), V2(0.078, 0.078), V2(0.09, 0.078), V2(0.09, 0.1), V2(0.08, 0.1), V2(0.07, 0.08), V2(0.05, 0.012), V2(0.008, 0.012)], 40)), mat));
      const saucer = add(new THREE.Mesh(shared('gsaucer', () => lathe([V2(0.0005, 0), V2(0.07, 0), V2(0.078, 0.012), V2(0.072, 0.012), V2(0.066, 0.005), V2(0.0005, 0.005)], 36)), mat)); saucer.position.y = -0.012;
      const soil = add(new THREE.Mesh(shared('gsoil', () => new THREE.CircleGeometry(0.076, 28)), shared('msoil', () => new THREE.MeshStandardMaterial({ color: 0x4a3222, roughness: 1 })))); soil.rotation.x = -Math.PI / 2; soil.position.y = 0.062;
      seatY = 0.062; mouthR = 0.08; inR = 0.072; break;
    }
    default: break;
  }
  group.userData.vessel = id;
  // cups are drawn a little wider than the scoops they hold, so the vessel never disappears under the ice
  const sc = CUP_SCALE[id];
  if (sc) {
    const inner = new THREE.Group(); inner.scale.set(sc[0], sc[1], sc[0]);
    while (group.children.length) inner.add(group.children[0]);
    group.add(inner); rTop *= sc[0]; rBot *= sc[0]; mouthR *= sc[0]; inR *= sc[0]; h *= sc[1]; seatY *= sc[1];
  }
  return { group, def, id, seatY, mouthR, rTop, rBot, h, kind: def.kind, lift, inR };
}

// little acrylic stand that holds pointed vessels upright
export function buildStand() {
  const g = new THREE.Group();
  const acr = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.08, transparent: true, opacity: 0.38, clearcoat: 1, envMapIntensity: 1.8, depthWrite: false });
  const pink = new THREE.MeshStandardMaterial({ color: 0xff9fc0, roughness: 0.45 });
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.08, 0.012, 36), pink); base.position.y = 0.006; base.castShadow = base.receiveShadow = true; g.add(base);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.036, 0.005, 10, 36), acr); ring.rotation.x = Math.PI / 2; ring.position.y = 0.14; ring.renderOrder = 6; g.add(ring);
  for (let i = 0; i < 3; i++) { const a = (i / 3) * TAU + 0.5, p = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.135, 8), acr); p.position.set(Math.cos(a) * 0.05, 0.075, Math.sin(a) * 0.05); p.rotation.z = Math.cos(a) * 0.1; p.rotation.x = -Math.sin(a) * 0.1; p.renderOrder = 6; g.add(p); }
  return g;
}
