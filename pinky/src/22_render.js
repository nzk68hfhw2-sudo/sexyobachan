// =============================================================================
// Renderer, camera controller, custom post pipeline (bloom, DOF, ACES, grading,
// grain, glitch, jumpscare composite), env map, particles
// =============================================================================
var RENDER = { ready: false, Q: 1, fx: {}, frames: 0 };
var FX = { exposure: 0.72, bloom: 0.55, dof: 0.0, horror: 0, grain: 0.035, ca: 0, glitch: 0, flicker: 0, vig: 0.28, fade: 0, fadeCol: [0, 0, 0], flash: 0, red: 0, dark: 0, jump: 0, jumpZoom: 1, jumpShake: [0, 0], jumpTex: null, jumpCA: 0, warp: 0, focus: [0.5, 0.5, 0.3, 0.25], filter: 0, sat: 1.06 };

function detectQuality() {
  var saved = SAVE && SAVE.settings && SAVE.settings.quality;
  if (saved === 'low') return 0; if (saved === 'high') return 2; if (saved === 'mid') return 1;
  var ua = navigator.userAgent || '', mobile = /iPhone|iPad|Android|Mobile/i.test(ua);
  return mobile ? 1 : 2;
}
function initRenderer() {
  var Q = RENDER.Q = detectQuality();
  var r = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance', alpha: false, stencil: false, preserveDrawingBuffer: false });
  r.outputEncoding = THREE.LinearEncoding; r.toneMapping = THREE.NoToneMapping;
  r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
  r.setClearColor(0x000000, 1);
  CANVAS_HOST.appendChild(r.domElement);
  RENDER.r = r; RENDER.gl2 = r.capabilities.isWebGL2;
  RENDER.half = RENDER.gl2 && !!(r.extensions.get('EXT_color_buffer_float') || r.extensions.get('EXT_color_buffer_half_float'));
  var scene = new THREE.Scene(); scene.background = new THREE.Color('#120e16');
  RENDER.scene = scene;
  var cam = new THREE.PerspectiveCamera(34, 1, 0.01, 12); RENDER.cam = cam;
  setupPost();
  resizeRenderer();
  window.addEventListener('resize', function () { RENDER.needResize = true; });
  window.addEventListener('orientationchange', function () { RENDER.needResize = true; });
  RENDER.ready = true;
}
function setPixelRatio() {
  var dpr = window.devicePixelRatio || 1, Q = RENDER.Q;
  RENDER.pr = Math.min(dpr, Q >= 2 ? 2 : Q >= 1 ? 1.6 : 1.0);
}
function makeRT(w, h, ms) {
  var opt = { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, format: THREE.RGBAFormat, type: RENDER.half ? THREE.HalfFloatType : THREE.UnsignedByteType, depthBuffer: !!ms, stencilBuffer: false };
  var rt;
  if (ms && RENDER.gl2 && RENDER.Q >= 1 && THREE.WebGLMultisampleRenderTarget) { rt = new THREE.WebGLMultisampleRenderTarget(w, h, opt); rt.samples = RENDER.Q >= 2 ? 4 : 2; }
  else rt = new THREE.WebGLRenderTarget(w, h, opt);
  return rt;
}
var POST_VS = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
function postMat(fs, uniforms) { return new THREE.ShaderMaterial({ uniforms: uniforms, vertexShader: POST_VS, fragmentShader: fs, depthTest: false, depthWrite: false }); }
function setupPost() {
  var P = RENDER.post = {};
  P.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  P.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), null); P.quad.frustumCulled = false;
  P.scene = new THREE.Scene(); P.scene.add(P.quad);
  P.pre = postMat('uniform sampler2D t; uniform vec2 px; uniform float th; varying vec2 vUv; void main(){ vec3 c = texture2D(t, vUv + px*vec2(-1.0,-1.0)).rgb + texture2D(t, vUv + px*vec2(1.0,-1.0)).rgb + texture2D(t, vUv + px*vec2(-1.0,1.0)).rgb + texture2D(t, vUv + px*vec2(1.0,1.0)).rgb; c *= 0.25; float l = max(c.r, max(c.g, c.b)); float k = clamp((l - th) / max(l, 1e-4), 0.0, 1.0); k = k*k*(3.0-2.0*k); gl_FragColor = vec4(c*k, 1.0); }', { t: { value: null }, px: { value: new THREE.Vector2() }, th: { value: 0.82 } });
  P.down = postMat('uniform sampler2D t; uniform vec2 px; varying vec2 vUv; void main(){ vec3 c = texture2D(t, vUv).rgb*4.0; c += texture2D(t, vUv + px*vec2(-1.0,-1.0)).rgb; c += texture2D(t, vUv + px*vec2(1.0,-1.0)).rgb; c += texture2D(t, vUv + px*vec2(-1.0,1.0)).rgb; c += texture2D(t, vUv + px*vec2(1.0,1.0)).rgb; gl_FragColor = vec4(c/8.0, 1.0); }', { t: { value: null }, px: { value: new THREE.Vector2() } });
  P.up = postMat('uniform sampler2D t; uniform sampler2D tAdd; uniform vec2 px; varying vec2 vUv; void main(){ vec3 c = vec3(0.0); c += texture2D(t, vUv + px*vec2(-2.0,0.0)).rgb; c += texture2D(t, vUv + px*vec2(2.0,0.0)).rgb; c += texture2D(t, vUv + px*vec2(0.0,-2.0)).rgb; c += texture2D(t, vUv + px*vec2(0.0,2.0)).rgb; c += texture2D(t, vUv + px*vec2(-1.0,1.0)).rgb*2.0; c += texture2D(t, vUv + px*vec2(1.0,1.0)).rgb*2.0; c += texture2D(t, vUv + px*vec2(-1.0,-1.0)).rgb*2.0; c += texture2D(t, vUv + px*vec2(1.0,-1.0)).rgb*2.0; gl_FragColor = vec4(c/12.0 + texture2D(tAdd, vUv).rgb, 1.0); }', { t: { value: null }, tAdd: { value: null }, px: { value: new THREE.Vector2() } });
  P.copy = postMat('uniform sampler2D t; varying vec2 vUv; void main(){ gl_FragColor = texture2D(t, vUv); }', { t: { value: null } });
  P.comp = postMat(COMP_FS, {
    tScene: { value: null }, tBloom: { value: null }, tBlur: { value: null }, tJump: { value: null }, uRes: { value: new THREE.Vector2(1, 1) }, uTime: { value: 0 },
    uBloom: { value: 0.5 }, uExposure: { value: 1 }, uDof: { value: 0 }, uFocus: { value: new THREE.Vector4(0.5, 0.5, 0.3, 0.3) }, uHorror: { value: 0 }, uSat: { value: 1.05 },
    uGrain: { value: 0.03 }, uCA: { value: 0 }, uGlitch: { value: 0 }, uFlicker: { value: 0 }, uVig: { value: 0.25 }, uFade: { value: 0 }, uFadeCol: { value: new THREE.Vector3() }, uFlash: { value: 0 }, uRed: { value: 0 }, uDark: { value: 0 },
    uJump: { value: 0 }, uJumpZoom: { value: 1 }, uJumpShake: { value: new THREE.Vector2() }, uJumpAsp: { value: 1.2 }, uJumpCA: { value: 0 }, uHasBloom: { value: 1 }, uHasBlur: { value: 0 }, uFilter: { value: 0 }, uWarp: { value: 0 }
  });
}
var COMP_FS = [
  'uniform sampler2D tScene; uniform sampler2D tBloom; uniform sampler2D tBlur; uniform sampler2D tJump; uniform vec2 uRes; uniform float uTime;',
  'uniform float uBloom; uniform float uExposure; uniform float uDof; uniform vec4 uFocus; uniform float uHorror; uniform float uSat; uniform float uGrain; uniform float uCA; uniform float uGlitch; uniform float uFlicker; uniform float uVig;',
  'uniform float uFade; uniform vec3 uFadeCol; uniform float uFlash; uniform float uRed; uniform float uDark; uniform float uJump; uniform float uJumpZoom; uniform vec2 uJumpShake; uniform float uJumpAsp; uniform float uJumpCA; uniform float uHasBloom; uniform float uHasBlur; uniform float uFilter; uniform float uWarp;',
  'varying vec2 vUv;',
  'float hh(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)))*43758.5453); }',
  'vec3 aces(vec3 x){ x *= 0.6; return clamp((x*(2.51*x+0.03))/(x*(2.43*x+0.59)+0.14), 0.0, 1.0); }',
  'vec3 toSRGB(vec3 c){ c = clamp(c, 0.0, 1.0); return mix(c*12.92, 1.055*pow(c, vec3(1.0/2.4)) - 0.055, step(0.0031308, c)); }',
  'vec3 lum3(vec3 c, float s){ float l = dot(c, vec3(0.2126,0.7152,0.0722)); return mix(vec3(l), c, s); }',
  'void main(){',
  '  vec2 uv = vUv;',
  '  if (uWarp > 0.0) { uv.x += sin(uv.y*18.0 + uTime*3.0)*0.004*uWarp; uv.y += sin(uv.x*14.0 + uTime*2.0)*0.003*uWarp; }',
  '  if (uGlitch > 0.001) { float rowId = floor(uv.y*36.0); float tt = floor(uTime*24.0); float r = hh(vec2(rowId, tt)); if (r < uGlitch*0.55) uv.x += (hh(vec2(rowId*3.1, tt)) - 0.5)*0.18*uGlitch; if (hh(vec2(tt, 7.0)) < uGlitch*0.2) uv.y += (hh(vec2(tt,3.0))-0.5)*0.05; }',
  '  vec2 dc = uv - 0.5; float caA = uCA*0.008 + uGlitch*0.006;',
  '  vec3 c = vec3(texture2D(tScene, uv + dc*caA).r, texture2D(tScene, uv).g, texture2D(tScene, uv - dc*caA).b);',
  '  if (uHasBlur > 0.5 && uDof > 0.001) { vec2 fd = (uv - uFocus.xy)/uFocus.zw; float coc = smoothstep(0.75, 1.6, length(fd)); c = mix(c, texture2D(tBlur, uv).rgb, coc*uDof); }',
  '  if (uHasBloom > 0.5) c += texture2D(tBloom, uv).rgb*uBloom;',
  '  float fl = 1.0 - uFlicker*(0.55 + 0.45*sin(uTime*53.0)*sin(uTime*17.0))*step(0.35, hh(vec2(floor(uTime*14.0), 1.0)));',
  '  c *= uExposure*fl*(1.0 - uDark);',
  '  c = aces(c);',
  // cute grade: lifted pink shadows, slight warmth
  '  vec3 cute = lum3(c, uSat); cute = cute*vec3(1.02, 0.99, 1.0) + vec3(0.025, 0.012, 0.022)*(1.0 - cute);',
  // horror grade: desat, teal shadows, crushed blacks, sickly highlights
  '  vec3 hor = lum3(c, 0.45); hor = pow(hor, vec3(1.18)); hor = hor*vec3(0.92, 1.0, 0.98) + vec3(-0.01, 0.01, 0.012)*(1.0-hor);',
  '  c = mix(cute, hor, uHorror);',
  '  c = mix(c, c*vec3(1.25, 0.45, 0.45), uRed);',
  // photo filters
  '  if (uFilter > 0.5 && uFilter < 1.5) { c = lum3(c, 1.18)*vec3(1.04,0.98,1.02) + 0.03; }',
  '  else if (uFilter > 1.5 && uFilter < 2.5) { float l = dot(c, vec3(0.3,0.59,0.11)); c = vec3(l)*vec3(1.07,0.98,0.86); }',
  '  else if (uFilter > 2.5 && uFilter < 3.5) { c = lum3(c, 0.8)*vec3(1.0,1.02,1.06) + vec3(0.06,0.04,0.07); }',
  '  else if (uFilter > 3.5) { c = lum3(c, 1.3); c = pow(c, vec3(0.92)); }',
  '  float vg = smoothstep(0.95, 0.25, length(dc*vec2(1.0, uRes.y/uRes.x*0.75))); c *= mix(1.0 - uVig - uHorror*0.25, 1.0, vg);',
  // jumpscare overlay (sRGB photo)
  '  if (uJump > 0.001) {',
  '    vec2 ju = (vUv - 0.5); ju.x *= uRes.x/uRes.y; ju /= uJumpZoom; ju.x /= uJumpAsp; ju += 0.5 + uJumpShake;',
  '    float jca = 0.004 + uJumpCA*0.02; vec2 jd = ju - 0.5;',
  '    vec3 j = vec3(texture2D(tJump, ju + jd*jca).r, texture2D(tJump, ju).g, texture2D(tJump, ju - jd*jca).b);',
  '    j = pow(j, vec3(2.2));',
  '    float edge = smoothstep(0.0, 0.18, min(min(ju.x, 1.0-ju.x), min(ju.y, 1.0-ju.y)));',
  '    float sl = 0.88 + 0.12*sin(vUv.y*uRes.y*1.2 + uTime*40.0);',
  '    j *= edge*sl*1.15; j = mix(j, j*vec3(1.2,0.85,0.85), 0.35);',
  '    c = mix(c, j, clamp(uJump, 0.0, 1.0));',
  '  }',
  '  float gr = hh(vUv*uRes + fract(uTime*7.13)*100.0) - 0.5; c += gr*(uGrain + uHorror*0.04 + uJump*0.12);',
  '  c = mix(c, uFadeCol, uFade); c += uFlash;',
  '  gl_FragColor = vec4(toSRGB(c), 1.0);',
  '}'
].join('\n');

