import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { writeFileSync } from 'node:fs';
const FFMPEG = process.env.FFMPEG || 'ffmpeg';
const FPS = 30, SECONDS = 20, N = FPS * SECONDS;
const ff = spawn(FFMPEG, ['-y', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'png', '-i', '-', '-c:v', 'libx264', '-preset', 'slow', '-crf', '24', '-pix_fmt', 'yuv420p', '-profile:v', 'high', '-movflags', '+faststart', '-an', '../bg-video.mp4'], { stdio: ['pipe', 'ignore', 'pipe'] });
let err = ''; ff.stderr.on('data', (d) => { err += d; });
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
await p.goto('file://' + process.cwd() + '/globe.html');
for (let i = 0; i < N; i++) {
  const d = await p.evaluate((t) => window.frame(t), i / N);
  const buf = Buffer.from(d.split(',')[1], 'base64');
  if (i === 0) writeFileSync('poster.png', buf);
  if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r));
  if (i % 100 === 0) console.log('frame', i);
}
ff.stdin.end();
await new Promise((r) => ff.on('close', r));
await b.close();
console.log(err.split('\n').filter((l) => /video:|kb\/s:|error/i.test(l)).join('\n'));
