// Backgrounds. Each fn(ctx, t, o) paints the full 1920x1080 world.
'use strict';
const L = require('./lib');
const { W, H, rr, circle, fillStroke, line, txt, icon, rand } = L;
const GROUND = 960;

function grad(ctx, y0, y1, c0, c1) { const g = ctx.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, c0); g.addColorStop(1, c1); return g; }

function wallFloor(ctx, o = {}) {
  ctx.fillStyle = grad(ctx, 0, GROUND - 120, o.wall || '#F6E7C8', o.wall2 || o.wall || '#EBD6AE'); ctx.fillRect(0, 0, W, H);
  if (o.stripes) { ctx.fillStyle = o.stripes; for (let x = 0; x < W; x += 90) ctx.fillRect(x, 0, 40, GROUND - 160); }
  if (o.dots) { ctx.fillStyle = o.dots; for (let y = 40; y < GROUND - 180; y += 80) for (let x = (y / 80 % 2) * 40 + 20; x < W; x += 80) { circle(ctx, x, y, 7); ctx.fill(); } }
  const fy = GROUND - 140;
  ctx.fillStyle = grad(ctx, fy, H, o.floor || '#C98F5A', o.floor2 || '#B07444'); ctx.fillRect(0, fy, W, H - fy);
  if (o.planks !== false) { ctx.strokeStyle = 'rgba(0,0,0,0.12)'; ctx.lineWidth = 3; for (let y = fy + 40; y < H; y += 50) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); } for (let i = 0; i < 40; i++) { const y = fy + Math.floor(rand(i) * 6) * 50, x = rand(i + 9) * W; line(ctx, x, y, x, y + 40, 3, 'rgba(0,0,0,0.1)'); } }
  ctx.fillStyle = o.base || '#FFFFFF'; ctx.fillRect(0, fy - 24, W, 26); line(ctx, 0, fy + 2, W, fy + 2, 5, '#111'); line(ctx, 0, fy - 24, W, fy - 24, 4, 'rgba(0,0,0,0.35)');
}
function windowFrame(ctx, x, y, w, h, o = {}) {
  ctx.save();
  rr(ctx, x - 14, y - 14, w + 28, h + 28, 8); fillStroke(ctx, '#FFFFFF', 6);
  rr(ctx, x, y, w, h, 4); ctx.save(); ctx.clip();
  const night = o.night, rain = o.rain;
  ctx.fillStyle = night ? grad(ctx, y, y + h, '#0E1A3A', '#27406E') : rain ? grad(ctx, y, y + h, '#7D8A99', '#A9B4C0') : grad(ctx, y, y + h, '#7EC8F2', '#CBEFFF');
  ctx.fillRect(x, y, w, h);
  if (night) { ctx.fillStyle = '#FFF8D0'; circle(ctx, x + w * 0.75, y + h * 0.25, 30); ctx.fill(); for (let i = 0; i < 14; i++) { ctx.fillStyle = '#fff'; circle(ctx, x + rand(i) * w, y + rand(i + 4) * h * 0.6, 2.5); ctx.fill(); } }
  else if (!rain) { ctx.fillStyle = '#fff'; for (const [cx, cy, s] of [[0.25, 0.3, 1], [0.7, 0.2, 0.8]]) { const xx = x + ((cx * w + (o.t || 0) * 8) % (w + 120)) - 60; circle(ctx, xx, y + cy * h, 28 * s); circle(ctx, xx + 30 * s, y + cy * h - 12 * s, 34 * s); circle(ctx, xx + 62 * s, y + cy * h, 26 * s); ctx.fill(); } }
  // skyline
  if (o.city) { ctx.fillStyle = night ? '#1B2747' : '#9FB8CF'; for (let i = 0; i < 9; i++) { const bw = w / 7, bh = h * (0.25 + rand(i + 2) * 0.4); ctx.fillRect(x + i * bw * 0.85 - 20, y + h - bh, bw * 0.7, bh); } if (night) { ctx.fillStyle = '#FFE082'; for (let i = 0; i < 30; i++) ctx.fillRect(x + rand(i + 50) * w, y + h * 0.55 + rand(i + 80) * h * 0.4, 6, 8); } }
  if (rain) { ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 3; for (let i = 0; i < 40; i++) { const rx = x + rand(i) * w, ry = y + ((rand(i + 3) * h + (o.t || 0) * 500) % h); ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 6, ry + 26); ctx.stroke(); } }
  ctx.restore();
  rr(ctx, x, y, w, h, 4); fillStroke(ctx, null, 7);
  line(ctx, x + w / 2, y, x + w / 2, y + h, 10, '#FFFFFF'); line(ctx, x, y + h / 2, x + w, y + h / 2, 10, '#FFFFFF');
  line(ctx, x + w / 2, y, x + w / 2, y + h, 3, '#111'); line(ctx, x, y + h / 2, x + w, y + h / 2, 3, '#111');
  if (o.curtain) { for (const s of [-1, 1]) { ctx.beginPath(); const cx = s < 0 ? x - 40 : x + w + 40; ctx.moveTo(cx, y - 40); ctx.quadraticCurveTo(cx - s * 70, y + h * 0.5, cx - s * 20, y + h + 50); ctx.lineTo(cx + s * 40, y + h + 50); ctx.lineTo(cx + s * 40, y - 40); ctx.closePath(); fillStroke(ctx, o.curtain, 6); } rr(ctx, x - 90, y - 50, w + 180, 16, 8); fillStroke(ctx, '#8D6E63', 5); }
  ctx.restore();
}
function frame(ctx, x, y, w, h, draw, color = '#8D6E63') {
  ctx.fillStyle = 'rgba(0,0,0,0.15)'; ctx.fillRect(x + 8, y + 10, w, h);
  rr(ctx, x, y, w, h, 4); fillStroke(ctx, color, 6); rr(ctx, x + 12, y + 12, w - 24, h - 24, 2); fillStroke(ctx, '#FFF8E7', 4);
  ctx.save(); rr(ctx, x + 12, y + 12, w - 24, h - 24, 2); ctx.clip(); if (draw) draw(x + 12, y + 12, w - 24, h - 24); ctx.restore();
}
function plant(ctx, x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(0, -60); ctx.quadraticCurveTo(i * 30, -160, i * 45, -200 + Math.abs(i) * 30); ctx.quadraticCurveTo(i * 10, -140, 0, -60); fillStroke(ctx, i % 2 ? '#43A047' : '#66BB6A', 5); }
  ctx.beginPath(); ctx.moveTo(-55, -70); ctx.lineTo(55, -70); ctx.lineTo(40, 0); ctx.lineTo(-40, 0); ctx.closePath(); fillStroke(ctx, '#E07A5F', 6);
  ctx.restore();
}
function lamp(ctx, x, y, s = 1, on = true) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  if (on) { const g = ctx.createRadialGradient(0, -230, 10, 0, -230, 260); g.addColorStop(0, 'rgba(255,230,150,0.55)'); g.addColorStop(1, 'rgba(255,230,150,0)'); ctx.fillStyle = g; circle(ctx, 0, -230, 260); ctx.fill(); }
  line(ctx, 0, 0, 0, -220, 10); rr(ctx, -50, -8, 100, 16, 6); fillStroke(ctx, '#555', 5);
  ctx.beginPath(); ctx.moveTo(-60, -200); ctx.lineTo(60, -200); ctx.lineTo(38, -290); ctx.lineTo(-38, -290); ctx.closePath(); fillStroke(ctx, '#FFE0B2', 6);
  ctx.restore();
}
function table(ctx, x, y, w, color = '#A1704A', h = 230) {
  rr(ctx, x - w / 2, y - h, w, 32, 8); fillStroke(ctx, color, 7);
  for (const s of [-1, 1]) { rr(ctx, x + s * (w / 2 - 50) - 14, y - h + 30, 28, h - 30, 4); fillStroke(ctx, color, 6); }
}
function sofa(ctx, x, y, w = 600, color = '#5C7AEA') {
  rr(ctx, x - w / 2, y - 330, w, 210, 40); fillStroke(ctx, color, 7);
  rr(ctx, x - w / 2 + 20, y - 170, w - 40, 110, 24); fillStroke(ctx, color, 7);
  for (const s of [-1, 1]) { rr(ctx, x + s * w / 2 - (s > 0 ? 70 : 0) - (s < 0 ? 30 : -30), y - 230, 70, 180, 30); fillStroke(ctx, color, 7); }
  rr(ctx, x - w / 2 + 10, y - 60, 30, 60, 6); fillStroke(ctx, '#5D4037', 5); rr(ctx, x + w / 2 - 40, y - 60, 30, 60, 6); fillStroke(ctx, '#5D4037', 5);
}
function armchair(ctx, x, y, color = '#C0504D') {
  rr(ctx, x - 190, y - 600, 380, 380, 90); fillStroke(ctx, color, 8);
  rr(ctx, x - 230, y - 330, 90, 240, 40); fillStroke(ctx, color, 8); rr(ctx, x + 140, y - 330, 90, 240, 40); fillStroke(ctx, color, 8);
  rr(ctx, x - 160, y - 250, 320, 160, 30); fillStroke(ctx, color, 8);
  ctx.globalAlpha = 0.25; for (let i = 0; i < 5; i++) { circle(ctx, x - 120 + i * 60, y - 480 + (i % 2) * 70, 16); ctx.fillStyle = '#fff'; ctx.fill(); } ctx.globalAlpha = 1;
  rr(ctx, x - 200, y - 95, 30, 95, 6); fillStroke(ctx, '#5D4037', 5); rr(ctx, x + 170, y - 95, 30, 95, 6); fillStroke(ctx, '#5D4037', 5);
}
function bed(ctx, x, y, w = 760, cover = '#7986CB') {
  rr(ctx, x - w / 2 - 30, y - 480, 60, 480, 10); fillStroke(ctx, '#8D6E63', 7);
  rr(ctx, x - w / 2, y - 260, w, 170, 20); fillStroke(ctx, '#ECEFF1', 7);
  rr(ctx, x - w / 2 + 30, y - 330, 200, 90, 40); fillStroke(ctx, '#fff', 7);
  rr(ctx, x - w / 2 + 180, y - 290, w - 180, 210, 30); fillStroke(ctx, cover, 7);
  rr(ctx, x + w / 2 - 30, y - 300, 50, 300, 10); fillStroke(ctx, '#8D6E63', 7);
}
function nightstand(ctx, x, y, clockText) {
  rr(ctx, x - 90, y - 210, 180, 210, 10); fillStroke(ctx, '#A1887F', 7); line(ctx, x - 90, y - 110, x + 90, y - 110, 5); circle(ctx, x, y - 160, 9); ctx.fillStyle = '#FFD54F'; ctx.fill(); circle(ctx, x, y - 60, 9); ctx.fill();
  if (clockText) { rr(ctx, x - 70, y - 300, 140, 85, 14); fillStroke(ctx, '#37474F', 6); txt(ctx, clockText, x, y - 256, { size: 46, font: 'Fredoka', color: '#FF5252', sw: 0, shadow: false }); }
}
function desk(ctx, x, y, w = 700, laptop = true, t = 0) {
  if (laptop) {
    ctx.save(); ctx.translate(x - 40, y - 262);
    ctx.beginPath(); ctx.moveTo(-170, 0); ctx.lineTo(-150, -230); ctx.lineTo(150, -230); ctx.lineTo(170, 0); ctx.closePath(); fillStroke(ctx, '#90A4AE', 7);
    ctx.beginPath(); ctx.moveTo(-145, -15); ctx.lineTo(-130, -212); ctx.lineTo(130, -212); ctx.lineTo(145, -15); ctx.closePath(); fillStroke(ctx, '#E3F2FD', 4);
    for (let i = 0; i < 6; i++) line(ctx, -110, -185 + i * 28, -110 + 120 + rand(i) * 100, -185 + i * 28, 8, i === Math.floor(t * 2) % 6 ? '#42A5F5' : '#B0BEC5');
    ctx.restore();
  }
  table(ctx, x, y, w, '#F5F5F5', 260);
}
function bookshelf(ctx, x, y, w = 300, h = 520) {
  rr(ctx, x, y - h, w, h, 8); fillStroke(ctx, '#8D6E63', 7);
  const cols = ['#E57373', '#64B5F6', '#81C784', '#FFD54F', '#BA68C8', '#4DB6AC', '#FF8A65'];
  for (let r = 0; r < 4; r++) { const yy = y - h + 20 + r * (h / 4); line(ctx, x, yy + h / 4 - 20, x + w, yy + h / 4 - 20, 6); let bx = x + 16; let i = r * 3; while (bx < x + w - 40) { const bw = 22 + rand(i) * 18, bh = h / 4 - 40 - rand(i + 1) * 30; rr(ctx, bx, yy + h / 4 - 22 - bh, bw, bh, 3); fillStroke(ctx, cols[i % cols.length], 4); bx += bw + 4; i++; } }
}
function photoFrame(ctx, x, y, w, h, who = 'family') {
  frame(ctx, x, y, w, h, (fx, fy, fw, fh) => { ctx.fillStyle = '#B3E5FC'; ctx.fillRect(fx, fy, fw, fh); ctx.fillStyle = '#AED581'; ctx.fillRect(fx, fy + fh * 0.7, fw, fh * 0.3); const n = who === 'single' ? 1 : 3; for (let i = 0; i < n; i++) { const cx = fx + fw * (n === 1 ? 0.5 : 0.25 + i * 0.25); circle(ctx, cx, fy + fh * 0.42, fw * 0.09); fillStroke(ctx, '#F7F1DE', 3); rr(ctx, cx - fw * 0.07, fy + fh * 0.55, fw * 0.14, fh * 0.3, 6); fillStroke(ctx, ['#F2B223', '#8E6BB8', '#3FA27A'][i], 3); } });
}