function resizeRenderer() {
  var r = RENDER.r; if (!r) return;
  setPixelRatio();
  var w = Math.max(1, ROOT.clientWidth || innerWidth), h = Math.max(1, ROOT.clientHeight || innerHeight);
  RENDER.w = w; RENDER.h = h;
  r.setPixelRatio(RENDER.pr); r.setSize(w, h, false);
  r.domElement.style.width = w + 'px'; r.domElement.style.height = h + 'px';
  var pw = Math.round(w * RENDER.pr), ph = Math.round(h * RENDER.pr);
  var P = RENDER.post;
  ['rtScene', 'b1', 'b2', 'b3', 'b4', 'u3', 'u2', 'u1', 'd1', 'd2'].forEach(function (k) { if (P[k]) P[k].dispose(); P[k] = null; });
  P.rtScene = makeRT(pw, ph, true);
  var Q = RENDER.Q;
  if (Q >= 1) {
    P.b1 = makeRT(pw >> 1, ph >> 1); P.b2 = makeRT(pw >> 2, ph >> 2); P.b3 = makeRT(pw >> 3, ph >> 3); P.b4 = makeRT(pw >> 4, ph >> 4);
    P.u3 = makeRT(pw >> 3, ph >> 3); P.u2 = makeRT(pw >> 2, ph >> 2); P.u1 = makeRT(pw >> 1, ph >> 1);
  }
  if (Q >= 2) { P.d1 = makeRT(pw >> 1, ph >> 1); P.d2 = makeRT(pw >> 2, ph >> 2); }
  P.comp.uniforms.uRes.value.set(pw, ph);
  RENDER.needResize = false;
  if (typeof layoutChanged === 'function') layoutChanged();
  applyViewOffset();
}
function postPass(mat, target) { var P = RENDER.post; P.quad.material = mat; RENDER.r.setRenderTarget(target || null); RENDER.r.render(P.scene, P.cam); }
function setQuality(q) { RENDER.Q = q; if (ROOM.mirror) { ROOM.mirror.enabled = q >= 1; ROOM.mirror.every = q >= 2 ? 1 : 2; } resizeRenderer(); }

