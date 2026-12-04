// Renders the Orqestra, E-Commerce and Dev Job Radar diagram screens to public/assets as PNG and WebP:
// 600x345 CSS px (the tile frame's 1425:820 window), rendered natively at 900, 1800 and 2760px wide.
// Palette pixel-sampled from the Orqestra screenshots. Layout coordinates are in a 1425-wide design
// space and scaled to fill ~90% of the output width.
// Usage (Node 24): node scripts/render-diagrams.mjs [outDir]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = process.argv[2] ?? path.join(root, 'public/assets');
const font = fs.readFileSync(path.join(root, 'node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2')).toString('base64');

const C = {
  bg: '#0E0F13',
  card: '#181A1E',
  cardTop: '#1E2024',
  text: '#FFFFFF',
  muted: '#999B9F',
  soft: 'rgba(255,255,255,.65)',
  blue: '#4B9BFD',
  green: '#46C98B',
  red: '#FF7286',
};

// Lucide-style line icons, 24x24 viewBox
const ICONS = {
  user: '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
  cart: '<circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/>',
  lock: '<rect width="18" height="11" x="3" y="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  database: '<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14a9 3 0 0 0 18 0V5"/><path d="M3 12a9 3 0 0 0 18 0"/>',
  globe: '<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/>',
  briefcase: '<path d="M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/><rect width="20" height="14" x="2" y="6" rx="2"/>',
  layers: '<path d="M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z"/><path d="m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65"/><path d="m22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65"/>',
  filter: '<path d="M22 3H2l8 9.46V19l4 2v-8.54Z"/>',
  chart: '<path d="M3 3v18h18"/><path d="M18 17V9"/><path d="M13 17V5"/><path d="M8 17v-3"/>',
  send: '<path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/>',
  monitor: '<rect width="20" height="14" x="2" y="3" rx="2"/><path d="M8 21h8"/><path d="M12 17v4"/>',
  shield: '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/>',
  userCheck: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><polyline points="16 11 18 13 22 9"/>',
};
const icon = (name, color, size = 30) =>
  `<svg class="icon" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${ICONS[name]}</svg>`;

// Orthogonal route with rounded corners (radius r) through the given points.
function route(points, r = 18) {
  let d = `M${points[0][0]} ${points[0][1]}`;
  for (let i = 1; i < points.length - 1; i++) {
    const [px, py] = points[i - 1], [x, y] = points[i], [nx, ny] = points[i + 1];
    const inLen = Math.hypot(x - px, y - py), outLen = Math.hypot(nx - x, ny - y);
    const k = Math.min(r, inLen / 2, outLen / 2);
    const ax = x - ((x - px) / inLen) * k, ay = y - ((y - py) / inLen) * k;
    const bx = x + ((nx - x) / outLen) * k, by = y + ((ny - y) / outLen) * k;
    d += ` L${ax} ${ay} Q${x} ${y} ${bx} ${by}`;
  }
  const [lx, ly] = points.at(-1);
  return d + ` L${lx} ${ly}`;
}

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const text = (label, sub, color = C.text) =>
  `<div class="txt"><div class="label" style="color:${color}">${esc(label)}</div>${sub ? `<div class="sub">${esc(sub)}</div>` : ''}</div>`;
const node = ({ x, y, w, h, icon: ic, label, sub, highlight, dim, small }) => `
  <div class="node ${highlight ? 'hl' : ''} ${small ? 'small' : ''}" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;${dim ? 'opacity:.62' : ''}">
    ${icon(ic, highlight ? C.blue : C.muted, small ? 26 : 30)}${text(label, sub, highlight ? C.blue : C.text)}
  </div>`;
const pill = ({ x, y, buyer, label, color, w }) => `
  <div class="result" style="left:${x}px;top:${y}px;width:${w}px">
    <span class="who">${esc(buyer)}</span>
    <span class="pill" style="color:${color};background:${color}1F"><i style="background:${color}"></i>${esc(label)}</span>
  </div>`;

