// Composite thumbnail: user's reference art with the woman replaced by Alex and short text.
const path = require('path'); const fs = require('fs');
const { createCanvas, loadImage, GlobalFonts } = require('@napi-rs/canvas');
const NM = path.join(__dirname, '..', 'node_modules', '@fontsource');
GlobalFonts.registerFromPath(path.join(NM, 'luckiest-guy/files/luckiest-guy-latin-400-normal.woff2'), 'Lucky');
const { drawCharacter } = require('../src/character');
const L = require('../src/lib');
(async () => {
  const img = await loadImage(path.join(__dirname, '..', 'assets/thumb_reference.webp'));
  const W = 1920, H = Math.round(1920 * img.height / img.width); // 1080
  const c = createCanvas(W, H), x = c.getContext('2d');
  x.drawImage(img, 0, 0, W, H);
  const sx = W / img.width;
  // --- remove the woman (left) with a feathered dark-blue backdrop
  let g = x.createLinearGradient(0, 0, 820 * sx, 0);
  g.addColorStop(0, 'rgba(8,16,38,1)'); g.addColorStop(0.86, 'rgba(10,22,52,1)'); g.addColorStop(1, 'rgba(10,22,52,0)');
  x.fillStyle = g; x.fillRect(0, 0, 820 * sx, H);
  // faint city silhouettes + blue haze so it matches the scene
  x.fillStyle = 'rgba(30,60,120,0.35)';
  for (let i = 0; i < 7; i++) { const bw = 70 + L.rand(i) * 60, bh = 250 + L.rand(i + 3) * 380; x.fillRect(i * 110 - 20, H - bh, bw, bh); }
  x.fillStyle = 'rgba(120,180,255,0.18)';
  for (let i = 0; i < 40; i++) x.fillRect(L.rand(i + 9) * 700, H - L.rand(i + 20) * 500, 8, 12);
  const glow = x.createRadialGradient(420, 560, 50, 420, 560, 520); glow.addColorStop(0, 'rgba(60,150,255,0.45)'); glow.addColorStop(1, 'rgba(60,150,255,0)');
  x.fillStyle = glow; x.fillRect(0, 0, 1000, H);
  // --- remove old text (right) with a feathered dark panel
  g = x.createLinearGradient(1330, 0, 1420, 0);
  g.addColorStop(0, 'rgba(6,12,30,0)'); g.addColorStop(1, 'rgba(6,12,30,1)');
  x.fillStyle = g; x.fillRect(1330, 0, W - 1330, H);
  const rg = x.createRadialGradient(1400, 960, 40, 1400, 960, 260); rg.addColorStop(0, 'rgba(6,12,30,1)'); rg.addColorStop(0.6, 'rgba(6,12,30,1)'); rg.addColorStop(1, 'rgba(6,12,30,0)');
  x.fillStyle = rg; x.fillRect(1100, 680, 600, 400);
  const pg = x.createRadialGradient(1640, 540, 50, 1640, 540, 420); pg.addColorStop(0, 'rgba(255,60,60,0.22)'); pg.addColorStop(1, 'rgba(255,60,60,0)');
  x.fillStyle = pg; x.fillRect(1300, 0, 620, H);
  // --- Alex, worried, hand on cheek, blue rim light
  const ik = (sx, sy, tx, ty, flip) => { const l1 = 225, l2 = 215, dx = tx - sx, dy = ty - sy, d = Math.min(l1 + l2 - 1, Math.hypot(dx, dy)); const base = Math.atan2(dx, dy) * 180 / Math.PI; const al = Math.acos((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d)) * 180 / Math.PI; const be = Math.acos((l1 * l1 + l2 * l2 - d * d) / (2 * l1 * l2)) * 180 / Math.PI; return flip ? [base - al, 180 - be] : [base + al, -(180 - be)]; };
  const pose = { aL: ik(-118, -320, -165, -500, false), aR: ik(118, -320, 165, -500, true), lL: [-7, 0], lR: [7, 0], hL: 'palm', hR: 'palm' };
  const opts = { style: 'alex', pose, x: 430, y: 1580, scale: 1.08, mood: 'shocked', mouth: 'E', look: [0.7, -0.4], t: 2, noShadow: true };
  x.save(); x.shadowColor = 'rgba(80,180,255,1)'; x.shadowBlur = 60; drawCharacter(x, opts); x.restore();
  drawCharacter(x, opts);
  // --- text
  L.txt(x, 'AI', 1665, 340, { size: 400, color: '#FFE21F', sw: 34, rot: -0.03 });
  x.save(); x.translate(1665, 690); x.rotate(-0.04);
  x.fillStyle = '#E3141B'; x.beginPath(); x.moveTo(-265, -85); x.lineTo(265, -98); x.lineTo(255, 85); x.lineTo(-272, 95); x.closePath(); x.fill();
  x.restore();
  L.txt(x, 'CONTROLS?', 1665, 690, { size: 100, color: '#fff', sw: 18, rot: -0.04 });
  x.save(); x.strokeStyle = '#FFE21F'; x.lineWidth = 14; x.lineCap = 'round'; x.beginPath(); x.moveTo(1430, 830); x.quadraticCurveTo(1660, 805, 1890, 818); x.stroke(); x.restore();
  fs.writeFileSync(process.argv[2], c.toBuffer('image/png'));
})();
