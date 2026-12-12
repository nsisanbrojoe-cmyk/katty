// Shots 0s - 151s
'use strict';
const L = require('./lib');
const { BG, GROUND, desk, table, frame } = require('./bg');
const { txt, icon, phone, chatBubble, appHeader, compassLogo, pop, fadeIn, easeOut, easeInOut, clamp, lerp, rr, circle, fillStroke, line, typed, toggleRow, tapHand, burst, sparkle, weekCalendar, speech, thought, banner } = L;

// ---- shared helpers ----
function chatScreen(name, msgs, o = {}) {
  return (ctx, sx, sy, sw, sh, lt, T) => {
    ctx.fillStyle = '#F7F8FA'; ctx.fillRect(sx, sy, sw, sh);
    const hh = sw * 0.24;
    ctx.fillStyle = '#fff'; ctx.fillRect(sx, sy, sw, hh); line(ctx, sx, sy + hh, sx + sw, sy + hh, 3, '#E0E0E0');
    circle(ctx, sx + hh * 0.6, sy + hh * 0.58, hh * 0.28); fillStroke(ctx, '#F7F1DE', 4);
    ctx.fillStyle = '#D9D9DE'; circle(ctx, sx + hh * 0.6, sy + hh * 0.33, hh * 0.12); ctx.fill();
    txt(ctx, name, sx + hh * 1.05, sy + hh * 0.6, { size: sw * 0.075, font: 'Fredoka', align: 'left', color: '#111', sw: 0, shadow: false });
    let y = sy + hh + sw * 0.06;
    for (const m of msgs) {
      if (lt < (m.at || 0)) { if (m.typing && lt > m.at - 1.2) { rr(ctx, sx + sw * 0.05, y, sw * 0.25, sw * 0.12, sw * 0.06); fillStroke(ctx, '#E6E9EF', 0); for (let i = 0; i < 3; i++) { circle(ctx, sx + sw * (0.11 + i * 0.065), y + sw * 0.06, sw * 0.017 * (1 + 0.4 * Math.sin(lt * 10 + i))); ctx.fillStyle = '#90A4AE'; ctx.fill(); } } break; }
      const bh = chatBubble(ctx, m.typed ? typed(m.s, lt, m.at, m.cps || 20) || ' ' : m.s, sx, sw, y, m.side || 'left', { scale: m.typed ? 1 : pop(lt, m.at || 0, 0.3), size: sw * (o.size || 0.07), fill: m.fill });
      y += bh + sw * 0.04;
      if (m.read && lt > m.read) txt(ctx, m.readText || 'Read by Compass', sx + sw * 0.95, y - sw * 0.01, { size: sw * 0.04, font: 'Fredoka', align: 'right', color: '#2A6FDB', sw: 0, shadow: false });
      if (m.read) y += sw * 0.05;
    }
  };
}
function bigPhone(content, o = {}) {
  return (ctx, e) => {
    const sl = o.slide ? (1 - easeOut(e.lt / 0.4)) * 900 : 0;
    phone(ctx, (o.x || 960), (o.y || 560) + sl, o.w || 520, o.h || 900, (c, sx, sy, sw, sh) => content(c, sx, sy, sw, sh, e.lt, e.T), { rot: o.rot || Math.sin(e.T * 0.8) * 0.015 });
  };
}
const A = (o) => Object.assign({ c: 'alex' }, o);
const scanLine = (ctx, x, y, w, h, lt) => { const yy = y + ((lt * 0.9) % 1) * h; const g = ctx.createLinearGradient(0, yy - 40, 0, yy + 10); g.addColorStop(0, 'rgba(63,208,232,0)'); g.addColorStop(1, 'rgba(63,208,232,0.75)'); ctx.fillStyle = g; ctx.fillRect(x, yy - 40, w, 50); line(ctx, x, yy + 8, x + w, yy + 8, 5, '#3FD0E8'); };
function compassEye(ctx, x, y, r, lt, T) { compassLogo(ctx, x, y, r, T, { glow: true }); }
function checklist(ctx, items, x, y, lt, o = {}) {
  items.forEach((it, i) => {
    const at = it.at || i * 0.4; const sc = pop(lt, at);
    if (sc <= 0) return;
    ctx.save(); ctx.translate(x, y + i * (o.gap || 130)); ctx.scale(sc, sc);
    rr(ctx, -40, -50, o.w || 620, 100, 24); fillStroke(ctx, '#fff', 6);
    icon(ctx, it.icon, 20, 0, 70);
    txt(ctx, it.s, 80, 4, { size: 48, font: 'Fredoka', align: 'left', color: '#222', sw: 0, shadow: false });
    if (lt > at + (it.checkDelay || 0.5)) icon(ctx, it.bad ? 'cross' : 'check', (o.w || 620) - 90, 0, 60, { scale: pop(lt, at + (it.checkDelay || 0.5)) });
    ctx.restore();
  });
}
function stamp(ctx, s, x, y, lt, at = 0, o = {}) {
  const k = clamp((lt - at) / 0.25); if (k <= 0) return;
  const sc = lerp(2.2, 1, easeOut(k));
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot === undefined ? -0.12 : o.rot); ctx.scale(sc, sc); ctx.globalAlpha = k;
  const w = L.measure(ctx, s, o.size || 90) + 80, h = (o.size || 90) * 1.5;
  rr(ctx, -w / 2, -h / 2, w, h, 16); ctx.lineWidth = 12; ctx.strokeStyle = o.color || '#E53935'; ctx.stroke();
  txt(ctx, s, 0, 0, { size: o.size || 90, color: o.color || '#E53935', sw: 0, shadow: false });
  ctx.restore();
}
function decisionCards(ctx, lt, n, o = {}) {
  const words = ['EAT?', 'WEAR?', 'EMAIL?', 'PAY?', 'GYM?', 'CALL?', 'BUY?', 'SLEEP?', 'REPLY?', 'GO?', 'WATCH?', 'COOK?'];
  for (let i = 0; i < n; i++) {
    const at = i * (o.rate || 0.12); if (lt < at) continue;
    const k = easeOut((lt - at) / 0.5);
    const x = (o.x || 960) + (L.rand(i + 1) - 0.5) * (o.spread || 900), y0 = -150, y1 = (o.y || 820) - Math.floor(i / 6) * 60 - L.rand(i + 5) * 40;
    ctx.save(); ctx.translate(x, lerp(y0, y1, k)); ctx.rotate((L.rand(i + 2) - 0.5) * 0.8);
    rr(ctx, -90, -55, 180, 110, 14); fillStroke(ctx, ['#FFF59D', '#B3E5FC', '#F8BBD0', '#C8E6C9', '#FFE0B2'][i % 5], 6);
    txt(ctx, words[i % words.length], 0, 4, { size: 40, color: '#111', sw: 0, shadow: false });
    ctx.restore();
  }
}

