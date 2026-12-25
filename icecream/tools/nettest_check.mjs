// Checks nettest/nettest.js (the "can Gravity reach Supabase?" page) in three made-up worlds:
//   open     the Supabase host answers with CORS headers, no CSP on the loader page         -> every fetch test passes
//   csp      the loader page forbids connections (connect-src 'none'), forms still allowed  -> fetch fails, form passes
//   nocors   the Supabase host answers but without CORS headers                            -> reachable, not readable
// The Supabase host is played by a local server (the loader's NT_SB_URL is pointed at it); nothing leaves this machine.
// usage: node tools/nettest_check.mjs [outdir]
import http from 'http';
import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';
const { chromium } = createRequire(import.meta.url)('playwright');
const out = process.argv[2] || '.';
const SB = 'https://tzccnrnwexewlwogrkuk.supabase.co';
const js = fs.readFileSync('nettest/nettest.js');
const loaderTxt = fs.readFileSync('nettest/loader_nettest.txt', 'utf8');
const html = loaderTxt.slice(loaderTxt.indexOf('<!DOCTYPE html>')).replace('https://ここにNetlifyのURL.netlify.app/', 'http://127.0.0.1:8811/').replace(SB, 'http://127.0.0.1:8813');
const A = http.createServer((req, res) => { // "Netlify"
  const h = { 'Access-Control-Allow-Origin': '*', 'Cross-Origin-Resource-Policy': 'cross-origin', 'X-Content-Type-Options': 'nosniff' };
  const u = req.url.split('?')[0];
  if (u === '/nettest.js') { res.writeHead(200, Object.assign({ 'Content-Type': 'application/javascript; charset=utf-8' }, h)); res.end(js); }
  else if (u === '/index.html') { res.writeHead(200, Object.assign({ 'Content-Type': 'text/html; charset=utf-8' }, h)); res.end('<!doctype html>ok'); }
  else { res.writeHead(404, h); res.end('nope'); }
}).listen(8811, '127.0.0.1');
let csp = '';
const B = http.createServer((req, res) => { // "Gravity"
  const h = { 'Content-Type': 'text/html; charset=utf-8' }; if (csp) h['Content-Security-Policy'] = csp;
  res.writeHead(200, h); res.end(html);
}).listen(8812, '127.0.0.1');

let cors = true; const seen = [];
const S = http.createServer((req, res) => { // "Supabase": answers 401 like a project that got a wrong key
  seen.push(req.method + ' ' + req.url);
  const h = cors ? { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'apikey, content-type, authorization, x-client-info', 'Access-Control-Allow-Methods': 'GET,POST,PUT,PATCH,DELETE,OPTIONS' } : {};
  if (req.method === 'OPTIONS') { res.writeHead(cors ? 200 : 403, h); res.end(); return; }
  res.writeHead(401, Object.assign({ 'Content-Type': 'application/json', 'X-Content-Type-Options': 'nosniff' }, h)); res.end('{"message":"Invalid API key"}');
}).listen(8813, '127.0.0.1');

const worlds = [
  { name: 'open', csp: '', cors: true, want: { N: 'o', A: 'o', B: 'o', C: 'o', D: 'o', E: '?', F: 'o' }, verdict: '○ fetch で' },
  { name: 'csp', csp: "default-src 'none'; script-src 'unsafe-inline' http://127.0.0.1:8811 http://127.0.0.1:8813; style-src 'unsafe-inline'; connect-src 'none'; frame-src *; form-action *", cors: true, want: { N: 'x', A: 'x', B: 'x', C: 'x', D: 'x', E: '?', F: 'o', W: 'x' }, verdict: '× fetch は つかえません' },
  { name: 'cspall', csp: "default-src 'none'; script-src 'unsafe-inline' http://127.0.0.1:8811/nettest.js; style-src 'unsafe-inline'; connect-src 'none'; frame-src 'none'; form-action 'none'", cors: true, want: { N: 'x', A: 'x', B: 'x', C: 'x', D: 'x', E: 'x', F: 'x', W: 'x' }, verdict: '× Supabase と つうしん できません' },
  { name: 'nocors', csp: '', cors: false, want: { N: 'o', A: 'o', B: 'x', C: 'x', D: 'x' }, verdict: '△ Supabase には とどく' },
];
let fails = 0;
const browser = await chromium.launch();
for (const w of worlds) {
  csp = w.csp; cors = w.cors; seen.length = 0;
  const ctx = await browser.newContext({ viewport: { width: 414, height: 896 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
  const page = await ctx.newPage();
  await page.goto('http://localhost:8812/');
  await page.waitForFunction(() => window.__ntReady === true, null, { timeout: 90000 });
  const code = await page.evaluate(() => window.__ntCode), verdict = await page.evaluate(() => document.querySelector('#nt .big').textContent);
  const got = {}; for (const m of code.split(' ')) got[m[0]] = m[1] === '○' ? 'o' : m[1] === '×' ? 'x' : '?';
  let ok = verdict.startsWith(w.verdict);
  for (const k in w.want) if (got[k] !== w.want[k]) ok = false;
  if (!ok) fails++;
  console.log(`${ok ? 'ok  ' : '!! FAIL'} ${w.name}: ${code}  |  ${verdict}`);
  const bad = seen.filter((s) => /password/i.test(s));
  if (bad.length) { fails++; console.log('!! FAIL a request mentions a password', bad); }
  await page.screenshot({ path: path.join(out, `nettest_${w.name}.png`) });
  console.log('   ' + (await page.evaluate(() => document.querySelector('#nt textarea').value)).split('\n').slice(2, 10).join('\n   '));
  await ctx.close();
}
await browser.close(); A.close(); B.close(); S.close();
console.log(fails ? `${fails} FAILED` : 'all nettest worlds behave as expected');
process.exit(fails ? 1 : 0);
