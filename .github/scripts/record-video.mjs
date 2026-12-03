import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';

const require = createRequire(import.meta.url);
const pwDir = process.env.PW_MODULE || (fs.existsSync('/tmp/pw/node_modules/playwright') ? '/tmp/pw/node_modules/playwright' : 'playwright');
const { chromium } = require(pwDir);

const URL = process.env.PREVIEW_URL || 'http://127.0.0.1:4173/';
const FRAMES_DIR = path.resolve('video-output/frames');
fs.mkdirSync(FRAMES_DIR, { recursive: true });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const FPS = 24;
const DT = 1 / FPS;

const browser = await chromium.launch({
  headless: true,
  args: [
    '--use-gl=angle',
    '--use-angle=swiftshader',
    '--enable-webgl',
    '--ignore-gpu-blocklist',
  ],
});

const context = await browser.newContext({
  viewport: { width: 1280, height: 720 },
  deviceScaleFactor: 1,
});

const page = await context.newPage();
await page.goto(URL, { waitUntil: 'networkidle' });
await page.waitForFunction(() => window.__book?.ready === true, null, { timeout: 60000 });
await sleep(800); // wait for #loading fade-out

await page.evaluate(() => {
  window.__book.hold = true;
  window.__book.pause(true);
});

let frameIndex = 0;
async function capture(count) {
  for (let i = 0; i < count; i++) {
    await page.evaluate((dt) => window.__book.frame(dt, true), DT);
    const file = path.join(FRAMES_DIR, `frame-${String(++frameIndex).padStart(4, '0')}.jpg`);
    await page.screenshot({ path: file, type: 'jpeg', quality: 92 });
  }
}

async function turnTo(goal, frames = 44) {
  await page.evaluate((v) => {
    const s = document.getElementById('jump');
    s.value = String(v);
    s.dispatchEvent(new Event('change'));
  }, goal);
  await capture(frames);
}

async function orbit(dx, dy, frames = 28) {
  const cx = 640;
  const cy = 360;
  await page.mouse.move(cx, cy);
  await page.mouse.down();
  for (let i = 1; i <= frames; i++) {
    await page.mouse.move(cx + (dx * i) / frames, cy + (dy * i) / frames);
    await capture(1);
  }
  await page.mouse.up();
}

// 1. Cover
await capture(24);

// 2. Spread 1: Benz Patent-Motorwagen + orbit
await turnTo(0, 48);
await orbit(-130, 18, 22);
await orbit(130, -18, 22);
await capture(10);

// 3. Spread 2: Ford Model T
await turnTo(1, 48);
await capture(14);

// 4. Highlight iconic spreads across eras
await turnTo(2, 40);   // 3 · Bugatti Type 35
await capture(10);
await turnTo(7, 40);   // 8 · Mercedes-Benz 300 SL
await capture(10);
await turnTo(15, 40);  // 16 · Lamborghini Miura
await capture(10);
await turnTo(22, 40);  // 23 · DeLorean DMC-12
await capture(10);
await turnTo(23, 40);  // 24 · McLaren MP4/4
await orbit(120, 14, 24);
await capture(14);

await context.close();
await browser.close();
console.log(`Captured ${frameIndex} frames to ${FRAMES_DIR}`);
