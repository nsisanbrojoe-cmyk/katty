// Drawing helpers: text, bubbles, phone UI, icons, calendars, charts.
'use strict';
const W = 1920, H = 1080;
const OL = '#111';

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const easeOut = (t) => 1 - Math.pow(1 - clamp(t), 3);
const easeIn = (t) => Math.pow(clamp(t), 3);
const easeInOut = (t) => { t = clamp(t); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
const easeBack = (t) => { t = clamp(t); const c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
// pop-in scale: 0 before delay, overshoot to 1 over d seconds
const pop = (lt, delay = 0, d = 0.35) => lt < delay ? 0 : easeBack((lt - delay) / d);
const fadeIn = (lt, delay = 0, d = 0.3) => clamp((lt - delay) / d);

function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
function circle(ctx, x, y, r) { ctx.beginPath(); ctx.arc(x, y, Math.max(0.1, r), 0, Math.PI * 2); }
function fillStroke(ctx, fill, lw = 6, stroke = OL) { if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (lw) { ctx.lineWidth = lw; ctx.strokeStyle = stroke; ctx.lineJoin = 'round'; ctx.stroke(); } }
function line(ctx, x1, y1, x2, y2, w = 6, c = OL) { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineWidth = w; ctx.strokeStyle = c; ctx.lineCap = 'round'; ctx.stroke(); }

// ---------- text ----------
function txt(ctx, s, x, y, o = {}) {
  const size = o.size || 80, font = o.font || 'Lucky';
  ctx.save();
  ctx.translate(x, y);
  if (o.rot) ctx.rotate(o.rot);
  const sc = o.scale === undefined ? 1 : o.scale;
  if (sc <= 0.001) { ctx.restore(); return; }
  ctx.scale(sc, sc);
  ctx.globalAlpha *= o.alpha === undefined ? 1 : o.alpha;
  ctx.font = `${size}px ${font}`;
  ctx.textAlign = o.align || 'center'; ctx.textBaseline = 'middle';
  const lines = String(s).split('\n');
  const lh = size * (o.lh || 1.08);
  lines.forEach((ln, i) => {
    const yy = (i - (lines.length - 1) / 2) * lh + (font === 'Lucky' ? size * 0.08 : 0);
    if (o.shadow !== false && o.sw !== 0) { ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillText(ln, 6, yy + 8); }
    if (o.sw !== 0) { ctx.lineWidth = o.sw || size * 0.16; ctx.strokeStyle = o.stroke || OL; ctx.lineJoin = 'round'; ctx.strokeText(ln, 0, yy); }
    ctx.fillStyle = o.color || '#fff'; ctx.fillText(ln, 0, yy);
  });
  ctx.restore();
}
function measure(ctx, s, size, font = 'Lucky') { ctx.save(); ctx.font = `${size}px ${font}`; const w = ctx.measureText(s).width; ctx.restore(); return w; }

// Label banner (tilted ribbon)
function banner(ctx, s, x, y, o = {}) {
  const size = o.size || 56, sc = o.scale === undefined ? 1 : o.scale;
  if (sc <= 0.001) return;
  const w = measure(ctx, s, size, o.font || 'Lucky') + size * 1.1, h = size * 1.45;
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0); ctx.scale(sc, sc);
  ctx.fillStyle = 'rgba(0,0,0,0.25)'; rr(ctx, -w / 2 + 8, -h / 2 + 10, w, h, 14); ctx.fill();
  rr(ctx, -w / 2, -h / 2, w, h, 14); fillStroke(ctx, o.bg || '#FFD23F', 7);
  ctx.restore();
  txt(ctx, s, x, y, { size, color: o.color || OL, sw: 0, rot: o.rot || 0, scale: sc, font: o.font || 'Lucky', shadow: false });
}

// Speech / thought bubbles
function speech(ctx, x, y, w, h, tailX, tailY, o = {}) {
  const sc = o.scale === undefined ? 1 : o.scale; if (sc <= 0.001) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc);
  const tx = tailX - x, ty = tailY - y;
  ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, Math.min(50, h / 2));
  ctx.moveTo(clamp(tx * 0.3, -w / 2 + 40, w / 2 - 90), h / 2 - 4); ctx.lineTo(tx / sc, ty / sc); ctx.lineTo(clamp(tx * 0.3, -w / 2 + 40, w / 2 - 90) + 60, h / 2 - 4);
  fillStroke(ctx, o.fill || '#fff', 7);
  ctx.fillStyle = o.fill || '#fff'; ctx.fillRect(clamp(tx * 0.3, -w / 2 + 40, w / 2 - 90) + 4, h / 2 - 12, 52, 12);
  ctx.restore();
  if (o.text) txt(ctx, o.text, x, y, { size: o.size || 48, font: o.font || 'Fredoka', color: o.color || OL, sw: 0, scale: sc, shadow: false });
}
function thought(ctx, x, y, w, h, tailX, tailY, o = {}) {
  const sc = o.scale === undefined ? 1 : o.scale; if (sc <= 0.001) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc);
  const n = 10;
  ctx.beginPath();
  for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; ctx.moveTo(Math.cos(a) * w * 0.42 + w * 0.12, Math.sin(a) * h * 0.38); ctx.ellipse(Math.cos(a) * w * 0.4, Math.sin(a) * h * 0.36, w * 0.16, h * 0.2, 0, 0, Math.PI * 2); }
  fillStroke(ctx, '#fff', 7);
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(0, 0, w * 0.42, h * 0.38, 0, 0, Math.PI * 2); ctx.fill();
  const tx = (tailX - x) / sc, ty = (tailY - y) / sc;
  for (let i = 0; i < 3; i++) { const f = 0.62 + i * 0.15; circle(ctx, tx * f, ty * f, 22 - i * 6); fillStroke(ctx, '#fff', 6); }
  ctx.restore();
  if (o.text) txt(ctx, o.text, x, y, { size: o.size || 46, font: o.font || 'Fredoka', color: OL, sw: 0, scale: sc, shadow: false });
}

