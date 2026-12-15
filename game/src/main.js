// Twinlight Atelier — a spot-the-difference hunt across five painted scenes.
// Click either panel to mark a difference. Keyboard: arrows move the lens
// crosshair, Enter marks, H hints, Z magnifier, P pause, M mute, R restart.
import { SCENES } from './scenes.js';
import { sfx } from './audio.js';

const cv = document.getElementById('game');
const ctx = cv.getContext('2d');
const W = 1280, H = 720;
const PANEL = { y: 118, w: 588, h: 468, lx: 36, rx: 656 };
const COUNTS = [5, 5, 6, 6, 7];

const S = {
  mode: 'title', level: 0, found: new Set(), diffs: [], time: 0, score: 0,
  combo: 0, bestCombo: 0, mistakes: 0, hints: 3, hintUntil: 0, hintDiff: null,
  marks: [], particles: [], cross: { x: .5, y: .5, panel: 0 }, mouse: { x: -99, y: -99 },
  magnify: false, paused: false, lastTickSec: -1, message: '', messageUntil: 0,
  totalFound: 0, startedAt: 0,
};
let panelCanvas = [null, null];

function renderPanels() {
  const scene = SCENES[S.level];
  const active = new Set(S.diffs.map(d => d[0]));
  panelCanvas = [new Set(), active].map(set => {
    const off = document.createElement('canvas');
    off.width = PANEL.w; off.height = PANEL.h;
    scene.draw(off.getContext('2d'), PANEL.w, PANEL.h, set);
    return off;
  });
}
function startLevel(level, keepScore = true) {
  S.level = level;
  S.diffs = SCENES[level].diffs.slice(0, COUNTS[level]);
  S.found = new Set(); S.marks = []; S.particles = []; S.combo = 0;
  S.time = 165 - level * 12; S.lastTickSec = -1; S.hintDiff = null;
  if (!keepScore) { S.score = 0; S.mistakes = 0; S.hints = 3; S.totalFound = 0; }
  S.mode = 'play'; S.paused = false;
  renderPanels();
  say(`${SCENES[level].name} — find ${S.diffs.length} differences`, 2600);
}
function say(text, ms = 1800) { S.message = text; S.messageUntil = performance.now() + ms; }
function burst(x, y, color) {
  for (let i = 0; i < 22; i++) {
    const a = Math.random() * Math.PI * 2, v = 40 + Math.random() * 150;
    S.particles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 50, life: .7 + Math.random() * .4, color });
  }
}
function panelXY(px, py) {
  for (let p = 0; p < 2; p++) {
    const ox = p ? PANEL.rx : PANEL.lx;
    if (px >= ox && px <= ox + PANEL.w && py >= PANEL.y && py <= PANEL.y + PANEL.h)
      return { panel: p, x: (px - ox) / PANEL.w, y: (py - PANEL.y) / PANEL.h };
  }
  return null;
}
function markAt(nx, ny) {
  if (S.mode !== 'play' || S.paused) return;
  const hit = S.diffs.find(d => !S.found.has(d[0]) &&
    Math.hypot((d[1] - nx) * PANEL.w, (d[2] - ny) * PANEL.h) < 46);
  const already = S.diffs.find(d => S.found.has(d[0]) &&
    Math.hypot((d[1] - nx) * PANEL.w, (d[2] - ny) * PANEL.h) < 46);
  if (already) { say('Already found: ' + already[3]); return; }
  if (hit) {
    S.found.add(hit[0]); S.totalFound++; S.combo++;
    S.bestCombo = Math.max(S.bestCombo, S.combo);
    const gain = 100 + (S.combo - 1) * 25;
    S.score += gain; S.time += 4;
    S.marks.push({ d: hit, t: performance.now() });
    for (const ox of [PANEL.lx, PANEL.rx]) burst(ox + hit[1] * PANEL.w, PANEL.y + hit[2] * PANEL.h, '#ffd166');
    sfx.found(S.combo);
    say(`Found — ${hit[3]}  (+${gain}, +4s)`);
    if (S.found.size === S.diffs.length) {
      const bonus = Math.round(S.time) * 5;
      S.score += bonus; sfx.clear();
      S.mode = S.level >= SCENES.length - 1 ? 'win' : 'clear';
      S.clearBonus = bonus;
    }
  } else {
    S.combo = 0; S.mistakes++; S.time = Math.max(0, S.time - 5);
    S.marks.push({ miss: true, x: nx, y: ny, t: performance.now() });
    sfx.miss(); say('Not a difference — 5 seconds gone');
  }
}
function useHint() {
  if (S.mode !== 'play' || S.paused) return;
  const left = S.diffs.filter(d => !S.found.has(d[0]));
  if (!left.length) return;
  if (S.hints <= 0) { say('No hints left — trust your eyes'); return; }
  S.hints--; S.score = Math.max(0, S.score - 150); S.combo = 0;
  S.hintDiff = left[Math.floor(Math.random() * left.length)];
  S.hintUntil = performance.now() + 1800;
  sfx.hint(); say('The lens glows near one difference (−150)');
}

