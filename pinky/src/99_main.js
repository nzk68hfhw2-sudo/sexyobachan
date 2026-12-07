// temporary hand preview harness
var RENDER = {};
function boot() {
  setupPage();
  loadThree(function () {
    var r = new THREE.WebGLRenderer({ antialias: true });
    r.setPixelRatio(Math.min(2, window.devicePixelRatio || 1)); r.setSize(innerWidth, innerHeight);
    r.outputEncoding = THREE.sRGBEncoding; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.0;
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.physicallyCorrectLights = false;
    CANVAS_HOST.appendChild(r.domElement);
    var scene = new THREE.Scene(); scene.background = new THREE.Color('#2a2430');
    var cam = new THREE.PerspectiveCamera(32, innerWidth / innerHeight, 0.01, 20);
    var hemi = new THREE.HemisphereLight(0xfff4f2, 0x8a6f72, 0.35); scene.add(hemi);
    var key = new THREE.DirectionalLight(0xfff2e8, 1.1); key.position.set(0.25, 0.9, 0.35); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); var sc = key.shadow.camera; sc.left = sc.bottom = -0.15; sc.right = sc.top = 0.15; sc.near = 0.1; sc.far = 3; key.shadow.bias = -0.0005; key.shadow.radius = 3; scene.add(key);
    var fill = new THREE.DirectionalLight(0xffd6e4, 0.45); fill.position.set(-0.6, 0.3, -0.2); scene.add(fill);
    var floor = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshStandardMaterial({ color: '#3b3440', roughness: 0.9 })); floor.rotation.x = -PI / 2; floor.position.y = -0.034; floor.receiveShadow = true; scene.add(floor);
    var t0 = performance.now();
    var P = { skin: '#efc2a6' };
    try { var q = new URLSearchParams(location.search); if (q.get('six')) P.sixth = true; if (q.get('long')) P.longF = true; if (q.get('ej')) P.extraJoint = +q.get('ej'); } catch (e) { }
    var hand = createHand(P); scene.add(hand.group);
    addNailsToHand(hand); hand.nails.forEach(function(n){ n.shape.len = 0.003; rebuildNailMesh(n); n.gCol.fillStyle='rgba(240,120,160,0.95)'; n.gCol.fillRect(0,0,n.W,n.H*0.62); n.gFx.fillStyle='rgba(0,140,0,255)'; n.gFx.fillRect(0,n.H*0.35,n.W,n.H*0.3); n.dirty.col=n.dirty.fx=true; nailSync(n); });
    var testS = new URLSearchParams(location.search).get('still');
    var genMs = performance.now() - t0;
    RENDER = { r: r, scene: scene, cam: cam, hand: hand };
    RENDER.draw = function(){ frame(); return 1; };
    var view = { yaw: 0, pitch: 0.95, dist: 0.30, tx: 0.0, ty: 0.0, tz: 0.075 };
    RENDER.view = view;
    function frame() {
      if (!testS) requestAnimationFrame(frame);
      cam.position.set(view.tx + Math.sin(view.yaw) * Math.cos(view.pitch) * view.dist, view.ty + Math.sin(view.pitch) * view.dist, view.tz + Math.cos(view.yaw) * Math.cos(view.pitch) * view.dist);
      cam.lookAt(view.tx, view.ty, view.tz);
      r.render(scene, cam);
      if (testS) RENDER.stillDone = (RENDER.stillDone||0)+1;
    }
    frame();
    window.__ppReady = true; window.__ppGen = genMs;
  });
}
if (TEST) window.__ppEval = function (c) { return eval(c); };
boot();
