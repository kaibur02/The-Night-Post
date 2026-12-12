// Records real gameplay of the portable build in Chromium: the opening, then a walk along the pier.
// docs/screenshots/gameplay.gif was cut from this recording.
//
//   npm run build
//   node tools/record-demo.mjs "$PWD/The Night Post.html" /tmp/night-post-recording
//
// Set CHROMIUM to your Chromium or Chrome binary if it is not /usr/bin/chromium.
import { chromium } from 'playwright-core';
import fs from 'node:fs';

const [file, out, gpu] = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });
const args = ['--autoplay-policy=no-user-gesture-required'];
if (gpu) args.push('--enable-gpu', '--ignore-gpu-blocklist', '--use-angle=vulkan', '--enable-features=Vulkan');
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || '/usr/bin/chromium', args });
const context = await browser.newContext({ viewport: { width: 1280, height: 720 }, recordVideo: { dir: out, size: { width: 1280, height: 720 } } });
const page = await context.newPage();
const sleep = (ms) => page.waitForTimeout(ms);
const t0 = Date.now();
const mark = (m) => console.log(((Date.now() - t0) / 1000).toFixed(1), m);

await page.goto('file://' + file);
await sleep(4000); mark('title');
await page.keyboard.press('Enter');
await sleep(800);
await page.click('button[data-id="begin"]').catch(() => mark('no begin button'));
mark('begin');
// Advance the opening a line at a time.
for (let i = 0; i < 40; i++) { await sleep(1300); await page.keyboard.press('Space'); }
mark('opening done');
// Walk: hold W, look around with the mouse.
await page.mouse.move(640, 360);
await page.keyboard.down('KeyW');
for (let i = 0; i < 60; i++) { await page.mouse.move(640 + Math.sin(i / 10) * 120, 360); await sleep(150); }
await page.keyboard.up('KeyW');
mark('walked');
await sleep(1500);
await context.close();
await browser.close();