// ---- zone-aware camera -------------------------------------------------------------
var CAM = { tgt: null, dir: null, dist: 0.4, goal: null, user: { yaw: 0, pitch: 0, zoom: 1 }, shake: 0, roll: 0, lock: false, fovMul: 1 };
var ZONE = { top: 0, bottom: 1, h: 1, w: 1 }; // hand area in css px (set by UI layout)
function setHandZone(top, bottom) { ZONE.top = top; ZONE.bottom = bottom; ZONE.h = Math.max(60, bottom - top); applyViewOffset(); }
function applyViewOffset() {
  var cam = RENDER.cam; if (!cam || !RENDER.w) return;
  var W = RENDER.w, H = RENDER.h;
  var cy = CAM.fullscreen ? H / 2 : (ZONE.top + ZONE.bottom) / 2;
  var d = Math.abs(cy - H / 2), Hv = H + 2 * d, y0 = cy > H / 2 ? 0 : 2 * d;
  cam.aspect = W / Hv;
  cam.setViewOffset(W, Hv, 0, y0, W, H);
  cam.updateProjectionMatrix();
  CAM.Hv = Hv;
}
// distance so that an object of size (ex, ey) fits the hand zone
function fitDist(ex, ey) {
  var cam = RENDER.cam, t = Math.tan(cam.fov * PI / 360);
  var Hz = CAM.fullscreen ? RENDER.h : ZONE.h, Hv = CAM.Hv || RENDER.h;
  var dy = (ey / 2) / (t * Hz / Hv), dx = (ex / 2) / (t * RENDER.w / Hv);
  return Math.max(dx, dy);
}
function V3(x, y, z) { return new THREE.Vector3(x, y, z); }
function camSet(goal, instant) {
  // goal: { tgt:[x,y,z] | Vector3, dir:[x,y,z], dist, fit:[ex,ey], fov }
  var g = { tgt: goal.tgt.isVector3 ? goal.tgt.clone() : V3(goal.tgt[0], goal.tgt[1], goal.tgt[2]), dir: (goal.dir.isVector3 ? goal.dir.clone() : V3(goal.dir[0], goal.dir[1], goal.dir[2])).normalize(), dist: goal.dist || 0.3, fit: goal.fit, speed: goal.speed || 5, fov: goal.fov || 34 };
  CAM.goal = g; CAM.mode = goal.mode || '';
  if (goal.resetUser !== false) CAM.user = { yaw: 0, pitch: 0, zoom: 1 };
  if (instant || !CAM.tgt) { CAM.tgt = g.tgt.clone(); CAM.dir = g.dir.clone(); CAM.dist = g.fit ? fitDist(g.fit[0], g.fit[1]) : g.dist; RENDER.cam.fov = g.fov; RENDER.cam.updateProjectionMatrix(); applyViewOffset(); }
}
var _cq = null, _ca = null;
function updateCamera(dt) {
  var cam = RENDER.cam, G = CAM.goal; if (!G) return;
  if (!_cq) { _cq = new THREE.Quaternion(); _ca = new THREE.Vector3(); }
  var k = 1 - Math.exp(-G.speed * dt);
  if (Math.abs(cam.fov - G.fov) > 0.01) { cam.fov = lerp(cam.fov, G.fov, k); applyViewOffset(); }
  CAM.tgt.lerp(G.tgt, k);
  CAM.dir.lerp(G.dir, k).normalize();
  var gd = G.fit ? fitDist(G.fit[0], G.fit[1]) : G.dist;
  CAM.dist = lerp(CAM.dist, gd, k);
  // user orbit offsets
  var d = CAM.dir.clone();
  _cq.setFromAxisAngle(_ca.set(0, 1, 0), CAM.user.yaw); d.applyQuaternion(_cq);
  var side = _ca.set(0, 1, 0).cross(d).normalize();
  if (side.lengthSq() > 1e-6) { _cq.setFromAxisAngle(side, -CAM.user.pitch); d.applyQuaternion(_cq); }
  if (d.y > 0.985) { d.y = 0.985; d.normalize(); }
  var dist = CAM.dist * CAM.user.zoom;
  cam.position.copy(CAM.tgt).addScaledVector(d, dist);
  if (CAM.shake > 0) { var s = CAM.shake * dist * 0.03; cam.position.x += (R() - 0.5) * s; cam.position.y += (R() - 0.5) * s; CAM.shake = Math.max(0, CAM.shake - dt * 2.5); }
  cam.up.set(0, 1, 0);
  cam.lookAt(CAM.tgt);
  if (CAM.roll) cam.rotateZ(CAM.roll);
  cam.updateMatrixWorld();
}
function projectToScreen(v) { var p = v.clone().project(RENDER.cam); return [(p.x + 1) / 2 * RENDER.w, (1 - p.y) / 2 * RENDER.h, p.z]; }