// ---------- Compass AI logo ----------
function compassLogo(ctx, x, y, r, t = 0, o = {}) {
  ctx.save(); ctx.translate(x, y);
  if (o.glow) { const g = ctx.createRadialGradient(0, 0, r * 0.5, 0, 0, r * 2.2); g.addColorStop(0, 'rgba(90,220,255,0.55)'); g.addColorStop(1, 'rgba(90,220,255,0)'); ctx.fillStyle = g; circle(ctx, 0, 0, r * 2.2); ctx.fill(); }
  const g2 = ctx.createLinearGradient(0, -r, 0, r); g2.addColorStop(0, '#3FD0E8'); g2.addColorStop(1, '#2A6FDB');
  circle(ctx, 0, 0, r); fillStroke(ctx, g2, r * 0.08);
  circle(ctx, 0, 0, r * 0.78); fillStroke(ctx, '#F4FCFF', r * 0.05);
  ctx.rotate((o.spin === undefined ? Math.sin(t * 1.7) * 0.4 : o.spin));
  ctx.beginPath(); ctx.moveTo(0, -r * 0.66); ctx.lineTo(r * 0.17, 0); ctx.lineTo(-r * 0.17, 0); ctx.closePath(); fillStroke(ctx, '#FF5A5F', r * 0.04);
  ctx.beginPath(); ctx.moveTo(0, r * 0.66); ctx.lineTo(r * 0.17, 0); ctx.lineTo(-r * 0.17, 0); ctx.closePath(); fillStroke(ctx, '#2A6FDB', r * 0.04);
  circle(ctx, 0, 0, r * 0.08); fillStroke(ctx, '#fff', r * 0.03);
  ctx.restore();
}

// ---------- Phone ----------
// draws phone centered at x,y with screen size w x h, content(ctx, sx, sy, sw, sh) in screen coords
function phone(ctx, x, y, w, h, content, o = {}) {
  ctx.save(); ctx.translate(x, y); if (o.rot) ctx.rotate(o.rot); if (o.scale !== undefined) ctx.scale(o.scale, o.scale);
  const b = w * 0.06;
  ctx.fillStyle = 'rgba(0,0,0,0.22)'; rr(ctx, -w / 2 - b + 14, -h / 2 - b * 1.6 + 18, w + 2 * b, h + 3.2 * b, w * 0.13); ctx.fill();
  rr(ctx, -w / 2 - b, -h / 2 - b * 1.6, w + 2 * b, h + 3.2 * b, w * 0.13); fillStroke(ctx, '#20232A', 8);
  ctx.save(); rr(ctx, -w / 2, -h / 2, w, h, w * 0.07); ctx.clip();
  ctx.fillStyle = o.screen || '#F3F6FB'; ctx.fillRect(-w / 2, -h / 2, w, h);
  if (content) content(ctx, -w / 2, -h / 2, w, h);
  ctx.restore();
  rr(ctx, -w * 0.15, -h / 2 - b * 1.05, w * 0.3, b * 0.45, b * 0.2); ctx.fillStyle = '#000'; ctx.fill();
  ctx.restore();
}
function appHeader(ctx, sx, sy, sw, title, t, o = {}) {
  const hh = sw * 0.2;
  const g = ctx.createLinearGradient(sx, sy, sx + sw, sy + hh); g.addColorStop(0, o.c1 || '#2A6FDB'); g.addColorStop(1, o.c2 || '#3FD0E8');
  ctx.fillStyle = g; ctx.fillRect(sx, sy, sw, hh);
  if (o.logo !== false) compassLogo(ctx, sx + hh * 0.55, sy + hh * 0.55, hh * 0.3, t);
  txt(ctx, title, sx + hh * (o.logo === false ? 0.4 : 1.0), sy + hh * 0.56, { size: hh * 0.32, font: 'Fredoka', align: 'left', color: '#fff', sw: 0, shadow: false });
  return hh;
}
// chat bubble inside a phone (left = incoming)
function chatBubble(ctx, s, sx, sw, y, side, o = {}) {
  const size = o.size || sw * 0.065;
  ctx.save(); ctx.font = `${size}px Fredoka`;
  const lines = wrap(ctx, s, sw * 0.62);
  const tw = Math.max(...lines.map(l => ctx.measureText(l).width));
  ctx.restore();
  const bw = tw + size * 1.2, bh = lines.length * size * 1.25 + size * 0.8;
  const bx = side === 'left' ? sx + sw * 0.05 : sx + sw * 0.95 - bw;
  const sc = o.scale === undefined ? 1 : o.scale; if (sc <= 0.001) return bh;
  ctx.save(); ctx.translate(bx + (side === 'left' ? 0 : bw), y); ctx.scale(sc, sc); ctx.translate(-(side === 'left' ? 0 : bw), 0);
  rr(ctx, 0, 0, bw, bh, size * 0.7); fillStroke(ctx, o.fill || (side === 'left' ? '#E6E9EF' : '#2F80ED'), 0);
  lines.forEach((l, i) => txt(ctx, l, size * 0.6, size * 0.4 + size * 0.62 + i * size * 1.25, { size, font: 'Fredoka', align: 'left', color: o.color || (side === 'left' ? '#222' : '#fff'), sw: 0, shadow: false }));
  ctx.restore();
  return bh;
}
function wrap(ctx, s, maxW) {
  const words = String(s).split(' '); const out = []; let cur = '';
  for (const w of words) { const t = cur ? cur + ' ' + w : w; if (ctx.measureText(t).width > maxW && cur) { out.push(cur); cur = w; } else cur = t; }
  if (cur) out.push(cur); return out;
}
function typed(s, lt, delay, cps = 22) { const n = Math.floor(Math.max(0, lt - delay) * cps); return s.slice(0, n); }

