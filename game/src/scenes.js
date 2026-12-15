// Twinlight Atelier scenes: five hand-drawn vector panels.
// Each scene draws the same picture twice; the right panel receives a set of
// active difference ids and quietly changes exactly those details.
const TAU = Math.PI * 2;
function circ(c, x, y, r, fill) { c.fillStyle = fill; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }
function ell(c, x, y, rx, ry, fill, rot = 0) { c.fillStyle = fill; c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); c.fill(); }
function rect(c, x, y, w, h, fill, r = 0) { c.fillStyle = fill; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); }
function tri(c, x1, y1, x2, y2, x3, y3, fill) { c.fillStyle = fill; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.lineTo(x3, y3); c.closePath(); c.fill(); }
function line(c, x1, y1, x2, y2, stroke, w = 3) { c.strokeStyle = stroke; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); }
function ring(c, x, y, r, stroke, w = 3) { c.strokeStyle = stroke; c.lineWidth = w; c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke(); }
function star(c, x, y, r, fill) {
  c.fillStyle = fill; c.beginPath();
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; const px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr; i ? c.lineTo(px, py) : c.moveTo(px, py); }
  c.closePath(); c.fill();
}
function grad(c, W, H, stops) { const g = c.createLinearGradient(0, 0, 0, H); for (const [o, col] of stops) g.addColorStop(o, col); c.fillStyle = g; c.fillRect(0, 0, W, H); }
function cloud(c, x, y, s, fill) { ell(c, x, y, 46 * s, 17 * s, fill); ell(c, x - 30 * s, y + 5 * s, 30 * s, 13 * s, fill); ell(c, x + 32 * s, y + 5 * s, 32 * s, 14 * s, fill); }
function bird(c, x, y, s, col) { c.strokeStyle = col; c.lineWidth = 2.4 * s; c.lineCap = 'round'; c.beginPath(); c.arc(x - 8 * s, y, 8 * s, Math.PI * 1.15, Math.PI * 1.95); c.stroke(); c.beginPath(); c.arc(x + 8 * s, y, 8 * s, Math.PI * 1.05, Math.PI * 1.85); c.stroke(); }
function flower(c, x, y, s, petal, core = '#ffd166') { for (let i = 0; i < 5; i++) { const a = i * TAU / 5; ell(c, x + Math.cos(a) * 8 * s, y + Math.sin(a) * 8 * s, 7 * s, 5 * s, petal, a); } circ(c, x, y, 4.5 * s, core); }
function lantern(c, x, y, s, body, glow = true) {
  if (glow) { const g = c.createRadialGradient(x, y, 2, x, y, 42 * s); g.addColorStop(0, 'rgba(255,190,90,.55)'); g.addColorStop(1, 'rgba(255,190,90,0)'); c.fillStyle = g; c.fillRect(x - 44 * s, y - 44 * s, 88 * s, 88 * s); }
  ell(c, x, y, 17 * s, 21 * s, body); rect(c, x - 8 * s, y - 25 * s, 16 * s, 6 * s, '#5b3a29', 2); rect(c, x - 8 * s, y + 19 * s, 16 * s, 6 * s, '#5b3a29', 2);
  c.strokeStyle = 'rgba(90,40,20,.45)'; c.lineWidth = 1.4; for (const dx of [-9, 0, 9]) { c.beginPath(); c.ellipse(x, y, Math.abs(dx) * s + 3, 20 * s, 0, 0, TAU); c.stroke(); }
  line(c, x, y + 25 * s, x, y + 36 * s, '#e9c46a', 2);
}
function cat(c, x, y, s, fur, tailUp = true) {
  ell(c, x, y, 22 * s, 15 * s, fur); circ(c, x + 20 * s, y - 12 * s, 12 * s, fur);
  tri(c, x + 11 * s, y - 20 * s, x + 15 * s, y - 31 * s, x + 19 * s, y - 19 * s, fur);
  tri(c, x + 22 * s, y - 21 * s, x + 28 * s, y - 31 * s, x + 30 * s, y - 18 * s, fur);
  c.strokeStyle = fur; c.lineWidth = 6 * s; c.lineCap = 'round'; c.beginPath();
  if (tailUp) { c.moveTo(x - 20 * s, y); c.quadraticCurveTo(x - 36 * s, y - 18 * s, x - 28 * s, y - 34 * s); }
  else { c.moveTo(x - 20 * s, y + 4 * s); c.quadraticCurveTo(x - 40 * s, y + 10 * s, x - 44 * s, y - 2 * s); }
  c.stroke();
  circ(c, x + 24 * s, y - 13 * s, 1.8 * s, '#222'); circ(c, x + 30 * s, y - 13 * s, 1.8 * s, '#222');
}

