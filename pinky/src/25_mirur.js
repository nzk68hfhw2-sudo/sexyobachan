// =============================================================================
// Mirur (ミルル) — original salon mascot, drawn procedurally on canvas
// variants: normal | wave | wink | talk | tip | odd1 | odd2 | true
// =============================================================================
var MIRUR_CACHE = {};
function mirurCanvas(variant, size) {
  size = size || 256; var key = variant + ':' + size;
  if (MIRUR_CACHE[key]) return MIRUR_CACHE[key];
  var c = mkCanvas(size, size), g = c.getContext('2d'), s = size / 256;
  g.scale(s, s);
  var v = variant || 'normal';
  var odd = v === 'odd1' ? 1 : v === 'odd2' ? 2 : v === 'true' ? 3 : 0;
  var pink = odd >= 3 ? '#e9a3b6' : '#f7b7c8', pinkD = odd >= 3 ? '#c27b90' : '#e894ab', cream = odd >= 3 ? '#f1dadd' : '#fff1f3', mint = '#9ed9c6';
  g.lineJoin = 'round'; g.lineCap = 'round';
  var OL = odd >= 2 ? '#3b1a24' : '#7a4654';
  // shadow
  g.fillStyle = 'rgba(91,58,68,0.18)'; g.beginPath(); g.ellipse(128, 236, 62, 10, 0, 0, TAU); g.fill();
  // tail
  g.strokeStyle = OL; g.lineWidth = 16; g.beginPath(); g.moveTo(170, 205); g.bezierCurveTo(222, 200, 226, 150, 204, 140); g.stroke();
  g.strokeStyle = pink; g.lineWidth = 11; g.beginPath(); g.moveTo(170, 205); g.bezierCurveTo(222, 200, 226, 150, 204, 140); g.stroke();
  // body
  g.fillStyle = pink; g.strokeStyle = OL; g.lineWidth = 3.5;
  g.beginPath(); g.ellipse(128, 196, 50, 40, 0, 0, TAU); g.fill(); g.stroke();
  // polish-bottle pendant on the chest
  g.strokeStyle = '#cfae6b'; g.lineWidth = 2; g.beginPath(); g.moveTo(104, 166); g.quadraticCurveTo(128, 186, 152, 166); g.stroke();
  g.fillStyle = odd >= 3 ? '#8e1f2b' : '#e8879f'; roundRect(g, 120, 182, 16, 20, 5); g.fill(); g.strokeStyle = OL; g.lineWidth = 2; g.stroke();
  g.fillStyle = '#fff7ee'; roundRect(g, 123, 175, 10, 8, 2); g.fill(); g.stroke();
  g.fillStyle = 'rgba(255,255,255,0.7)'; g.fillRect(123, 186, 3, 9);
  // head
  g.fillStyle = pink; g.strokeStyle = OL; g.lineWidth = 3.5;
  // ears
  function ear(x, dir) {
    g.fillStyle = pink; g.beginPath(); g.moveTo(x - 26 * dir, 70); g.quadraticCurveTo(x - 8 * dir, 10, x + 26 * dir, 52); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = mint; g.beginPath(); g.moveTo(x - 14 * dir, 64); g.quadraticCurveTo(x - 4 * dir, 28, x + 14 * dir, 55); g.closePath(); g.fill();
  }
  ear(78, 1); ear(178, -1);
  g.fillStyle = pink; g.beginPath(); g.ellipse(128, 104, 74, 62, 0, 0, TAU); g.fill(); g.stroke();
  // muzzle
  g.fillStyle = cream; g.beginPath(); g.ellipse(128, 128, 36, 24, 0, 0, TAU); g.fill();
  // curled tuft on the head
  g.strokeStyle = OL; g.lineWidth = 7; g.beginPath(); g.moveTo(124, 46); g.bezierCurveTo(120, 20, 150, 14, 152, 32); g.bezierCurveTo(153, 44, 138, 44, 140, 34); g.stroke();
  g.strokeStyle = pink; g.lineWidth = 4; g.beginPath(); g.moveTo(124, 46); g.bezierCurveTo(120, 20, 150, 14, 152, 32); g.bezierCurveTo(153, 44, 138, 44, 140, 34); g.stroke();
  if (odd >= 3) { g.strokeStyle = '#a3172c'; g.lineWidth = 3; g.beginPath(); g.moveTo(170, 46); g.bezierCurveTo(200, 70, 220, 120, 236, 200); g.stroke(); }
  // eyes
  function eye(x, wink) {
    if (wink) { g.strokeStyle = OL; g.lineWidth = 4; g.beginPath(); g.moveTo(x - 14, 98); g.quadraticCurveTo(x, 86, x + 14, 98); g.stroke(); return; }
    if (odd >= 3) { g.fillStyle = '#0b0508'; g.beginPath(); g.ellipse(x, 96, 17, 21, 0, 0, TAU); g.fill(); g.fillStyle = 'rgba(163,23,44,0.9)'; g.beginPath(); g.arc(x + 2, 100, 2.4, 0, TAU); g.fill(); return; }
    g.fillStyle = '#3a2230'; g.beginPath(); g.ellipse(x, 96, 15, 19, 0, 0, TAU); g.fill();
    if (odd >= 2) { g.fillStyle = '#c9a23a'; g.beginPath(); g.ellipse(x, 96, 10, 15, 0, 0, TAU); g.fill(); g.fillStyle = '#120509'; g.beginPath(); g.ellipse(x, 96, 2.2, 13, 0, 0, TAU); g.fill(); return; }
    var gr = g.createLinearGradient(0, 80, 0, 114); gr.addColorStop(0, '#3a2230'); gr.addColorStop(1, '#6fcab0');
    g.fillStyle = gr; g.beginPath(); g.ellipse(x, 99, 11, 13, 0, 0, TAU); g.fill();
    if (odd < 1) { g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x - 5, 89, 5.5, 6.5, -0.3, 0, TAU); g.fill(); g.beginPath(); g.arc(x + 6, 106, 2.6, 0, TAU); g.fill(); }
    else { g.fillStyle = 'rgba(255,255,255,0.5)'; g.beginPath(); g.arc(x + 4, 92, 2, 0, TAU); g.fill(); }
  }
  eye(98, false); eye(158, v === 'wink');
  // blush
  if (odd < 3) { g.fillStyle = odd >= 2 ? 'rgba(200,60,80,0.35)' : 'rgba(255,128,160,0.45)'; g.beginPath(); g.ellipse(80, 124, 13, 8, 0, 0, TAU); g.ellipse(176, 124, 13, 8, 0, 0, TAU); g.fill(); }
  // nose (heart)
  g.fillStyle = odd >= 3 ? '#5a1a26' : '#e8879f'; heartPath(g, 128, 117, 6); g.fill();
  // mouth
  g.strokeStyle = OL; g.lineWidth = 3;
  if (v === 'talk' || odd >= 2) {
    g.fillStyle = odd >= 2 ? '#2a0c14' : '#d45f7c'; g.beginPath();
    var mw = odd >= 3 ? 30 : odd >= 2 ? 20 : 11;
    g.moveTo(128 - mw, 126); g.quadraticCurveTo(128, odd >= 3 ? 158 : 146, 128 + mw, 126); g.quadraticCurveTo(128, 132, 128 - mw, 126); g.fill(); g.stroke();
    if (odd >= 2) { g.fillStyle = '#f5efe6'; for (var t = 0; t < (odd >= 3 ? 9 : 5); t++) { var tx = 128 - mw + 4 + t * ((2 * mw - 8) / ((odd >= 3 ? 9 : 5) - 1)); g.beginPath(); g.moveTo(tx - 3, 128); g.lineTo(tx, 136 + (odd >= 3 ? 4 : 0)); g.lineTo(tx + 3, 128); g.fill(); } }
  } else {
    g.beginPath(); g.moveTo(112, 128); g.quadraticCurveTo(120, 138, 128, 128); g.quadraticCurveTo(136, 138, 144, 128); g.stroke();
  }
  // whiskers
  g.strokeStyle = odd >= 2 ? 'rgba(60,20,30,0.7)' : 'rgba(207,174,107,0.9)'; g.lineWidth = 2;
  [[-1, 0], [1, 0]].forEach(function (d) { for (var i = 0; i < 3; i++) { g.beginPath(); g.moveTo(128 + d[0] * 44, 118 + i * 7); g.lineTo(128 + d[0] * 74, 110 + i * 11); g.stroke(); } });
  // paws (raised when waving / tip)
  var claws = odd >= 2 ? ['#8e1f2b', '#8e1f2b', '#8e1f2b', '#8e1f2b'] : ['#f4a9bc', '#9ed9c6', '#f4a9bc', '#9ed9c6'];
  function paw(x, y, raised) {
    g.fillStyle = pink; g.strokeStyle = OL; g.lineWidth = 3;
    g.beginPath(); g.ellipse(x, y, 17, 15, 0, 0, TAU); g.fill(); g.stroke();
    for (var i = 0; i < 4; i++) {
      var a = -PI / 2 + (i - 1.5) * 0.42, cx = x + Math.cos(a) * 15, cy = y + Math.sin(a) * 14;
      var long = odd >= 3 && i === 3;
      g.fillStyle = claws[i]; g.beginPath(); g.ellipse(cx, cy - (long ? 9 : 2), 3.4, long ? 12 : 4.5, a + PI / 2, 0, TAU); g.fill();
      g.strokeStyle = OL; g.lineWidth = 1.2; g.stroke();
    }
  }
  if (v === 'wave' || v === 'tip' || odd >= 3) paw(70, 160, true); else paw(96, 214, false);
  paw(160, 214, false);
  if (v === 'tip') { g.save(); g.translate(64, 150); g.rotate(-0.6); g.fillStyle = '#cfae6b'; g.fillRect(-3, -50, 6, 40); g.fillStyle = '#e8879f'; g.beginPath(); g.moveTo(-4, -50); g.lineTo(0, -64); g.lineTo(4, -50); g.fill(); g.restore(); }
  if (odd >= 3) {
    // pinky promise string from the long claw
    g.strokeStyle = '#a3172c'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(76, 134); g.bezierCurveTo(40, 120, 20, 170, 6, 250); g.stroke();
  }
  MIRUR_CACHE[key] = c;
  return c;
}
var MIRUR_URL = {};
function mirurURL(variant) { if (!MIRUR_URL[variant]) MIRUR_URL[variant] = mirurCanvas(variant, 256).toDataURL('image/png'); return MIRUR_URL[variant]; }