// ---- environment map ------------------------------------------------------------------
function buildEnvMap() {
  var r = RENDER.r, scene = RENDER.scene;
  try {
    var pm = new THREE.PMREMGenerator(r);
    var hidden = [];
    scene.traverse(function (o) { var tr = o.material && (o.material.transparent || o.isPoints); if (o.visible && ((o.userData && o.userData.noEnv) || tr)) { o.visible = false; hidden.push(o); } });
    var rt = pm.fromScene(scene, 0.02, 0.05, 6);
    hidden.forEach(function (o) { o.visible = true; });
    scene.environment = rt.texture; RENDER.env = rt; pm.dispose();
  } catch (e) { console.warn('env', e); }
}

// ---- frame -------------------------------------------------------------------------------
function renderFrame(dt, t) {
  var r = RENDER.r, P = RENDER.post, scene = RENDER.scene, cam = RENDER.cam;
  if (RENDER.needResize) resizeRenderer();
  updateCamera(dt);
  if (ROOM.mirror && ROOM.group && ROOM.group.visible) renderMirror(r, scene, cam);
  r.setRenderTarget(P.rtScene); r.clear(); r.render(scene, cam);
  var Q = RENDER.Q, src = P.rtScene.texture;
  var w = P.rtScene.width, h = P.rtScene.height;
  var C = P.comp.uniforms;
  if (Q >= 1 && FX.bloom > 0.001) {
    P.pre.uniforms.t.value = src; P.pre.uniforms.px.value.set(1 / w, 1 / h); postPass(P.pre, P.b1);
    [[P.b1, P.b2], [P.b2, P.b3], [P.b3, P.b4]].forEach(function (pr) { P.down.uniforms.t.value = pr[0].texture; P.down.uniforms.px.value.set(1 / pr[0].width, 1 / pr[0].height); postPass(P.down, pr[1]); });
    [[P.b4, P.b3, P.u3], [P.u3, P.b2, P.u2], [P.u2, P.b1, P.u1]].forEach(function (pr) { P.up.uniforms.t.value = pr[0].texture; P.up.uniforms.tAdd.value = pr[1].texture; P.up.uniforms.px.value.set(0.5 / pr[0].width, 0.5 / pr[0].height); postPass(P.up, pr[2]); });
    C.tBloom.value = P.u1.texture; C.uHasBloom.value = 1;
  } else C.uHasBloom.value = 0;
  if (Q >= 2 && FX.dof > 0.001 && P.d1) {
    P.down.uniforms.t.value = src; P.down.uniforms.px.value.set(1 / w, 1 / h); postPass(P.down, P.d1);
    P.down.uniforms.t.value = P.d1.texture; P.down.uniforms.px.value.set(1.5 / P.d1.width, 1.5 / P.d1.height); postPass(P.down, P.d2);
    C.tBlur.value = P.d2.texture; C.uHasBlur.value = 1;
  } else C.uHasBlur.value = 0;
  C.tScene.value = src; C.uTime.value = t;
  C.uBloom.value = FX.bloom; C.uExposure.value = FX.exposure; C.uDof.value = FX.dof; C.uFocus.value.set(FX.focus[0], FX.focus[1], FX.focus[2], FX.focus[3]);
  C.uHorror.value = FX.horror; C.uSat.value = FX.sat; C.uGrain.value = FX.grain; C.uCA.value = FX.ca; C.uGlitch.value = FX.glitch; C.uFlicker.value = FX.flicker; C.uVig.value = FX.vig;
  C.uFade.value = FX.fade; C.uFadeCol.value.set(FX.fadeCol[0], FX.fadeCol[1], FX.fadeCol[2]); C.uFlash.value = FX.flash; C.uRed.value = FX.red; C.uDark.value = FX.dark;
  C.uJump.value = FX.jump; C.uJumpZoom.value = FX.jumpZoom; C.uJumpShake.value.set(FX.jumpShake[0], FX.jumpShake[1]); C.uJumpCA.value = FX.jumpCA; C.uFilter.value = FX.filter; C.uWarp.value = FX.warp;
  if (FX.jumpTex) { C.tJump.value = FX.jumpTex; C.uJumpAsp.value = FX.jumpAsp || 1.2; }
  postPass(P.comp, null);
  RENDER.frames++;
}
// render the current view into an offscreen image (photo mode)
function captureImage(w, h, filter, framePx) {
  var r = RENDER.r, P = RENDER.post, cam = RENDER.cam;
  var oldW = RENDER.w, oldH = RENDER.h, oldPR = RENDER.pr;
  var rt = makeRT(w, h, true), out = new THREE.WebGLRenderTarget(w, h, { type: THREE.UnsignedByteType });
  var oldAsp = cam.aspect, oldView = cam.view ? Object.assign({}, cam.view) : null;
  var oldFov = cam.fov; if (framePx) cam.fov = 2 * Math.atan(Math.tan(oldFov * PI / 360) * framePx / (CAM.Hv || RENDER.h)) * 180 / PI;
  cam.clearViewOffset(); cam.aspect = w / h; cam.updateProjectionMatrix();
  r.setRenderTarget(rt); r.clear(); r.render(RENDER.scene, cam);
  var C = P.comp.uniforms, oldF = C.uFilter.value, oldBloom = C.uHasBloom.value, oldBlur = C.uHasBlur.value, oldRes = C.uRes.value.clone(), oldJ = C.uJump.value, oldFade = C.uFade.value, oldFlash = C.uFlash.value, oldGlitch = C.uGlitch.value;
  C.tScene.value = rt.texture; C.uFilter.value = filter || 0; C.uHasBloom.value = 0; C.uHasBlur.value = 0; C.uRes.value.set(w, h); C.uJump.value = 0; C.uFade.value = 0; C.uFlash.value = 0; C.uGlitch.value = 0;
  postPass(P.comp, out);
  var px = new Uint8Array(w * h * 4); r.readRenderTargetPixels(out, 0, 0, w, h, px);
  C.uFilter.value = oldF; C.uHasBloom.value = oldBloom; C.uHasBlur.value = oldBlur; C.uRes.value.copy(oldRes); C.uJump.value = oldJ; C.uFade.value = oldFade; C.uFlash.value = oldFlash; C.uGlitch.value = oldGlitch;
  r.setRenderTarget(null); rt.dispose(); out.dispose();
  cam.fov = oldFov; applyViewOffset();
  var c = mkCanvas(w, h), g = c.getContext('2d'), id = g.createImageData(w, h);
  for (var y = 0; y < h; y++) { var src = (h - 1 - y) * w * 4; id.data.set(px.subarray(src, src + w * 4), y * w * 4); }
  g.putImageData(id, 0, 0);
  return c;
}

