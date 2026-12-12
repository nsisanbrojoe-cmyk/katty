// Procedural stick-figure character rig (Alex + cast), drawn with Canvas 2D.
// Units: feet at (0,0), full height ~1450 units, y grows downward.
'use strict';

const D2R = Math.PI / 180;
const dir = (a) => [Math.sin(a * D2R), Math.cos(a * D2R)];

const OUTLINE = '#111';

const STYLES = {
  alex: { skin: '#F7F1DE', jacket: '#F2B223', jacketShade: '#D4920E', shirt: '#FBF7EC', pants: '#2B2F3A', shoe: '#262626', sole: '#F3EFE3', glove: '#1C1C1C', hood: true, openJacket: true },
  jo: { skin: '#F7F1DE', jacket: '#3FA27A', jacketShade: '#2C7F5D', shirt: '#F4F1EA', pants: '#4A3B33', shoe: '#5A2E1F', sole: '#EDE6DA', glove: '#1C1C1C', hair: 'ponytail', hairColor: '#6B3E22', openJacket: true, lashes: true },
  sam: { skin: '#F7F1DE', jacket: '#E2574C', jacketShade: '#B93C33', shirt: '#E2574C', pants: '#2F4C7A', shoe: '#F3EFE3', sole: '#CFC8BA', glove: '#1C1C1C', hair: 'long', hairColor: '#2A1C17', lashes: true },
  grandma: { skin: '#F7F1DE', jacket: '#8E6BB8', jacketShade: '#6E4E96', shirt: '#F5E9D8', pants: '#7A6A8E', shoe: '#4A3326', sole: '#D9CFC0', glove: '#1C1C1C', hair: 'bun', hairColor: '#D9D9DE', glasses: true, skirt: '#B48FD8', openJacket: true, lashes: true },
  stranger: { skin: '#F7F1DE', jacket: '#4E8FD1', jacketShade: '#3A6FA6', shirt: '#4E8FD1', pants: '#5B5B5B', shoe: '#222', sole: '#EEE', glove: '#1C1C1C', hair: 'cap', hairColor: '#C0392B', beard: true },
  scientist: { skin: '#F7F1DE', jacket: '#FFFFFF', jacketShade: '#D9DEE5', shirt: '#7FB3E6', pants: '#3D4250', shoe: '#222', sole: '#EEE', glove: '#1C1C1C', glasses: true, openJacket: true, hair: 'short', hairColor: '#3B2A20' },
  scientist2: { skin: '#F7F1DE', jacket: '#FFFFFF', jacketShade: '#D9DEE5', shirt: '#E7A6C4', pants: '#3D4250', shoe: '#222', sole: '#EEE', glove: '#1C1C1C', openJacket: true, hair: 'long', hairColor: '#8A4B2A', lashes: true },
  worker: { skin: '#F7F1DE', jacket: '#7C8796', jacketShade: '#5F6976', shirt: '#FFFFFF', pants: '#2B2F3A', shoe: '#222', sole: '#EEE', glove: '#1C1C1C', openJacket: true, hair: 'short', hairColor: '#222' },
  crowd1: { skin: '#F7F1DE', jacket: '#9B59B6', jacketShade: '#7D3C98', shirt: '#9B59B6', pants: '#34495E', shoe: '#222', sole: '#EEE', glove: '#1C1C1C' },
  crowd2: { skin: '#F7F1DE', jacket: '#16A085', jacketShade: '#11806A', shirt: '#16A085', pants: '#2C3E50', shoe: '#222', sole: '#EEE', glove: '#1C1C1C', hair: 'long', hairColor: '#B5651D', lashes: true },
  crowd3: { skin: '#F7F1DE', jacket: '#E67E22', jacketShade: '#C0661A', shirt: '#E67E22', pants: '#3B3B3B', shoe: '#222', sole: '#EEE', glove: '#1C1C1C', hair: 'short', hairColor: '#111' },
  mourner: { skin: '#F7F1DE', jacket: '#2E2E33', jacketShade: '#1D1D21', shirt: '#EDEDED', pants: '#1F1F24', shoe: '#111', sole: '#666', glove: '#1C1C1C', openJacket: true },
};

