// Post-processing passes written for this game. They share one depth texture: the scene is drawn once
// (ScenePass) and everything after reads that picture and its depth.
import * as THREE from 'three';
import { FullScreenQuad, Pass } from 'three/examples/jsm/postprocessing/Pass.js';

const VERT = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';

/** Draws the scene into its own buffer (with a depth texture, optionally multisampled) and hands the picture on. */
export class ScenePass extends Pass {
  constructor(scene, camera, samples) {
    super();
    this.scene = scene; this.camera = camera; this.needsSwap = false;
    this.rt = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples, depthTexture: new THREE.DepthTexture(1, 1) });
    this.quad = new FullScreenQuad(new THREE.ShaderMaterial({ uniforms: { tDiffuse: { value: null } }, vertexShader: VERT, fragmentShader: 'uniform sampler2D tDiffuse; varying vec2 vUv; void main(){ gl_FragColor = texture2D(tDiffuse, vUv); }', depthTest: false, depthWrite: false }));
  }
  get depthTexture() { return this.rt.depthTexture; }
  setSize(w, h) { this.rt.setSize(w, h); }
  render(renderer, writeBuffer, readBuffer) {
    renderer.setRenderTarget(this.rt); renderer.clear(); renderer.render(this.scene, this.camera);
    this.quad.material.uniforms.tDiffuse.value = this.rt.texture;
    renderer.setRenderTarget(this.renderToScreen ? null : readBuffer); this.quad.render(renderer);
  }
  dispose() { this.rt.dispose(); this.quad.material.dispose(); this.quad.dispose(); }
}

/**
 * Air: haze that lies near the ground (thicker in fog and rain) and glows toward the sun.
 * An approximation computed per pixel from depth — not ray-marched light shafts.
 */
export class AirPass extends Pass {
  constructor(camera, depthTexture) {
    super();
    this.camera = camera;
    this.uniforms = {
      tDiffuse: { value: null }, tDepth: { value: depthTexture }, uProjInv: { value: new THREE.Matrix4() }, uViewInv: { value: new THREE.Matrix4() }, uCam: { value: new THREE.Vector3() },
      uSun: { value: new THREE.Vector3(0, 1, 0) }, uFogCol: { value: new THREE.Color() }, uSunCol: { value: new THREE.Color() }, uHaze: { value: 0.0004 },
    };
    this.quad = new FullScreenQuad(new THREE.ShaderMaterial({
      uniforms: this.uniforms, vertexShader: VERT, depthTest: false, depthWrite: false,
      fragmentShader: `uniform sampler2D tDiffuse; uniform sampler2D tDepth; uniform mat4 uProjInv; uniform mat4 uViewInv; uniform vec3 uCam; uniform vec3 uSun; uniform vec3 uFogCol; uniform vec3 uSunCol; uniform float uHaze; varying vec2 vUv;
        void main(){
          vec4 c = texture2D(tDiffuse, vUv); float d = texture2D(tDepth, vUv).x;
          vec4 v = uProjInv * vec4(vUv * 2.0 - 1.0, d * 2.0 - 1.0, 1.0); v /= v.w;
          vec3 rd = (uViewInv * v).xyz - uCam; float t = length(rd); rd /= max(t, 1e-4);
          if (d >= 0.99999) t = 2600.0; // the sky: as if very far away
          const float b = 0.016; // how fast the haze thins with height
          float h0 = max(uCam.y, 0.0), h1 = max(h0 + t * rd.y, 0.0), dh = h1 - h0;
          float dens = abs(dh) < 0.5 ? exp(-h0 * b) : (exp(-h0 * b) - exp(-h1 * b)) / (dh * b); // mean density along the ray
          float fog = 1.0 - exp(-uHaze * t * dens);
          float s = pow(max(dot(rd, uSun), 0.0), 9.0);
          c.rgb = mix(c.rgb, mix(uFogCol, uSunCol, s * 0.65), clamp(fog, 0.0, 1.0));
          gl_FragColor = c; }`,
    }));
  }
  render(renderer, writeBuffer, readBuffer) {
    const u = this.uniforms, cam = this.camera;
    u.tDiffuse.value = readBuffer.texture; u.uProjInv.value.copy(cam.projectionMatrixInverse); u.uViewInv.value.copy(cam.matrixWorld); u.uCam.value.setFromMatrixPosition(cam.matrixWorld);
    renderer.setRenderTarget(this.renderToScreen ? null : writeBuffer); this.quad.render(renderer);
  }
  dispose() { this.quad.material.dispose(); this.quad.dispose(); }
}