// ---------- icons ----------
function icon(ctx, name, x, y, s, o = {}) {
  const sc = o.scale === undefined ? 1 : o.scale; if (sc <= 0.001) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s / 100 * sc, s / 100 * sc); if (o.rot) ctx.rotate(o.rot);
  const lw = 7;
  switch (name) {
    case 'calendar':
      rr(ctx, -70, -60, 140, 130, 14); fillStroke(ctx, '#fff', lw);
      ctx.save(); rr(ctx, -70, -60, 140, 40, 14); ctx.clip(); ctx.fillStyle = '#EF5350'; ctx.fillRect(-70, -60, 140, 40); ctx.restore(); rr(ctx, -70, -60, 140, 130, 14); fillStroke(ctx, null, lw);
      line(ctx, -40, -75, -40, -45, 10); line(ctx, 40, -75, 40, -45, 10);
      ctx.fillStyle = '#90A4AE'; for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) ctx.fillRect(-52 + i * 28, -8 + j * 24, 18, 14);
      break;
    case 'bank':
      ctx.beginPath(); ctx.moveTo(-80, -25); ctx.lineTo(0, -75); ctx.lineTo(80, -25); ctx.closePath(); fillStroke(ctx, '#B0BEC5', lw);
      for (let i = 0; i < 4; i++) { rr(ctx, -62 + i * 36, -20, 18, 70, 3); fillStroke(ctx, '#ECEFF1', 5); }
      rr(ctx, -85, 50, 170, 22, 4); fillStroke(ctx, '#B0BEC5', lw);
      txt(ctx, '$', 0, -40, { size: 34, font: 'Fredoka', color: OL, sw: 0, shadow: false });
      break;
    case 'message':
      ctx.beginPath(); ctx.roundRect(-75, -60, 150, 105, 30); ctx.moveTo(-40, 40); ctx.lineTo(-55, 75); ctx.lineTo(0, 44); fillStroke(ctx, '#4CD964', lw);
      ctx.fillStyle = '#4CD964'; ctx.fillRect(-42, 30, 40, 16);
      for (let i = -1; i <= 1; i++) { circle(ctx, i * 35, -8, 10); ctx.fillStyle = '#fff'; ctx.fill(); }
      break;
    case 'health': case 'heart':
      ctx.beginPath(); ctx.moveTo(0, 70); ctx.bezierCurveTo(-110, -5, -60, -95, 0, -35); ctx.bezierCurveTo(60, -95, 110, -5, 0, 70); fillStroke(ctx, o.color || '#FF4D6D', lw);
      if (name === 'health') { ctx.beginPath(); ctx.moveTo(-55, -5); ctx.lineTo(-20, -5); ctx.lineTo(-8, -30); ctx.lineTo(8, 25); ctx.lineTo(20, -5); ctx.lineTo(55, -5); ctx.lineWidth = 9; ctx.strokeStyle = '#fff'; ctx.stroke(); }
      else { ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.beginPath(); ctx.ellipse(-35, -25, 14, 9, -0.7, 0, Math.PI * 2); ctx.fill(); }
      break;
    case 'clock':
      circle(ctx, 0, 0, 75); fillStroke(ctx, '#fff', lw); circle(ctx, 0, 0, 75); fillStroke(ctx, null, 12, o.color || '#42A5F5');
      for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; line(ctx, Math.sin(a) * 58, -Math.cos(a) * 58, Math.sin(a) * 66, -Math.cos(a) * 66, 5); }
      { const a1 = (o.t || 0) * 2, a2 = (o.t || 0) * 0.3; line(ctx, 0, 0, Math.sin(a1) * 50, -Math.cos(a1) * 50, 7); line(ctx, 0, 0, Math.sin(a2) * 34, -Math.cos(a2) * 34, 10); }
      circle(ctx, 0, 0, 8); ctx.fillStyle = OL; ctx.fill();
      break;
    case 'dumbbell':
      rr(ctx, -55, -10, 110, 20, 8); fillStroke(ctx, '#90A4AE', lw);
      for (const sx of [-1, 1]) { rr(ctx, sx * 55 - (sx > 0 ? 0 : 26), -45, 26, 90, 8); fillStroke(ctx, '#455A64', lw); rr(ctx, sx * 81 - (sx > 0 ? 0 : 18), -30, 18, 60, 6); fillStroke(ctx, '#455A64', lw); }
      break;
    case 'shirt':
      ctx.beginPath(); ctx.moveTo(-30, -65); ctx.lineTo(-80, -40); ctx.lineTo(-60, 0); ctx.lineTo(-45, -10); ctx.lineTo(-45, 70); ctx.lineTo(45, 70); ctx.lineTo(45, -10); ctx.lineTo(60, 0); ctx.lineTo(80, -40); ctx.lineTo(30, -65); ctx.quadraticCurveTo(0, -35, -30, -65); fillStroke(ctx, o.color || '#F2B223', lw);
      break;
    case 'briefcase':
      rr(ctx, -30, -70, 60, 30, 10); fillStroke(ctx, null, 10);
      rr(ctx, -80, -50, 160, 115, 14); fillStroke(ctx, '#8D6E63', lw); line(ctx, -80, 0, 80, 0, 6); rr(ctx, -12, -10, 24, 22, 4); fillStroke(ctx, '#FFD54F', 5);
      break;
    case 'book':
      ctx.beginPath(); ctx.moveTo(0, -50); ctx.quadraticCurveTo(-40, -70, -85, -55); ctx.lineTo(-85, 60); ctx.quadraticCurveTo(-40, 45, 0, 65); ctx.quadraticCurveTo(40, 45, 85, 60); ctx.lineTo(85, -55); ctx.quadraticCurveTo(40, -70, 0, -50); ctx.closePath(); fillStroke(ctx, '#fff', lw);
      line(ctx, 0, -50, 0, 65, 6); for (let i = 0; i < 4; i++) { line(ctx, -70, -30 + i * 20, -15, -25 + i * 20, 4, '#90A4AE'); line(ctx, 15, -25 + i * 20, 70, -30 + i * 20, 4, '#90A4AE'); }
      break;
    case 'ballot':
      rr(ctx, -70, -10, 140, 80, 10); fillStroke(ctx, '#64B5F6', lw); rr(ctx, -40, -2, 80, 10, 4); ctx.fillStyle = OL; ctx.fill();
      ctx.save(); ctx.rotate(-0.1); rr(ctx, -35, -75, 70, 80, 6); fillStroke(ctx, '#fff', lw); ctx.restore();
      line(ctx, -15, -40, -2, -25, 8, '#43A047'); line(ctx, -2, -25, 22, -55, 8, '#43A047');
      break;
    case 'email':
      rr(ctx, -80, -50, 160, 105, 10); fillStroke(ctx, '#fff', lw);
      ctx.beginPath(); ctx.moveTo(-78, -46); ctx.lineTo(0, 15); ctx.lineTo(78, -46); fillStroke(ctx, null, lw);
      break;
    case 'bill':
      ctx.beginPath(); ctx.moveTo(-55, -75); ctx.lineTo(55, -75); ctx.lineTo(55, 70); for (let i = 0; i < 6; i++) ctx.lineTo(55 - (i + 0.5) * 18.3, i % 2 ? 70 : 58); ctx.lineTo(-55, 70); ctx.closePath(); fillStroke(ctx, '#FFFDE7', lw);
      txt(ctx, '$', 0, -40, { size: 40, font: 'Fredoka', color: OL, sw: 0, shadow: false }); for (let i = 0; i < 3; i++) line(ctx, -35, -5 + i * 20, 35, -5 + i * 20, 5, '#90A4AE');
      break;
    case 'food':
      ctx.beginPath(); ctx.ellipse(0, 25, 85, 30, 0, 0, Math.PI * 2); fillStroke(ctx, '#fff', lw);
      ctx.beginPath(); ctx.moveTo(-70, 15); ctx.quadraticCurveTo(0, 80, 70, 15); ctx.closePath(); fillStroke(ctx, '#ECEFF1', lw);
      circle(ctx, -25, 0, 22); fillStroke(ctx, '#66BB6A', 5); circle(ctx, 15, -6, 20); fillStroke(ctx, '#EF5350', 5); circle(ctx, 40, 6, 16); fillStroke(ctx, '#FFCA28', 5); circle(ctx, -2, 10, 15); fillStroke(ctx, '#8BC34A', 5);
      break;
    case 'bed':
      rr(ctx, -85, -10, 170, 50, 10); fillStroke(ctx, '#7986CB', lw); rr(ctx, -95, -55, 22, 115, 6); fillStroke(ctx, '#8D6E63', lw); rr(ctx, 73, -20, 22, 80, 6); fillStroke(ctx, '#8D6E63', lw);
      rr(ctx, -70, -35, 45, 26, 12); fillStroke(ctx, '#fff', 6);
      txt(ctx, 'z', 40, -50, { size: 40, color: '#5C6BC0', sw: 8 }); txt(ctx, 'Z', 65, -80, { size: 50, color: '#5C6BC0', sw: 8 });
      break;
    case 'friends':
      for (const [dx, c] of [[-40, '#FF8A65'], [40, '#4FC3F7'], [0, '#AED581']]) { circle(ctx, dx, -30, 26); fillStroke(ctx, '#F7F1DE', 6); ctx.beginPath(); ctx.ellipse(dx, 40, 38, 40, 0, Math.PI, 0); ctx.closePath(); fillStroke(ctx, c, 6); }
      break;
    case 'cake':
      rr(ctx, -80, -10, 160, 75, 12); fillStroke(ctx, '#F8BBD0', lw); rr(ctx, -80, -10, 160, 25, 12); fillStroke(ctx, '#fff', 6);
      for (let i = -2; i <= 2; i++) { rr(ctx, i * 28 - 5, -55, 10, 45, 3); fillStroke(ctx, '#64B5F6', 4); ctx.beginPath(); ctx.ellipse(i * 28, -66 + Math.sin((o.t || 0) * 12 + i) * 2, 7, 12, 0, 0, Math.PI * 2); fillStroke(ctx, '#FFB300', 3); }
      txt(ctx, '90', 0, 35, { size: 38, color: '#E91E63', sw: 6, stroke: '#fff', shadow: false });
      break;
    case 'check':
      circle(ctx, 0, 0, 70); fillStroke(ctx, '#43C463', lw);
      ctx.beginPath(); ctx.moveTo(-35, 0); ctx.lineTo(-10, 28); ctx.lineTo(38, -28); ctx.lineWidth = 18; ctx.strokeStyle = '#fff'; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke();
      break;
    case 'cross':
      circle(ctx, 0, 0, 70); fillStroke(ctx, '#F44336', lw);
      line(ctx, -28, -28, 28, 28, 18, '#fff'); line(ctx, 28, -28, -28, 28, 18, '#fff');
      break;
    case 'brain': {
      ctx.fillStyle = o.color || '#F8A5C2';
      ctx.beginPath(); ctx.moveTo(-10, 60);
      ctx.bezierCurveTo(-90, 70, -110, 0, -80, -20); ctx.bezierCurveTo(-100, -70, -40, -90, -10, -70);
      ctx.bezierCurveTo(10, -95, 80, -85, 80, -40); ctx.bezierCurveTo(115, -20, 100, 50, 50, 55); ctx.bezierCurveTo(30, 75, 0, 70, -10, 60); fillStroke(ctx, o.color || '#F8A5C2', lw);
      ctx.lineWidth = 5; ctx.strokeStyle = '#C2185B'; ctx.beginPath(); ctx.moveTo(0, -65); ctx.bezierCurveTo(-20, -30, 20, 0, -5, 55); ctx.moveTo(-60, -30); ctx.quadraticCurveTo(-30, -20, -40, 10); ctx.moveTo(40, -50); ctx.quadraticCurveTo(60, -10, 40, 20); ctx.moveTo(-60, 30); ctx.quadraticCurveTo(-30, 30, -30, 50); ctx.stroke();
      break; }
    case 'home':
      ctx.beginPath(); ctx.moveTo(-85, -5); ctx.lineTo(0, -80); ctx.lineTo(85, -5); ctx.closePath(); fillStroke(ctx, '#E57373', lw);
      rr(ctx, -62, -10, 124, 80, 4); fillStroke(ctx, '#FFF3E0', lw); rr(ctx, -15, 20, 30, 50, 4); fillStroke(ctx, '#8D6E63', 5); rr(ctx, -50, 5, 25, 25, 3); fillStroke(ctx, '#81D4FA', 5);
      break;
    case 'car':
      ctx.beginPath(); ctx.moveTo(-90, 30); ctx.lineTo(-90, 0); ctx.quadraticCurveTo(-85, -15, -60, -18); ctx.lineTo(-35, -50); ctx.lineTo(35, -50); ctx.lineTo(60, -18); ctx.quadraticCurveTo(90, -12, 92, 10); ctx.lineTo(92, 30); ctx.closePath(); fillStroke(ctx, o.color || '#EF5350', lw);
      ctx.beginPath(); ctx.moveTo(-28, -42); ctx.lineTo(-48, -18); ctx.lineTo(-4, -18); ctx.lineTo(-4, -42); ctx.closePath(); fillStroke(ctx, '#B3E5FC', 5);
      ctx.beginPath(); ctx.moveTo(4, -42); ctx.lineTo(4, -18); ctx.lineTo(48, -18); ctx.lineTo(28, -42); ctx.closePath(); fillStroke(ctx, '#B3E5FC', 5);
      circle(ctx, -50, 32, 20); fillStroke(ctx, '#333', lw); circle(ctx, 52, 32, 20); fillStroke(ctx, '#333', lw); circle(ctx, -50, 32, 7); ctx.fillStyle = '#ccc'; ctx.fill(); circle(ctx, 52, 32, 7); ctx.fill();
      break;
    case 'pin':
      ctx.beginPath(); ctx.moveTo(0, 75); ctx.bezierCurveTo(-30, 30, -60, 0, -60, -25); ctx.arc(0, -25, 60, Math.PI, 0); ctx.bezierCurveTo(60, 0, 30, 30, 0, 75); fillStroke(ctx, o.color || '#F44336', lw); circle(ctx, 0, -25, 22); fillStroke(ctx, '#fff', 5);
      break;
    case 'question':
      circle(ctx, 0, 0, 70); fillStroke(ctx, o.color || '#FFB300', lw); txt(ctx, '?', 0, 4, { size: 100, color: '#fff', sw: 10 });
      break;
    case 'warning':
      ctx.beginPath(); ctx.moveTo(0, -75); ctx.lineTo(80, 65); ctx.lineTo(-80, 65); ctx.closePath(); fillStroke(ctx, '#FFC107', lw); txt(ctx, '!', 0, 18, { size: 90, color: OL, sw: 0, shadow: false });
      break;
    case 'bulb':
      if (o.glow !== false) { const g = ctx.createRadialGradient(0, -15, 10, 0, -15, 120); g.addColorStop(0, 'rgba(255,235,59,0.7)'); g.addColorStop(1, 'rgba(255,235,59,0)'); ctx.fillStyle = g; circle(ctx, 0, -15, 120); ctx.fill(); }
      circle(ctx, 0, -20, 55); fillStroke(ctx, '#FFEB3B', lw); rr(ctx, -25, 30, 50, 40, 8); fillStroke(ctx, '#90A4AE', lw); line(ctx, -22, 45, 22, 45, 5); line(ctx, -22, 57, 22, 57, 5);
      break;
    case 'coffee':
      ctx.beginPath(); ctx.moveTo(-55, -40); ctx.lineTo(45, -40); ctx.lineTo(35, 60); ctx.lineTo(-45, 60); ctx.closePath(); fillStroke(ctx, '#fff', lw);
      ctx.beginPath(); ctx.arc(52, 5, 25, -1.3, 1.3); fillStroke(ctx, null, 10); rr(ctx, -55, -45, 100, 14, 6); fillStroke(ctx, '#6D4C41', 5);
      for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-25 + i * 22, -55); ctx.quadraticCurveTo(-35 + i * 22, -75, -22 + i * 22, -95); ctx.lineWidth = 5; ctx.strokeStyle = '#B0BEC5'; ctx.stroke(); }
      break;
    case 'tooth':
      ctx.beginPath(); ctx.moveTo(-50, -55); ctx.quadraticCurveTo(0, -80, 50, -55); ctx.quadraticCurveTo(70, -10, 45, 20); ctx.lineTo(30, 75); ctx.quadraticCurveTo(15, 75, 5, 30); ctx.quadraticCurveTo(0, 25, -5, 30); ctx.quadraticCurveTo(-15, 75, -30, 75); ctx.lineTo(-45, 20); ctx.quadraticCurveTo(-70, -10, -50, -55); fillStroke(ctx, '#fff', lw);
      break;
    case 'key':
      circle(ctx, -45, 0, 32); fillStroke(ctx, '#FFC107', lw); circle(ctx, -45, 0, 12); fillStroke(ctx, '#fff', 5); rr(ctx, -15, -10, 95, 20, 5); fillStroke(ctx, '#FFC107', lw); rr(ctx, 55, 8, 12, 22, 3); fillStroke(ctx, '#FFC107', 5); rr(ctx, 30, 8, 12, 16, 3); fillStroke(ctx, '#FFC107', 5);
      break;
    case 'star':
      ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 - Math.PI / 2, r = i % 2 ? 32 : 75; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.closePath(); fillStroke(ctx, '#FFD23F', lw);
      break;
    case 'scale': // balance scale
      line(ctx, 0, -70, 0, 70, 10); rr(ctx, -50, 62, 100, 16, 6); fillStroke(ctx, '#8D6E63', 5);
      ctx.save(); ctx.translate(0, -60); ctx.rotate(o.tilt || 0); line(ctx, -90, 0, 90, 0, 10);
      for (const sx of [-90, 90]) { line(ctx, sx, 0, sx - 30, 60, 3); line(ctx, sx, 0, sx + 30, 60, 3); ctx.beginPath(); ctx.moveTo(sx - 40, 60); ctx.quadraticCurveTo(sx, 90, sx + 40, 60); ctx.closePath(); fillStroke(ctx, '#FFC107', 5); }
      ctx.restore(); circle(ctx, 0, -60, 10); ctx.fillStyle = OL; ctx.fill();
      break;
    case 'robot':
      rr(ctx, -60, -50, 120, 100, 24); fillStroke(ctx, '#B0BEC5', lw); line(ctx, 0, -50, 0, -80, 6); circle(ctx, 0, -85, 10); fillStroke(ctx, '#F44336', 5);
      circle(ctx, -25, -10, 15); fillStroke(ctx, '#3FD0E8', 5); circle(ctx, 25, -10, 15); fillStroke(ctx, '#3FD0E8', 5); rr(ctx, -30, 18, 60, 14, 6); fillStroke(ctx, '#fff', 5);
      break;
    case 'map':
      ctx.beginPath(); ctx.moveTo(-85, -55); ctx.lineTo(-30, -70); ctx.lineTo(30, -55); ctx.lineTo(85, -70); ctx.lineTo(85, 55); ctx.lineTo(30, 70); ctx.lineTo(-30, 55); ctx.lineTo(-85, 70); ctx.closePath(); fillStroke(ctx, '#C5E1A5', lw);
      line(ctx, -30, -70, -30, 55, 4); line(ctx, 30, -55, 30, 70, 4);
      ctx.setLineDash([10, 10]); ctx.beginPath(); ctx.moveTo(-65, 40); ctx.quadraticCurveTo(-10, -60, 60, 0); ctx.lineWidth = 6; ctx.strokeStyle = '#E53935'; ctx.stroke(); ctx.setLineDash([]);
      break;
    case 'phone':
      rr(ctx, -42, -78, 84, 156, 14); fillStroke(ctx, '#222', lw); rr(ctx, -34, -64, 68, 124, 6); fillStroke(ctx, '#4FC3F7', 0);
      break;
    case 'gauge': {
      ctx.beginPath(); ctx.arc(0, 20, 85, Math.PI, 0); ctx.closePath(); fillStroke(ctx, '#fff', lw);
      const segs = ['#66BB6A', '#FFEE58', '#FFA726', '#EF5350'];
      segs.forEach((c, i) => { ctx.beginPath(); ctx.arc(0, 20, 70, Math.PI + i * Math.PI / 4, Math.PI + (i + 1) * Math.PI / 4); ctx.lineWidth = 22; ctx.strokeStyle = c; ctx.stroke(); });
      const a = Math.PI + (o.v === undefined ? 0.5 : o.v) * Math.PI; line(ctx, 0, 20, Math.cos(a) * 62, 20 + Math.sin(a) * 62, 9); circle(ctx, 0, 20, 11); ctx.fillStyle = OL; ctx.fill();
      break; }
    case 'scarf':
      ctx.save(); ctx.rotate(-0.15);
      rr(ctx, -95, -35, 190, 70, 16); fillStroke(ctx, '#20B2AA', lw);
      for (let i = -3; i <= 3; i++) line(ctx, i * 25, -30, i * 25, 30, 4, '#178F89');
      for (let i = 0; i < 5; i++) line(ctx, 95, -28 + i * 14, 120, -28 + i * 14, 5, '#20B2AA');
      line(ctx, -60, -45, -40, 40, 6, '#B0BEC5'); line(ctx, -30, -45, -50, 40, 6, '#B0BEC5');
      ctx.restore();
      break;
    case 'door':
      rr(ctx, -55, -85, 110, 170, 8); fillStroke(ctx, o.color || '#8D6E63', lw); circle(ctx, 35, 5, 8); ctx.fillStyle = '#FFD54F'; ctx.fill(); ctx.stroke();
      break;
    case 'envelope':
      rr(ctx, -80, -50, 160, 100, 8); fillStroke(ctx, '#FFF8E1', lw); ctx.beginPath(); ctx.moveTo(-78, -48); ctx.lineTo(0, 10); ctx.lineTo(78, -48); fillStroke(ctx, null, lw); circle(ctx, 0, 10, 13); fillStroke(ctx, '#E53935', 4);
      break;
  }
  ctx.restore();
}