// ---------- Poses ----------
// aL/aR: [shoulderAngle, elbowRel]; lL/lR: [hipAngle, kneeRel]; angles in degrees, 0 = straight down,
// +90 = pointing screen-right. hL/hR: hand shapes. tilt: torso lean, ht: head tilt.
const POSES = {
  stand:   { aL: [-12, 6], aR: [12, -6], lL: [-6, 0], lR: [6, 0], hL: 'open', hR: 'open' },
  ref:     { aL: [-22, 70], aR: [62, 52], lL: [-7, 0], lR: [9, 0], hL: 'pocket', hR: 'palm' },   // reference image
  present: { aL: [-14, 8], aR: [70, 45], lL: [-6, 0], lR: [7, 0], hL: 'open', hR: 'palm' },
  presentL:{ aL: [-70, -45], aR: [14, -8], lL: [-6, 0], lR: [7, 0], hL: 'palm', hR: 'open' },
  explain: { aL: [-38, -70], aR: [40, 72], lL: [-6, 0], lR: [6, 0], hL: 'palm', hR: 'palm' },
  explain2:{ aL: [-55, -45], aR: [20, 95], lL: [-6, 0], lR: [6, 0], hL: 'palm', hR: 'fist' },
  shrug:   { aL: [-38, -58], aR: [38, 58], lL: [-6, 0], lR: [6, 0], hL: 'palm', hR: 'palm', ht: 8 },
  point:   { aL: [-12, 6], aR: [95, 8], lL: [-6, 0], lR: [7, 0], hL: 'open', hR: 'point' },
  pointL:  { aL: [-95, -8], aR: [12, -6], lL: [-6, 0], lR: [7, 0], hL: 'point', hR: 'open' },
  pointUp: { aL: [-12, 6], aR: [40, 120], lL: [-6, 0], lR: [7, 0], hL: 'open', hR: 'point' },
  wave:    { aL: [-12, 6], aR: [125, 30], lL: [-6, 0], lR: [6, 0], hL: 'open', hR: 'wave' },
  think:   { aL: [-25, 105], aR: [25, 140], lL: [-6, 0], lR: [6, 0], hL: 'fist', hR: 'fist', ht: -6 },
  chin:    { aL: [-8, 95], aR: [18, 150], lL: [-6, 0], lR: [6, 0], hL: 'fist', hR: 'fist', ht: -8 },
  phone:   { aL: [-10, 8], aR: [18, 140], lL: [-6, 0], lR: [6, 0], hL: 'open', hR: 'fist', ht: 10, prop: 'phoneHeld' },
  phoneUp: { aL: [-12, 6], aR: [30, 150], lL: [-6, 0], lR: [6, 0], hL: 'open', hR: 'fist', ht: 6, prop: 'phoneHeldHigh' },
  arms_up: { aL: [-150, -10], aR: [150, 10], lL: [-10, 0], lR: [10, 0], hL: 'open', hR: 'open' },
  cheer:   { aL: [-140, -30], aR: [140, 30], lL: [-12, 0], lR: [12, 0], hL: 'fist', hR: 'fist' },
  facepalm:{ aL: [-12, 6], aR: [10, 160], lL: [-6, 0], lR: [6, 0], hL: 'open', hR: 'palm', ht: 14 },
  sad:     { aL: [-6, 2], aR: [6, -2], lL: [-4, 0], lR: [4, 0], hL: 'open', hR: 'open', ht: 14, tilt: 3 },
  hug:     { aL: [-60, 100], aR: [60, -100], lL: [-6, 0], lR: [6, 0], hL: 'open', hR: 'open' },
  headHold:{ aL: [-130, -84], aR: [130, 84], lL: [-7, 0], lR: [7, 0], hL: 'open', hR: 'open', ht: 0 },
  stop:    { aL: [-12, 6], aR: [80, 70], lL: [-6, 0], lR: [6, 0], hL: 'open', hR: 'palm' },
  armsCross:{aL: [-20, 120], aR: [20, -120], lL: [-6, 0], lR: [6, 0], hL: 'fist', hR: 'fist' },
  hipsHands:{aL: [-35, 75], aR: [35, -75], lL: [-9, 0], lR: [9, 0], hL: 'fist', hR: 'fist' },
  laugh:   { aL: [-30, 80], aR: [30, -80], lL: [-6, 0], lR: [6, 0], hL: 'fist', hR: 'fist', ht: -10, tilt: -3 },
  carry:   { aL: [-30, 80], aR: [30, -80], lL: [-6, 0], lR: [6, 0], hL: 'open', hR: 'open' },
  reach:   { aL: [-12, 6], aR: [70, 25], lL: [-6, 0], lR: [6, 0], hL: 'open', hR: 'open', tilt: 6 },
  sit:     { aL: [-25, 60], aR: [25, -60], lL: [80, -85], lR: [86, -88], hL: 'open', hR: 'open', sit: true },
  sitPhone:{ aL: [-15, 115], aR: [18, 140], lL: [80, -85], lR: [86, -88], hL: 'fist', hR: 'fist', ht: 10, sit: true, prop: 'phoneHeld' },
  sitEat:  { aL: [-25, 60], aR: [40, 120], lL: [80, -85], lR: [86, -88], hL: 'open', hR: 'fist', sit: true },
  sitTalk: { aL: [-25, 60], aR: [55, 60], lL: [80, -85], lR: [86, -88], hL: 'open', hR: 'palm', sit: true },
  sitSad:  { aL: [-10, 40], aR: [10, -40], lL: [80, -85], lR: [86, -88], hL: 'open', hR: 'open', sit: true, ht: 16, tilt: 6 },
  floorSit:{ aL: [-30, 50], aR: [30, -50], lL: [-75, 150], lR: [75, -150], hL: 'open', hR: 'open', floor: true, ht: 8 },
  floorHold:{ aL: [-20, 110], aR: [20, -110], lL: [-75, 150], lR: [75, -150], hL: 'open', hR: 'open', floor: true, ht: 14 },
  lieDown: { aL: [-12, 6], aR: [12, -6], lL: [-6, 0], lR: [6, 0], hL: 'open', hR: 'open' },
  typing:  { aL: [-30, 100], aR: [30, -100], lL: [80, -85], lR: [86, -88], hL: 'fist', hR: 'fist', sit: true, tilt: 4 },
  cane:    { aL: [-12, 6], aR: [28, -15], lL: [-6, 0], lR: [6, 0], hL: 'open', hR: 'fist', tilt: 5, ht: 4, prop: 'cane' },
  knit:    { aL: [-30, 110], aR: [30, -110], lL: [80, -85], lR: [86, -88], hL: 'fist', hR: 'fist', sit: true, ht: 10, prop: 'knitting' },
  umbrella:{ aL: [-12, 6], aR: [25, 150], lL: [-5, 0], lR: [5, 0], hL: 'open', hR: 'fist', ht: 12, prop: 'umbrella' },
  hold:    { aL: [-35, 110], aR: [35, -110], lL: [-6, 0], lR: [6, 0], hL: 'open', hR: 'open', ht: 12 },
  eat:     { aL: [-12, 6], aR: [30, 150], lL: [-6, 0], lR: [6, 0], hL: 'open', hR: 'fist', prop: 'pastry' },
};