/** Depth of field: things far away go soft (and anything right in front of the lens). 13 taps on a disc. */
export class DofPass extends Pass {
  constructor(camera, depthTexture) {
    super();
    this.camera = camera;
    this.uniforms = { tDiffuse: { value: null }, tDepth: { value: depthTexture }, uNear: { value: 0.1 }, uFar: { value: 4000 }, uPx: { value: new THREE.Vector2() }, uStart: { value: 120 }, uEnd: { value: 900 }, uMax: { value: 3.0 } };
    this.quad = new FullScreenQuad(new THREE.ShaderMaterial({
      uniforms: this.uniforms, vertexShader: VERT, depthTest: false, depthWrite: false,
      fragmentShader: `uniform sampler2D tDiffuse; uniform sampler2D tDepth; uniform float uNear; uniform float uFar; uniform vec2 uPx; uniform float uStart; uniform float uEnd; uniform float uMax; varying vec2 vUv;
        float coc(vec2 uv){ float d = texture2D(tDepth, uv).x; float z = uNear * uFar / (uFar - d * (uFar - uNear)); // metres from the camera
          return max(smoothstep(uStart, uEnd, z), 1.0 - smoothstep(0.3, 1.2, z)) * uMax; }
        void main(){
          float r = coc(vUv); vec4 sum = texture2D(tDiffuse, vUv); float w = 1.0;
          if (r > 0.35) { for (int i = 0; i < 12; i++) { float a = float(i) * 2.39996, k = sqrt((float(i) + 0.5) / 12.0);
            vec2 uv = vUv + vec2(cos(a), sin(a)) * k * r * uPx; float wi = clamp(coc(uv) / r, 0.15, 1.0); // sharp things do not smear into the blur
            sum += texture2D(tDiffuse, uv) * wi; w += wi; } }
          gl_FragColor = sum / w; }`,
    }));
  }
  setSize(w, h) { this.uniforms.uPx.value.set(1 / w, 1 / h); }
  render(renderer, writeBuffer, readBuffer) {
    const u = this.uniforms; u.tDiffuse.value = readBuffer.texture; u.uNear.value = this.camera.near; u.uFar.value = this.camera.far;
    renderer.setRenderTarget(this.renderToScreen ? null : writeBuffer); this.quad.render(renderer);
  }
  dispose() { this.quad.material.dispose(); this.quad.dispose(); }
}

/**
 * Ambient occlusion from depth alone: corners, the foot of walls and the underside of things get darker.
 * Half-resolution occlusion (12 taps on a spiral), then a depth-aware blur while it is multiplied onto the picture.
 */