function harbor(c, W, H, A) {
  grad(c, W, H, [[0, '#2b4c7e'], [.45, '#e8875b'], [.62, '#f7c873'], [1, '#1d5f6e']]);
  circ(c, W * .78, H * .30, 34, '#ffe3a3'); circ(c, W * .78, H * .30, 46, 'rgba(255,210,130,.25)');
  cloud(c, W * .22, H * .16, .9, 'rgba(255,220,190,.85)'); cloud(c, W * .55, H * .10, .65, 'rgba(255,220,190,.7)');
  bird(c, W * .30, H * .24, 1, '#26324d'); bird(c, W * .40, H * .19, .8, '#26324d');
  if (!A.has('bird')) bird(c, W * .63, H * .16, .9, '#26324d');
  // lighthouse
  tri(c, W * .06, H * .66, W * .20, H * .66, W * .13, H * .34, '#8a5a44');
  rect(c, W * .105, H * .30, W * .05, H * .36, '#f4ead8');
  rect(c, W * .105, H * .40, W * .05, H * .07, '#c94f4f'); rect(c, W * .105, H * .54, W * .05, H * .07, '#c94f4f');
  rect(c, W * .098, H * .255, W * .064, H * .05, '#33415c'); tri(c, W * .092, H * .26, W * .168, H * .26, W * .13, H * .205, '#c94f4f');
  rect(c, W * .118, H * .265, W * .024, H * .032, A.has('lamp') ? '#33415c' : '#ffd166');
  line(c, W * .13, H * .28, W * .42, H * .20, 'rgba(255,225,150,.16)', 22);
  line(c, W * .13, H * .28, W * .42, H * .20, 'rgba(255,235,180,.20)', 9);
  // sea
  rect(c, 0, H * .66, W, H * .34, '#1d6f7d');
  for (let i = 0; i < 26; i++) { const y = H * (.69 + (i % 6) * .05), x = ((i * 137) % 100) / 100 * W; line(c, x, y, x + 26 + (i % 3) * 12, y, i % 4 ? 'rgba(255,255,255,.28)' : 'rgba(255,205,120,.55)', 2.5); }
  ell(c, W * .78, H * .74, 52, 7, 'rgba(255,205,120,.5)'); ell(c, W * .78, H * .82, 34, 5, 'rgba(255,205,120,.4)');
  // boat
  const bx = W * .46, by = H * .68;
  line(c, bx, by - H * .30, bx, by, '#5b3a29', 5);
  tri(c, bx + 6, by - H * .29, bx + 6, by - 8, bx + W * .15, by - 8, '#fdf6e3');
  tri(c, bx - 6, by - H * .25, bx - 6, by - 8, bx - W * .11, by - 8, A.has('sail') ? '#7fb3d5' : '#f2a65a');
  tri(c, bx, by - H * .30, bx, by - H * .255, bx + 30, by - H * .278, A.has('flag') ? '#2a9d8f' : '#e63946');
  c.fillStyle = '#7a4a2b'; c.beginPath(); c.moveTo(bx - W * .16, by); c.lineTo(bx + W * .18, by); c.lineTo(bx + W * .12, by + H * .09); c.lineTo(bx - W * .10, by + H * .09); c.closePath(); c.fill();
  rect(c, bx - W * .16, by - 7, W * .34, 9, '#96603a', 3);
  circ(c, bx + W * .02, by + H * .045, 7, '#f4ead8'); circ(c, bx + W * .08, by + H * .045, 7, '#f4ead8');
  // dock + crates + buoy
  rect(c, W * .68, H * .80, W * .32, 12, '#6b4630'); for (let i = 0; i < 4; i++) rect(c, W * (.71 + i * .08), H * .80, 9, H * .14, '#54382a');
  rect(c, W * .72, H * .735, 34, 30, '#b07d4f', 3); rect(c, W * .72, H * .735, 34, 8, '#8a5f3a', 3);
  if (!A.has('crate')) { rect(c, W * .80, H * .745, 28, 24, '#c1915e', 3); }
  if (!A.has('buoy')) { ell(c, W * .30, H * .84, 17, 12, '#e63946'); rect(c, W * .30 - 17, H * .84 - 4, 34, 8, '#fdf6e3'); circ(c, W * .30, H * .84 - 14, 5, '#ffd166'); }
  cat(c, W * .90, H * .775, .8, '#33415c', !A.has('tail'));
}