function lerp(a, b, t) { return a + (b - a) * t; }
function lerpPose(p, q, t) {
  const o = {};
  for (const k of ['aL', 'aR', 'lL', 'lR']) o[k] = [lerp(p[k][0], q[k][0], t), lerp(p[k][1], q[k][1], t)];
  o.tilt = lerp(p.tilt || 0, q.tilt || 0, t);
  o.ht = lerp(p.ht || 0, q.ht || 0, t);
  const pick = t < 0.5 ? p : q;
  o.hL = pick.hL; o.hR = pick.hR; o.sit = pick.sit; o.floor = pick.floor; o.prop = pick.prop;
  return o;
}
function getPose(p) { return typeof p === 'string' ? (POSES[p] || POSES.stand) : p; }

// ---------- primitives ----------
function strokeSeg(ctx, pts, w, color, cap = 'round') {
  ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.lineWidth = w; ctx.strokeStyle = color; ctx.lineCap = cap; ctx.lineJoin = 'round'; ctx.stroke();
}
function limbPts(o, l1, a1, l2, a2) {
  const d1 = dir(a1), e = [o[0] + d1[0] * l1, o[1] + d1[1] * l1];
  const d2 = dir(a1 + a2), h = [e[0] + d2[0] * l2, e[1] + d2[1] * l2];
  return [o, e, h];
}
function ellipse(ctx, x, y, rx, ry, rot = 0) { ctx.beginPath(); ctx.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot, 0, Math.PI * 2); }

// ---------- hands ----------
function drawHand(ctx, p, ang, type, st, mirror) {
  ctx.save(); ctx.translate(p[0], p[1]); ctx.rotate(-ang * D2R); if (mirror) ctx.scale(-1, 1);
  const g = st.glove;
  ctx.fillStyle = g; ctx.strokeStyle = OUTLINE; ctx.lineWidth = 6; ctx.lineCap = 'round';
  const finger = (x1, y1, x2, y2, w = 15) => { strokeSeg(ctx, [[x1, y1], [x2, y2]], w + 6, OUTLINE); strokeSeg(ctx, [[x1, y1], [x2, y2]], w, g); };
  if (type === 'pocket') { ctx.restore(); return; }
  if (type === 'fist') {
    ellipse(ctx, 0, 18, 26, 28); ctx.fill(); ctx.stroke();
  } else if (type === 'point') {
    ellipse(ctx, 0, 16, 25, 27); ctx.fill(); ctx.stroke();
    finger(4, 30, 6, 82, 14);
  } else if (type === 'wave' || type === 'open' || type === 'palm') {
    const spread = type === 'wave' ? 1.3 : type === 'palm' ? 1.15 : 0.6;
    finger(-12, 28, -22 * spread - 6, 72, 13);
    finger(-3, 32, -6 * spread, 82, 13);
    finger(7, 32, 8 * spread + 4, 80, 13);
    finger(15, 28, 22 * spread + 6, 66, 12);
    finger(-18, 14, -42, 40 - 6 * spread, 13);
    ellipse(ctx, 0, 22, 25, 26); ctx.fill(); ctx.stroke();
    ellipse(ctx, 0, 22, 21, 22); ctx.fill();
    ctx.globalAlpha = 0.25; ctx.fillStyle = '#777'; ellipse(ctx, -6, 16, 7, 10); ctx.fill(); ctx.globalAlpha = 1;
  }
  ctx.restore();
}

