// Scene engine: resolves the active shot, camera, actors (with lip sync) and overlays for a time T.
'use strict';
const fs = require('fs');
const path = require('path');
const L = require('./lib');
const { drawCharacter } = require('./character');
const { BG, GROUND } = require('./bg');

const ROOT = path.join(__dirname, '..');
const cues = JSON.parse(fs.readFileSync(path.join(ROOT, 'build/mouth.json'))).mouthCues;

function mouthAt(T) {
  let lo = 0, hi = cues.length - 1;
  while (lo < hi) { const m = (lo + hi + 1) >> 1; if (cues[m].start <= T) lo = m; else hi = m - 1; }
  const c = cues[lo];
  return c && T < c.end ? c.value : 'X';
}
function speakingAt(T) { // true if speech within a short window (for gesture energy)
  return mouthAt(T) !== 'X' || mouthAt(T - 0.15) !== 'X' || mouthAt(T + 0.15) !== 'X';
}
function blinkAt(T, seed) {
  const period = 3.1 + L.rand(seed) * 1.8;
  const ph = ((T + L.rand(seed + 1) * period) % period);
  if (ph < 0.07) return ph / 0.07; if (ph < 0.14) return 1 - (ph - 0.07) / 0.07; return 0;
}

const TALK_SET = ['present', 'explain', 'stand', 'presentL', 'explain2', 'present', 'shrug', 'point', 'explain'];
function keyed(v, lt, blend = 0.28) {
  // v: value or [[t, value], ...] -> {a, b, k}
  if (!Array.isArray(v) || !Array.isArray(v[0])) return { a: v, b: v, k: 0 };
  let i = 0; while (i + 1 < v.length && v[i + 1][0] <= lt) i++;
  const cur = v[i][1], prev = i > 0 ? v[i - 1][1] : cur;
  const k = i > 0 ? L.easeInOut((lt - v[i][0]) / blend) : 1;
  return { a: prev, b: cur, k };
}
function keyedVal(v, lt) { if (!Array.isArray(v) || !Array.isArray(v[0])) return v; let i = 0; while (i + 1 < v.length && v[i + 1][0] <= lt) i++; return v[i][1]; }

function drawActor(ctx, a, e, idx, speaker) {
  const lt = e.lt, T = e.T;
  let x = a.x === undefined ? 960 : a.x, y = a.y === undefined ? GROUND : a.y;
  let walk = 0;
  if (a.walk) { // [x0, x1, t0, t1]
    const [x0, x1, t0, t1] = a.walk; const k = L.clamp((lt - t0) / (t1 - t0));
    x = L.lerp(x0, x1, k);
    if (k > 0 && k < 1) walk = (lt * (a.walkSpeed || 1.6)) % 1;
  }
  if (a.move) { const [x0, y0, x1, y1, t0, t1] = a.move; const k = L.easeInOut((lt - t0) / (t1 - t0)); x = L.lerp(x0, x1, k); y = L.lerp(y0, y1, k); }
  const speaks = a.speak !== undefined ? a.speak : speaker === a.c;
  const mouth = speaks ? mouthAt(T) : (a.mouth || 'X');
  let poseSpec = a.p || 'stand';
  let pose, pose2, poseT = 0;
  if (poseSpec === 'talk') {
    const seg = 1.7, n = Math.floor((T + idx * 0.7) / seg); const local = (T + idx * 0.7) - n * seg;
    const pick = (k) => TALK_SET[Math.floor(L.rand(k * 3.7 + idx) * TALK_SET.length)];
    pose = pick(n - 1); pose2 = pick(n); poseT = L.easeInOut(local / 0.35);
  } else {
    const kk = keyed(poseSpec, lt); pose = kk.a; pose2 = kk.b; poseT = kk.k;
  }
  const mood = keyedVal(a.mood || 'happy', lt);
  const look = keyedVal(a.look || [0, 0], lt);
  let hop = 0; if (a.hop) hop = Math.abs(Math.sin(lt * a.hop * Math.PI)) * 60;
  drawCharacter(ctx, {
    style: a.c, pose, pose2, poseT, x, y, scale: a.s || 0.5, flip: !!a.flip,
    mood, mouth, blink: a.eyesClosed ? 1 : blinkAt(T, idx * 13 + (a.c || '').length), look, t: T + idx,
    walk: walk || 0, talk: speaks && speakingAt(T) && !a.still, hop, tears: a.tears, headTilt: keyedVal(a.ht || 0, lt), rot: a.rot, noShadow: a.noShadow,
  });
}