const screens = {
  'orqestra-request-diagram': {
    eyebrow: 'Request flow',
    title: 'The UI is never the only gate',
    subtitle: 'Every request is checked in the backend',
    body: () => `
      ${node({ x: 150, y: 419, w: 240, h: 110, icon: 'monitor', label: 'Angular', sub: 'Client' })}
      ${node({ x: 470, y: 419, w: 340, h: 110, icon: 'shield', label: 'Spring Security', sub: 'JWT filter' })}
      ${node({ x: 880, y: 419, w: 420, h: 110, icon: 'userCheck', label: 'Service', sub: 'Role + ownership check', highlight: true })}
      ${node({ x: 950, y: 679, w: 280, h: 110, icon: 'database', label: 'PostgreSQL' })}
      ${pill({ x: 412, y: 707, w: 380, buyer: 'Denied', label: '403 Forbidden', color: C.red })}
      ${pill({ x: 412, y: 781, w: 380, buyer: 'Allowed', label: '200 OK', color: C.green })}`,
    edges: [
      [[390, 474], [470, 474]],
      [[810, 474], [880, 474]],
      [[1090, 529], [1090, 679]],
      [[920, 529], [920, 734], [792, 734]],
      [[950, 764], [871, 764], [871, 808], [792, 808]],
    ],
  },
  'ecommerce-checkout-diagram': {
    eyebrow: 'Checkout flow',
    title: 'Two buyers, one unit',
    subtitle: 'Locks keep the last unit from being sold twice',
    body: () => `
      ${node({ x: 150, y: 394, w: 214, h: 68, icon: 'user', label: 'Buyer A', small: true })}
      ${node({ x: 150, y: 486, w: 214, h: 68, icon: 'user', label: 'Buyer B', small: true })}
      ${node({ x: 500, y: 424, w: 260, h: 100, icon: 'cart', label: 'Checkout' })}
      <div class="group hl" style="left:890px;top:374px;width:385px;height:200px">
        <div class="row">${icon('lock', C.blue)}${text('Lock cart', null, C.blue)}</div>
        <div class="row">${icon('lock', C.blue)}${text('Lock products', 'ID order', C.blue)}</div>
      </div>
      ${node({ x: 942, y: 724, w: 280, h: 100, icon: 'database', label: 'PostgreSQL' })}
      ${pill({ x: 412, y: 713, w: 380, buyer: 'Buyer A', label: 'Order created', color: C.green })}
      ${pill({ x: 412, y: 781, w: 380, buyer: 'Buyer B', label: 'Out of stock', color: C.red })}`,
    edges: [
      [[364, 428], [432, 428], [432, 474], [500, 474]],
      [[364, 520], [432, 520], [432, 474]],
      [[760, 474], [890, 474]],
      [[1082, 574], [1082, 724]],
      [[942, 774], [867, 774], [867, 740], [792, 740]],
      [[867, 774], [867, 808], [792, 808]],
    ],
  },
  'dev-job-radar-diagram': {
    eyebrow: 'One scrape run',
    title: 'From job boards to a short list',
    subtitle: 'Duplicates are removed before anything is scored',
    body: () => `
      ${node({ x: 150, y: 394, w: 224, h: 68, icon: 'globe', label: 'LinkedIn', small: true })}
      ${node({ x: 150, y: 486, w: 224, h: 68, icon: 'briefcase', label: 'Indeed', small: true })}
      ${node({ x: 510, y: 419, w: 320, h: 110, icon: 'layers', label: 'Normalize', sub: 'Shared job model' })}
      ${node({ x: 940, y: 419, w: 360, h: 110, icon: 'filter', label: 'Dedupe', sub: 'Source ID + seen set', highlight: true })}
      ${node({ x: 980, y: 679, w: 280, h: 110, icon: 'chart', label: 'Score', sub: 'Keyword tiers' })}
      ${node({ x: 610, y: 679, w: 230, h: 110, icon: 'database', label: 'SQLite' })}
      ${node({ x: 190, y: 679, w: 270, h: 110, icon: 'send', label: 'Telegram', sub: 'Optional', dim: true })}`,
    edges: [
      [[374, 428], [442, 428], [442, 474], [510, 474]],
      [[374, 520], [442, 520], [442, 474]],
      [[830, 474], [940, 474]],
      [[1120, 529], [1120, 679]],
      [[980, 734], [840, 734]],
      [[610, 734], [460, 734]],
    ],
  },
};

const W = 600, H = 345;
const BOX = { x: 150, y: 168, w: 1150, h: 656 }; // content bounds in design space
const SCALE = (W * 0.9) / BOX.w;
const TX = (W - BOX.w * SCALE) / 2 - BOX.x * SCALE;
const TY = (H - BOX.h * SCALE) / 2 - BOX.y * SCALE;