// ---------- face ----------
function drawMouth(ctx, shape, mood, s = 1) {
  ctx.save(); ctx.scale(s, s);
  ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = OUTLINE;
  const inner = '#5B1E1E', tongue = '#E8706B', teeth = '#FFFFFF';
  const smile = mood === 'happy' || mood === 'excited' || mood === 'smug' ? 1 : mood === 'sad' || mood === 'worried' || mood === 'angry' ? -1 : 0.25;
  if (shape === 'X' || shape === 'A') {
    ctx.lineWidth = 8; ctx.beginPath();
    if (mood === 'shocked') { ellipse(ctx, 0, 6, 16, 20); ctx.fillStyle = inner; ctx.fill(); ctx.stroke(); }
    else if (mood === 'worried') { ctx.moveTo(-34, 6); ctx.bezierCurveTo(-18, -6, -8, 12, 4, 2); ctx.bezierCurveTo(14, -6, 24, 8, 34, 2); ctx.stroke(); }
    else if (mood === 'smug') { ctx.moveTo(-30, 0); ctx.quadraticCurveTo(5, 14, 36, -10); ctx.stroke(); }
    else if (smile > 0.5 && shape === 'X') {
      // happy closed: open smile like reference
      ctx.moveTo(-48, -6); ctx.quadraticCurveTo(0, 54, 48, -6); ctx.quadraticCurveTo(0, 6, -48, -6); ctx.closePath();
      ctx.fillStyle = inner; ctx.fill();
      ctx.save(); ctx.clip(); ctx.fillStyle = tongue; ellipse(ctx, 4, 30, 26, 14); ctx.fill(); ctx.fillStyle = teeth; ctx.fillRect(-50, -12, 100, 14); ctx.restore();
      ctx.beginPath(); ctx.moveTo(-48, -6); ctx.quadraticCurveTo(0, 54, 48, -6); ctx.quadraticCurveTo(0, 6, -48, -6); ctx.closePath(); ctx.stroke();
    } else {
      const c = smile * 16; ctx.moveTo(-30, -c * 0.3); ctx.quadraticCurveTo(0, c, 30, -c * 0.3); ctx.stroke();
    }
    ctx.restore(); return;
  }
  // open shapes: [halfWidth, height, teethTop, tongue]
  const SH = { B: [34, 14, 1, 0], C: [36, 30, 1, 1], D: [42, 50, 1, 1], E: [26, 36, 0, 1], F: [16, 18, 0, 0], G: [34, 16, 1, 0], H: [36, 34, 1, 2] };
  const [hw, h, tt, tg] = SH[shape] || SH.C;
  const curve = smile * 10;
  const path = () => {
    ctx.beginPath();
    if (shape === 'E' || shape === 'F') { ellipse(ctx, 0, h * 0.35, hw, h * 0.6); return; }
    ctx.moveTo(-hw, -curve * 0.4);
    ctx.quadraticCurveTo(0, -h * 0.25 + curve * 0.3, hw, -curve * 0.4);
    ctx.quadraticCurveTo(hw * 0.9, h * 0.9 + curve, 0, h + curve * 0.6);
    ctx.quadraticCurveTo(-hw * 0.9, h * 0.9 + curve, -hw, -curve * 0.4);
    ctx.closePath();
  };
  path(); ctx.fillStyle = inner; ctx.fill();
  ctx.save(); path(); ctx.clip();
  if (tg === 1) { ctx.fillStyle = tongue; ellipse(ctx, 0, h + 4, hw * 0.65, h * 0.45); ctx.fill(); }
  if (tg === 2) { ctx.fillStyle = tongue; ellipse(ctx, 0, h * 0.35, hw * 0.45, h * 0.35); ctx.fill(); }
  if (tt) { ctx.fillStyle = teeth; ctx.fillRect(-hw - 4, -h, hw * 2 + 8, h * 0.25 + h * 0.2 + 4); }
  if (shape === 'G') { ctx.fillStyle = teeth; ctx.fillRect(-hw, -h, hw * 2, h * 1.1); ctx.fillStyle = '#E8908B'; ellipse(ctx, 0, h + 6, hw, 8); ctx.fill(); }
  ctx.restore();
  path(); ctx.lineWidth = 7; ctx.stroke();
  ctx.restore();
}