function market(c, W, H, A) {
  grad(c, W, H, [[0, '#191936'], [.6, '#3b2a5d'], [1, '#241a3d']]);
  for (let i = 0; i < 40; i++) circ(c, ((i * 173) % 100) / 100 * W, ((i * 89) % 42) / 100 * H, i % 5 ? 1.6 : 2.6, 'rgba(255,240,200,.85)');
  circ(c, W * .87, H * .14, 27, '#f7ead0'); circ(c, W * .855, H * .125, 24, '#23234a');
  if (!A.has('star')) star(c, W * .14, H * .12, 11, '#ffd166');
  // rooftops
  c.fillStyle = '#2c2150'; c.beginPath(); c.moveTo(0, H * .34); c.lineTo(W * .18, H * .22); c.lineTo(W * .36, H * .34); c.lineTo(W * .55, H * .24); c.lineTo(W * .74, H * .34); c.lineTo(W * .88, H * .26); c.lineTo(W, H * .34); c.lineTo(W, H); c.lineTo(0, H); c.closePath(); c.fill();
  // stalls
  for (const [sx, col] of [[.06, '#c94f6d'], [.38, '#2a9d8f'], [.70, '#e9a13b']]) {
    rect(c, W * sx, H * .52, W * .26, H * .34, '#4a3358');
    for (let i = 0; i < 6; i++) rect(c, W * sx + i * W * .043, H * .44, W * .043, H * .09, i % 2 ? '#f4ead8' : col);
    rect(c, W * sx, H * .72, W * .26, 10, '#6b4630');
  }
  if (A.has('awning')) rect(c, W * .38 + 2 * W * .043, H * .44, W * .043, H * .09, '#f4ead8');
  // goods: jars, fruit, cloth
  for (let i = 0; i < 5; i++) { rect(c, W * (.09 + i * .045), H * .645, 20, 30, ['#e9c46a', '#e76f51', '#7fb3d5', '#a7c957', '#f2a6c0'][i], 5); }
  for (let i = 0; i < 7; i++) circ(c, W * (.42 + (i % 4) * .05), H * (.685 - Math.floor(i / 4) * .045), 13, i % 2 ? '#f4842c' : '#e63946');
  for (let i = 0; i < 4; i++) rect(c, W * (.74 + i * .055), H * .60, W * .04, H * .12, ['#7fb3d5', '#c94f6d', '#a7c957', '#e9c46a'][i], 3);
  // lantern strings
  for (const [y0, sag] of [[.30, .07], [.38, .06]]) {
    c.strokeStyle = 'rgba(0,0,0,.6)'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, H * y0); c.quadraticCurveTo(W / 2, H * (y0 + sag * 2), W, H * y0); c.stroke();
  }
  lantern(c, W * .16, H * .40, 1, '#e63946'); lantern(c, W * .34, H * .455, 1.1, A.has('lantern') ? '#2a9d8f' : '#f4842c');
  lantern(c, W * .52, H * .475, 1.15, '#e9c46a'); lantern(c, W * .70, H * .45, 1.05, '#c94f6d');
  if (!A.has('missing')) lantern(c, W * .87, H * .40, .95, '#7fb3d5');
  // sign
  rect(c, W * .44, H * .545, W * .12, H * .075, '#f4ead8', 6);
  c.fillStyle = '#7a2e3f'; c.font = `bold ${Math.round(H * .045)}px Georgia,serif`; c.textAlign = 'center';
  c.fillText(A.has('sign') ? 'TEA!' : 'TEA', W * .50, H * .60);
  // steam + cat + ground
  rect(c, 0, H * .86, W, H * .14, '#1c1430');
  for (let i = 0; i < 8; i++) ell(c, W * (.08 + i * .12), H * .925, 34, 7, 'rgba(255,200,130,.16)');
  if (!A.has('steam')) { c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 3; for (const dx of [-8, 8]) { c.beginPath(); c.moveTo(W * .20 + dx, H * .63); c.quadraticCurveTo(W * .20 + dx - 7, H * .59, W * .20 + dx, H * .555); c.stroke(); } }
  cat(c, W * .60, H * .845, .95, '#e8ded0', true);
}