export class AoPass extends Pass {
  constructor(camera, depthTexture) {
    super();
    this.camera = camera;
    this.aoRT = new THREE.WebGLRenderTarget(1, 1, { type: THREE.UnsignedByteType, depthBuffer: false });
    const common = { tDepth: { value: depthTexture }, uNear: { value: 0.1 }, uFar: { value: 4000 }, uPx: { value: new THREE.Vector2() } };
    this.aoQuad = new FullScreenQuad(new THREE.ShaderMaterial({
      uniforms: { ...common, uProjInv: { value: new THREE.Matrix4() }, uProjScale: { value: 1 }, uRadius: { value: 1.4 }, uStrength: { value: 1.0 } }, vertexShader: VERT, depthTest: false, depthWrite: false,
      fragmentShader: `uniform sampler2D tDepth; uniform mat4 uProjInv; uniform float uProjScale; uniform float uRadius; uniform float uStrength; uniform vec2 uPx; varying vec2 vUv;
        vec3 vpos(vec2 uv){ float d = texture2D(tDepth, uv).x; vec4 v = uProjInv * vec4(uv * 2.0 - 1.0, d * 2.0 - 1.0, 1.0); return v.xyz / v.w; }
        void main(){
          float d0 = texture2D(tDepth, vUv).x; if (d0 >= 0.99999) { gl_FragColor = vec4(1.0); return; } // sky
          vec3 p = vpos(vUv), n = normalize(cross(dFdx(p), dFdy(p)));
          float rPx = clamp(uRadius * uProjScale / -p.z, 2.0, 64.0); // the radius in pixels at this distance
          float rot = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) * 6.2832, occ = 0.0;
          for (int i = 0; i < 12; i++) { float k = (float(i) + 0.5) / 12.0, a = rot + float(i) * 2.39996;
            vec3 v = vpos(vUv + vec2(cos(a), sin(a)) * k * rPx * uPx) - p; float dd = dot(v, v);
            occ += max(0.0, dot(n, v) - 0.02 * -p.z * 0.05 - 0.015) / (dd + 0.02) * step(dd, uRadius * uRadius * 4.0); }
          gl_FragColor = vec4(vec3(clamp(1.0 - uStrength * occ * uRadius / 12.0 * 1.6, 0.0, 1.0)), 1.0); }`,
    }));
    this.mixQuad = new FullScreenQuad(new THREE.ShaderMaterial({
      uniforms: { ...common, tDiffuse: { value: null }, tAo: { value: this.aoRT.texture } }, vertexShader: VERT, depthTest: false, depthWrite: false,
      fragmentShader: `uniform sampler2D tDiffuse; uniform sampler2D tAo; uniform sampler2D tDepth; uniform float uNear; uniform float uFar; uniform vec2 uPx; varying vec2 vUv;
        float lin(vec2 uv){ float d = texture2D(tDepth, uv).x; return uNear * uFar / (uFar - d * (uFar - uNear)); }
        void main(){
          float z = lin(vUv), sum = 0.0, w = 0.0;
          for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 uv = vUv + vec2(float(x), float(y)) * uPx * 2.0;
            float wi = 1.0 / (1.0 + abs(lin(uv) - z) * 40.0 / z); sum += texture2D(tAo, uv).r * wi; w += wi; } // do not blur across edges
          vec4 c = texture2D(tDiffuse, vUv); c.rgb *= sum / w; gl_FragColor = c; }`,
    }));
  }
  setSize(w, h) { this.aoRT.setSize(Math.ceil(w / 2), Math.ceil(h / 2)); this.aoQuad.material.uniforms.uPx.value.set(1 / w, 1 / h); this.mixQuad.material.uniforms.uPx.value.set(1 / w, 1 / h); this.h = h; }
  render(renderer, writeBuffer, readBuffer) {
    const cam = this.camera, a = this.aoQuad.material.uniforms, m = this.mixQuad.material.uniforms;
    a.uProjInv.value.copy(cam.projectionMatrixInverse); a.uProjScale.value = (this.h || 720) * 0.5 * cam.projectionMatrix.elements[5];
    m.uNear.value = cam.near; m.uFar.value = cam.far; m.tDiffuse.value = readBuffer.texture;
    renderer.setRenderTarget(this.aoRT); this.aoQuad.render(renderer);
    renderer.setRenderTarget(this.renderToScreen ? null : writeBuffer); this.mixQuad.render(renderer);
  }
  dispose() { this.aoRT.dispose(); this.aoQuad.material.dispose(); this.aoQuad.dispose(); this.mixQuad.material.dispose(); this.mixQuad.dispose(); }
}