function drawFace(ctx, o) {
  const { mood = 'happy', mouth = 'X', blink = 0, look = [0, 0], st } = o;
  const lx = 22 + look[0] * 22, ly = look[1] * 14;
  ctx.save(); ctx.translate(lx, ly);
  // eyebrows
  ctx.strokeStyle = OUTLINE; ctx.lineWidth = 9; ctx.lineCap = 'round';
  const brow = (x, side) => {
    ctx.beginPath();
    let y0 = -95, inner = 0, arch = 10;
    if (mood === 'sad' || mood === 'worried') { inner = -16; arch = 2; }
    if (mood === 'angry') { inner = 18; arch = 0; }
    if (mood === 'shocked' || mood === 'excited') { y0 = -112; arch = 14; }
    if (mood === 'thinking' && side > 0) { y0 = -108; }
    if (mood === 'smug' && side < 0) { y0 = -88; arch = 3; }
    const ix = x - side * 18, ox = x + side * 22;
    ctx.moveTo(ox, y0 + 6); ctx.quadraticCurveTo(x, y0 - arch, ix, y0 + inner * 0.6 + 2); ctx.stroke();
  };
  brow(-58, -1); brow(58, 1);
  // eyes
  const eye = (x) => {
    let ry = 30 * (1 - blink), rx = 20;
    if (mood === 'shocked') { ry *= 1.18; rx *= 1.1; }
    if (mood === 'smug' || mood === 'tired') ry *= 0.55;
    if (ry < 4) { ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(x - 20, -45); ctx.quadraticCurveTo(x, mood === 'happy' ? -54 : -42, x + 20, -45); ctx.stroke(); return; }
    ctx.fillStyle = OUTLINE; ellipse(ctx, x, -45, rx, ry); ctx.fill();
    ctx.fillStyle = '#fff'; ellipse(ctx, x + 6 + look[0] * 3, -45 - ry * 0.45, 6.5, 7.5 * Math.min(1, ry / 20)); ctx.fill();
    if (mood === 'tired' || mood === 'smug') { ctx.fillStyle = st.skin; ctx.fillRect(x - 26, -45 - ry - 8, 52, ry * 0.9); ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x - 22, -45 - ry * 0.15); ctx.lineTo(x + 22, -45 - ry * 0.15); ctx.stroke(); }
  };
  eye(-52); eye(52);
  if (st.lashes) { ctx.lineWidth = 5; for (const x of [-52, 52]) { const s = Math.sign(x); ctx.beginPath(); ctx.moveTo(x + s * 18, -64); ctx.lineTo(x + s * 30, -72); ctx.stroke(); } }
  if (mood === 'sad' && o.tears) { ctx.fillStyle = '#7EC8F2'; ellipse(ctx, 62, -2 + (o.t * 60 % 40), 7, 11); ctx.fill(); }
  if (st.glasses) {
    ctx.lineWidth = 6; ctx.strokeStyle = '#333';
    ctx.beginPath(); ctx.arc(-52, -45, 40, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(52, -45, 40, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-12, -48); ctx.quadraticCurveTo(0, -56, 12, -48); ctx.stroke();
  }
  if (st.beard) { ctx.fillStyle = '#5A3A22'; ctx.beginPath(); ctx.moveTo(-90, 10); ctx.quadraticCurveTo(0, 150, 90, 10); ctx.quadraticCurveTo(0, 70, -90, 10); ctx.fill(); }
  // blush when happy
  if (mood === 'happy' || mood === 'excited') { ctx.fillStyle = 'rgba(240,140,130,0.22)'; ellipse(ctx, -95, 10, 22, 12); ctx.fill(); ellipse(ctx, 95, 10, 22, 12); ctx.fill(); }
  ctx.translate(0, 40);
  drawMouth(ctx, mouth, mood, 1.35);
  ctx.restore();
}

