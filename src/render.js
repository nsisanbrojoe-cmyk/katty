// Renderer: node src/render.js preview <t1,t2,...> <outdir>
//           node src/render.js video <startFrame> <endFrame> <out.mp4>
'use strict';
const path = require('path');
const fs = require('fs');
const { spawn } = require('child_process');
const { createCanvas, GlobalFonts } = require('@napi-rs/canvas');

const NM = path.join(__dirname, '..', 'node_modules', '@fontsource');
GlobalFonts.registerFromPath(path.join(NM, 'fredoka/files/fredoka-latin-600-normal.woff2'), 'Fredoka');
GlobalFonts.registerFromPath(path.join(NM, 'luckiest-guy/files/luckiest-guy-latin-400-normal.woff2'), 'Lucky');
GlobalFonts.registerFromPath(path.join(NM, 'patrick-hand/files/patrick-hand-latin-400-normal.woff2'), 'Patrick');

const { Engine } = require('./engine');
const shots = [].concat(require('./shots1').shots, require('./shots2').shots);
const FPS = 30, TOTAL = 427.2 + 1.3;
const engine = new Engine(shots, TOTAL);

const mode = process.argv[2];
const canvas = createCanvas(1920, 1080);
const ctx = canvas.getContext('2d');

if (mode === 'preview') {
  const times = process.argv[3].split(',').map(Number);
  const out = process.argv[4];
  fs.mkdirSync(out, { recursive: true });
  for (const t of times) {
    engine.render(ctx, t);
    const small = createCanvas(960, 540); small.getContext('2d').drawImage(canvas, 0, 0, 960, 540);
    fs.writeFileSync(path.join(out, `f_${t.toFixed(2)}.png`), small.toBuffer('image/png'));
  }
} else if (mode === 'sheet') {
  // contact sheet: node render.js sheet t0 t1 step out.png
  const t0 = +process.argv[3], t1 = +process.argv[4], step = +process.argv[5];
  const times = []; for (let t = t0; t < t1; t += step) times.push(t);
  const cols = 4, tw = 480, th = 270, rows = Math.ceil(times.length / cols);
  const sheet = createCanvas(cols * tw, rows * th), sc = sheet.getContext('2d');
  sc.font = '22px Fredoka';
  times.forEach((t, i) => { engine.render(ctx, t); sc.drawImage(canvas, (i % cols) * tw, Math.floor(i / cols) * th, tw, th); sc.fillStyle = '#000'; sc.fillRect((i % cols) * tw, Math.floor(i / cols) * th, 80, 28); sc.fillStyle = '#ff0'; sc.fillText(t.toFixed(1), (i % cols) * tw + 6, Math.floor(i / cols) * th + 22); });
  fs.writeFileSync(process.argv[6], sheet.toBuffer('image/png'));
} else if (mode === 'video') {
  const f0 = +process.argv[3], f1 = Math.min(+process.argv[4], Math.ceil(TOTAL * FPS)), out = process.argv[5];
  const ff = spawn('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', '1920x1080', '-r', String(FPS), '-i', '-',
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p', out], { stdio: ['pipe', 'inherit', 'inherit'] });
  let f = f0;
  const t0 = Date.now();
  function next() {
    while (f < f1) {
      engine.render(ctx, f / FPS);
      const buf = ctx.getImageData(0, 0, 1920, 1080).data;
      f++;
      if (f % 300 === 0) console.error(`[${out}] ${f - f0}/${f1 - f0} ${((Date.now() - t0) / 1000).toFixed(0)}s`);
      if (!ff.stdin.write(Buffer.from(buf.buffer, buf.byteOffset, buf.byteLength))) { ff.stdin.once('drain', next); return; }
    }
    ff.stdin.end();
  }
  ff.on('close', (c) => { console.error(`[${out}] done code ${c}`); process.exit(c); });
  next();
}
