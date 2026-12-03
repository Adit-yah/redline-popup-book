import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';

const require = createRequire(import.meta.url);
const pwDir = process.env.PW_MODULE || (fs.existsSync('/tmp/pw/node_modules/playwright') ? '/tmp/pw/node_modules/playwright' : 'playwright');
const { chromium } = require(pwDir);

const URL = process.env.PREVIEW_URL || 'http://127.0.0.1:4173/';
const OUT_DIR = path.resolve('video-output');
fs.mkdirSync(OUT_DIR, { recursive: true });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function waitTurn(page, timeoutMs = 15000) {
  await page.waitForFunction(() => window.__book && !window.__book.book.busy, null, { timeout: timeoutMs });
  await sleep(700);
}

async function orbit(page, dx, dy, steps = 24) {
  const cx = 640;
  const cy = 360;
  await page.mouse.move(cx, cy);
  await page.mouse.down();
  for (let i = 1; i <= steps; i++) {
    await page.mouse.move(cx + (dx * i) / steps, cy + (dy * i) / steps);
    await sleep(25);
  }
  await page.mouse.up();
}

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
  recordVideo: { dir: OUT_DIR, size: { width: 1280, height: 720 } },
});

const page = await context.newPage();
await page.goto(URL, { waitUntil: 'networkidle' });
await page.waitForFunction(() => window.__book?.ready === true, null, { timeout: 30000 });

// Hold briefly on the front cover
await sleep(1400);

// Turn to Spread 1: Benz Patent-Motorwagen
await page.click('#next');
await waitTurn(page);
await orbit(page, -140, 20, 20);
await orbit(page, 140, -20, 20);
await sleep(800);

// Turn to Spread 2: Ford Model T
await page.click('#next');
await waitTurn(page);
await sleep(1000);

// Highlight a few iconic spreads via the jump selector
for (const spreadValue of ['2', '7', '15', '22', '23']) {
  await page.selectOption('#jump', spreadValue);
  await waitTurn(page);
  await sleep(900);
}

// Gentle final orbit on McLaren MP4/4
await orbit(page, 130, 15, 20);
await sleep(1000);

const video = page.video();
await context.close();
const rawPath = await video.path();
const destPath = path.join(OUT_DIR, 'redline-popup-book.webm');
if (rawPath !== destPath) fs.renameSync(rawPath, destPath);
await browser.close();
console.log('Recorded video:', destPath);
