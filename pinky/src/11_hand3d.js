// =============================================================================
// Hand -> THREE.SkinnedMesh with bones + realistic skin material
// =============================================================================
var GLSL_NOISE = [
  'float ppHash3(vec3 p){ p = fract(p*0.3183099+vec3(.1,.2,.3)); p*=17.0; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }',
  'float ppNoise3(vec3 x){ vec3 i=floor(x); vec3 f=fract(x); f=f*f*(3.0-2.0*f);',
  ' return mix(mix(mix(ppHash3(i),ppHash3(i+vec3(1,0,0)),f.x),mix(ppHash3(i+vec3(0,1,0)),ppHash3(i+vec3(1,1,0)),f.x),f.y),',
  '  mix(mix(ppHash3(i+vec3(0,0,1)),ppHash3(i+vec3(1,0,1)),f.x),mix(ppHash3(i+vec3(0,1,1)),ppHash3(i+vec3(1,1,1)),f.x),f.y),f.z); }',
  'float ppHash2(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }',
  'vec2 ppHash22(vec2 p){ return fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))))*43758.5453); }',
  'float ppNoise2(vec2 x){ vec2 i=floor(x); vec2 f=fract(x); f=f*f*(3.0-2.0*f); return mix(mix(ppHash2(i),ppHash2(i+vec2(1,0)),f.x),mix(ppHash2(i+vec2(0,1)),ppHash2(i+vec2(1,1)),f.x),f.y); }',
  'vec3 ppPerturb(vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float fd){',
  ' vec3 vSigmaX = dFdx(surf_pos); vec3 vSigmaY = dFdy(surf_pos); vec3 vN = surf_norm;',
  ' vec3 R1 = cross(vSigmaY, vN); vec3 R2 = cross(vN, vSigmaX); float fDet = dot(vSigmaX, R1) * fd;',
  ' vec3 vGrad = sign(fDet) * (dHdxy.x * R1 + dHdxy.y * R2); return normalize(abs(fDet) * surf_norm - vGrad); }'
].join('\n');

var SKIN_TONES = ['#f6d3bd', '#efc2a6', '#e7b393', '#dba17f', '#c98c66', '#a9704d', '#87543a', '#f3cdb8'];