function html(s) {
  const ends = new Set();
  const paths = s.edges.map((pts) => { ends.add(pts[0].join()); ends.add(pts.at(-1).join()); return `<path d="${route(pts)}"/>`; }).join('');
  const dots = [...ends].map((p) => { const [x, y] = p.split(','); return `<circle cx="${x}" cy="${y}" r="6"/>`; }).join('');
  return `<!doctype html><html><head><style>
@font-face{font-family:Inter;src:url(data:font/woff2;base64,${font}) format('woff2');font-weight:100 900}
*{box-sizing:border-box;margin:0}
body{width:${W}px;height:${H}px;background:${C.bg};font-family:Inter,sans-serif;color:${C.text};position:relative;overflow:hidden;-webkit-font-smoothing:antialiased}
.head{position:absolute;left:150px;top:168px}
#stage{position:absolute;left:0;top:0;width:1425px;height:1072px;transform-origin:0 0;transform:translate(${TX}px,${TY}px) scale(${SCALE})}
.eyebrow{font-size:27px;font-weight:500;color:${C.soft}}
h1{margin-top:10px;font-size:56px;font-weight:600;letter-spacing:-.025em;line-height:1.1}
.subtitle{margin-top:12px;font-size:27px;color:${C.soft}}
svg.wires{position:absolute;inset:0}
.wires path{fill:none;stroke:rgba(255,255,255,.35);stroke-width:4.6}
.wires circle{fill:rgba(255,255,255,.5)}
.node,.group{position:absolute;border-radius:20px;border:1px solid rgba(255,255,255,.08);background:linear-gradient(180deg,${C.cardTop},${C.card});box-shadow:0 1px 2px rgba(0,0,0,.4),0 18px 40px -12px rgba(0,0,0,.55)}
.node{display:flex;align-items:center;gap:18px;padding:0 24px}
.node.small{gap:14px;padding:0 22px}
.hl{border-color:rgba(75,155,253,.5);background:linear-gradient(180deg,rgba(75,155,253,.13),rgba(75,155,253,.09)),${C.card}}
.group{display:flex;flex-direction:column}
.group .row{flex:1;display:flex;align-items:center;gap:18px;padding:0 28px}
.group .row + .row{border-top:1px solid rgba(75,155,253,.22)}
.icon{flex:none}
.label,.sub,.who,.pill{white-space:nowrap}
.label{font-size:32px;font-weight:600;letter-spacing:-.015em;line-height:1.15}
.small .label{font-size:32px}
.sub{margin-top:4px;font-size:26px;font-weight:400;color:${C.soft}}
.hl .sub{color:#8DBEFC}
.result{position:absolute;display:flex;align-items:center;justify-content:space-between;height:54px}
.who{font-size:25px;color:${C.soft}}
.pill{display:inline-flex;align-items:center;gap:12px;height:54px;padding:0 22px;border-radius:999px;font-size:25px;font-weight:600}
.pill i{width:10px;height:10px;border-radius:50%}
</style></head><body>
<div id="stage"><div class="head"><p class="eyebrow">${esc(s.eyebrow)}</p><h1>${esc(s.title)}</h1><p class="subtitle">${esc(s.subtitle)}</p></div>
<svg class="wires" width="1425" height="1072">${paths}${dots}</svg>
${s.body()}
</div></body></html>`;
}

const browser = await chromium.launch({ channel: 'msedge' });
try {
  for (const [name, s] of Object.entries(screens)) {
    for (const scale of [1.5, 3, 4.6]) {
      const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: scale });
      await page.setContent(html(s));
      await page.evaluate(() => document.fonts.ready);
      const png = await page.screenshot({ type: 'png' });
      const file = `${name}-${Math.round(W * scale)}`;
      fs.writeFileSync(path.join(out, `${file}.png`), png);
      const webp = await page.evaluate(async (b64) => {
        const img = new Image();
        img.src = 'data:image/png;base64,' + b64;
        await img.decode();
        const c = document.createElement('canvas');
        c.width = img.naturalWidth;
        c.height = img.naturalHeight;
        c.getContext('2d').drawImage(img, 0, 0);
        return c.toDataURL('image/webp', 0.95).split(',')[1];
      }, png.toString('base64'));
      fs.writeFileSync(path.join(out, `${file}.webp`), Buffer.from(webp, 'base64'));
      console.log(file, 'png', png.length, 'webp', Buffer.from(webp, 'base64').length);
      await page.close();
    }
  }
} finally {
  await browser.close();
}