// ---------- calendar week view ----------
function weekCalendar(ctx, x, y, w, h, events, o = {}) {
  const days = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = 'rgba(0,0,0,0.2)'; rr(ctx, 12, 16, w, h, 24); ctx.fill();
  rr(ctx, 0, 0, w, h, 24); fillStroke(ctx, '#fff', 8);
  ctx.save(); rr(ctx, 0, 0, w, h * 0.16, 24); ctx.clip(); ctx.fillStyle = o.head || '#EF5350'; ctx.fillRect(0, 0, w, h * 0.16); ctx.restore();
  txt(ctx, o.title || 'THIS WEEK', w / 2, h * 0.08, { size: h * 0.075, color: '#fff', sw: 0, shadow: false });
  const cw = w / 7;
  days.forEach((d, i) => {
    if (o.highlight === i) { ctx.fillStyle = o.hlColor || 'rgba(255,214,0,0.35)'; ctx.fillRect(i * cw + 4, h * 0.16, cw - 8, h * 0.84 - 6); }
    txt(ctx, d, i * cw + cw / 2, h * 0.22, { size: h * 0.045, font: 'Fredoka', color: '#555', sw: 0, shadow: false });
    if (i) line(ctx, i * cw, h * 0.18, i * cw, h - 12, 3, '#E0E0E0');
  });
  for (const e of events) {
    const sc = e.scale === undefined ? 1 : e.scale; if (sc <= 0.001) continue;
    const ex = e.d * cw + 8 + (e.dx || 0), ey = h * 0.27 + e.slot * h * 0.165 + (e.dy || 0), ew = cw - 16, eh = h * 0.145;
    ctx.save(); ctx.translate(ex + ew / 2, ey + eh / 2); ctx.scale(sc, sc);
    rr(ctx, -ew / 2, -eh / 2, ew, eh, 10); fillStroke(ctx, e.c || '#64B5F6', 4);
    txt(ctx, e.t, 0, 0, { size: Math.min(h * 0.04, ew / Math.max(4, e.t.length) * 1.7), font: 'Fredoka', color: '#fff', sw: 0, shadow: false });
    ctx.restore();
  }
  ctx.restore();
}