function makeSkinMaterial(opt) {
  opt = opt || {};
  var U = {
    uSkin: { value: new THREE.Color(opt.skin || '#efc2a6') },
    uAge: { value: opt.age || 0 },
    uGray: { value: 0 },
    uMoles: { value: [new THREE.Vector4(0, 0, 0, 0), new THREE.Vector4(0, 0, 0, 0), new THREE.Vector4(0, 0, 0, 0), new THREE.Vector4(0, 0, 0, 0)] },
    uKeyDir: { value: new THREE.Vector3(0.3, 1, 0.4).normalize() },
    uKeyCol: { value: new THREE.Color(1, 0.95, 0.9) },
    uStitch: { value: 0 },
    uBumpK: { value: 1.0 }
  };
  var m = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.52, metalness: 0, clearcoat: 0.08, clearcoatRoughness: 0.55, skinning: true });
  m.userData.U = U;
  m.onBeforeCompile = function (sh) {
    for (var k in U) sh.uniforms[k] = U[k];
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec4 aInfo;\nvarying vec4 vInfo;\nvarying vec3 vRest;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvInfo = aInfo; vRest = position;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec4 vInfo; varying vec3 vRest;\nuniform vec3 uSkin; uniform float uAge; uniform float uGray; uniform vec4 uMoles[4]; uniform vec3 uKeyDir; uniform vec3 uKeyCol; uniform float uStitch; uniform float uBumpK;\n' + GLSL_NOISE + '\n' + [
        'float skinH(vec3 p){',
        ' float h = ppNoise3(p*2.6)*0.55 + ppNoise3(p*5.3)*0.3;',
        ' h *= 0.06;',
        ' float t = vInfo.x; float dors = vInfo.y;',
        ' if (abs(t) < 8.0) {',
        '  float n = ppNoise3(p*vec3(0.9,0.9,0.9));',
        '  if (dors > 0.0) { float fall = exp(-t*t/6.5); float w = sin(t*3.6 + n*3.0); h -= smoothstep(0.35,0.95,w)*fall*(0.22+uAge*0.25)*smoothstep(0.05,0.55,dors); }',
        '  else { float fall = exp(-t*t/0.6); h -= fall*0.35*smoothstep(-0.05,-0.5,dors); }',
        ' }',
        ' h += (ppNoise3(p*vec3(0.5,2.4,0.5))-0.5)*0.05*(0.4+uAge);',
        ' h += vInfo.w*0.22;',
        ' return h;',
        '}'].join('\n'))
      .replace('#include <color_fragment>', [
        '#include <color_fragment>',
        'vec3 pmm = vRest*1000.0;',
        'vec3 sc = uSkin;',
        'float mott = ppNoise3(pmm*0.18);',
        'sc *= 0.93 + 0.1*mott;',
        'sc = mix(sc, sc*vec3(1.06,0.80,0.78), vInfo.z*0.55);',
        'sc = mix(sc, sc*vec3(0.86,0.90,1.06), vInfo.w*0.45);',
        'if (abs(vInfo.x) < 4.0 && vInfo.y > 0.2) sc = mix(sc, sc*vec3(0.96,0.86,0.84), exp(-vInfo.x*vInfo.x/5.0)*0.45);',
        'for (int i=0;i<4;i++){ if (uMoles[i].w > 0.0) { float dm = length(vRest - uMoles[i].xyz); sc = mix(sc, vec3(0.30,0.19,0.15), smoothstep(uMoles[i].w, uMoles[i].w*0.45, dm)); } }',
        'float lum = dot(sc, vec3(0.3,0.55,0.15));',
        'sc = mix(sc, vec3(0.50,0.56,0.58)*lum*1.4, uGray);',
        'diffuseColor.rgb = sc;'
      ].join('\n'))
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = clamp(0.50 + (ppNoise3(pmm*1.3)-0.5)*0.18 - vInfo.z*0.06 + uGray*0.15, 0.25, 0.9);')
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n{ float hh = skinH(pmm) * 0.00042 * uBumpK; normal = ppPerturb(-vViewPosition, normal, vec2(dFdx(hh), dFdy(hh)), faceDirection); }')
      .replace('#include <lights_fragment_end>', [
        '#include <lights_fragment_end>',
        '{ vec3 Lv = normalize((viewMatrix*vec4(uKeyDir,0.0)).xyz); vec3 Vv = normalize(vViewPosition);',
        '  float nl = dot(normal, Lv);',
        '  float wrap = max(0.0, (nl + 0.6)/1.6) - max(0.0, nl);',
        '  float back = pow(max(0.0, dot(-normal, Lv)), 2.0)*(0.4+vInfo.z);',
        '  float rim = pow(1.0 - max(dot(geometryNormal, Vv),0.0), 3.0);',
        '  vec3 sss = vec3(1.0,0.32,0.22)*(1.0-uGray*0.8);',
        '  reflectedLight.directDiffuse += diffuseColor.rgb * sss * (wrap*0.55 + back*0.25) * uKeyCol;',
        '  reflectedLight.indirectDiffuse += diffuseColor.rgb * sss * rim * 0.22 * (0.6+vInfo.z);',
        '}'
      ].join('\n'));
  };
  return m;
}

// -----------------------------------------------------------------------------
var HAND_CACHE = {};
function handKey(P) { return JSON.stringify([P.len || 1, P.thick || 1, P.palm || 1, !!P.sixth, P.extraJoint || 0, !!P.longF, P.spread || 1, P.res || 0]); }
function buildHandGeometry(P) {
  var key = handKey(P);
  if (HAND_CACHE[key]) return HAND_CACHE[key];
  var H = HANDGEN.build(P);
  var g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(H.pos, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(H.nor, 3));
  g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(H.skI, 4));
  g.setAttribute('skinWeight', new THREE.BufferAttribute(H.skW, 4));
  g.setAttribute('aInfo', new THREE.BufferAttribute(H.info, 4));
  var idx = H.nv > 65535 ? new Uint32Array(H.idx) : new Uint16Array(H.idx);
  g.setIndex(new THREE.BufferAttribute(idx, 1));
  g.computeBoundingSphere();
  var out = { H: H, geo: g };
  // keep cache small
  var keys = Object.keys(HAND_CACHE); if (keys.length > 3) { HAND_CACHE[keys[0]].geo.dispose(); delete HAND_CACHE[keys[0]]; }
  HAND_CACHE[key] = out;
  return out;
}