function garden(c, W, H, A) {
  grad(c, W, H, [[0, '#aee3f5'], [.55, '#e8f7d9'], [1, '#8fce6e']]);
  circ(c, W * .88, H * .14, 30, '#ffd94d'); for (let i = 0; i < 8; i++) { const a = i * TAU / 8; line(c, W * .88 + Math.cos(a) * 38, H * .14 + Math.sin(a) * 38, W * .88 + Math.cos(a) * 50, H * .14 + Math.sin(a) * 50, '#f2b63b', 4); }
  cloud(c, W * .20, H * .13, .9, 'rgba(255,255,255,.95)'); cloud(c, W * .58, H * .09, .65, 'rgba(255,255,255,.9)');
  // hills + fence
  ell(c, W * .15, H * .78, W * .45, H * .30, '#7cc45e'); ell(c, W * .85, H * .80, W * .48, H * .32, '#69b84f');
  for (let i = 0; i < 11; i++) { if (A.has('picket') && i === 8) continue; const x = W * (.03 + i * .095); rect(c, x, H * .47, 13, H * .17, '#fdf6e3', 4); tri(c, x, H * .47, x + 13, H * .47, x + 6.5, H * .435, '#fdf6e3'); }
  rect(c, 0, H * .53, W, 8, '#e8dcc0');
  // tree
  rect(c, W * .115, H * .38, 20, H * .30, '#7a4a2b', 7);
  for (const [x, y, r] of [[.13, .30, 62], [.07, .38, 44], [.20, .38, 46], [.13, .20, 44]]) circ(c, W * x, H * y, r, '#3e8e4f');
  for (let i = 0; i < 9; i++) circ(c, W * (.06 + (i * 37 % 16) / 100), H * (.22 + (i * 53 % 20) / 100), 7, '#e63946');
  // table + tea set
  ell(c, W * .52, H * .80, W * .30, H * .07, 'rgba(0,0,0,.14)');
  rect(c, W * .34, H * .66, W * .36, 12, '#fdf6e3', 5); rect(c, W * .38, H * .68, 12, H * .16, '#8a5a44'); rect(c, W * .64, H * .68, 12, H * .16, '#8a5a44');
  rect(c, W * .34, H * .66, W * .36, H * .05, '#f2a6c0', 5);
  const tx = W * .47, ty = H * .615;
  ell(c, tx, ty, 40, 28, '#7fb3d5'); circ(c, tx, ty - 27, 8, '#5b8db8');
  c.strokeStyle = '#7fb3d5'; c.lineWidth = 9; c.beginPath(); c.moveTo(tx + 34, ty - 8); c.quadraticCurveTo(tx + 58, ty - 22, tx + 62, ty - 34); c.stroke();
  c.strokeStyle = '#5b8db8'; c.lineWidth = 7; c.beginPath(); c.arc(tx - 42, ty - 4, 15, Math.PI * .6, Math.PI * 1.55); c.stroke();
  flower(c, tx, ty + 2, .8, '#fdf6e3', '#e63946');
  for (const cx of [.60, .665]) { rect(c, W * cx, H * .625, 30, 20, '#fdf6e3', 5); rect(c, W * cx, H * .640, 30, 6, A.has('cup') && cx > .63 ? '#2a9d8f' : '#e63946'); }
  // book, watering can, flowers
  rect(c, W * .76, H * .80, 54, 40, A.has('book') ? '#2a9d8f' : '#c94f6d', 4); rect(c, W * .76 + 6, H * .80 + 5, 42, 30, '#fdf6e3', 3); star(c, W * .76 + 27, H * .80 + 20, 9, '#e9c46a');
  rect(c, W * .24, H * .80, 44, 34, '#5b8db8', 6); line(c, W * .24 + 44, H * .815, W * .24 + 72, H * .775, '#5b8db8', 8); circ(c, W * .24 + 74, H * .772, 8, '#48779e');
  if (!A.has('can')) flower(c, W * .24 + 22, H * .80 + 17, .75, '#ffd166', '#e76f51');
  const cols = ['#e63946', '#f2a6c0', '#ffd166', '#b388eb', '#f4842c'];
  for (let i = 0; i < 14; i++) { const x = W * (.04 + (i * 71 % 92) / 100), y = H * (.88 + (i * 37 % 10) / 100); line(c, x, y + 16, x, y, '#3e8e4f', 3); flower(c, x, y - 4, .8, A.has('flower') && i === 5 ? '#7fb3d5' : cols[i % 5]); }
  if (!A.has('butterfly')) { ell(c, W * .80, H * .34, 15, 10, '#b388eb', -.6); ell(c, W * .845, H * .34, 15, 10, '#b388eb', .6); ell(c, W * .822, H * .355, 4, 12, '#33415c'); }
  if (!A.has('bee')) { ell(c, W * .30, H * .30, 12, 9, '#ffd94d'); rect(c, W * .30 - 3, H * .30 - 9, 5, 18, '#33415c'); ell(c, W * .30, H * .30 - 13, 9, 6, 'rgba(255,255,255,.85)', -.4); }
}