// ---------- mini stick person (for crowds) ----------
function mini(ctx, x, y, s, color, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const sw = o.walk ? Math.sin(o.walk * Math.PI * 2) * 12 : 0;
  line(ctx, -8, -60, -14 - sw, 0, 10); line(ctx, 8, -60, 14 + sw, 0, 10);
  rr(ctx, -20, -110, 40, 55, 12); fillStroke(ctx, color, 5);
  if (o.phone) { line(ctx, 14, -100, 26, -120, 8); rr(ctx, 20, -140, 16, 24, 3); fillStroke(ctx, '#4FC3F7', 3); line(ctx, -14, -100, -22, -60, 8); }
  else { line(ctx, -16, -100, -26, -62, 8); line(ctx, 16, -100, 26, -62, 8); }
  circle(ctx, 0, -138, 30); fillStroke(ctx, '#F7F1DE', 5);
  ctx.fillStyle = OL; circle(ctx, -9 + (o.phone ? 6 : 0), -140 + (o.phone ? 6 : 0), 4); ctx.fill(); circle(ctx, 9 + (o.phone ? 6 : 0), -140 + (o.phone ? 6 : 0), 4); ctx.fill();
  if (o.phone) { const g = ctx.createRadialGradient(28, -128, 2, 28, -128, 50); g.addColorStop(0, 'rgba(120,220,255,0.45)'); g.addColorStop(1, 'rgba(120,220,255,0)'); ctx.fillStyle = g; circle(ctx, 28, -128, 50); ctx.fill(); }
  ctx.restore();
}