// frame -> quaternion
function frameQuat(f) { var m = new THREE.Matrix4().makeBasis(new THREE.Vector3().fromArray(f.x), new THREE.Vector3().fromArray(f.y), new THREE.Vector3().fromArray(f.z)); return new THREE.Quaternion().setFromRotationMatrix(m); }

function createHand(P) {
  P = P || {};
  var built = buildHandGeometry(P), H = built.H, SK = H.skeleton;
  var group = new THREE.Group(); group.name = 'hand';
  var bones = [];
  SK.bones.forEach(function (b, i) {
    var bone = new THREE.Bone(); bone.name = b.name;
    bone.userData.def = b;
    bones.push(bone);
  });
  // set local transforms
  SK.bones.forEach(function (b, i) {
    var bone = bones[i], wq = frameQuat(b.frame), wp = new THREE.Vector3().fromArray(b.frame.o);
    if (b.parent < 0) { bone.position.copy(wp); bone.quaternion.copy(wq); group.add(bone); }
    else {
      var pb = SK.bones[b.parent], pq = frameQuat(pb.frame), pp = new THREE.Vector3().fromArray(pb.frame.o);
      var inv = pq.clone().invert();
      bone.position.copy(wp.clone().sub(pp).applyQuaternion(inv));
      bone.quaternion.copy(inv.multiply(wq));
      bones[b.parent].add(bone);
    }
    bone.userData.restQ = bone.quaternion.clone();
    bone.userData.restP = bone.position.clone();
  });
  var mat = makeSkinMaterial({ skin: P.skin, age: P.age });
  var mesh = new THREE.SkinnedMesh(built.geo, mat);
  mesh.castShadow = true; mesh.receiveShadow = true; mesh.frustumCulled = false;
  group.add(mesh);
  group.updateMatrixWorld(true);
  var skel = new THREE.Skeleton(bones);
  mesh.bind(skel);
  var hand = { group: group, mesh: mesh, bones: bones, skel: skel, H: H, P: P, mat: mat, fingers: SK.fingers, nails: [], pose: {} };
  // moles
  if (P.moles) P.moles.forEach(function (m, i) { if (i < 4) mat.userData.U.uMoles.value[i].set(m[0], m[1], m[2], m[3] || 0.0011); });
  return hand;
}

// ---- posing ------------------------------------------------------------------
// pose = { curl:[5], spread:0, thumbOut:0, wave:0 } values in radians added on rest
var _qa, _ax;
function applyHandPose(hand, pose) {
  if (!_qa) { _qa = new THREE.Quaternion(); _ax = new THREE.Vector3(); }
  var SK = hand.H.skeleton;
  hand.bones.forEach(function (bone, i) {
    var d = SK.bones[i];
    bone.quaternion.copy(bone.userData.restQ);
    bone.position.copy(bone.userData.restP);
    if (d.finger < 0) return;
    var fi = d.finger, curl = (pose.curl && pose.curl[Math.min(fi, pose.curl.length - 1)]) || 0;
    var segW = d.seg === 0 ? 0.9 : d.seg === 1 ? 1.1 : 0.8;
    if (d.finger === 0) segW = d.seg === 0 ? 0.25 : 0.7;
    var ang = curl * segW;
    if (pose.extra && pose.extra[i]) ang += pose.extra[i];
    if (ang) { _qa.setFromAxisAngle(_ax.set(1, 0, 0), ang); bone.quaternion.multiply(_qa); }
    if (d.seg === 0 && pose.spread) { var sp = (fi - 2.5) * -0.08 * pose.spread; if (fi === 0) sp = -0.25 * pose.spread; _qa.setFromAxisAngle(_ax.set(0, 1, 0), sp); bone.quaternion.premultiply(_qa); }
    if (pose.stretch && d.seg >= 0 && d.finger > 0) bone.scale.set(1, 1, pose.stretch); else bone.scale.set(1, 1, 1);
  });
}
