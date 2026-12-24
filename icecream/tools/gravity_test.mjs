// "Gravity condition" test.
//  - origin A (http://127.0.0.1:8801) plays Netlify: serves dist/ with the headers from dist/_headers
//  - origin B (http://localhost:8802) plays Gravity: serves ONLY the loader page (loader.txt with the URL filled in),
//    with a CSP that forbids every network connection (connect-src 'none') and every sub-resource except that one script.
//  - a headless iPhone-sized touch browser then plays from the title to handing over an ice cream (tools/play_public.mjs).
import http from 'http';
import fs from 'fs';
import path from 'path';
import { spawn } from 'child_process';
const dist = path.resolve('dist');
const hdr = {};
{ // parse _headers ("/*" block only)
  const lines = fs.readFileSync(path.join(dist, '_headers'), 'utf8').split('\n'); let on = false;
  for (const l of lines) { if (/^\S/.test(l)) on = l.trim() === '/*'; else if (on && l.includes(':')) { const i = l.indexOf(':'); hdr[l.slice(0, i).trim()] = l.slice(i + 1).trim(); } }
}
const hits = [];
const A = http.createServer((req, res) => {
  hits.push(req.url);
  const f = path.join(dist, req.url.split('?')[0] === '/' ? 'index.html' : req.url.split('?')[0]);
  if (!f.startsWith(dist) || !fs.existsSync(f)) { res.writeHead(404, hdr); res.end('nope'); return; }
  res.writeHead(200, Object.assign({ 'Content-Type': f.endsWith('.js') ? 'application/javascript; charset=utf-8' : 'text/html; charset=utf-8' }, hdr)); fs.createReadStream(f).pipe(res);
}).listen(8801, '127.0.0.1');
const loaderTxt = fs.readFileSync(path.join(dist, 'loader.txt'), 'utf8');
const html = loaderTxt.slice(loaderTxt.indexOf('<!DOCTYPE html>')).replace('https://ここにNetlifyのURL.netlify.app/', 'http://127.0.0.1:8801/');
// ('unsafe-eval' is only for the test driver, which injects its checks as strings; it does not open any network path)
const CSP = "default-src 'none'; script-src 'unsafe-inline' 'unsafe-eval' http://127.0.0.1:8801/game.js; style-src 'unsafe-inline'; img-src data: blob:; media-src data: blob:; connect-src 'none'; font-src 'none'; worker-src 'none'; frame-src 'none'; object-src 'none'";
const B = http.createServer((req, res) => {
  if (req.url !== '/') { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Content-Security-Policy': CSP }); res.end(html);
}).listen(8802, '127.0.0.1');
const out = process.argv[2] || '.';
// the player is tools/play_public.mjs: it drives the PUBLIC build (no test handle) by touch and DOM text only
const child = spawn('node', ['tools/play_public.mjs', out], { env: Object.assign({}, process.env, { ICE_URL: 'http://localhost:8802/', ICE_UA: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1' }) });
let log = '';
child.stdout.on('data', (d) => { log += d; process.stdout.write(d); }); child.stderr.on('data', (d) => { log += d; process.stderr.write(d); });
child.on('exit', (code) => {
  console.log('files requested from origin A:', JSON.stringify(hits)); console.log('CSP on the loader page:', CSP);
  const two = /requests made by the page \(2\)/.test(log), clean = /no console errors/.test(log), fails = (log.match(/!! FAIL/g) || []).length;
  const ok = !code && two && clean && !fails && hits.length === 1 && hits[0] === '/game.js';
  console.log(ok ? 'GRAVITY TEST PASSED: one script, two requests in total, no connections, no console errors, ice cream handed over' : `GRAVITY TEST FAILED (exit ${code}, two requests ${two}, clean console ${clean}, failed checks ${fails})`);
  A.close(); B.close(); process.exit(ok ? 0 : 1);
});