function drawHairBack(ctx, st) {
  if (!st.hair) return;
  ctx.fillStyle = st.hairColor; ctx.strokeStyle = OUTLINE; ctx.lineWidth = 9;
  if (st.hair === 'long') {
    ctx.beginPath(); ctx.moveTo(-185, -40); ctx.quadraticCurveTo(-215, 150, -150, 230); ctx.lineTo(150, 230); ctx.quadraticCurveTo(215, 150, 185, -40); ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  if (st.hair === 'ponytail') {
    ctx.beginPath(); ctx.moveTo(150, -110); ctx.quadraticCurveTo(290, -90, 250, 90); ctx.quadraticCurveTo(230, -10, 160, -40); ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  if (st.hair === 'bun') { ellipse(ctx, 0, -200, 72, 60); ctx.fill(); ctx.stroke(); }
}
function drawHairFront(ctx, st) {
  if (!st.hair) return;
  ctx.fillStyle = st.hairColor; ctx.strokeStyle = OUTLINE; ctx.lineWidth = 9;
  ctx.beginPath();
  if (st.hair === 'cap') {
    ctx.arc(0, -40, 192, Math.PI * 1.05, Math.PI * 1.95); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(60, -95); ctx.quadraticCurveTo(220, -110, 260, -70); ctx.lineTo(150, -60); ctx.closePath(); ctx.fill(); ctx.stroke();
    return;
  }
  // fringe cap over top of head
  ctx.moveTo(-186, -30);
  ctx.bezierCurveTo(-200, -230, 200, -250, 186, -30);
  if (st.hair === 'short') ctx.bezierCurveTo(120, -120, -40, -150, -186, -30);
  else ctx.bezierCurveTo(130, -100, 40, -160, -20, -110), ctx.bezierCurveTo(-80, -160, -150, -110, -186, -30);
  ctx.closePath(); ctx.fill(); ctx.stroke();
}

function drawHead(ctx, o) {
  const st = o.st;
  drawHairBack(ctx, st);
  const r = 190;
  ctx.fillStyle = st.skin; ctx.strokeStyle = OUTLINE; ctx.lineWidth = 11;
  ellipse(ctx, 0, 0, r, r * 0.985); ctx.fill();
  // soft shading
  ctx.save(); ellipse(ctx, 0, 0, r, r * 0.985); ctx.clip();
  ctx.fillStyle = 'rgba(200,180,140,0.18)'; ellipse(ctx, 40, 60, r, r * 0.9); ctx.globalCompositeOperation = 'source-over';
  ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.arc(-30, -40, r * 0.98, 0, Math.PI * 2, true); ctx.fill();
  ctx.restore();
  ellipse(ctx, 0, 0, r, r * 0.985); ctx.stroke();
  drawHairFront(ctx, st);
  drawFace(ctx, o);
}

// ---------- body parts ----------
function drawLeg(ctx, pts, st, skirt) {
  const w = 92;
  pts = [pts[0], pts[1], [lerp(pts[1][0], pts[2][0], 0.9), lerp(pts[1][1], pts[2][1], 0.9)]];
  strokeSeg(ctx, pts, w + 14, OUTLINE);
  strokeSeg(ctx, pts, w, st.pants);
  // crease
  ctx.globalAlpha = 0.25; strokeSeg(ctx, [pts[1], [lerp(pts[1][0], pts[2][0], 0.5), lerp(pts[1][1], pts[2][1], 0.5)]], 5, '#000'); ctx.globalAlpha = 1;
}
function drawShoe(ctx, p, side, st, flat) {
  ctx.save(); ctx.translate(p[0], p[1] + 10);
  ctx.scale(side, 1);
  // shoe pointing outward
  ctx.strokeStyle = OUTLINE; ctx.lineWidth = 9;
  ctx.fillStyle = st.sole;
  ctx.beginPath(); ctx.moveTo(-60, 22); ctx.lineTo(120, 22); ctx.quadraticCurveTo(140, 22, 138, 2); ctx.lineTo(-62, 2); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = st.shoe;
  ctx.beginPath(); ctx.moveTo(-62, 4); ctx.quadraticCurveTo(-66, -46, -30, -52); ctx.lineTo(30, -50); ctx.quadraticCurveTo(80, -30, 124, -16); ctx.quadraticCurveTo(142, -8, 138, 4); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = st.sole; ctx.lineWidth = 7;
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(10 + i * 22, -44 + i * 7); ctx.lineTo(40 + i * 22, -34 + i * 7); ctx.stroke(); }
  ctx.restore();
}
function drawArm(ctx, pts, st, hand, sideSign) {
  const [s, e, h] = pts;
  const cuff = [lerp(e[0], h[0], 0.38), lerp(e[1], h[1], 0.38)];
  // forearm (black stick)
  strokeSeg(ctx, [e, h], 26, OUTLINE);
  strokeSeg(ctx, [e, h], 18, '#222');
  // sleeve
  strokeSeg(ctx, [s, e, cuff], 82, OUTLINE);
  strokeSeg(ctx, [s, e, cuff], 68, st.jacket);
  // cuff band
  ctx.save();
  const ang = Math.atan2(h[1] - e[1], h[0] - e[0]);
  ctx.translate(cuff[0], cuff[1]); ctx.rotate(ang);
  ctx.fillStyle = st.jacket; ctx.strokeStyle = OUTLINE; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.roundRect(-14, -42, 30, 84, 12); ctx.fill(); ctx.stroke();
  ctx.restore();
  // fold lines
  ctx.globalAlpha = 0.5; strokeSeg(ctx, [[lerp(s[0], e[0], 0.45) - 10, lerp(s[1], e[1], 0.45)], [lerp(s[0], e[0], 0.55) + 12, lerp(s[1], e[1], 0.6)]], 5, st.jacketShade); ctx.globalAlpha = 1;
  const a = Math.atan2(h[0] - e[0], h[1] - e[1]) / D2R;
  drawHand(ctx, h, a, hand, st, sideSign < 0);
}

function drawTorso(ctx, st, skirt) {
  ctx.strokeStyle = OUTLINE; ctx.lineWidth = 11; ctx.lineJoin = 'round';
  // hood behind neck
  if (st.hood) {
    ctx.fillStyle = st.jacket;
    ctx.beginPath(); ctx.moveTo(-135, -320); ctx.quadraticCurveTo(-120, -420, -40, -400); ctx.lineTo(40, -400); ctx.quadraticCurveTo(130, -425, 140, -320); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = st.jacketShade; ctx.beginPath(); ctx.moveTo(-70, -350); ctx.quadraticCurveTo(0, -395, 70, -350); ctx.lineTo(60, -340); ctx.lineTo(-60, -340); ctx.fill();
  }
  // body
  ctx.fillStyle = st.jacket;
  ctx.beginPath();
  ctx.moveTo(-138, -345); ctx.quadraticCurveTo(0, -365, 138, -345);
  ctx.quadraticCurveTo(160, -170, 158, skirt ? 10 : -15);
  ctx.lineTo(-152, skirt ? 10 : -15);
  ctx.quadraticCurveTo(-162, -170, -138, -345); ctx.closePath(); ctx.fill(); ctx.stroke();
  if (st.openJacket || st.hood) {
    // white tee panel
    ctx.fillStyle = st.shirt;
    ctx.beginPath(); ctx.moveTo(-62, -352); ctx.quadraticCurveTo(0, -330, 62, -352); ctx.lineTo(70, -60); ctx.lineTo(-66, -60); ctx.closePath(); ctx.fill();
    ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(-50, -350); ctx.quadraticCurveTo(0, -318, 50, -350); ctx.stroke();
    ctx.lineWidth = 9;
    ctx.beginPath(); ctx.moveTo(-62, -350); ctx.quadraticCurveTo(-74, -190, -70, -15); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(62, -350); ctx.quadraticCurveTo(76, -190, 74, -15); ctx.stroke();
    // tee hem
    ctx.beginPath(); ctx.moveTo(-68, -60); ctx.lineTo(72, -60); ctx.stroke();
  }
  // ribbed hem
  ctx.fillStyle = st.jacketShade; ctx.lineWidth = 8;
  if (!skirt) {
    ctx.beginPath(); ctx.roundRect(-154, -52, 86, 40, 10); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.roundRect(72, -52, 86, 40, 10); ctx.fill(); ctx.stroke();
  }
  // folds/pocket
  ctx.strokeStyle = st.jacketShade; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(-130, -230); ctx.quadraticCurveTo(-110, -200, -118, -160); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(126, -250); ctx.quadraticCurveTo(110, -220, 118, -170); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-140, -120); ctx.quadraticCurveTo(-110, -100, -84, -112); ctx.stroke();
}