const shots = [
  // ===== COLD OPEN =====
  { t: 0, bg: 'grandma', cam: [1.0, 1.12, 900, 560], actors: [{ c: 'grandma', p: 'sitPhone', x: 900, y: GROUND - 40, s: 0.5, mood: 'happy', look: [0.6, 0.6], speak: 'none' }],
    under: (ctx) => {}, text: [{ s: 'ONE LAST MESSAGE', x: 960, y: 140, at: 0.6, size: 96, color: '#FFD23F' }], tr: 'fade' },
  { t: 3.174, bg: 'pink', ui: bigPhone(chatScreen('Grandma Rose', [{ s: 'Please come.', at: 0.05 }, { s: 'It would mean the world to me ❤', at: 1.0 }]), { slide: true }) },
  { t: 6.022, bg: 'office', bgo: { board: 'DEADLINES' }, cam: [1.05, 1.15, 960, 520], actors: [A({ p: 'typing', x: 960, y: GROUND - 10, s: 0.5, mood: 'tired', look: [0.2, 0.8] })],
    over: (ctx, e) => { const bz = Math.sin(e.T * 60) * 4; phone(ctx, 1290 + bz, 690, 70, 120, (c, sx, sy, sw, sh) => { c.fillStyle = '#2F80ED'; c.fillRect(sx, sy, sw, sh); }, { rot: 0.1 }); if (Math.floor(e.lt * 4) % 2) { txt(ctx, '!', 1360, 600, { size: 70, color: '#FF5252' }); } },
    text: [{ s: 'NEVER READ IT', x: 960, y: 140, at: 0.3, size: 100 }] },
  { t: 7.398, bg: 'dark', ui: (ctx, e) => { compassEye(ctx, 960, 470, 170 * pop(e.lt, 0, 0.4), e.lt, e.T); }, text: [{ s: 'HIS AI DID.', x: 960, y: 840, at: 0.25, size: 130, color: '#3FD0E8' }] },
  { t: 8.838, bg: 'blue', ui: (ctx, e) => {
      weekCalendar(ctx, 360, 210, 1200, 680, [{ d: 0, slot: 0, t: 'Work', c: '#42A5F5' }, { d: 1, slot: 1, t: 'Gym', c: '#66BB6A' }, { d: 2, slot: 0, t: 'Meeting', c: '#AB47BC' }, { d: 4, slot: 2, t: 'Deadline', c: '#EF5350' }, { d: 6, slot: 0, t: 'Busy', c: '#FF7043' }, { d: 6, slot: 1, t: 'Busy', c: '#FF7043' }, { d: 6, slot: 2, t: 'Busy', c: '#FF7043' }], { title: 'ALEX · CALENDAR' });
      const mx = 360 + ((e.lt * 0.75) % 1) * 1200; ctx.save(); ctx.globalAlpha = 0.9; circle(ctx, mx, 560, 90); fillStroke(ctx, 'rgba(180,240,255,0.35)', 12, '#2A6FDB'); line(ctx, mx + 64, 624, mx + 140, 700, 22, '#2A6FDB'); ctx.restore();
      compassLogo(ctx, 1600, 200, 60, e.T, { glow: true }); } },
  { t: 10.438, bg: 'red', ui: (ctx, e) => { icon(ctx, 'gauge', 960, 520, 520, { v: lerp(0.15, 0.92, easeInOut(e.lt / 1.2)) }); txt(ctx, 'STRESS LEVEL', 960, 230, { size: 90, scale: pop(e.lt, 0.1) }); if (e.lt > 1.1) txt(ctx, 'HIGH', 960, 800, { size: 120, color: '#FFEB3B', scale: pop(e.lt, 1.1), rot: -0.05 }); } },
  { t: 12.55, bg: 'grey', ui: bigPhone(chatScreen('Grandma Rose', [{ s: 'Please come. It would mean the world to me ❤', at: -1 }, { s: "So sorry, I can't make it this time 💛", at: 0.1, side: 'right', typed: true, cps: 26, read: 1.6, readText: 'Sent by Compass ✓✓' }])),
    text: [{ s: 'ON HIS BEHALF', x: 960, y: 980, at: 1.45, style: 'banner', size: 60, bg: '#FFD23F' }] },
  { t: 15.334, bg: 'grandma', bgo: { dim: true, rain: true, chair: true }, cam: [1.12, 1.0, 900, 520], text: [{ s: 'BY WEDNESDAY...', x: 960, y: 150, at: 0.2, size: 100, color: '#CFD8DC' }],
    over: (ctx, e) => { icon(ctx, 'scarf', 900, 640, 140); }, vignette: 0.5 },
  { t: 18.246, bg: 'dark', cam: [1.0, 1.05, 960, 540], actors: [A({ p: 'talk', x: 700, s: 0.52, mood: 'neutral' })],
    over: (ctx, e) => { icon(ctx, 'robot', 1350, 480, 260); icon(ctx, 'cross', 1350, 480, 360, { scale: pop(e.lt, 0.6) * 0 }); }, text: [{ s: 'NO MALFUNCTION', x: 1350, y: 760, at: 0.5, style: 'banner', size: 56, bg: '#B3E5FC' }] },
  { t: 20.39, bg: 'blue', actors: [A({ p: 'point', x: 520, s: 0.5, mood: 'neutral' })],
    over: (ctx, e) => { phone(ctx, 1250, 520, 380, 660, (c, sx, sy, sw, sh) => { appHeader(c, sx, sy, sw, 'Compass', e.T); icon(c, 'check', sx + sw / 2, sy + sh * 0.45, 220, { scale: pop(e.lt, 0.3) }); txt(c, 'TASK\nCOMPLETE', sx + sw / 2, sy + sh * 0.75, { size: 52, color: '#2E7D32', sw: 0, shadow: false, scale: pop(e.lt, 0.6) }); }); },
    text: [{ s: 'EXACTLY AS ASKED', x: 960, y: 120, at: 0.8, size: 90 }] },
  { t: 23.014, bg: 'dark', bgo: { c1: '#5A2F3A', c2: '#120A0E' }, cam: [1.0, 1.35, 960, 420], actors: [A({ p: 'stand', x: 960, s: 0.6, mood: 'worried', y: 1040 })], text: [{ s: 'THAT SHOULD SCARE US', x: 960, y: 930, at: 0.6, size: 90, color: '#FF5252' }] },
  // ===== TITLE =====
  { t: 25.254, bg: 'burst', tr: 'flash', actors: [A({ p: 'phoneUp', x: 1500, s: 0.55, mood: 'worried', look: [0.4, -0.4], y: 1020 })],
    ui: (ctx, e) => { const s = pop(e.lt, 0.05, 0.5); txt(ctx, 'WHAT HAPPENS IF', 760, 250, { size: 110, scale: s, rot: -0.04 }); txt(ctx, 'AI MAKES ALL', 760, 430, { size: 150, color: '#3FD0E8', scale: pop(e.lt, 0.35, 0.5), rot: -0.04 }); txt(ctx, 'YOUR DECISIONS', 760, 610, { size: 150, color: '#FFD23F', scale: pop(e.lt, 0.65, 0.5), rot: -0.04 }); compassLogo(ctx, 360, 840, 110 * pop(e.lt, 1.0), e.T, { glow: true }); txt(ctx, '?', 1240, 820, { size: 220, color: '#FF5252', scale: pop(e.lt, 1.2), rot: 0.2 }); } },
  { t: 28.774, bg: 'purple', ui: (ctx, e) => { icon(ctx, 'clock', 960, 470, 420, { t: -e.lt * 18 }); for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(960, 470, 260 + i * 40, -1.2 - e.lt * 3, 0.4 - e.lt * 3); ctx.lineWidth = 10; ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.stroke(); } }, text: [{ s: '3 YEARS BACK', x: 960, y: 880, at: 0.2, size: 120, color: '#FFD23F' }] },
  { t: 30.758, bg: 'bedroom', bgo: { night: true, clock: '11:48' }, cam: [1.05, 1.18, 760, 560], actors: [A({ p: 'sitPhone', x: 760, y: GROUND - 160, s: 0.48, mood: 'tired', look: [0.6, 0.5] })],
    over: (ctx, e) => { const g = ctx.createRadialGradient(840, 520, 10, 840, 520, 300); g.addColorStop(0, 'rgba(120,220,255,0.35)'); g.addColorStop(1, 'rgba(120,220,255,0)'); ctx.fillStyle = g; ctx.fillRect(500, 200, 700, 700); },
    text: [{ s: 'THE FIRST DECISION', x: 960, y: 140, at: 0.6, style: 'banner', size: 60, bg: '#B3E5FC' }] },
  // ===== THREE YEARS EARLIER =====
  { t: 33.574, bg: 'paper', ui: (ctx, e) => { const s = typed('THREE YEARS EARLIER', e.lt, 0, 22); txt(ctx, s, 960, 540, { size: 130, color: '#222', sw: 0, shadow: false }); } },
  { t: 34.758, bg: 'kitchen', cam: [1.0, 1.1, 800, 560], actors: [A({ p: [[0, 'stand'], [1.0, 'chin']], x: 760, s: 0.5, mood: 'tired', look: [0.3, 0.3] })],
    over: (ctx, e) => { for (let i = 0; i < 3; i++) txt(ctx, 'z', 900 + i * 40, 230 - i * 40 - (e.lt * 20 % 30), { size: 50 + i * 12, color: '#5C6BC0', sw: 8, alpha: 0.8 }); },
    text: [{ s: 'ALEX, 29', x: 1500, y: 150, at: 0.3, style: 'banner', size: 64 }, { s: 'TIRED. ALL. THE. TIME.', x: 1500, y: 260, at: 1.2, size: 60, color: '#FF7043' }] },
  { t: 37.51, bg: 'teal', actors: [A({ p: 'talk', x: 620, s: 0.5, mood: 'tired' })],
    over: (ctx, e) => { if (e.lt < 0.9) { icon(ctx, 'health', 1320, 470, 260, { scale: pop(e.lt, 0) }); icon(ctx, 'cross', 1430, 380, 120, { scale: pop(e.lt, 0.2) }); txt(ctx, 'NOT SICK', 1320, 720, { size: 90, scale: pop(e.lt, 0.1) }); } else { icon(ctx, 'bed', 1320, 470, 300, { scale: pop(e.lt, 0.9) }); txt(ctx, 'JUST TIRED', 1320, 720, { size: 90, color: '#FFD23F', scale: pop(e.lt, 0.95) }); } } },
  { t: 39.622, bg: 'studio', cam: [1.0, 1.08, 960, 600], actors: [A({ p: [[0, 'stand'], [1.2, 'headHold']], x: 960, s: 0.5, mood: [[0, 'neutral'], [1.2, 'shocked']] })],
    over: (ctx, e) => decisionCards(ctx, e.lt, 18, { rate: 0.12, y: 980 }), text: [{ s: 'A PILE OF SMALL DECISIONS', x: 960, y: 120, at: 0.4, size: 84 }] },
  { t: 42.598, bg: 'kitchen', actors: [A({ p: 'think', x: 1450, s: 0.5, mood: 'thinking', look: [-0.6, -0.3] })],
    over: (ctx, e) => { thought(ctx, 900, 330, 520, 360, 1300, 520, { scale: pop(e.lt, 0) }); if (e.lt < 0.75) icon(ctx, 'food', 900, 330, 170, { scale: pop(e.lt, 0.1) }); else icon(ctx, 'shirt', 900, 330, 170, { scale: pop(e.lt, 0.75), color: ['#F2B223', '#42A5F5', '#E57373'][Math.floor(e.lt * 4) % 3] }); },
    text: [{ s: 'WHAT TO EAT?', x: 500, y: 700, at: 0.1, size: 70, color: '#FFD23F', until: 0.75 }, { s: 'WHAT TO WEAR?', x: 500, y: 700, at: 0.75, size: 70, color: '#FFD23F' }] },
  { t: 44.486, bg: 'office', bgo: { desk: false }, ui: (ctx, e) => { rr(ctx, 460, 160, 1000, 720, 24); fillStroke(ctx, '#fff', 8); rr(ctx, 460, 160, 1000, 100, 24); fillStroke(ctx, '#EA4335', 0); txt(ctx, 'INBOX (247)', 960, 212, { size: 60, color: '#fff', sw: 0, shadow: false }); for (let i = 0; i < 6; i++) { const y = 290 + i * 95 - (e.lt * 60 % 95); if (y < 270) continue; rr(ctx, 500, y, 920, 80, 12); fillStroke(ctx, i % 2 ? '#F5F5F5' : '#FFF8E1', 3, '#ddd'); icon(ctx, 'email', 560, y + 40, 50); line(ctx, 620, y + 30, 1000 + L.rand(i) * 200, y + 30, 10, '#B0BEC5'); line(ctx, 620, y + 55, 900, y + 55, 8, '#CFD8DC'); txt(ctx, '!', 1380, y + 42, { size: 50, color: '#E53935', sw: 0, shadow: false }); } },
    text: [{ s: 'WHICH EMAIL FIRST?', x: 960, y: 960, at: 0.2, style: 'banner', size: 60 }] },
  { t: 46.406, bg: 'green', ui: (ctx, e) => { for (let i = 0; i < 6; i++) icon(ctx, 'bill', 760 + (i % 3) * 200, 380 + Math.floor(i / 3) * 260, 200, { scale: pop(e.lt, i * 0.1), rot: (L.rand(i) - 0.5) * 0.4 }); }, text: [{ s: 'WHICH BILL TO PAY?', x: 960, y: 960, at: 0.15, style: 'banner', size: 60 }] },
  { t: 47.878, bg: (ctx, e) => { ctx.fillStyle = '#FFB74D'; ctx.fillRect(0, 0, 960, 1080); ctx.fillStyle = '#5C6BC0'; ctx.fillRect(960, 0, 960, 1080); line(ctx, 960, 0, 960, 1080, 10); },
    actors: [A({ p: [[0, 'pointL'], [0.8, 'point']], x: 960, s: 0.5, mood: 'worried', look: [[0, [-0.8, 0]], [0.8, [0.8, 0]]] })],
    over: (ctx, e) => { icon(ctx, 'friends', 430, 420, 300, { scale: pop(e.lt, 0) }); icon(ctx, 'bed', 1490, 420, 320, { scale: pop(e.lt, 0.2) }); }, text: [{ s: 'FRIENDS', x: 430, y: 700, at: 0.1, size: 90 }, { s: 'SLEEP', x: 1490, y: 700, at: 0.3, size: 90 }] },
  { t: 49.958, bg: 'studio', cam: [1.0, 1.0, 960, 540], actors: [A({ p: 'arms_up', x: 960, s: 0.5, mood: 'worried', still: true })],
    over: (ctx, e) => { const n = Math.min(9, 1 + Math.floor(e.lt * 4)); for (let i = 0; i < n; i++) { const w = 260 - (i % 3) * 20; rr(ctx, 960 - w / 2 + Math.sin(i * 2 + e.T * 2) * 8, 150 - i * 62, w, 60, 8); fillStroke(ctx, ['#FFF59D', '#B3E5FC', '#F8BBD0', '#C8E6C9'][i % 4], 6); txt(ctx, ['eat?', 'wear?', 'email?', 'pay?', 'gym?', 'call?', 'buy?', 'sleep?', 'go?'][i], 960, 182 - i * 62, { size: 34, font: 'Fredoka', color: '#333', sw: 0, shadow: false }); } },
    text: [{ s: 'NONE WERE HARD...', x: 960, y: 950, at: 0.2, size: 80 }] },
  { t: 52.294, bg: 'red', cam: Object.assign([1.15, 1.0, 960, 600], { shake: 6 }), actors: [A({ p: 'floorHold', x: 960, s: 0.5, mood: 'sad', speak: true })],
    over: (ctx, e) => { const y = lerp(-300, 520, easeOut(e.lt / 0.3)); rr(ctx, 700, y - 160, 520, 220, 20); fillStroke(ctx, '#455A64', 9); txt(ctx, '1000 KG', 960, y - 50, { size: 90, sw: 10 }); }, text: [{ s: 'HEAVY', x: 960, y: 150, at: 0.25, size: 160, color: '#FFEB3B' }] },
  { t: 53.574, bg: 'burst', bgo: { c1: '#B3F0FF', c2: '#7FDBFF' }, tr: 'flash', ui: (ctx, e) => { compassLogo(ctx, 960, 470, 230 * pop(e.lt, 0, 0.5), e.T, { glow: true }); for (let i = 0; i < 8; i++) sparkle(ctx, 960 + Math.cos(i) * 380, 470 + Math.sin(i * 1.7) * 260, 1.2, e.T + i); }, text: [{ s: 'COMPASS', x: 960, y: 850, at: 0.3, size: 150, color: '#fff', stroke: '#2A6FDB' }] },
  { t: 55.398, bg: 'blue', ui: bigPhone((c, sx, sy, sw, sh, lt, T) => { const g = c.createLinearGradient(0, sy, 0, sy + sh); g.addColorStop(0, '#2A6FDB'); g.addColorStop(1, '#3FD0E8'); c.fillStyle = g; c.fillRect(sx, sy, sw, sh); compassLogo(c, sx + sw / 2, sy + sh * 0.3, sw * 0.22, T); txt(c, typed('Let me handle\nthe small stuff.', lt, 1.6, 22), sx + sw / 2, sy + sh * 0.62, { size: sw * 0.085, font: 'Fredoka', color: '#fff', sw: 0, shadow: false }); txt(c, 'ONE PROMISE', sx + sw / 2, sy + sh * 0.5, { size: sw * 0.07, color: '#FFE082', sw: 0, shadow: false, scale: pop(lt, 0.2) }); rr(c, sx + sw * 0.15, sy + sh * 0.8, sw * 0.7, sw * 0.16, sw * 0.08); fillStroke(c, '#fff', 0); txt(c, 'GET STARTED', sx + sw / 2, sy + sh * 0.8 + sw * 0.08, { size: sw * 0.065, font: 'Fredoka', color: '#2A6FDB', sw: 0, shadow: false }); }, { slide: true }) },
  { t: 59.174, bg: 'studio', actors: [A({ p: 'talk', x: 760, s: 0.5, mood: 'happy' })], over: (ctx, e) => { icon(ctx, 'heart', 1350, 430, 240, { scale: pop(e.lt, 0.3) * (1 + 0.06 * Math.sin(e.T * 8)) }); }, text: [{ s: 'YOU FOCUS ON\nWHAT MATTERS', x: 1350, y: 740, at: 0.4, size: 74, color: '#FFD23F' }] },
  { t: 61.414, bg: 'teal', ui: bigPhone((c, sx, sy, sw, sh, lt, T) => { appHeader(c, sx, sy, sw, 'Allow access', T); const rows = [['Calendar', 'calendar', 0.3], ['Bank', 'bank', 1.6]]; rows.forEach(([l, ic, at], i) => toggleRow(c, sx + sw * 0.05, sy + sw * 0.3 + i * 140, sw * 0.9, l, ic, clamp((lt - at) / 0.25))); }, { w: 560, h: 900 }), text: [{ s: 'ACCESS: GRANTED', x: 960, y: 1000, at: 0.4, style: 'banner', size: 50, bg: '#C8E6C9' }] },
  { t: 63.558, bg: 'teal', cam: [1.2, 1.25, 960, 640], ui: bigPhone((c, sx, sy, sw, sh, lt, T) => { appHeader(c, sx, sy, sw, 'Allow access', T); const rows = [['Calendar', 'calendar', -1], ['Bank', 'bank', -1], ['Messages', 'message', 1.0], ['Health', 'health', 2.2]]; rows.forEach(([l, ic, at], i) => toggleRow(c, sx + sw * 0.05, sy + sw * 0.3 + i * 140, sw * 0.9, l, ic, clamp((lt - at) / 0.25))); tapHand(c, sx + sw * 0.8, sy + sw * 0.3 + (lt < 2.2 ? 2 : 3) * 140 + 55, lt, lt < 2.2 ? 1.0 : 2.2); }, { w: 560, h: 900 }) },
  { t: 66.95, bg: 'burst', actors: [A({ p: 'cheer', x: 960, s: 0.52, mood: 'excited', hop: 2 })], text: [{ s: 'AND IT WORKED!', x: 960, y: 130, at: 0.1, size: 110 }] },
  { t: 68.07, bg: 'kitchen', cam: [1.0, 1.1, 960, 560], actors: [A({ p: 'eat', x: 760, s: 0.5, mood: 'happy' })],
    over: (ctx, e) => { table(ctx, 1220, GROUND, 400); icon(ctx, 'food', 1220, 700, 200); phone(ctx, 1500, 420, 200, 340, (c, sx, sy, sw, sh) => { appHeader(c, sx, sy, sw, 'Meals', e.T); ['Oats + fruit', 'Salmon bowl', 'Veggie pasta'].forEach((m, i) => { txt(c, '✓ ' + m, sx + 14, sy + sw * 0.35 + i * 60, { size: 24, font: 'Fredoka', align: 'left', color: '#2E7D32', sw: 0, shadow: false, scale: pop(e.lt, 0.3 + i * 0.4) }); }); }); },
    text: [{ s: 'WEEK 1', x: 300, y: 140, at: 0, style: 'banner', size: 70 }] },
  { t: 70.918, bg: 'green', actors: [A({ p: 'cheer', x: 760, s: 0.5, mood: 'excited' })], over: (ctx, e) => { icon(ctx, 'food', 1350, 450, 300, { scale: pop(e.lt, 0) }); for (let i = 0; i < 5; i++) sparkle(ctx, 1200 + i * 70, 300 + (i % 2) * 300, 1, e.T + i); }, text: [{ s: 'BEST DIET IN YEARS', x: 1300, y: 780, at: 0.3, size: 76 }] },
  { t: 73.19, bg: 'map', cam: [1.0, 1.15, 960, 540], ui: (ctx, e) => { ctx.save(); ctx.setLineDash([]); ctx.lineWidth = 22; ctx.strokeStyle = '#2A6FDB'; ctx.lineCap = 'round'; const pts = [[300, 860], [300, 560], [820, 540], [840, 300], [1500, 280]]; const k = easeInOut(e.lt / 2.2) * (pts.length - 1); ctx.beginPath(); ctx.moveTo(...pts[0]); for (let i = 1; i <= Math.floor(k); i++) ctx.lineTo(...pts[i]); const i0 = Math.min(pts.length - 2, Math.floor(k)), f = k - i0; const px = lerp(pts[i0][0], pts[i0 + 1][0], f), py = lerp(pts[i0][1], pts[i0 + 1][1], f); ctx.lineTo(px, py); ctx.stroke(); ctx.restore(); icon(ctx, 'home', 300, 880, 120); icon(ctx, 'briefcase', 1540, 260, 120); icon(ctx, 'car', px, py - 20, 90, { color: '#F2B223' }); compassLogo(ctx, 1700, 900, 70, e.T, { glow: true }); },
    text: [{ s: 'WEEK 2', x: 300, y: 140, at: 0, style: 'banner', size: 70 }] },
  { t: 76.134, bg: 'office', cam: [1.0, 1.04, 960, 540], actors: [A({ walk: [-200, 760, 0, 0.9], x: 760, s: 0.5, mood: 'happy', p: 'stand' })],
    over: (ctx, e) => { icon(ctx, 'clock', 1500, 250, 160, { t: 0 }); }, text: [{ s: '8:59 AM', x: 1500, y: 380, at: 0.3, style: 'banner', size: 50 }, { s: 'NEVER LATE', x: 960, y: 1000, at: 0.5, size: 80, color: '#FFD23F' }] },
  { t: 77.478, bg: 'blue', ui: (ctx, e) => { const fold = [['WORK', '#42A5F5', 520], ['BILLS', '#66BB6A', 960], ['LATER', '#FFA726', 1400]]; fold.forEach(([n, c, x]) => { rr(ctx, x - 160, 640, 320, 220, 20); fillStroke(ctx, c, 8); txt(ctx, n, x, 750, { size: 56 }); }); for (let i = 0; i < 9; i++) { const at = i * 0.15, k = easeInOut((e.lt - at) / 0.6); if (e.lt < at) continue; const tx = fold[i % 3][2]; icon(ctx, 'email', lerp(960, tx, k), lerp(200, 700, k), 110 * (1 - k * 0.5)); } }, text: [{ s: 'INBOX: SORTED', x: 960, y: 110, at: 0.2, size: 90 }] },
  { t: 79.302, bg: 'green', ui: (ctx, e) => { for (let i = 0; i < 3; i++) { icon(ctx, 'bill', 560 + i * 400, 520, 300, { rot: (i - 1) * 0.1 }); stamp(ctx, 'PAID', 560 + i * 400, 520, e.lt, 0.2 + i * 0.4, { size: 70, color: '#2E7D32' }); } }, text: [{ s: 'BILLS: ON TIME', x: 960, y: 140, at: 0.1, size: 90 }] },
  { t: 81.734, bg: 'pink', actors: [A({ p: 'stand', x: 600, s: 0.5, mood: [[0, 'shocked'], [1.2, 'happy']] })], over: (ctx, e) => { icon(ctx, 'tooth', 1300, 420, 260, { scale: pop(e.lt, 0) }); icon(ctx, 'calendar', 1500, 640, 160, { scale: pop(e.lt, 0.4) }); icon(ctx, 'check', 1580, 560, 80, { scale: pop(e.lt, 0.8) }); }, text: [{ s: 'DENTIST: BOOKED', x: 1300, y: 860, at: 0.3, style: 'banner', size: 56 }, { s: '(avoided 2 years)', x: 1300, y: 960, at: 0.9, size: 44, font: 'Fredoka', color: '#fff' }] },
  { t: 84.55, bg: 'park', bgo: { birds: true }, cam: [1.0, 1.08, 960, 560], actors: [A({ walk: [400, 1300, 0, 3.4], s: 0.48, mood: 'happy', hop: 2.2, walkSpeed: 1.4 })], text: [{ s: 'ALEX FELT... LIGHT', x: 960, y: 150, at: 1.8, size: 100, color: '#fff' }] },
  { t: 88.102, bg: 'teal', ui: bigPhone((c, sx, sy, sw, sh, lt, T) => { appHeader(c, sx, sy, sw, 'Compass', T); txt(c, 'Want me to handle\na little more?', sx + sw / 2, sy + sh * 0.38, { size: sw * 0.08, font: 'Fredoka', color: '#222', sw: 0, shadow: false }); const k = lt > 0.9; rr(c, sx + sw * 0.15, sy + sh * 0.62, sw * 0.7, sw * 0.18, sw * 0.09); fillStroke(c, k ? '#1E9E48' : '#34C759', 0); txt(c, 'YES', sx + sw / 2, sy + sh * 0.62 + sw * 0.09, { size: sw * 0.09, color: '#fff', sw: 0, shadow: false }); tapHand(c, sx + sw * 0.55, sy + sh * 0.62 + sw * 0.09, lt, 0.9); }) },
  // ===== HANDING OVER A CHOICE =====
  { t: 89.926, bg: 'studio', cam: [1.0, 1.12, 900, 500], actors: [A({ p: 'talk', x: 900, s: 0.52, mood: 'neutral' })], text: [{ s: "HERE'S THE THING", x: 960, y: 130, at: 0.3, style: 'banner', size: 64 }] },
  { t: 92.358, bg: 'park', bgo: { birds: true }, actors: [A({ p: 'arms_up', x: 960, s: 0.5, mood: 'excited', hop: 1.5 })], text: [{ s: '1st TIME', x: 400, y: 200, at: 0, style: 'banner', size: 70 }, { s: 'FREEDOM!', x: 960, y: 150, at: 0.9, size: 130, color: '#FFD23F' }] },
  { t: 95.046, bg: 'grey', actors: [A({ p: 'shrug', x: 960, s: 0.5, mood: 'neutral' })], text: [{ s: '10th TIME', x: 400, y: 200, at: 0, style: 'banner', size: 70 }, { s: 'NORMAL.', x: 960, y: 150, at: 0.7, size: 120, color: '#fff' }] },
  { t: 97.574, bg: 'street', bgo: { scroll: 220 }, actors: [A({ p: 'phone', walk: [960, 960, 0, 100], s: 0.48, mood: 'tired', look: [0.5, 0.6], y: 900 })], text: [{ s: '100th TIME', x: 400, y: 200, at: 0, style: 'banner', size: 70 }, { s: 'YOU STOP NOTICING', x: 960, y: 140, at: 1.5, size: 96 }],
    over: (ctx, e) => {} },
  { t: 102.214, bg: 'purple', ui: (ctx, e) => { for (let i = 0; i < 6; i++) { const k = clamp(e.lt * 6 - i); ctx.save(); ctx.translate(960, 520); ctx.rotate(-k * 1.4); ctx.globalAlpha = 1 - k * 0.9; icon(ctx, 'calendar', 0, 0, 420); ctx.restore(); } }, text: [{ s: 'SIX MONTHS IN', x: 960, y: 900, at: 0.1, size: 120, color: '#FFD23F' }] },
  { t: 103.398, bg: 'apartment', actors: [A({ p: 'stand', x: 960, s: 0.5, mood: 'neutral', look: [0, -0.5] })], over: (ctx, e) => { const items = [['shirt', 560, 0.3, 'CLOTHES'], ['dumbbell', 960, 1.4, 'WORKOUTS'], ['calendar', 1360, 2.4, 'WEEKENDS']]; items.forEach(([ic, x, at, lab]) => { circle(ctx, x, 230, 110 * pop(e.lt, at)); fillStroke(ctx, '#fff', 7); icon(ctx, ic, x, 230, 130, { scale: pop(e.lt, at) }); compassLogo(ctx, x + 80, 150, 32 * pop(e.lt, at + 0.2), e.T); txt(ctx, lab, x, 380, { size: 44, scale: pop(e.lt, at + 0.1) }); }); } },
  { t: 107.462, bg: 'blue', ui: bigPhone((c, sx, sy, sw, sh, lt, T) => { appHeader(c, sx, sy, sw, 'Friends to see', T); const fr = [['Maya', '92% 😊', '#FF8A65'], ['Leo', '81% 🙂', '#4FC3F7'], ['Priya', '64% 😐', '#AED581'], ['Ben', '23% 😕', '#CE93D8']]; fr.forEach(([n, s, col], i) => { const y = sy + sw * 0.32 + i * sw * 0.3; c.save(); c.globalAlpha = fadeIn(lt, 0.2 + i * 0.3); rr(c, sx + sw * 0.05, y, sw * 0.9, sw * 0.25, 20); fillStroke(c, '#fff', 4, '#DDD'); circle(c, sx + sw * 0.18, y + sw * 0.125, sw * 0.07); fillStroke(c, col, 4); txt(c, n, sx + sw * 0.3, y + sw * 0.125, { size: sw * 0.07, font: 'Fredoka', align: 'left', color: '#222', sw: 0, shadow: false }); txt(c, s, sx + sw * 0.9, y + sw * 0.125, { size: sw * 0.06, font: 'Fredoka', align: 'right', color: i < 2 ? '#2E7D32' : '#C62828', sw: 0, shadow: false }); c.restore(); }); }), text: [{ s: 'RANKED BY MOOD', x: 960, y: 1000, at: 2.2, style: 'banner', size: 56 }] },
  { t: 112.166, bg: 'apartment', cam: [1.0, 1.1, 900, 560], actors: [A({ p: 'present', x: 760, s: 0.5, mood: 'happy' })], over: (ctx, e) => { icon(ctx, 'key', 1300, 420, 200, { scale: pop(e.lt, 0.2), rot: Math.sin(e.T * 3) * 0.2 }); }, text: [{ s: 'NEW APARTMENT', x: 960, y: 130, at: 0.2, style: 'banner', size: 64 }] },
  { t: 113.926, bg: 'office', bgo: { board: 'WELCOME!' }, actors: [A({ p: 'reach', x: 760, s: 0.5, mood: 'happy' }), { c: 'worker', p: 'reach', x: 1180, s: 0.5, flip: true, mood: 'happy' }], over: (ctx, e) => {}, text: [{ s: 'NEW JOB', x: 960, y: 130, at: 0.1, style: 'banner', size: 64 }, { s: 'HIRED!', x: 960, y: 280, at: 1.9, size: 110, color: '#43C463' }] },
  { t: 117.094, bg: 'pink', ui: bigPhone((c, sx, sy, sw, sh, lt, T) => { appHeader(c, sx, sy, sw, 'Match found', T, { c1: '#FF4D6D', c2: '#FF8FA3' }); rr(c, sx + sw * 0.1, sy + sw * 0.32, sw * 0.8, sw * 0.9, 30); fillStroke(c, '#FFE4EC', 0); const { drawHead } = require('./character'); c.save(); c.translate(sx + sw / 2, sy + sw * 0.78); c.scale(0.55, 0.55); drawHead(c, { st: require('./character').STYLES.sam, mood: 'happy', mouth: 'X', blink: 0, look: [0, 0], t: T }); c.restore(); txt(c, 'Sam', sx + sw / 2, sy + sw * 1.32, { size: sw * 0.1, font: 'Fredoka', color: '#222', sw: 0, shadow: false }); icon(c, 'heart', sx + sw / 2, sy + sh * 0.84, sw * 0.3, { scale: pop(lt, 0.5) * (1 + 0.08 * Math.sin(T * 9)) }); }, { slide: true }) },
  { t: 118.886, bg: 'burst', bgo: { c1: '#FFC1D3', c2: '#FF8FA3' }, ui: (ctx, e) => { const v = Math.round(91 * easeOut(e.lt / 1.2)); txt(ctx, v + '%', 960, 470, { size: 300, color: '#fff', stroke: '#C2185B' }); txt(ctx, 'MATCH', 960, 720, { size: 130, color: '#FFD23F', scale: pop(e.lt, 0.6) }); icon(ctx, 'heart', 520, 300, 160, { scale: pop(e.lt, 0.3) }); icon(ctx, 'heart', 1420, 330, 120, { scale: pop(e.lt, 0.5) }); } },
  { t: 121.638, bg: 'cafe', cam: [1.0, 1.08, 960, 560], speak: 'none', actors: [A({ p: 'sitTalk', x: 700, y: GROUND - 20, s: 0.5, mood: 'happy', speak: false }), { c: 'sam', p: [[0, 'sitTalk'], [1.2, 'laugh']], x: 1220, y: GROUND - 20, s: 0.5, flip: true, mood: 'happy', mouth: 'D' }], over: (ctx, e) => { table(ctx, 960, GROUND, 360, '#6D4C41', 260); icon(ctx, 'coffee', 900, 650, 60); icon(ctx, 'coffee', 1020, 650, 60); icon(ctx, 'clock', 1700, 260, 120, { t: 0 }); }, text: [{ s: 'KIND', x: 1250, y: 170, at: 0.4, style: 'banner', size: 50, rot: -0.06 }, { s: 'FUNNY', x: 1250, y: 260, at: 1.0, style: 'banner', size: 50, bg: '#FFC1D3', rot: 0.04 }, { s: 'ALWAYS ON TIME', x: 1250, y: 350, at: 1.8, style: 'banner', size: 50, bg: '#B3E5FC', rot: -0.03 }] },
  { t: 124.55, bg: 'pink', actors: [A({ p: 'hug', x: 960, s: 0.52, mood: 'happy' })], over: (ctx, e) => { for (let i = 0; i < 6; i++) { const y = 700 - ((e.lt * 150 + i * 90) % 600); icon(ctx, 'heart', 600 + i * 150, y, 60 + (i % 3) * 20); } } },
  { t: 126.15, bg: 'studio', under: (ctx, e) => { frame(ctx, 560, 160, 800, 620, (x, y, w, h) => { ctx.fillStyle = '#B3E5FC'; ctx.fillRect(x, y, w, h); ctx.fillStyle = '#AED581'; ctx.fillRect(x, y + h * 0.7, w, h * 0.3); }, '#D4AF37'); }, actors: [A({ p: 'arms_up', x: 960, y: 760, s: 0.32, mood: 'happy', speak: false, noShadow: true })], over: (ctx, e) => { for (let i = 0; i < 6; i++) sparkle(ctx, 600 + i * 150, 200 + (i % 2) * 500, 1.3, e.T + i); }, text: [{ s: 'PERFECT', x: 960, y: 900, at: 0.3, size: 140, color: '#FFD23F' }] },
  // ===== JO =====
  { t: 127.814, bg: 'living', actors: [{ c: 'jo', p: 'armsCross', x: 1100, s: 0.5, mood: 'thinking', look: [-0.5, 0] }], text: [{ s: 'JO', x: 1450, y: 300, at: 0.2, size: 120, color: '#3FA27A' }, { s: 'HIS SISTER', x: 1450, y: 410, at: 0.5, style: 'banner', size: 50 }, { s: '...NOT SO SURE', x: 1450, y: 520, at: 1.0, size: 60 }] },
  { t: 130.118, bg: 'dining', speak: 'jo', cam: [1.0, 1.12, 1250, 520], actors: [{ c: 'jo', p: 'sitTalk', x: 1300, y: GROUND - 40, s: 0.5, flip: true, mood: 'neutral', look: [-0.6, 0] }], over: (ctx, e) => { BG.diningTable(ctx, e.T); }, ui: (ctx, e) => { speech(ctx, 640, 230, 820, 190, 1040, 330, { text: 'When was the last time\nyou decided something?', size: 50, scale: pop(e.lt, 0.1) }); } },
  { t: 132.614, bg: 'dining', speak: 'none', actors: [A({ p: 'sitEat', x: 620, y: GROUND - 40, s: 0.5, mood: 'happy', look: [0.6, 0] }), { c: 'jo', p: 'sitTalk', x: 1300, y: GROUND - 40, s: 0.5, flip: true, mood: 'neutral', look: [-0.6, 0] }], over: (ctx, e) => { BG.diningTable(ctx, e.T); }, text: [{ s: 'OVER DINNER', x: 960, y: 120, at: 0.1, style: 'banner', size: 56 }] },
  { t: 134.15, bg: 'dining', speak: 'none', cam: [1.1, 1.18, 620, 480], actors: [A({ p: 'laugh', x: 620, y: GROUND - 40, s: 0.5, mood: 'excited', mouth: ['D', 'C'][0] }), { c: 'jo', p: 'sitTalk', x: 1300, y: GROUND - 40, s: 0.5, flip: true, mood: 'neutral' }], over: (ctx, e) => { BG.diningTable(ctx, e.T); txt(ctx, 'HA HA', 820, 260, { size: 70, color: '#FFD23F', rot: 0.15, scale: pop(e.lt, 0.1) }); } },
  { t: 135.334, bg: 'dining', cam: [1.15, 1.25, 640, 470], actors: [A({ p: 'phoneUp', x: 640, y: GROUND - 20, s: 0.5, mood: 'smug', look: [0.6, -0.2] })], over: (ctx, e) => { BG.diningTable(ctx, e.T); }, ui: (ctx, e) => { speech(ctx, 1280, 260, 760, 170, 980, 400, { text: '"I decide to let\nCompass decide."', size: 50, scale: pop(e.lt, 0.1) }); } },
  { t: 138.502, bg: 'dining', speak: 'none', cam: [1.3, 1.36, 1300, 420], actors: [{ c: 'jo', p: 'sitTalk', x: 1300, y: GROUND - 40, s: 0.5, flip: true, mood: 'neutral', look: [-0.7, 0] }], over: (ctx, e) => { BG.diningTable(ctx, e.T); }, text: [{ s: "JO DIDN'T LAUGH.", x: 960, y: 960, at: 0.1, size: 80 }] },
  { t: 139.718, bg: 'dining', speak: 'jo', cam: [1.1, 1.15, 1250, 500], actors: [{ c: 'jo', p: 'sitTalk', x: 1300, y: GROUND - 40, s: 0.5, flip: true, mood: 'sad', look: [-0.6, 0] }], over: (ctx, e) => { BG.diningTable(ctx, e.T); }, ui: (ctx, e) => { thought(ctx, 600, 330, 640, 420, 1050, 420, { scale: pop(e.lt, 0) }); ctx.save(); ctx.beginPath(); ctx.ellipse(600, 330, 230, 140, 0, 0, Math.PI * 2); ctx.clip(); ctx.translate(600 - 960 * 0.3, 330 - 540 * 0.3); ctx.scale(0.3, 0.3); BG.map(ctx, e.T); ctx.restore(); icon(ctx, 'heart', 600, 330, 80, { scale: pop(e.lt, 0.5) }); }, text: [{ s: 'BY HEART', x: 600, y: 600, at: 0.8, style: 'banner', size: 50 }] },
  { t: 142.022, bg: 'dining', speak: 'jo', cam: [1.0, 1.08, 960, 520], actors: [A({ p: 'sitPhone', x: 620, y: GROUND - 40, s: 0.5, mood: 'neutral', look: [0.6, 0], speak: false }), { c: 'jo', p: 'sitTalk', x: 1300, y: GROUND - 40, s: 0.5, flip: true, mood: 'angry', look: [-0.7, 0] }], over: (ctx, e) => { BG.diningTable(ctx, e.T); }, ui: (ctx, e) => { speech(ctx, 1300, 180, 900, 170, 1300, 330, { text: "Now you can't walk to my\nhouse without your phone.", size: 46, scale: pop(e.lt, 0.1) }); } },
  { t: 144.838, bg: 'dining', cam: [1.25, 1.3, 640, 470], actors: [A({ p: 'stop', x: 640, y: GROUND - 20, s: 0.5, mood: 'angry', look: [0.6, 0] })], over: (ctx, e) => { BG.diningTable(ctx, e.T); } },
  { t: 146.95, bg: 'dark', cam: [1.2, 1.4, 960, 420], actors: [A({ p: 'stop', x: 960, s: 0.5, mood: 'worried', still: true })], text: [{ s: '...', x: 1300, y: 300, at: 0.2, size: 140 }] },
  { t: 148.23, bg: 'street', bgo: { signs: true }, cam: [1.0, 1.1, 960, 560], actors: [A({ p: [[0, 'pointL'], [1.0, 'point'], [2.0, 'headHold']], x: 900, s: 0.48, mood: 'worried', look: [[0, [-0.8, -0.2]], [1.0, [0.8, -0.2]]] })], over: (ctx, e) => { for (let i = 0; i < 3; i++) txt(ctx, '?', 700 + i * 200, 250 + Math.sin(e.T * 3 + i) * 20, { size: 110, color: '#FF5252', scale: pop(e.lt, 0.3 + i * 0.3) }); }, text: [{ s: "WHICH WAY TO JO'S?", x: 960, y: 980, at: 0.6, style: 'banner', size: 56 }] },
];

module.exports = { shots, helpers: { chatScreen, bigPhone, A, scanLine, compassEye, checklist, stamp, decisionCards } };