function observatory(c, W, H, A) {
  grad(c, W, H, [[0, '#0d1230'], [.7, '#23305e'], [1, '#141c3d']]);
  for (let i = 0; i < 70; i++) circ(c, ((i * 149) % 100) / 100 * W, ((i * 97) % 62) / 100 * H, i % 6 ? 1.5 : 2.8, 'rgba(255,246,220,.9)');
  if (!A.has('star')) star(c, W * .22, H * .18, 10, '#ffe9a8');
  // planet + moon
  circ(c, W * .80, H * .24, 40, '#e9a13b'); ell(c, W * .80, H * .24, 40, 13, 'rgba(201,79,79,.55)');
  if (!A.has('ring')) { c.strokeStyle = '#f4d8a0'; c.lineWidth = 7; c.beginPath(); c.ellipse(W * .80, H * .24, 68, 18, -.25, 0, TAU); c.stroke(); }
  circ(c, W * .13, H * .34, 30, '#e8e4d8'); circ(c, W * .115, H * .325, 7, '#c9c2ae'); circ(c, W * .15, H * .365, 5, '#c9c2ae');
  if (!A.has('crater')) circ(c, W * .145, H * .31, 4.5, '#c9c2ae');
  if (!A.has('comet')) { circ(c, W * .52, H * .14, 7, '#bfe9ff'); for (let i = 0; i < 4; i++) line(c, W * .52 - 6, H * .14 + i * 4 - 6, W * .52 - 74, H * .14 - 34 + i * 9, 'rgba(140,210,255,.65)', 3); }
  // dome building
  rect(c, W * .30, H * .62, W * .42, H * .30, '#5d6b8f');
  c.fillStyle = '#8fa3c8'; c.beginPath(); c.arc(W * .51, H * .62, W * .21, Math.PI, 0); c.fill();
  rect(c, W * .495, H * .405, W * .03, H * .10, '#33415c');
  for (let i = 0; i < 4; i++) rect(c, W * (.345 + i * .095), H * .70, W * .055, H * .10, (A.has('window') && i === 2) ? '#33415c' : '#ffd166', 4);
  rect(c, W * .485, H * .80, W * .05, H * .12, '#33415c', 5); circ(c, W * .525, H * .865, 3.5, '#ffd166');
  // telescope on hill
  ell(c, W * .5, H * 1.02, W * .72, H * .24, '#1d2a4d');
  const tx = W * .16, ty = H * .74;
  line(c, tx, ty, tx - 30, ty + H * .15, '#c9a86a', 6); line(c, tx, ty, tx + 34, ty + H * .15, '#c9a86a', 6); line(c, tx, ty, tx + 2, ty + H * .16, '#c9a86a', 6);
  c.save(); c.translate(tx, ty); c.rotate(A.has('scope') ? -.72 : -.5);
  rect(c, -14, -13, 118, 26, A.has('scope') ? '#c94f6d' : '#b07d4f', 10); rect(c, 88, -16, 22, 32, '#8a5f3a', 6); circ(c, 108, 0, 9, '#bfe9ff'); c.restore();
  // chart board + lantern + owl
  rect(c, W * .80, H * .66, W * .15, H * .19, '#f4ead8', 5); rect(c, W * .80, H * .66, W * .15, 10, '#7a4a2b', 4);
  c.strokeStyle = '#5d6b8f'; c.lineWidth = 2; c.beginPath();
  const pts = [[.825, .78], [.855, .72], [.885, .76], [.915, .70]]; pts.forEach(([x, y], i) => i ? c.lineTo(W * x, H * y) : c.moveTo(W * x, H * y)); c.stroke();
  for (const [x, y] of pts) circ(c, W * x, H * y, 4, '#33415c');
  if (!A.has('chart')) circ(c, W * .87, H * .81, 4, '#e63946');
  lantern(c, W * .755, H * .80, .85, '#e9c46a');
  ell(c, W * .51, H * .375, 13, 16, '#8a5f3a'); circ(c, W * .505, H * .368, 4.5, '#fdf6e3'); circ(c, W * .52, H * .368, 4.5, '#fdf6e3');
  circ(c, W * .505, H * .368, 2, '#222'); circ(c, W * .52, H * .368, 2, '#222');
}