// ---------- scenes ----------
const BG = {
  studio(ctx, t, o = {}) {
    const c1 = o.c1 || '#FFF4D6', c2 = o.c2 || '#FFD98A';
    const g = ctx.createRadialGradient(W / 2, H * 0.45, 100, W / 2, H * 0.5, W * 0.75); g.addColorStop(0, c1); g.addColorStop(1, c2);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.globalAlpha = 0.12; ctx.fillStyle = o.dot || '#fff';
    for (let i = 0; i < 26; i++) { const x = (rand(i) * W + t * 12 * (rand(i + 7) - 0.5) * 4 + W) % W, y = (rand(i + 3) * H + t * 10) % H; circle(ctx, x, y, 20 + rand(i + 5) * 60); ctx.fill(); }
    ctx.globalAlpha = 1;
    ctx.fillStyle = 'rgba(0,0,0,0.08)'; ctx.beginPath(); ctx.ellipse(W / 2, GROUND + 10, 700, 50, 0, 0, Math.PI * 2); ctx.fill();
  },
  dark(ctx, t, o = {}) { BG.studio(ctx, t, { c1: o.c1 || '#3A3F58', c2: o.c2 || '#14161F', dot: '#8899CC' }); },
  red(ctx, t) { BG.studio(ctx, t, { c1: '#FF8A80', c2: '#B71C1C', dot: '#FFCDD2' }); },
  blue(ctx, t) { BG.studio(ctx, t, { c1: '#B3E5FC', c2: '#4FA3E0', dot: '#fff' }); },
  green(ctx, t) { BG.studio(ctx, t, { c1: '#DCEDC8', c2: '#8BC34A', dot: '#fff' }); },
  purple(ctx, t) { BG.studio(ctx, t, { c1: '#E1BEE7', c2: '#8E5BB5', dot: '#fff' }); },
  teal(ctx, t) { BG.studio(ctx, t, { c1: '#C8F7F2', c2: '#2BB3A3', dot: '#fff' }); },
  grey(ctx, t) { BG.studio(ctx, t, { c1: '#CFD8DC', c2: '#78909C', dot: '#fff' }); },
  pink(ctx, t) { BG.studio(ctx, t, { c1: '#FFE4EC', c2: '#F48FB1', dot: '#fff' }); },
  burst(ctx, t, o = {}) { L.burst(ctx, W / 2, H / 2, 1400, t, o.c1 || '#FFE082', o.c2 || '#FFCA28', 24); const g = ctx.createRadialGradient(W / 2, H / 2, 300, W / 2, H / 2, 1100); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.25)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); },
  paper(ctx, t) { ctx.fillStyle = '#FBF6EA'; ctx.fillRect(0, 0, W, H); ctx.strokeStyle = 'rgba(80,140,200,0.18)'; ctx.lineWidth = 2; for (let y = 60; y < H; y += 54) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); } line(ctx, 160, 0, 160, H, 3, 'rgba(229,57,53,0.35)'); },
  black(ctx) { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); },

  bedroom(ctx, t, o = {}) {
    const night = o.night;
    wallFloor(ctx, { wall: night ? '#3B4A7A' : '#CFE3F5', wall2: night ? '#2A355C' : '#B9D3EC', floor: night ? '#6B4C3B' : '#C98F5A', floor2: night ? '#4E372A' : '#B07444', dots: night ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.35)' });
    windowFrame(ctx, 1240, 190, 380, 330, { night, t, city: true, curtain: '#F48FB1', rain: o.rain });
    photoFrame(ctx, 330, 230, 190, 150);
    bed(ctx, 760, GROUND, 760, '#7986CB');
    nightstand(ctx, 1290, GROUND, o.clock);
    if (night) { ctx.fillStyle = 'rgba(10,15,40,0.35)'; ctx.fillRect(0, 0, W, H); }
  },
  kitchen(ctx, t, o = {}) {
    wallFloor(ctx, { wall: '#E8F5E9', wall2: '#D3EBD5', floor: '#D7CCC8', floor2: '#BCAAA4', planks: false });
    // tiles
    ctx.strokeStyle = 'rgba(0,0,0,0.08)'; ctx.lineWidth = 2; for (let x = 0; x < W; x += 60) { ctx.beginPath(); ctx.moveTo(x, 380); ctx.lineTo(x, 560); ctx.stroke(); } for (let y = 380; y < 560; y += 60) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
    // cabinets top
    for (let i = 0; i < 5; i++) { rr(ctx, 120 + i * 230, 90, 210, 250, 10); fillStroke(ctx, '#FFFFFF', 6); circle(ctx, 120 + i * 230 + 180, 300, 8); fillStroke(ctx, '#B0BEC5', 3); }
    // counter
    rr(ctx, 80, 560, 1250, 260, 6); fillStroke(ctx, '#90A4AE', 7); rr(ctx, 60, 540, 1290, 40, 8); fillStroke(ctx, '#ECEFF1', 7);
    for (let i = 0; i < 5; i++) { rr(ctx, 110 + i * 245, 600, 220, 190, 8); fillStroke(ctx, '#B0BEC5', 5); }
    // fridge
    rr(ctx, 1450, 150, 330, 670, 30); fillStroke(ctx, '#ECEFF1', 8); line(ctx, 1450, 420, 1780, 420, 6); rr(ctx, 1480, 300, 18, 90, 8); fillStroke(ctx, '#90A4AE', 4); rr(ctx, 1480, 450, 18, 120, 8); fillStroke(ctx, '#90A4AE', 4);
    icon(ctx, 'heart', 1640, 250, 50); icon(ctx, 'star', 1700, 330, 40);
    windowFrame(ctx, 560, 120, 300, 220, { t, curtain: '#FFCC80' });
    // items
    icon(ctx, 'coffee', 300, 500, 70);
    ctx.fillStyle = '#FF7043'; circle(ctx, 1050, 515, 26); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#FFCA28'; circle(ctx, 1100, 520, 22); ctx.fill(); ctx.stroke();
  },
  living(ctx, t, o = {}) {
    wallFloor(ctx, { wall: '#FDE9D9', wall2: '#F7D5BC', stripes: 'rgba(255,255,255,0.25)' });
    windowFrame(ctx, 220, 180, 340, 300, { t, city: true, night: o.night, curtain: '#80CBC4' });
    frame(ctx, 1250, 200, 260, 190, (x, y, w, h) => { ctx.fillStyle = '#FFE082'; ctx.fillRect(x, y, w, h); ctx.fillStyle = '#FF8A65'; circle(ctx, x + w * 0.7, y + h * 0.35, 30); ctx.fill(); ctx.fillStyle = '#66BB6A'; ctx.beginPath(); ctx.moveTo(x, y + h); ctx.lineTo(x + w * 0.4, y + h * 0.4); ctx.lineTo(x + w * 0.8, y + h); ctx.fill(); });
    sofa(ctx, 960, GROUND - 20, 720, '#5C7AEA');
    plant(ctx, 1640, GROUND - 40, 1.1); lamp(ctx, 200, GROUND - 40, 1.2, !!o.night);
  },
  office(ctx, t, o = {}) {
    wallFloor(ctx, { wall: '#ECEFF1', wall2: '#DDE3E7', floor: '#90A4AE', floor2: '#78909C', planks: false });
    windowFrame(ctx, 1200, 140, 560, 360, { t, city: true });
    rr(ctx, 160, 160, 420, 260, 8); fillStroke(ctx, '#fff', 7); txt(ctx, o.board || 'Q3 GOALS', 370, 210, { size: 42, color: '#1E88E5', sw: 0, shadow: false });
    for (let i = 0; i < 4; i++) { rr(ctx, 210 + i * 85, 380 - (40 + i * 30), 50, 40 + i * 30, 4); fillStroke(ctx, ['#EF5350', '#FFCA28', '#66BB6A', '#42A5F5'][i], 4); }
    plant(ctx, 1700, GROUND - 40, 1);
    if (o.desk !== false) desk(ctx, 960, GROUND - 30, 760, true, t);
  },
  street(ctx, t, o = {}) {
    const dusk = o.dusk, grey = o.grey;
    ctx.fillStyle = grey ? grad(ctx, 0, 700, '#8C97A5', '#BFC7D0') : dusk ? grad(ctx, 0, 700, '#FF9A76', '#FFD3A5') : grad(ctx, 0, 700, '#6EC6FF', '#D4F1FF'); ctx.fillRect(0, 0, W, H);
    if (!grey) { ctx.fillStyle = dusk ? '#FFF3B0' : '#FFF59D'; circle(ctx, 1650, 160, 70); ctx.fill(); }
    ctx.fillStyle = '#fff'; for (let i = 0; i < 4; i++) { const cx = (rand(i) * W + t * 15) % (W + 300) - 150, cy = 80 + rand(i + 2) * 150; circle(ctx, cx, cy, 40); circle(ctx, cx + 45, cy - 18, 50); circle(ctx, cx + 95, cy, 38); ctx.fill(); }
    const off = (o.scroll || 0) * t;
    const cols = grey ? ['#9EA7B3', '#8A94A1', '#B0B8C2', '#7F8995'] : ['#F28B82', '#FBBC04', '#81C995', '#78A9FF', '#C58AF9', '#FDCFE8'];
    for (let i = -2; i < 14; i++) {
      const bw = 210 + rand(i + 20) * 80, bh = 330 + rand(i + 40) * 300; let x = i * 230 - (off % 230) - (Math.floor(off / 230) * 0);
      x = ((i * 230 - off) % (230 * 14) + 230 * 14) % (230 * 14) - 400;
      const idx = ((i % cols.length) + cols.length) % cols.length;
      rr(ctx, x, 790 - bh, bw, bh, 6); fillStroke(ctx, cols[idx], 7);
      for (let r = 0; r < Math.floor(bh / 90) - 1; r++) for (let c = 0; c < 3; c++) { rr(ctx, x + 25 + c * (bw - 50) / 3, 790 - bh + 30 + r * 90, (bw - 50) / 3 - 20, 55, 4); fillStroke(ctx, grey ? '#C9D1DA' : '#E3F2FD', 4); }
    }
    ctx.fillStyle = '#BDBDBD'; ctx.fillRect(0, 790, W, 110); line(ctx, 0, 790, W, 790, 6);
    for (let x = -((off) % 160); x < W; x += 160) line(ctx, x, 790, x - 40, 900, 3, 'rgba(0,0,0,0.15)');
    ctx.fillStyle = '#555B63'; ctx.fillRect(0, 900, W, 180); line(ctx, 0, 900, W, 900, 6);
    for (let x = -((off * 1.5) % 220); x < W; x += 220) { ctx.fillStyle = '#fff'; ctx.fillRect(x, 985, 120, 14); }
    if (o.trees !== false) for (let i = 0; i < 4; i++) { const x = ((i * 520 + 200 - off) % 2200 + 2200) % 2200 - 140; line(ctx, x, 800, x, 650, 22, '#6D4C41'); line(ctx, x, 800, x, 650, 12, '#8D6E63'); circle(ctx, x, 600, 90); fillStroke(ctx, grey ? '#7C9A84' : '#4CAF50', 7); circle(ctx, x - 50, 640, 55); fillStroke(ctx, grey ? '#7C9A84' : '#66BB6A', 7); circle(ctx, x + 55, 630, 60); fillStroke(ctx, grey ? '#7C9A84' : '#66BB6A', 7); }
    if (o.signs) { const x = 1500; line(ctx, x, 800, x, 420, 14, '#555'); for (let i = 0; i < 3; i++) { ctx.save(); ctx.translate(x, 450 + i * 80); ctx.rotate((i - 1) * 0.12); rr(ctx, i % 2 ? -260 : 0, -30, 260, 60, 8); fillStroke(ctx, '#2E7D32', 6); txt(ctx, ['ELM ST', 'OAK AVE', 'MAPLE RD'][i] + ' ?', i % 2 ? -130 : 130, 2, { size: 30, font: 'Fredoka', color: '#fff', sw: 0, shadow: false }); ctx.restore(); } }
    if (grey && o.rain) BG._rain(ctx, t);
  },
  _rain(ctx, t, n = 140) { ctx.strokeStyle = 'rgba(220,230,255,0.55)'; ctx.lineWidth = 3; for (let i = 0; i < n; i++) { const x = rand(i) * (W + 200) - 100, y = ((rand(i + 9) * H + t * 1400) % (H + 100)) - 50; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 10, y + 40); ctx.stroke(); } },
  park(ctx, t, o = {}) {
    ctx.fillStyle = grad(ctx, 0, 700, o.dusk ? '#FFB38A' : '#7FD3FF', o.dusk ? '#FFE3B3' : '#E1F7FF'); ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#FFF59D'; circle(ctx, 300, 170, 80); ctx.fill();
    ctx.fillStyle = '#fff'; for (let i = 0; i < 4; i++) { const cx = (rand(i + 1) * W + t * 20) % (W + 300) - 150, cy = 90 + rand(i + 5) * 160; circle(ctx, cx, cy, 40); circle(ctx, cx + 45, cy - 18, 50); circle(ctx, cx + 95, cy, 38); ctx.fill(); }
    ctx.fillStyle = '#9CCC65'; ctx.beginPath(); ctx.moveTo(0, 700); ctx.quadraticCurveTo(500, 560, 1000, 680); ctx.quadraticCurveTo(1500, 780, W, 640); ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = '#111'; ctx.stroke();
    ctx.fillStyle = '#7CB342'; ctx.fillRect(0, 820, W, 260); line(ctx, 0, 820, W, 820, 6);
    ctx.fillStyle = '#E8D5B0'; ctx.beginPath(); ctx.moveTo(0, 930); ctx.quadraticCurveTo(960, 880, W, 940); ctx.lineTo(W, 1010); ctx.quadraticCurveTo(960, 960, 0, 1010); ctx.fill();
    for (const [x, s] of [[180, 1.2], [1500, 1], [1780, 1.3]]) { line(ctx, x, 840, x, 600, 26 * s, '#6D4C41'); circle(ctx, x, 540, 120 * s); fillStroke(ctx, '#43A047', 7); circle(ctx, x - 80 * s, 600, 70 * s); fillStroke(ctx, '#66BB6A', 7); circle(ctx, x + 80 * s, 590, 80 * s); fillStroke(ctx, '#66BB6A', 7); }
    for (let i = 0; i < 18; i++) { const x = rand(i + 30) * W, y = 850 + rand(i + 31) * 200; ctx.fillStyle = ['#FF8A80', '#FFF176', '#fff'][i % 3]; circle(ctx, x, y, 8); ctx.fill(); }
    if (o.birds) for (let i = 0; i < 4; i++) { const bx = (i * 200 + t * 120) % W, by = 200 + i * 40 + Math.sin(t * 3 + i) * 10; ctx.beginPath(); ctx.moveTo(bx - 20, by); ctx.quadraticCurveTo(bx - 10, by - 14 * Math.abs(Math.sin(t * 8 + i)), bx, by); ctx.quadraticCurveTo(bx + 10, by - 14 * Math.abs(Math.sin(t * 8 + i)), bx + 20, by); ctx.lineWidth = 5; ctx.strokeStyle = '#333'; ctx.stroke(); }
  },
  dining(ctx, t, o = {}) {
    wallFloor(ctx, { wall: '#7A4E3A', wall2: '#5E3A2B', floor: '#4E342E', floor2: '#3E2723', stripes: 'rgba(255,255,255,0.04)' });
    for (const x of [560, 1360]) { line(ctx, x, 0, x, 160, 4); ctx.beginPath(); ctx.moveTo(x - 80, 240); ctx.lineTo(x + 80, 240); ctx.lineTo(x + 40, 160); ctx.lineTo(x - 40, 160); ctx.closePath(); fillStroke(ctx, '#FFB74D', 6); const g = ctx.createRadialGradient(x, 260, 10, x, 300, 400); g.addColorStop(0, 'rgba(255,214,140,0.45)'); g.addColorStop(1, 'rgba(255,214,140,0)'); ctx.fillStyle = g; ctx.fillRect(x - 400, 200, 800, 700); }
    frame(ctx, 860, 180, 200, 260, (x, y, w, h) => { ctx.fillStyle = '#26A69A'; ctx.fillRect(x, y, w, h); ctx.fillStyle = '#FFCC80'; circle(ctx, x + w / 2, y + h / 2, 50); ctx.fill(); }, '#D4AF37');
  },
  diningTable(ctx, t) { // foreground table to overlay
    rr(ctx, 260, 760, 1400, 50, 14); fillStroke(ctx, '#8D5A3B', 7); ctx.fillStyle = '#FFF8E1'; ctx.beginPath(); ctx.moveTo(300, 762); ctx.lineTo(1620, 762); ctx.lineTo(1660, 900); ctx.lineTo(260, 900); ctx.closePath(); fillStroke(ctx, '#FFF8E1', 7);
    for (const x of [560, 1360]) { ctx.beginPath(); ctx.ellipse(x, 750, 110, 26, 0, 0, Math.PI * 2); fillStroke(ctx, '#fff', 6); circle(ctx, x - 20, 742, 22); ctx.fillStyle = '#E57373'; ctx.fill(); circle(ctx, x + 25, 745, 18); ctx.fillStyle = '#81C784'; ctx.fill(); }
    for (const x of [860, 1060]) { ctx.beginPath(); ctx.moveTo(x - 25, 650); ctx.lineTo(x + 25, 650); ctx.lineTo(x + 8, 720); ctx.lineTo(x - 8, 720); ctx.closePath(); fillStroke(ctx, 'rgba(255,255,255,0.6)', 5); line(ctx, x, 720, x, 758, 6); line(ctx, x - 22, 758, x + 22, 758, 6); ctx.fillStyle = '#B71C1C'; ctx.fillRect(x - 18, 668, 36, 22); }
    circle(ctx, 960, 735, 16); ctx.fillStyle = '#FFE082'; ctx.fill(); ctx.stroke(); line(ctx, 960, 735, 960, 700, 8, '#fff');
  },
  grandma(ctx, t, o = {}) {
    wallFloor(ctx, { wall: o.dim ? '#8E7F8F' : '#F3D9E4', wall2: o.dim ? '#6E606F' : '#E8C3D3', floor: '#8D6E63', floor2: '#6D4C41' });
    // floral wallpaper
    ctx.globalAlpha = o.dim ? 0.12 : 0.28; for (let y = 60; y < 760; y += 120) for (let x = (y / 120 % 2) * 60 + 30; x < W; x += 120) { for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2; circle(ctx, x + Math.cos(a) * 12, y + Math.sin(a) * 12, 9); ctx.fillStyle = '#fff'; ctx.fill(); } circle(ctx, x, y, 6); ctx.fillStyle = '#FFD54F'; ctx.fill(); } ctx.globalAlpha = 1;
    windowFrame(ctx, 1380, 170, 330, 300, { t, rain: o.rain, curtain: '#CE93D8' });
    photoFrame(ctx, 240, 190, 200, 160, 'family'); photoFrame(ctx, 480, 240, 140, 120, 'single');
    // rug
    ctx.beginPath(); ctx.ellipse(900, 990, 600, 70, 0, 0, Math.PI * 2); fillStroke(ctx, '#B5838D', 6); ctx.beginPath(); ctx.ellipse(900, 990, 500, 50, 0, 0, Math.PI * 2); fillStroke(ctx, null, 4, '#E5989B');
    if (o.chair !== false) armchair(ctx, o.chairX || 900, GROUND, '#C0504D');
    lamp(ctx, 1260, GROUND - 20, 1.25, !o.dim);
    // side table + knitting basket
    rr(ctx, 1450, 760, 200, 30, 8); fillStroke(ctx, '#8D6E63', 6); rr(ctx, 1535, 790, 30, 170, 4); fillStroke(ctx, '#8D6E63', 5);
    ctx.beginPath(); ctx.moveTo(380, 960); ctx.lineTo(520, 960); ctx.lineTo(540, 870); ctx.lineTo(360, 870); ctx.closePath(); fillStroke(ctx, '#D7A86E', 6); circle(ctx, 420, 860, 30); fillStroke(ctx, '#20B2AA', 5); circle(ctx, 480, 862, 26); fillStroke(ctx, '#BA68C8', 5); line(ctx, 430, 850, 470, 800, 5, '#999');
    if (o.dim) { ctx.fillStyle = 'rgba(30,30,60,0.35)'; ctx.fillRect(0, 0, W, H); }
    if (o.boxes) for (let i = 0; i < 4; i++) { const x = 250 + i * 380 + (i > 1 ? 300 : 0), y = GROUND + 20; rr(ctx, x - 110, y - 160 - (i % 2) * 30, 220, 160 + (i % 2) * 30, 6); fillStroke(ctx, '#D7A86E', 7); line(ctx, x - 110, y - 120 - (i % 2) * 30, x + 110, y - 120 - (i % 2) * 30, 4); rr(ctx, x - 30, y - 160 - (i % 2) * 30, 60, 40, 2); fillStroke(ctx, '#C49358', 3); }
  },
  funeral(ctx, t, o = {}) {
    ctx.fillStyle = grad(ctx, 0, 760, '#5E6670', '#9AA3AD'); ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#7B858F'; for (let i = 0; i < 5; i++) { const cx = (rand(i + 3) * W + t * 10) % (W + 400) - 200, cy = 60 + rand(i) * 140; circle(ctx, cx, cy, 70); circle(ctx, cx + 80, cy - 20, 90); circle(ctx, cx + 170, cy, 70); ctx.fill(); }
    for (const x of [200, 1700]) { line(ctx, x, 780, x, 420, 24, '#4E4A47'); for (let k = 0; k < 5; k++) line(ctx, x, 560 + k * 40, x + (k % 2 ? -1 : 1) * (90 + k * 10), 470 + k * 40, 9, '#4E4A47'); }
    ctx.fillStyle = '#6E8A6E'; ctx.fillRect(0, 760, W, 320); line(ctx, 0, 760, W, 760, 6);
    // easel with portrait and flowers
    if (o.portrait !== false) {
      const x = o.px || 960; line(ctx, x - 80, 860, x, 420, 10, '#5D4037'); line(ctx, x + 80, 860, x, 420, 10, '#5D4037');
      frame(ctx, x - 120, 430, 240, 290, (fx, fy, fw, fh) => { ctx.fillStyle = '#E8D9C4'; ctx.fillRect(fx, fy, fw, fh); ctx.fillStyle = '#D9D9DE'; circle(ctx, fx + fw / 2, fy + fh * 0.22, 26); ctx.fill(); circle(ctx, fx + fw / 2, fy + fh * 0.42, 52); fillStroke(ctx, '#F7F1DE', 4); ctx.fillStyle = '#111'; circle(ctx, fx + fw / 2 - 16, fy + fh * 0.4, 5); ctx.fill(); circle(ctx, fx + fw / 2 + 16, fy + fh * 0.4, 5); ctx.fill(); ctx.beginPath(); ctx.arc(fx + fw / 2, fy + fh * 0.46, 14, 0.2, Math.PI - 0.2); ctx.lineWidth = 4; ctx.stroke(); rr(ctx, fx + fw / 2 - 50, fy + fh * 0.6, 100, 120, 20); fillStroke(ctx, '#8E6BB8', 4); }, '#222');
      for (let i = 0; i < 9; i++) { const fx = x - 200 + i * 50, fy = 860 + (i % 2) * 18; line(ctx, fx, fy, fx, fy + 60, 6, '#2E7D32'); for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2; circle(ctx, fx + Math.cos(a) * 14, fy + Math.sin(a) * 14, 11); ctx.fillStyle = ['#fff', '#F8BBD0', '#E1BEE7'][i % 3]; ctx.fill(); } circle(ctx, fx, fy, 8); ctx.fillStyle = '#FFD54F'; ctx.fill(); }
    }
    if (o.rain !== false) BG._rain(ctx, t, 160);
  },
  lab(ctx, t, o = {}) {
    wallFloor(ctx, { wall: '#E3F2FD', wall2: '#CFE5F7', floor: '#B0BEC5', floor2: '#90A4AE', planks: false });
    rr(ctx, 260, 140, 760, 420, 10); fillStroke(ctx, '#fff', 8);
    txt(ctx, o.board || 'SPATIAL MEMORY STUDY', 640, 200, { size: 40, color: '#1565C0', sw: 0, shadow: false });
    ctx.lineWidth = 6; ctx.strokeStyle = '#E53935'; ctx.beginPath(); ctx.moveTo(320, 280); ctx.quadraticCurveTo(500, 520, 700, 340); ctx.quadraticCurveTo(820, 260, 960, 480); ctx.stroke();
    icon(ctx, 'brain', 860, 330, 110);
    bookshelf(ctx, 1380, GROUND - 120, 340, 600);
    rr(ctx, 1100, 640, 240, 30, 6); fillStroke(ctx, '#ECEFF1', 6);
    for (let i = 0; i < 3; i++) { rr(ctx, 1120 + i * 70, 560, 40, 80, 6); fillStroke(ctx, ['#80DEEA', '#F48FB1', '#C5E1A5'][i], 5); }
    if (o.label) { banner(ctx, o.label, 640, 620, { size: 44, bg: '#fff', rot: -0.02 }); }
  },
  university(ctx, t, o = {}) {
    ctx.fillStyle = grad(ctx, 0, 700, '#87CEFA', '#E0F6FF'); ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#C9B79C'; rr(ctx, 360, 260, 1200, 560, 4); fillStroke(ctx, '#D9C7A7', 8);
    ctx.beginPath(); ctx.moveTo(320, 270); ctx.lineTo(960, 70); ctx.lineTo(1600, 270); ctx.closePath(); fillStroke(ctx, '#BFAE90', 8);
    circle(ctx, 960, 190, 50); fillStroke(ctx, '#fff', 6);
    for (let i = 0; i < 8; i++) { rr(ctx, 420 + i * 145, 330, 60, 470, 6); fillStroke(ctx, '#F3EBDD', 6); }
    rr(ctx, 860, 600, 200, 220, 100); fillStroke(ctx, '#6D4C41', 7);
    ctx.fillStyle = '#7CB342'; ctx.fillRect(0, 820, W, 260); line(ctx, 0, 820, W, 820, 6);
    rr(ctx, 700, 830, 520, 30, 4); fillStroke(ctx, '#BDBDBD', 5); rr(ctx, 650, 860, 620, 30, 4); fillStroke(ctx, '#BDBDBD', 5);
    for (const x of [150, 1770]) { line(ctx, x, 840, x, 620, 24, '#6D4C41'); circle(ctx, x, 560, 110); fillStroke(ctx, '#43A047', 7); }
  },
  bakery(ctx, t) {
    wallFloor(ctx, { wall: '#FFF0E0', wall2: '#FFE0C2', floor: '#E0C9A6', floor2: '#CDB28A', stripes: 'rgba(255,183,197,0.35)' });
    // awning sign
    rr(ctx, 560, 80, 800, 120, 20); fillStroke(ctx, '#F06292', 8); txt(ctx, 'FRESH PASTRIES', 960, 142, { size: 64, color: '#fff', sw: 10 });
    // display case
    rr(ctx, 300, 520, 1320, 360, 20); fillStroke(ctx, '#BCAAA4', 8); rr(ctx, 330, 540, 1260, 200, 14); fillStroke(ctx, 'rgba(200,240,255,0.65)', 6);
    for (let i = 0; i < 7; i++) { const x = 420 + i * 175; ctx.save(); ctx.translate(x, 700); ctx.fillStyle = ['#E8A85C', '#D98E4A', '#F3C77B'][i % 3]; ctx.beginPath(); ctx.ellipse(0, 0, 60, 30, 0, 0, Math.PI * 2); fillStroke(ctx, ['#E8A85C', '#D98E4A', '#F3C77B'][i % 3], 5); ctx.fillStyle = ['#FFF1F6', '#5D4037', '#F48FB1'][i % 3]; ctx.beginPath(); ctx.ellipse(0, -14, 44, 14, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
    line(ctx, 330, 640, 1590, 640, 5, 'rgba(0,0,0,0.25)');
    for (let i = 0; i < 4; i++) { const x = 300 + i * 440; rr(ctx, x, 260, 160, 160, 80); fillStroke(ctx, '#FFF', 6); txt(ctx, '★', x + 80, 345, { size: 80, color: '#FFB300', sw: 0, shadow: false }); }
  },
  apartment(ctx, t) {
    wallFloor(ctx, { wall: '#F5F5F5', wall2: '#E8E8E8', floor: '#D7B98E', floor2: '#C4A274' });
    windowFrame(ctx, 220, 120, 700, 520, { t, city: true });
    frame(ctx, 1200, 220, 300, 200, (x, y, w, h) => { ctx.fillStyle = '#263238'; ctx.fillRect(x, y, w, h); ctx.fillStyle = '#FFCA28'; circle(ctx, x + w * 0.3, y + h * 0.5, 40); ctx.fill(); ctx.fillStyle = '#EF5350'; ctx.fillRect(x + w * 0.55, y + h * 0.2, 80, 110); }, '#111');
    plant(ctx, 1650, GROUND - 40, 1.2);
    for (let i = 0; i < 3; i++) { const x = 1130 + i * 170; rr(ctx, x, GROUND - 180 - (i % 2) * 40, 150, 160 + (i % 2) * 40, 6); fillStroke(ctx, '#D7A86E', 7); }
  },
  gym(ctx, t) {
    wallFloor(ctx, { wall: '#37474F', wall2: '#263238', floor: '#424242', floor2: '#303030', planks: false });
    txt(ctx, 'NO EXCUSES', 960, 160, { size: 90, color: '#FFEB3B', sw: 12 });
    for (let i = 0; i < 3; i++) icon(ctx, 'dumbbell', 400 + i * 560, 760, 160);
  },
  cafe(ctx, t) {
    wallFloor(ctx, { wall: '#FFE7C7', wall2: '#F5D2A3', floor: '#8D6E63', floor2: '#6D4C41' });
    rr(ctx, 160, 140, 560, 330, 14); fillStroke(ctx, '#3E2723', 8); txt(ctx, 'MENU', 440, 200, { size: 54, color: '#fff', sw: 0, shadow: false }); for (let i = 0; i < 4; i++) line(ctx, 220, 260 + i * 50, 640, 260 + i * 50, 6, 'rgba(255,255,255,0.6)');
    windowFrame(ctx, 1200, 160, 500, 360, { t, city: true });
    for (const x of [500, 1450]) { ctx.save(); line(ctx, x, 0, x, 120, 4); ctx.beginPath(); ctx.arc(x, 160, 50, Math.PI, 0); ctx.closePath(); fillStroke(ctx, '#FF8A65', 6); ctx.restore(); }
  },
  map(ctx, t, o = {}) {
    ctx.fillStyle = '#E8EFE3'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#C8E6C9'; for (let i = 0; i < 7; i++) { rr(ctx, rand(i) * 1600, rand(i + 1) * 900, 200 + rand(i + 2) * 200, 150 + rand(i + 3) * 150, 30); ctx.fill(); }
    ctx.fillStyle = '#B3E5FC'; ctx.beginPath(); ctx.moveTo(0, 820); ctx.quadraticCurveTo(700, 700, 1100, 900); ctx.quadraticCurveTo(1400, 1040, 1920, 960); ctx.lineTo(1920, 1080); ctx.lineTo(0, 1080); ctx.fill();
    ctx.strokeStyle = '#fff'; ctx.lineCap = 'round';
    for (let i = 0; i < 9; i++) { ctx.lineWidth = i % 3 ? 22 : 36; ctx.beginPath(); ctx.moveTo(0, 90 + i * 115); ctx.lineTo(W, 60 + i * 120 + (i % 2) * 40); ctx.stroke(); }
    for (let i = 0; i < 12; i++) { ctx.lineWidth = i % 4 ? 22 : 36; ctx.beginPath(); ctx.moveTo(80 + i * 170, 0); ctx.lineTo(40 + i * 175, H); ctx.stroke(); }
    ctx.strokeStyle = '#CFD8DC'; ctx.lineWidth = 2;
  },
  space(ctx, t) {
    ctx.fillStyle = grad(ctx, 0, H, '#0B1026', '#1C2A5A'); ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 120; i++) { ctx.fillStyle = `rgba(255,255,255,${0.4 + rand(i + 2) * 0.6})`; circle(ctx, rand(i) * W, rand(i + 1) * H, 1 + rand(i + 3) * 2.5); ctx.fill(); }
  },
  city(ctx, t, o = {}) { BG.street(ctx, t, o); },
  crowdBg(ctx, t, o = {}) { ctx.fillStyle = grad(ctx, 0, H, o.grey ? '#9AA3AD' : '#BDE7FF', o.grey ? '#5F6873' : '#7BC6F0'); ctx.fillRect(0, 0, W, H); },
  door(ctx, t, o = {}) {
    wallFloor(ctx, { wall: '#FFF3E0', wall2: '#FFE0B2', floor: '#A1887F', floor2: '#8D6E63' });
    const open = o.open || 0;
    rr(ctx, 760, 230, 400, 600, 8); fillStroke(ctx, '#FFFFFF', 8);
    const g = ctx.createLinearGradient(760, 0, 1160, 0); g.addColorStop(0, '#FFF59D'); g.addColorStop(1, '#FFFDE7'); ctx.fillStyle = g; ctx.fillRect(776, 246, 368, 584);
    ctx.save(); ctx.translate(776, 246); ctx.scale(1 - open * 0.85, 1); rr(ctx, 0, 0, 368, 584, 4); fillStroke(ctx, '#8D6E63', 7); rr(ctx, 40, 40, 288, 220, 6); fillStroke(ctx, null, 5); rr(ctx, 40, 300, 288, 240, 6); fillStroke(ctx, null, 5); circle(ctx, 320, 300, 16); fillStroke(ctx, '#FFD54F', 5); ctx.restore();
    plant(ctx, 600, GROUND - 40, 0.9);
  },
  road(ctx, t) {
    ctx.fillStyle = grad(ctx, 0, 600, '#FFB38A', '#FFE3B3'); ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#9CCC65'; ctx.beginPath(); ctx.moveTo(0, 620); ctx.quadraticCurveTo(600, 500, 1200, 600); ctx.quadraticCurveTo(1600, 660, W, 560); ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.fill(); ctx.lineWidth = 6; ctx.stroke();
    for (let i = 0; i < 7; i++) { const x = ((i * 330 - t * 300) % 2300 + 2300) % 2300 - 200; line(ctx, x, 720, x, 560, 18, '#6D4C41'); circle(ctx, x, 520, 70); fillStroke(ctx, '#558B2F', 6); }
    ctx.fillStyle = '#555B63'; ctx.fillRect(0, 760, W, 220); line(ctx, 0, 760, W, 760, 6); line(ctx, 0, 980, W, 980, 6);
    for (let x = -((t * 900) % 260); x < W; x += 260) { ctx.fillStyle = '#FFEB3B'; ctx.fillRect(x, 862, 140, 16); }
  },
};

module.exports = { BG, GROUND, frame, plant, lamp, table, sofa, armchair, bed, nightstand, desk, bookshelf, photoFrame, windowFrame };
const { banner } = L;