// ---------- drawing ----------
function rr(x, y, w, h, r, fill) { ctx.fillStyle = fill; ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill(); }
function text(str, x, y, size, color = '#f7ead0', align = 'center', weight = 'bold', font = 'Georgia,serif') {
  ctx.fillStyle = color; ctx.font = `${weight} ${size}px ${font}`; ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}
function drawPanels(now) {
  for (let p = 0; p < 2; p++) {
    const ox = p ? PANEL.rx : PANEL.lx;
    rr(ox - 7, PANEL.y - 7, PANEL.w + 14, PANEL.h + 14, 18, '#2a2138');
    ctx.save(); ctx.beginPath(); ctx.roundRect(ox, PANEL.y, PANEL.w, PANEL.h, 12); ctx.clip();
    if (panelCanvas[p]) ctx.drawImage(panelCanvas[p], ox, PANEL.y);
    ctx.restore();
    ctx.strokeStyle = 'rgba(247,234,208,.5)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(ox, PANEL.y, PANEL.w, PANEL.h, 12); ctx.stroke();
    text(p ? 'THE TWIN' : 'THE ORIGINAL', ox + PANEL.w / 2, PANEL.y + PANEL.h + 26, 15, '#cdbfe8', 'center', 'bold', 'system-ui,sans-serif');
  }
  // found markers on both panels
  for (const m of S.marks) {
    if (m.miss) {
      const age = (now - m.t) / 700; if (age > 1) continue;
      ctx.globalAlpha = 1 - age; ctx.strokeStyle = '#ff5d5d'; ctx.lineWidth = 5; ctx.lineCap = 'round';
      for (const ox of [PANEL.lx, PANEL.rx]) {
        const x = ox + m.x * PANEL.w, y = PANEL.y + m.y * PANEL.h, r = 15;
        ctx.beginPath(); ctx.moveTo(x - r, y - r); ctx.lineTo(x + r, y + r); ctx.moveTo(x + r, y - r); ctx.lineTo(x - r, y + r); ctx.stroke();
      }
      ctx.globalAlpha = 1; continue;
    }
    const pop = Math.min(1, (now - m.t) / 260), ease = 1 - Math.pow(1 - pop, 3);
    for (const ox of [PANEL.lx, PANEL.rx]) {
      const x = ox + m.d[1] * PANEL.w, y = PANEL.y + m.d[2] * PANEL.h;
      ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 4.5;
      ctx.beginPath(); ctx.arc(x, y, Math.max(.1, 34 * ease + Math.sin(now / 300) * 1.5), 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(x, y, Math.max(.1, 39 * ease), 0, Math.PI * 2); ctx.stroke();
      text('✓', x + 27, y - 27, 20, '#ffd166');
    }
  }
  if (S.hintDiff && now < S.hintUntil) {
    const pulse = 60 + Math.sin(now / 130) * 16;
    for (const ox of [PANEL.lx, PANEL.rx]) {
      const x = ox + S.hintDiff[1] * PANEL.w, y = PANEL.y + S.hintDiff[2] * PANEL.h;
      const g = ctx.createRadialGradient(x, y, 4, x, y, pulse);
      g.addColorStop(0, 'rgba(140,230,255,.0)'); g.addColorStop(.75, 'rgba(140,230,255,.28)'); g.addColorStop(1, 'rgba(140,230,255,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, pulse, 0, Math.PI * 2); ctx.fill();
    }
  }
  // keyboard crosshair
  if (S.mode === 'play') {
    const ox = S.cross.panel ? PANEL.rx : PANEL.lx;
    const x = ox + S.cross.x * PANEL.w, y = PANEL.y + S.cross.y * PANEL.h;
    ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(x, y, 17, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x - 24, y); ctx.lineTo(x - 8, y); ctx.moveTo(x + 8, y); ctx.lineTo(x + 24, y);
    ctx.moveTo(x, y - 24); ctx.lineTo(x, y - 8); ctx.moveTo(x, y + 8); ctx.lineTo(x, y + 24); ctx.stroke();
  }
  // magnifier
  if (S.magnify && S.mode === 'play') {
    const hit = panelXY(S.mouse.x, S.mouse.y);
    if (hit) {
      const R = 105, zoom = 2.1, src = panelCanvas[hit.panel];
      ctx.save(); ctx.beginPath(); ctx.arc(S.mouse.x, S.mouse.y, R, 0, Math.PI * 2); ctx.clip();
      ctx.drawImage(src, hit.x * PANEL.w - R / zoom, hit.y * PANEL.h - R / zoom, 2 * R / zoom, 2 * R / zoom,
        S.mouse.x - R, S.mouse.y - R, 2 * R, 2 * R);
      ctx.restore();
      ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(S.mouse.x, S.mouse.y, R, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = '#8a5f3a'; ctx.lineWidth = 11; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(S.mouse.x + R * .72, S.mouse.y + R * .72); ctx.lineTo(S.mouse.x + R * 1.12, S.mouse.y + R * 1.12); ctx.stroke();
    }
  }
}
function drawHUD(now) {
  const scene = SCENES[S.level];
  text('TWINLIGHT ATELIER', 40, 38, 27, '#ffd166', 'left');
  text(`Scene ${S.level + 1} of ${SCENES.length} · ${scene.name}`, 40, 72, 18, '#cdbfe8', 'left', 'normal', 'system-ui,sans-serif');
  const remain = S.diffs.length - S.found.size;
  rr(470, 18, 340, 62, 16, 'rgba(255,255,255,.08)');
  text(`${S.found.size} found · ${remain} remain`, 640, 50, 27, remain ? '#f7ead0' : '#8fe3a8');
  for (let i = 0; i < S.diffs.length; i++) {
    ctx.fillStyle = i < S.found.size ? '#ffd166' : 'rgba(255,255,255,.25)';
    ctx.beginPath(); ctx.arc(640 + (i - (S.diffs.length - 1) / 2) * 26, 96, 7, 0, Math.PI * 2); ctx.fill();
  }
  const t = Math.max(0, Math.ceil(S.time));
  text(`${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`, 1010, 42, 34, t <= 15 && S.mode === 'play' ? '#ff7b7b' : '#f7ead0', 'center', 'bold', 'system-ui,sans-serif');
  text(`score ${S.score}${S.combo > 1 ? '  ·  combo ×' + S.combo : ''}`, 1010, 74, 17, '#cdbfe8', 'center', 'normal', 'system-ui,sans-serif');
  text(`hints ${'◆'.repeat(S.hints)}${'◇'.repeat(Math.max(0, 3 - S.hints))}  (H)`, 1195, 42, 17, '#9fe8ff', 'right', 'normal', 'system-ui,sans-serif');
  text(sfx.muted ? 'muted (M)' : 'sound on (M)', 1195, 72, 15, '#8f84ad', 'right', 'normal', 'system-ui,sans-serif');
  // time bar
  rr(36, H - 34, W - 72, 10, 5, 'rgba(255,255,255,.14)');
  const frac = Math.max(0, Math.min(1, S.time / (165 - S.level * 12)));
  rr(36, H - 34, (W - 72) * frac, 10, 5, frac < .12 ? '#ff7b7b' : '#e9c46a');
  if (now < S.messageUntil) text(S.message, W / 2, H - 58, 20, '#ffe9a8', 'center', 'normal', 'system-ui,sans-serif');
  else text('Click either picture to mark a difference · wrong clicks cost 5s · Z magnifier · arrows + Enter also mark', W / 2, H - 58, 16, '#8f84ad', 'center', 'normal', 'system-ui,sans-serif');
}
function overlay(title, lines, prompt) {
  ctx.fillStyle = 'rgba(16,12,28,.78)'; ctx.fillRect(0, 0, W, H);
  rr(W / 2 - 400, 150, 800, 420, 26, '#241b38');
  ctx.strokeStyle = '#e9c46a'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.roundRect(W / 2 - 400, 150, 800, 420, 26); ctx.stroke();
  text(title, W / 2, 225, 52, '#ffd166');
  lines.forEach((l, i) => text(l, W / 2, 295 + i * 38, 21, '#e8def7', 'center', 'normal', 'system-ui,sans-serif'));
  const pulse = .72 + Math.sin(performance.now() / 320) * .28;
  ctx.globalAlpha = pulse; text(prompt, W / 2, 520, 24, '#9fe8ff'); ctx.globalAlpha = 1;
}
function draw(now) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#1d1730'); g.addColorStop(1, '#120e20');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  drawPanels(now); drawHUD(now);
  for (const p of S.particles) { ctx.globalAlpha = Math.max(0, p.life); ctx.fillStyle = p.color; ctx.beginPath(); ctx.arc(p.x, p.y, 3.4, 0, Math.PI * 2); ctx.fill(); }
  ctx.globalAlpha = 1;
  if (S.mode === 'title') overlay('Twinlight Atelier', [
    'Five painted scenes, each with a twin that lies in small ways.',
    'Find every difference before the lamp burns down.',
    'Right marks earn time and combo points. Wrong clicks cost 5 seconds.',
    'Three hints glow near a secret. Hold Z for the magnifying lens.',
    'Mouse, or arrow keys + Enter. P pauses, M mutes.',
  ], 'Click or press Space to open the first scene');
  else if (S.mode === 'clear') overlay(`${SCENES[S.level].name} — complete`, [
    `Every difference found. Time bonus +${S.clearBonus || 0}.`,
    `Score ${S.score} · mistakes ${S.mistakes} · best combo ×${S.bestCombo}`,
    `Next: ${SCENES[S.level + 1].name}, with ${COUNTS[S.level + 1]} differences and less time.`,
  ], 'Click or press Space for the next scene');
  else if (S.mode === 'win') overlay('The atelier is honest again', [
    `All five scenes solved — ${S.totalFound} differences unmasked.`,
    `Final score ${S.score} · mistakes ${S.mistakes} · best combo ×${S.bestCombo}`,
    S.mistakes === 0 ? 'A flawless eye. The twins applaud, quietly.' : 'The twins bow to a patient eye.',
  ], 'Click or press Space to play again');
  else if (S.mode === 'over') overlay('The lamp burned down', [
    `${S.diffs.length - S.found.size} difference(s) stayed hidden in ${SCENES[S.level].name}.`,
    `Score ${S.score} · found ${S.totalFound} in all · mistakes ${S.mistakes}`,
  ], 'Click or press Space to try this scene again');
  else if (S.paused) overlay('Paused', ['The twins wait, holding still.'], 'Press P to resume');
}

// ---------- loop & input ----------
let last = performance.now();
function frame(now) {
  const dt = Math.min(.05, (now - last) / 1000); last = now;
  if (S.mode === 'play' && !S.paused) {
    S.time -= dt;
    const sec = Math.ceil(S.time);
    if (sec <= 10 && sec > 0 && sec !== S.lastTickSec) { S.lastTickSec = sec; sfx.tick(); }
    if (S.time <= 0) { S.time = 0; S.mode = 'over'; sfx.over(); }
  }
  for (const p of S.particles) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 260 * dt; p.life -= dt; }
  S.particles = S.particles.filter(p => p.life > 0);
  draw(now);
  requestAnimationFrame(frame);
}
function advance() {
  sfx.click();
  if (S.mode === 'title' || S.mode === 'win') startLevel(0, false);
  else if (S.mode === 'clear') startLevel(S.level + 1, true);
  else if (S.mode === 'over') startLevel(S.level, true);
}
cv.addEventListener('pointermove', e => {
  const r = cv.getBoundingClientRect();
  S.mouse.x = (e.clientX - r.left) * W / r.width; S.mouse.y = (e.clientY - r.top) * H / r.height;
  const hit = panelXY(S.mouse.x, S.mouse.y);
  if (hit) S.cross = hit;
});
cv.addEventListener('pointerdown', e => {
  const r = cv.getBoundingClientRect();
  const x = (e.clientX - r.left) * W / r.width, y = (e.clientY - r.top) * H / r.height;
  if (S.mode !== 'play') { if (!S.paused) advance(); return; }
  const hit = panelXY(x, y);
  if (hit) { S.cross = hit; markAt(hit.x, hit.y); }
});
addEventListener('keydown', e => {
  const k = e.key;
  if (k === ' ' || k === 'Enter') {
    e.preventDefault();
    if (S.mode !== 'play' && !S.paused) advance();
    else if (k === 'Enter') markAt(S.cross.x, S.cross.y);
    return;
  }
  if (k === 'z' || k === 'Z') S.magnify = true;
  else if (k === 'h' || k === 'H') useHint();
  else if (k === 'm' || k === 'M') { sfx.toggleMute(); say(sfx.muted ? 'Sound off' : 'Sound on'); }
  else if (k === 'p' || k === 'P' || k === 'Escape') { if (S.mode === 'play') S.paused = !S.paused; }
  else if (k === 'r' || k === 'R') { if (S.mode === 'play' || S.mode === 'over') startLevel(S.level, true); }
  else if (k.startsWith('Arrow')) {
    e.preventDefault();
    const step = e.shiftKey ? .012 : .045;
    if (k === 'ArrowLeft') S.cross.x = Math.max(0, S.cross.x - step);
    if (k === 'ArrowRight') S.cross.x = Math.min(1, S.cross.x + step);
    if (k === 'ArrowUp') S.cross.y = Math.max(0, S.cross.y - step);
    if (k === 'ArrowDown') S.cross.y = Math.min(1, S.cross.y + step);
    S.mouse.x = (S.cross.panel ? PANEL.rx : PANEL.lx) + S.cross.x * PANEL.w;
    S.mouse.y = PANEL.y + S.cross.y * PANEL.h;
  } else if (k === 'Tab') { e.preventDefault(); S.cross.panel = 1 - S.cross.panel; }
});
addEventListener('keyup', e => { if (e.key === 'z' || e.key === 'Z') S.magnify = false; });

// Screenshot staging: ?shot=cover|market|observatory|garden shows real play
// with some differences already marked, exactly as a player would see it.
const shot = new URLSearchParams(location.search).get('shot');
startLevel(0, false);
if (shot) {
  const setup = { cover: [0, 3], market: [1, 2], observatory: [3, 3], garden: [2, 2] }[shot] || [0, 3];
  startLevel(setup[0], false);
  S.score = 740; S.combo = setup[1]; S.bestCombo = setup[1]; S.time = 96;
  for (let i = 0; i < setup[1]; i++) {
    S.found.add(S.diffs[i][0]); S.totalFound++;
    S.marks.push({ d: S.diffs[i], t: performance.now() - 2000 });
  }
  if (shot === 'observatory') { S.hintDiff = S.diffs[setup[1]]; S.hintUntil = performance.now() + 60000; S.hints = 2; }
  S.message = ''; S.messageUntil = 0;
  S.cross = { x: .62, y: .42, panel: 1 };
} else {
  S.mode = 'title';
}
window.__twinlight = { S, startLevel, markAt, useHint };
requestAnimationFrame(frame);