function bakery(c, W, H, A) {
  grad(c, W, H, [[0, '#31456e'], [.6, '#7d9bbd'], [1, '#dfeaf2']]);
  for (let i = 0; i < 46; i++) circ(c, ((i * 167) % 100) / 100 * W, ((i * 113) % 78) / 100 * H, 2.4, 'rgba(255,255,255,.9)');
  circ(c, W * .10, H * .13, 24, '#f7ead0');
  // shop
  rect(c, W * .24, H * .30, W * .52, H * .58, '#8a4a3a');
  tri(c, W * .20, H * .31, W * .80, H * .31, W * .50, H * .13, '#5d3a4a');
  rect(c, W * .20, H * .295, W * .60, 12, '#fdf6e3', 6);
  for (let i = 0; i < 7; i++) { if (A.has('icicle') && i === 5) continue; tri(c, W * (.24 + i * .085), H * .31, W * (.24 + i * .085) + 14, H * .31, W * (.24 + i * .085) + 7, H * .375, '#eaf6ff'); }
  rect(c, W * .40, H * .345, W * .20, H * .085, '#fdf6e3', 8);
  c.fillStyle = '#7a2e3f'; c.font = `bold ${Math.round(H * .05)}px Georgia,serif`; c.textAlign = 'center';
  c.fillText(A.has('sign') ? 'BAKERY!' : 'BAKERY', W * .50, H * .405);
  // big window with cakes
  rect(c, W * .28, H * .48, W * .30, H * .30, '#ffe9b8', 8); rect(c, W * .28, H * .48, W * .30, H * .30, 'rgba(0,0,0,0)');
  c.strokeStyle = '#5d3a2a'; c.lineWidth = 7; c.strokeRect(W * .28, H * .48, W * .30, H * .30);
  line(c, W * .43, H * .48, W * .43, H * .78, '#5d3a2a', 5); rect(c, W * .28, H * .665, W * .30, 7, '#5d3a2a');
  // cake left (layers differ)
  rect(c, W * .315, H * .615, 52, 24, '#f2a6c0', 4); rect(c, W * .325, H * .585, 34, 20, '#fdf6e3', 4);
  if (!A.has('cake')) { circ(c, W * .325 + 17, H * .578, 7, '#e63946'); }
  // croissants right
  for (let i = 0; i < 3; i++) ell(c, W * (.485 + i * .035), H * .625, 17, 10, '#d98e4a', i * .5 - .5);
  for (let i = 0; i < 4; i++) { rect(c, W * (.305 + i * .065), H * .715, 26, 20, ['#e9c46a', '#c94f6d', '#a7c957', '#7fb3d5'][i], 4); circ(c, W * (.305 + i * .065) + 13, H * .71, 6, '#fdf6e3'); }
  // door + wreath + cat in round window
  rect(c, W * .635, H * .52, W * .10, H * .36, '#4a6b5d', 8); circ(c, W * .72, H * .71, 5, '#ffd166');
  ring(c, W * .685, H * .605, 24, '#2e7d4f', 11);
  for (let i = 0; i < 8; i++) { const a = i * TAU / 8; circ(c, W * .685 + Math.cos(a) * 24, H * .605 + Math.sin(a) * 24, 4, '#e63946'); }
  if (!A.has('bow')) { tri(c, W * .685, H * .65, W * .685 - 17, H * .632, W * .685 - 15, H * .67, '#e9c46a'); tri(c, W * .685, H * .65, W * .685 + 17, H * .632, W * .685 + 15, H * .67, '#e9c46a'); }
  circ(c, W * .685, H * .425, 27, '#ffe9b8'); ring(c, W * .685, H * .425, 27, '#5d3a2a', 6);
  if (!A.has('cat')) cat(c, W * .67, H * .445, .62, '#33415c', true);
  // snow ground, snowman, lamp, tree
  rect(c, 0, H * .88, W, H * .12, '#f4f9fc'); ell(c, W * .2, H * .90, W * .3, 18, '#ffffff'); ell(c, W * .82, H * .905, W * .28, 16, '#ffffff');
  circ(c, W * .12, H * .815, 34, '#ffffff'); circ(c, W * .12, H * .715, 24, '#ffffff');
  circ(c, W * .112, H * .705, 3, '#222'); circ(c, W * .13, H * .705, 3, '#222');
  tri(c, W * .122, H * .718, W * .122, H * .73, W * (A.has('nose') ? .145 : .165), H * .724, '#f4842c');
  rect(c, W * .095, H * .665, 34, 9, '#33415c', 3); rect(c, W * .103, H * .625, 20, 24, '#33415c', 3);
  line(c, W * .095, H * .80, W * .045, H * .74, '#7a4a2b', 5); line(c, W * .145, H * .80, W * .20, H * .745, '#7a4a2b', 5);
  circ(c, W * .12, H * .80, 4, '#33415c'); circ(c, W * .12, H * .845, 4, '#33415c');
  line(c, W * .90, H * .88, W * .90, H * .58, '#33415c', 7);
  lantern(c, W * .90, H * .545, 1.05, A.has('lamp') ? '#7fb3d5' : '#ffd166');
  tri(c, W * .845, H * .88, W * .955, H * .88, W * .90, H * .66, '#2e6b4f'); tri(c, W * .855, H * .74, W * .945, H * .74, W * .90, H * .56, '#35805c');
  for (let i = 0; i < 6; i++) circ(c, W * (.875 + (i * 29 % 6) / 100), H * (.64 + i * .04), 5, ['#e63946', '#ffd166', '#7fb3d5'][i % 3]);
}