function camTransform(ctx, cam, lt, dur) {
  // cam: [z0, z1, fx0, fy0, fx1, fy1]
  const c = cam || [1, 1.06, 960, 540];
  const k = L.easeInOut(lt / Math.max(0.01, dur));
  const z = L.lerp(c[0], c[1], k);
  let fx = L.lerp(c[2], c[4] === undefined ? c[2] : c[4], k), fy = L.lerp(c[3], c[5] === undefined ? c[3] : c[5], k);
  if (z >= 1) { fx = L.clamp(fx, 960 / z, 1920 - 960 / z); fy = L.clamp(fy, 540 / z, 1080 - 540 / z); } else { fx = 960; fy = 540; }
  let sx = 0, sy = 0; if (c.shake) { sx = Math.sin(lt * 60) * c.shake; sy = Math.cos(lt * 47) * c.shake; }
  ctx.translate(960 + sx, 540 + sy); ctx.scale(z, z); ctx.translate(-fx, -fy);
}

function drawTexts(ctx, texts, lt) {
  for (const tx of texts || []) {
    const at = tx.at || 0; if (lt < at) continue; if (tx.until !== undefined && lt > tx.until) continue;
    const sc = L.pop(lt, at, 0.32);
    const wob = tx.wob ? Math.sin(lt * 4) * 0.03 : 0;
    if (tx.style === 'banner') L.banner(ctx, tx.s, tx.x, tx.y, { size: tx.size || 56, bg: tx.bg, color: tx.color, rot: (tx.rot || 0) + wob, scale: sc });
    else L.txt(ctx, tx.s, tx.x, tx.y, { size: tx.size || 110, color: tx.color || '#fff', stroke: tx.stroke, rot: (tx.rot || 0) + wob, scale: sc, font: tx.font, sw: tx.sw });
  }
}

class Engine {
  constructor(shots, total) {
    this.shots = shots.slice().sort((a, b) => a.t - b.t);
    for (let i = 0; i < this.shots.length; i++) this.shots[i].end = i + 1 < this.shots.length ? this.shots[i + 1].t : total;
  }
  shotAt(T) { let lo = 0, hi = this.shots.length - 1; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (this.shots[m].t <= T) lo = m; else hi = m - 1; } return this.shots[lo]; }
  render(ctx, T) {
    const s = this.shotAt(T);
    const lt = T - s.t, dur = s.end - s.t;
    const e = { T, lt, dur, t: lt, mouth: mouthAt(T), L, GROUND, shot: s };
    ctx.save();
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, 1920, 1080);
    camTransform(ctx, s.cam, lt, dur);
    if (typeof s.bg === 'function') s.bg(ctx, e); else if (s.bg) BG[s.bg](ctx, T, s.bgo || {});
    if (s.under) s.under(ctx, e);
    const speaker = s.speak === undefined ? 'alex' : s.speak;
    (s.actors || []).forEach((a, i) => { if (a.from !== undefined && lt < a.from) return; drawActor(ctx, a, e, i, speaker); });
    if (s.over) s.over(ctx, e);
    drawTexts(ctx, s.wtext, lt); // world-space texts (zoom with camera)
    ctx.restore();
    if (s.ui) { ctx.save(); s.ui(ctx, e); ctx.restore(); }
    drawTexts(ctx, s.text, lt);
    // transitions
    const tr = s.tr;
    if (tr === 'flash' && lt < 0.25) { ctx.fillStyle = `rgba(255,255,255,${1 - lt / 0.25})`; ctx.fillRect(0, 0, 1920, 1080); }
    if (tr === 'fade' && lt < 0.5) { ctx.fillStyle = `rgba(0,0,0,${1 - lt / 0.5})`; ctx.fillRect(0, 0, 1920, 1080); }
    if (s.fadeOut && dur - lt < s.fadeOut) { ctx.fillStyle = `rgba(0,0,0,${1 - (dur - lt) / s.fadeOut})`; ctx.fillRect(0, 0, 1920, 1080); }
    if (s.vignette !== false) { const g = ctx.createRadialGradient(960, 540, 600, 960, 540, 1250); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${s.vignette || 0.22})`); ctx.fillStyle = g; ctx.fillRect(0, 0, 1920, 1080); }
  }
}

module.exports = { Engine, mouthAt, drawActor, drawTexts };
