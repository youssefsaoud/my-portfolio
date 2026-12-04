// Renders public/assets/og-image-home.png, the 1200×627 Open Graph card for the homepage.
// Usage: node scripts/render-og-image.mjs  (needs @playwright/test and a local Edge or Chromium)
import { chromium } from '@playwright/test';
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const root = resolve(import.meta.dirname, '..');
const font = pathToFileURL(join(root, 'node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2')).href;
const out = join(root, 'public/assets/og-image-home.png');
const W = 1200, H = 627;

const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face { font-family: 'Inter'; src: url('${font}') format('woff2'); font-weight: 100 900; }
* { margin: 0; box-sizing: border-box; }
html, body { width: ${W}px; height: ${H}px; background: #fff; overflow: hidden; }
body { position: relative; font-family: 'Inter', sans-serif; color: #1d1d1f; -webkit-font-smoothing: antialiased; }
.card { position: absolute; inset: 0; padding: 72px 88px 64px; display: flex; flex-direction: column; }
.monogram { font-size: 44px; font-weight: 600; letter-spacing: -0.06em; line-height: 1; }
.monogram span { color: #1F6B47; }
.copy { margin-top: auto; }
h1 { font-size: 104px; font-weight: 600; letter-spacing: -0.03em; line-height: 1.05; }
p.role { margin-top: 24px; font-size: 36px; font-weight: 400; letter-spacing: -0.01em; color: #6E6E73; }
.foot { margin-top: auto; display: flex; align-items: center; gap: 16px; font-size: 22px; font-weight: 500; color: #6E6E73; }
.bar { position: absolute; left: 0; right: 0; bottom: 0; height: 6px; background: #1F6B47; }
</style></head><body>
<div class="card">
  <div class="monogram">ys<span>.</span></div>
  <div class="copy">
    <h1>Youssef Saoud</h1>
    <p class="role">Java Full Stack Developer · Spring Boot, Angular</p>
  </div>
  <div class="foot">youssefsaoud.pages.dev</div>
</div>
<div class="bar"></div>
</body></html>`;

const dir = mkdtempSync(join(tmpdir(), 'og-'));
const file = join(dir, 'og.html');
writeFileSync(file, html);
const browser = await chromium.launch({ channel: process.env.PW_CHANNEL ?? 'msedge' });
try {
  const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  await page.goto(pathToFileURL(file).href);
  await page.evaluate(() => document.fonts.ready);
  const ok = await page.evaluate(() => document.fonts.check("600 104px 'Inter'") && [...document.fonts].some((f) => f.status === 'loaded'));
  if (!ok) throw new Error('Inter did not load');
  await page.screenshot({ path: out, clip: { x: 0, y: 0, width: W, height: H } });
  console.log('wrote', out);
} finally {
  await browser.close();
  rmSync(dir, { recursive: true, force: true });
}
