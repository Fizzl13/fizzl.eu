// Makes ../globe-poster.webp from ../globe.js itself, so the still and the moving globe are the same.
//   npm i playwright && node video/poster.mjs        (needs ffmpeg on the PATH, or FFMPEG=/path/to/ffmpeg)
import { readFileSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const here = (p) => fileURLToPath(new URL(p, import.meta.url));
const T = 14; // seconds into the turn: Europe and Africa in view, a few payments on their way
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
await page.setContent('<!doctype html><style>html,body{margin:0;background:#020708}.hero{position:relative;width:1920px;height:1080px}canvas{position:absolute;inset:0;width:100%;height:100%}</style><div class="hero"></div>');
await page.evaluate((t) => { window.GLOBE_POSTER = (draw) => { draw(t); window.done = true; }; }, T);
await page.addScriptTag({ content: readFileSync(here('../vendor/three.min.js'), 'utf8') }); // this page has no address to load it from
await page.addScriptTag({ content: readFileSync(here('../globe.js'), 'utf8') });
await page.waitForFunction('window.done', null, { timeout: 60000 });
await page.screenshot({ path: here('poster.png') });
await browser.close();
execFileSync(process.env.FFMPEG || 'ffmpeg', ['-y', '-loglevel', 'error', '-i', here('poster.png'), '-c:v', 'libwebp', '-quality', '65', '-compression_level', '6', '-preset', 'picture', here('../globe-poster.webp')]);
rmSync(here('poster.png'));