// ---------- toggle row ----------
function toggleRow(ctx, x, y, w, label, ic, on, o = {}) {
  rr(ctx, x, y, w, 110, 20); fillStroke(ctx, '#fff', 5, '#D0D7E2');
  icon(ctx, ic, x + 70, y + 55, 70);
  txt(ctx, label, x + 135, y + 57, { size: 44, font: 'Fredoka', align: 'left', color: '#222', sw: 0, shadow: false });
  const tx = x + w - 150, ty = y + 30;
  rr(ctx, tx, ty, 110, 52, 26); fillStroke(ctx, on > 0.5 ? '#34C759' : '#CFD8DC', 0);
  const kx = lerp(tx + 26, tx + 84, easeOut(on));
  circle(ctx, kx, ty + 26, 22); fillStroke(ctx, '#fff', 3, '#B0BEC5');
}

// Hand cursor tap animation
function tapHand(ctx, x, y, lt, at) {
  const d = lt - at; const press = d > 0 && d < 0.25 ? 1 - Math.abs(d - 0.12) / 0.12 : 0;
  ctx.save(); ctx.translate(x + 20, y + 30 - press * 10); ctx.rotate(-0.4);
  rr(ctx, -16, -70, 32, 90, 16); fillStroke(ctx, '#1C1C1C', 6);
  ctx.beginPath(); ctx.ellipse(10, 40, 46, 55, 0, 0, Math.PI * 2); fillStroke(ctx, '#1C1C1C', 6);
  ctx.restore();
  if (d > 0 && d < 0.5) { circle(ctx, x, y, 20 + d * 120); ctx.lineWidth = 6; ctx.strokeStyle = `rgba(255,255,255,${1 - d * 2})`; ctx.stroke(); }
}

