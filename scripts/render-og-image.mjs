// Renders public/assets/og-image-home-v2.png, the 2400×1254 Open Graph card (1200×627 at 2x) for the homepage.
// Usage: node scripts/render-og-image.mjs  (needs @playwright/test and a local Edge or Chromium)
import { chromium } from '@playwright/test';
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const root = resolve(import.meta.dirname, '..');
const font = pathToFileURL(join(root, 'node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2')).href;
const out = join(root, 'public/assets/og-image-home-v2.png');
// Laid out at 1200×627 CSS pixels and captured at 2x: 2400×1254.
const W = 1200, H = 627, SCALE = 2;

const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face { font-family: 'Inter'; src: url('${font}') format('woff2'); font-weight: 100 900; }
* { margin: 0; box-sizing: border-box; }
html, body { width: ${W}px; height: ${H}px; background: #fff; overflow: hidden; }
body { position: relative; font-family: 'Inter', sans-serif; color: #1d1d1f; -webkit-font-smoothing: antialiased; }
.monogram { position: absolute; top: 48px; left: 72px; font-size: 48px; font-weight: 600; letter-spacing: -0.06em; line-height: 1; }
.monogram span { color: #1F6B47; }
.copy { position: absolute; inset: 0 72px; display: flex; flex-direction: column; justify-content: center; }
h1 { font-size: 140px; font-weight: 600; letter-spacing: -0.035em; line-height: 1; white-space: nowrap; }
p.role { margin-top: 28px; font-size: 64px; font-weight: 400; letter-spacing: -0.02em; line-height: 1.12; color: #3A3A3C; }
.url { position: absolute; left: 72px; bottom: 42px; font-size: 44px; font-weight: 500; letter-spacing: -0.01em; line-height: 1; color: #3A3A3C; }
.bar { position: absolute; left: 0; right: 0; bottom: 0; height: 8px; background: #1F6B47; }
</style></head><body>
<div class="monogram">ys<span>.</span></div>
<div class="copy">
  <h1>Youssef Saoud</h1>
  <p class="role">Java Full Stack Developer<br>Spring Boot, Angular</p>
</div>
<div class="url">youssefsaoud.pages.dev</div>
<div class="bar"></div>
</body></html>`;

const dir = mkdtempSync(join(tmpdir(), 'og-'));
const file = join(dir, 'og.html');
writeFileSync(file, html);
const browser = await chromium.launch({ channel: process.env.PW_CHANNEL ?? 'msedge' });
try {
  const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: SCALE });
  await page.goto(pathToFileURL(file).href);
  await page.evaluate(() => document.fonts.ready);
  const ok = await page.evaluate(() => document.fonts.check("600 140px 'Inter'") && [...document.fonts].some((f) => f.status === 'loaded'));
  if (!ok) throw new Error('Inter did not load');
  const overflow = await page.evaluate(() => [...document.querySelectorAll('h1, p, .url')].some((el) => el.scrollWidth > el.clientWidth || el.getBoundingClientRect().right > innerWidth - 72));
  if (overflow) throw new Error('Text overflows the card');
  await page.screenshot({ path: out, clip: { x: 0, y: 0, width: W, height: H } });
  console.log('wrote', out);
} finally {
  await browser.close();
  rmSync(dir, { recursive: true, force: true });
}