export const SCENES = [
  { name: 'Harbor Dawn', draw: harbor, diffs: [
    ['sail', .405, .565, 'the small sail changed colour'], ['flag', .485, .405, 'the pennant changed colour'],
    ['lamp', .13, .28, 'the lighthouse lamp went dark'], ['bird', .63, .16, 'a gull vanished'],
    ['buoy', .30, .84, 'the buoy is missing'], ['crate', .835, .775, 'a crate disappeared'],
    ['tail', .875, .745, 'the dock cat lowered its tail']] },
  { name: 'Night Market', draw: market, diffs: [
    ['lantern', .34, .455, 'a lantern changed colour'], ['missing', .87, .40, 'a lantern is missing'],
    ['sign', .50, .575, 'the tea sign gained a shout'], ['awning', .465, .485, 'an awning stripe flipped'],
    ['steam', .20, .59, 'the tea steam vanished'], ['star', .14, .12, 'the bright star went out']] },
  { name: 'Garden Tea', draw: garden, diffs: [
    ['butterfly', .822, .345, 'the butterfly flew away'], ['bee', .30, .30, 'the bee left'],
    ['cup', .68, .635, 'a cup stripe changed colour'], ['book', .795, .82, 'the book cover changed'],
    ['picket', .79, .55, 'a fence picket is missing'], ['flower', .04 + (5 * 71 % 92) / 100, .88 + (5 * 37 % 10) / 100 - .01, 'one flower turned blue'],
    ['can', .262, .817, 'the watering-can flower vanished']] },
  { name: 'Observatory', draw: observatory, diffs: [
    ['ring', .80, .24, 'the planet lost its ring'], ['comet', .50, .13, 'the comet faded'],
    ['window', .535, .75, 'a window went dark'], ['scope', .21, .68, 'the telescope swung and changed'],
    ['crater', .145, .31, 'a moon crater filled in'], ['chart', .87, .81, 'the red chart star is gone'],
    ['star', .22, .18, 'the bright star went out']] },
  { name: 'Winter Bakery', draw: bakery, diffs: [
    ['cake', .342, .578, 'the cherry on top is missing'], ['sign', .50, .375, 'the sign gained a shout'],
    ['cat', .685, .425, 'the window cat slipped away'], ['bow', .685, .65, 'the wreath bow vanished'],
    ['nose', .145, .724, 'the snowman nose shrank'], ['icicle', .665, .345, 'an icicle melted'],
    ['lamp', .90, .545, 'the street lamp turned blue']] },
];