// Speed lines / radial burst behind items
function burst(ctx, x, y, r, t, c1 = '#FFE082', c2 = '#FFD54F', n = 18) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(t * 0.3);
  for (let i = 0; i < n; i++) { ctx.beginPath(); ctx.moveTo(0, 0); const a = i / n * Math.PI * 2; ctx.arc(0, 0, r, a, a + Math.PI / n); ctx.closePath(); ctx.fillStyle = i % 2 ? c1 : c2; ctx.fill(); }
  ctx.restore();
}

function sparkle(ctx, x, y, s, t) {
  const k = 0.6 + 0.4 * Math.sin(t * 8 + x);
  ctx.save(); ctx.translate(x, y); ctx.scale(s * k, s * k);
  ctx.beginPath(); ctx.moveTo(0, -30); ctx.quadraticCurveTo(4, -4, 30, 0); ctx.quadraticCurveTo(4, 4, 0, 30); ctx.quadraticCurveTo(-4, 4, -30, 0); ctx.quadraticCurveTo(-4, -4, 0, -30);
  ctx.fillStyle = '#FFF59D'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = '#F9A825'; ctx.stroke();
  ctx.restore();
}

// seeded random
function rand(seed) { const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }

module.exports = { W, H, OL, clamp, lerp, easeOut, easeIn, easeInOut, easeBack, pop, fadeIn, rr, circle, fillStroke, line, txt, measure, banner, speech, thought, compassLogo, phone, appHeader, chatBubble, wrap, typed, icon, weekCalendar, mini, toggleRow, tapHand, burst, sparkle, rand };