function drawProp(ctx, prop, handPts, t) {
  if (!prop) return;
  const [hx, hy] = handPts;
  ctx.save(); ctx.translate(hx, hy);
  ctx.strokeStyle = OUTLINE; ctx.lineWidth = 8;
  if (prop === 'phoneHeld' || prop === 'phoneHeldHigh') {
    ctx.rotate(-0.2);
    ctx.fillStyle = '#222'; ctx.beginPath(); ctx.roundRect(-40, -70, 80, 140, 14); ctx.fill(); ctx.stroke();
    const g = ctx.createLinearGradient(0, -60, 0, 60); g.addColorStop(0, '#5EC8F2'); g.addColorStop(1, '#3477E0');
    ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(-32, -60, 64, 120, 8); ctx.fill();
  } else if (prop === 'cane') {
    strokeSeg(ctx, [[0, 0], [10, 620]], 18, '#5A3A22'); strokeSeg(ctx, [[0, 0], [-40, -20]], 18, '#5A3A22');
  } else if (prop === 'knitting') {
    ctx.fillStyle = '#2BB3A3'; ctx.beginPath(); ctx.roundRect(-120, 10, 160, 90, 20); ctx.fill(); ctx.stroke();
    strokeSeg(ctx, [[-60, -40], [-20, 60]], 7, '#B0B0B0'); strokeSeg(ctx, [[20, -40], [-10, 60]], 7, '#B0B0B0');
  } else if (prop === 'umbrella') {
    strokeSeg(ctx, [[0, 30], [0, -600]], 12, '#222');
    ctx.fillStyle = '#1F2A3A'; ctx.beginPath(); ctx.moveTo(-320, -560); ctx.quadraticCurveTo(0, -860, 320, -560);
    for (let i = 0; i < 4; i++) ctx.quadraticCurveTo(240 - i * 160, -600, 160 - i * 160, -560);
    ctx.closePath(); ctx.fill(); ctx.stroke();
  } else if (prop === 'pastry') {
    ctx.fillStyle = '#E8A85C'; ctx.beginPath(); ctx.ellipse(10, -40, 60, 40, -0.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#FFF1F6'; ctx.beginPath(); ctx.ellipse(10, -58, 46, 18, -0.3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#E8457A'; for (let i = 0; i < 6; i++) ctx.fillRect(-20 + i * 11, -66 + (i % 2) * 6, 6, 3);
  }
  ctx.restore();
}

// ---------- main ----------
// o: { style, pose, pose2, poseT, x, y, scale, flip, mood, mouth, blink, look, t, walk, talk, bob }
function drawCharacter(ctx, o) {
  const st = typeof o.style === 'string' ? STYLES[o.style] : (o.style || STYLES.alex);
  let pose = getPose(o.pose || 'stand');
  if (o.pose2) pose = lerpPose(lerpPose(pose, pose, 0), getPose(o.pose2), o.poseT || 0);
  else pose = lerpPose(pose, pose, 0);
  const t = o.t || 0;
  // procedural motion
  if (o.walk) {
    const ph = o.walk * Math.PI * 2;
    const sw = 15 * Math.sin(ph);
    pose.lL = [-sw, Math.max(0, -Math.sin(ph + 0.6)) * -40 + 0];
    pose.lR = [sw, Math.max(0, Math.sin(ph + 0.6)) * -40];
    pose.lL[1] = -Math.abs(pose.lL[1]) * -1; pose.lR[1] = pose.lR[1];
    // knees bend backward relative => use sign so feet go behind
    pose.lL = [-sw, (Math.sin(ph) > 0 ? 1 : 0) * 0 + Math.max(0, Math.sin(ph + Math.PI)) * 0];
    pose.lL = [-6 - sw, Math.max(0, Math.sin(ph - 0.8)) * 22];
    pose.lR = [6 + sw, -Math.max(0, -Math.sin(ph - 0.8)) * 22];
    if (!pose.prop) { pose.aL = [-10 + sw * 0.8, 10]; pose.aR = [10 + sw * 0.8, 10]; }
  }
  if (o.talk && !pose.sit && !o.walk) {
    pose.aR[0] += Math.sin(t * 3.1) * 5; pose.aR[1] += Math.sin(t * 4.3) * 7;
    pose.aL[0] += Math.sin(t * 2.7 + 1) * 4; pose.aL[1] += Math.sin(t * 3.7 + 2) * 5;
  }
  const breathe = Math.sin(t * 2.2) * 6;
  const S = o.scale || 0.5;
  ctx.save();
  ctx.translate(o.x || 0, o.y || 0);
  ctx.scale(o.flip ? -S : S, S);
  if (o.rot) ctx.rotate(o.rot);

  const hipY0 = -700;
  const hipL = [-55, 0], hipR = [55, 0];
  const front = pose.sit && st.skirt;
  const thigh = front ? 70 : pose.sit ? 280 : 330;
  const lLa = front ? [-8, 2] : pose.sit ? [84, -84] : pose.lL, lRa = front ? [8, -2] : pose.sit ? [92, -92] : pose.lR;
  const legL = limbPts(front ? [-70, 0] : pose.sit ? [-40, 0] : hipL, thigh, lLa[0], 330, lLa[1]);
  const legR = limbPts(front ? [70, 0] : pose.sit ? [30, 0] : hipR, thigh, lRa[0], 330, lRa[1]);
  let hipY;
  if (pose.sit) hipY = -(o.seatH || (front ? 440 : 400));
  else if (pose.floor) hipY = -60;
  else hipY = -(Math.max(legL[2][1], legR[2][1]) + 40) - (o.hop || 0);
  // shadow
  if (!o.noShadow) { ctx.fillStyle = 'rgba(0,0,0,0.13)'; ellipse(ctx, 0, 14, 260, 26); ctx.fill(); }

  ctx.save(); ctx.translate(0, hipY);
  const skirt = !!st.skirt;
  // legs
  const legs = [[legL, -1], [legR, 1]];
  for (const [lp, side] of legs) {
    if (skirt) { strokeSeg(ctx, [lp[1], lp[2]], 40, OUTLINE); strokeSeg(ctx, [lp[1], lp[2]], 28, '#222'); }
    else drawLeg(ctx, lp, st);
  }
  for (const [lp, side] of legs) drawShoe(ctx, lp[2], pose.sit && !front ? 1 : side, st);
  // pelvis
  if (!skirt) {
    ctx.fillStyle = st.pants; ctx.strokeStyle = OUTLINE; ctx.lineWidth = 11;
    ctx.beginPath(); ctx.roundRect(-108, -30, 216, 80, 26); ctx.fill(); ctx.stroke();
    strokeSeg(ctx, legL.slice(0, 2), 92, st.pants); strokeSeg(ctx, legR.slice(0, 2), 92, st.pants);
    ctx.fillStyle = st.pants; ctx.fillRect(-100, -24, 200, 60);
    ctx.globalAlpha = 0.3; strokeSeg(ctx, [[0, -20], [0, 50]], 5, '#000'); ctx.globalAlpha = 1;
  } else {
    ctx.fillStyle = st.skirt; ctx.strokeStyle = OUTLINE; ctx.lineWidth = 10;
    ctx.beginPath(); ctx.moveTo(-150, -20); ctx.lineTo(150, -20); ctx.lineTo(200, 380); ctx.quadraticCurveTo(0, 410, -200, 380); ctx.closePath(); ctx.fill(); ctx.stroke();
  }

  // torso (rotated by tilt + breathing)
  ctx.save();
  ctx.rotate((pose.tilt || 0) * D2R);
  ctx.translate(0, breathe * 0.4 + (o.bob || 0));
  drawTorso(ctx, st, skirt);
  // neck
  ctx.fillStyle = st.skin; ctx.strokeStyle = OUTLINE; ctx.lineWidth = 9;
  ctx.beginPath(); ctx.rect(-17, -420, 34, 70); ctx.fill(); ctx.stroke();
  ctx.fillStyle = st.skin; ctx.fillRect(-12, -360, 24, 14);
  ctx.beginPath(); ctx.moveTo(-50, -350); ctx.quadraticCurveTo(0, -318, 50, -350); ctx.lineWidth = 8; ctx.stroke();

  // head
  const talkNod = o.talk ? Math.sin(t * 5.3) * 2.2 + Math.sin(t * 2.1) * 1.5 : 0;
  ctx.save();
  ctx.translate(0, -400); ctx.rotate(((pose.ht || 0) + talkNod + (o.headTilt || 0)) * D2R); ctx.translate(0, -185);
  drawHead(ctx, { st, mood: o.mood || 'happy', mouth: o.mouth || 'X', blink: o.blink || 0, look: o.look || [0, 0], t, tears: o.tears });
  ctx.restore();

  // arms
  const shL = [-118, -320], shR = [118, -320];
  const armL = limbPts(shL, 225, pose.aL[0], 215, pose.aL[1]);
  const armR = limbPts(shR, 225, pose.aR[0], 215, pose.aR[1]);
  if (pose.hL === 'pocket') { armL[2] = [-120, -60]; armL[1] = [-175, -190]; }
  if (pose.prop === 'cane' || pose.prop === 'umbrella') drawProp(ctx, pose.prop, armR[2], t);
  drawArm(ctx, armL, st, pose.hL, -1);
  drawArm(ctx, armR, st, pose.hR, 1);
  if (pose.prop && !['cane','umbrella','knitting'].includes(pose.prop)) drawProp(ctx, pose.prop, armR[2], t);
    if (pose.prop === 'knitting') drawProp(ctx, 'knitting', [(armL[2][0] + armR[2][0]) / 2, (armL[2][1] + armR[2][1]) / 2], t);
  ctx.restore();
  ctx.restore();
  ctx.restore();
}

module.exports = { drawCharacter, drawMouth, drawHead, POSES, STYLES };