// ---- particles: filing dust, sparkles, LED --------------------------------------------
var PARTS_FX = null;
function initParticles() {
  var N = 400, geo = new THREE.BufferGeometry();
  var pos = new Float32Array(N * 3), col = new Float32Array(N * 3), size = new Float32Array(N);
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.setAttribute('aSize', new THREE.BufferAttribute(size, 1));
  var mat = new THREE.ShaderMaterial({
    uniforms: { uScale: { value: 400 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexColors: true,
    vertexShader: 'attribute float aSize; varying vec3 vC; uniform float uScale; void main(){ vC = color; vec4 mv = modelViewMatrix*vec4(position,1.0); gl_PointSize = aSize*uScale/(-mv.z); gl_Position = projectionMatrix*mv; }',
    fragmentShader: 'varying vec3 vC; void main(){ vec2 p = gl_PointCoord - 0.5; float d = length(p); float a = smoothstep(0.5, 0.0, d); float star = max(smoothstep(0.08,0.0,abs(p.x))*smoothstep(0.5,0.0,abs(p.y)), smoothstep(0.08,0.0,abs(p.y))*smoothstep(0.5,0.0,abs(p.x))); gl_FragColor = vec4(vC*(a*a + star*0.8), 1.0);\n#include <encodings_fragment>\n}'
  });
  var pts = new THREE.Points(geo, mat); pts.frustumCulled = false; pts.userData.noEnv = true; RENDER.scene.add(pts);
  PARTS_FX = { pts: pts, geo: geo, pos: pos, col: col, size: size, N: N, list: [] };
}
function emitParticle(p) { if (!PARTS_FX) return; if (PARTS_FX.list.length >= PARTS_FX.N) PARTS_FX.list.shift(); PARTS_FX.list.push(p); }
function spawnDust(n, speed) {
  var w = n.mesh.localToWorld(V3(RR(-0.004, 0.004), 0, n.hm.zb + n.shape.len));
  emitParticle({ p: w, v: V3(RR(-0.02, 0.02), RR(0.0, 0.02), RR(0.0, 0.03)), g: -0.12, life: RR(0.5, 1.0), t: 0, c: [0.45, 0.42, 0.42], s: RR(0.0006, 0.0012), drag: 3 });
}
function sparkleBurst(worldPos, n, colr) {
  for (var i = 0; i < (n || 14); i++) emitParticle({ p: worldPos.clone(), v: V3(RR(-1, 1), RR(0.2, 1.2), RR(-1, 1)).multiplyScalar(0.06), g: -0.05, life: RR(0.5, 1.1), t: 0, c: colr || [1, 0.8, 0.9], s: RR(0.002, 0.004), drag: 2.5 });
}
function updateParticles(dt) {
  var P = PARTS_FX; if (!P) return;
  var L = P.list;
  for (var i = L.length - 1; i >= 0; i--) { var p = L[i]; p.t += dt; if (p.t > p.life) { L.splice(i, 1); continue; } p.v.y += p.g * dt; p.v.multiplyScalar(Math.exp(-p.drag * dt)); p.p.addScaledVector(p.v, dt); }
  for (var i = 0; i < P.N; i++) {
    var p = L[i];
    if (p) { P.pos[i * 3] = p.p.x; P.pos[i * 3 + 1] = p.p.y; P.pos[i * 3 + 2] = p.p.z; var a = 1 - p.t / p.life; P.col[i * 3] = p.c[0] * a; P.col[i * 3 + 1] = p.c[1] * a; P.col[i * 3 + 2] = p.c[2] * a; P.size[i] = p.s; }
    else { P.size[i] = 0; }
  }
  P.geo.attributes.position.needsUpdate = true; P.geo.attributes.color.needsUpdate = true; P.geo.attributes.aSize.needsUpdate = true;
  P.pts.material.uniforms.uScale.value = ((CAM.Hv || RENDER.h) * RENDER.pr / 2) / Math.tan(RENDER.cam.fov * PI / 360);
}
