// =====================================================================
// BRIDGE — the only surface the TypeScript side (src/**/*.ts) talks to. Small and explicit on purpose:
// each entry becomes a normal typed import once the file that owns the data is converted to a module.
// =====================================================================
import './48_bowl.js'; // load order: the previous file first
import { $, camPitch, camYaw, player, pushOut, renderer, setCamPitch, setCamYaw, setStarGot, starGot, stars, state, toast, updateStarHud } from './main.js';
import { world } from './10_destroy.js';
import { drive, toggleCar } from './11_cars.js';
import { banner, setEventT } from './13_chaos.js';
import { ufo } from './18_ufo.js';
import { tank } from './29_tank.js';
export const bridge = {
  api: 1,
  paused: false, // while true the main loop renders but nothing advances
  simSec: 0, // simulated seconds since the page loaded (main.js adds each frame's dt)
  perf: { frames: 0, updMs: 0, renMs: 0 }, // running totals per frame: game update and render submission, in ms
  // what the last frame drew (three.js counters), plus what is alive on the GPU
  renderInfo() { const i = renderer.info; return { calls: i.render.calls, triangles: i.render.triangles, geometries: i.memory.geometries, textures: i.memory.textures, programs: i.programs ? i.programs.length : 0 }; },
  holdEvents(sec) { setEventT(sec); }, // seconds until the next random city event (the benchmark keeps them away)
  get state() { return state; },
  inVehicle() { return !!(drive.car || tank.ride || ufo.ride); },
  // a snapshot of the play session (see src/save/save.ts for the stored shape)
  capture() {
    const v = tank.ride ? tank : drive.car || null; // in a vehicle, save where the vehicle is: you load on foot at that spot
    return {
      name: $('hudName').textContent || '', char: player.seated ? 'B' : 'A',
      player: { x: v ? v.x : player.pos.x, y: v || ufo.ride ? 0 : player.pos.y, z: v ? v.z : player.pos.z, facing: player.facing },
      cam: { yaw: camYaw, pitch: camPitch }, stars: starGot, chaos: Math.floor(world.chaos), heat: world.heat || 0,
    };
  },
  apply(s) {
    if (drive.car || tank.ride || ufo.ride) toggleCar(); // get out first
    player.seated = s.char === 'B';
    player.pos.set(s.player.x, Math.max(0, s.player.y), s.player.z); player.vel.set(0, 0, 0); player.vy = 0; player.onGround = false; player.roof = null; player.facing = s.player.facing;
    pushOut(player.pos, 0.42); // a building may have grown back over the spot
    setCamYaw(s.cam.yaw); setCamPitch(s.cam.pitch);
    setStarGot(s.stars); updateStarHud(); // collected stars reappear elsewhere by themselves (14_missions.js), so only the count is restored
    for (const st of stars) if (!st.got && Math.hypot(st.p.x - player.pos.x, st.p.z - player.pos.z) < 4) st.got = true; // a star sitting on the load spot would be collected a second time: treat it as taken, it comes back elsewhere
    world.chaos = s.chaos; world.heat = s.heat;
  },
  toast(m) { toast(m); },
  banner(a, b) { banner(a, b); },
};
window.GC = bridge;
