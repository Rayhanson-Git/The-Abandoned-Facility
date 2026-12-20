// Draws assets/logo.svg, assets/hero.svg and assets/social.png.
// Deterministic: a fixed seed drives every random choice, and all words are
// turned into outlines with the game's own font, so the files never change
// between runs and render the same on GitHub, in a browser or as a PNG.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import opentype from 'opentype.js';
import { Resvg } from '@resvg/resvg-js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const FONT = opentype.parse(fs.readFileSync(path.join(ROOT, 'media/fonts/barlow.ttf')).buffer.slice(0));

// The game's palette (src/style.css).
const C = {
  ground: '#061014', panel: '#0a191f', panel2: '#0c2028', edge: '#16313a',
  ink: '#eff3eb', dim: '#adc2c4', sea: '#90e2dc', orange: '#ff8954',
};

// Small seeded generator (mulberry32), so "random" detail is the same every run.
function rng(seed) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const r1 = (n) => Math.round(n * 10) / 10;

function text(str, { size, x, y, fill = C.ink, anchor = 'start', tracking = 0, opacity }) {
  const w = FONT.getAdvanceWidth(str, size, { letterSpacing: tracking, kerning: true });
  const x0 = anchor === 'middle' ? x - w / 2 : anchor === 'end' ? x - w : x;
  const d = FONT.getPath(str, x0, y, size, { letterSpacing: tracking, kerning: true }).toPathData(1);
  return { w, svg: `<path d="${d}" fill="${fill}"${opacity != null ? ` opacity="${opacity}"` : ''}/>` };
}

const svg = (w, h, title, desc, body, defs = '') =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-labelledby="t d">` +
  `<title id="t">${title}</title><desc id="d">${desc}</desc>${defs ? `<defs>${defs}</defs>` : ''}${body}</svg>\n`;

// The mark: the little fish with one bigger fin, from the story.
function fish(cx, cy, s, { body = C.sea, fin = C.orange, width = 6 } = {}) {
  const p = (x, y) => `${r1(cx + x * s)} ${r1(cy + y * s)}`;
  return `<path d="M${p(-0.62, 0)}C${p(-0.38, -0.36)} ${p(0.18, -0.4)} ${p(0.58, 0)}C${p(0.18, 0.4)} ${p(-0.38, 0.36)} ${p(-0.62, 0)}Z" fill="none" stroke="${body}" stroke-width="${width}" stroke-linejoin="round"/>` +
    `<path d="M${p(-0.62, 0)}L${p(-0.92, -0.24)}L${p(-0.86, 0)}L${p(-0.92, 0.24)}Z" fill="${body}" stroke="${body}" stroke-width="${width * 0.6}" stroke-linejoin="round"/>` +
    `<path d="M${p(0.14, -0.28)}C${p(0.06, -0.52)} ${p(-0.12, -0.68)} ${p(-0.3, -0.66)}C${p(-0.26, -0.5)} ${p(-0.3, -0.36)} ${p(-0.36, -0.24)}Z" fill="${fin}"/>` +
    `<path d="M${p(-0.02, 0.27)}L${p(0.1, 0.42)}L${p(0.16, 0.26)}Z" fill="${body}"/>` +
    `<circle cx="${r1(cx + 0.34 * s)}" cy="${r1(cy - 0.06 * s)}" r="${r1(0.05 * s)}" fill="${body}"/>`;
}

function logo() {
  return svg(256, 256, 'The Abandoned Facility', 'A small sea-glass fish with one larger orange fin.',
    `<rect x="4" y="4" width="248" height="248" rx="56" fill="${C.ground}" stroke="${C.edge}" stroke-width="4"/>` +
    `<path d="M56 206h144" stroke="${C.edge}" stroke-width="4" stroke-linecap="round"/>` +
    `<path d="M84 222h88" stroke="${C.edge}" stroke-width="4" stroke-linecap="round" opacity=".6"/>` +
    fish(146, 134, 116, { width: 9 }));
}

// One flooded station at night: towers, cables, a lit door, a pier, water and rain.
function hero(W = 1280, H = 640) {
  const rand = rng(909);
  const sea = 470;
  let back = '', towers = '', lights = '', water = '', rain = '';

  // Far skyline in the haze.
  for (let x = 560; x < W; x += 18 + rand() * 30) {
    const h = 40 + rand() * 120;
    back += `<rect x="${r1(x)}" y="${r1(sea - h)}" width="${r1(14 + rand() * 26)}" height="${r1(h)}" fill="${C.panel2}" opacity=".55"/>`;
  }

  // The station: a central tower with the number 09, flanked by smaller ones.
  const blocks = [[700, 230, 90], [800, 150, 110], [930, 90, 150], [1100, 170, 110], [1220, 210, 80]];
  for (const [x, top, w] of blocks) {
    towers += `<rect x="${x}" y="${top}" width="${w}" height="${sea - top}" fill="${C.panel}" stroke="${C.edge}" stroke-width="2"/>`;
    for (let y = top + 26; y < sea - 20; y += 34) towers += `<path d="M${x} ${y}h${w}" stroke="${C.edge}" stroke-width="2"/>`;
    for (let i = 0; i < 2 + rand() * 3; i++) {
      const ax = x + 10 + rand() * (w - 20), ah = 30 + rand() * 60;
      towers += `<path d="M${r1(ax)} ${top}v${r1(-ah)}" stroke="${C.edge}" stroke-width="3"/>`;
      lights += `<circle cx="${r1(ax)}" cy="${r1(top - ah)}" r="3.5" fill="${C.orange}"/><circle cx="${r1(ax)}" cy="${r1(top - ah)}" r="12" fill="${C.orange}" opacity=".18"/>`;
    }
    for (let i = 0; i < w / 9; i++) {
      const wx = x + 8 + rand() * (w - 18), wy = top + 34 + rand() * (sea - top - 60);
      if (wx > 960 && wx < 1050 && wy > 330) continue; // keep the door clear
      lights += `<rect x="${r1(wx)}" y="${r1(wy)}" width="7" height="4" fill="${C.orange}" opacity="${r1(0.35 + rand() * 0.6)}"/>`;
    }
  }
  const num = text('09', { size: 120, x: 1005, y: 236, fill: C.dim, anchor: 'middle', opacity: 0.32 });

  // Cables between the towers.
  const cables = [[790, 250, 930, 200], [1040, 210, 1100, 260], [1080, 180, 1220, 240], [700, 300, 800, 240], [560, 330, 700, 300]]
    .map(([a, b, c, d]) => `<path d="M${a} ${b}Q${(a + c) / 2} ${Math.max(b, d) + 46} ${c} ${d}" stroke="${C.ground}" stroke-width="2.5" fill="none" opacity=".9"/>`).join('');

  // The lit door, the pier and one figure in an orange coat.
  const door = `<rect x="972" y="352" width="66" height="${sea - 352}" fill="url(#door)"/>` +
    `<rect x="992" y="340" width="26" height="6" fill="${C.ink}"/>` +
    `<path d="M985 ${sea}L955 ${H}M1025 ${sea}L1055 ${H}" stroke="${C.edge}" stroke-width="3"/>` +
    Array.from({ length: 9 }, (_, i) => { const y = sea + 6 + i * 19, k = (y - sea) / (H - sea); return `<path d="M${r1(985 - 30 * k)} ${y}H${r1(1025 + 30 * k)}" stroke="${C.edge}" stroke-width="3"/>`; }).join('') +
    `<path d="M1000 556h12v22h-12z" fill="${C.orange}"/><circle cx="1006" cy="550" r="6" fill="${C.orange}"/>`;

  // Sea: reflections of the lights, then long swell lines; rain over everything.
  for (let i = 0; i < 70; i++) {
    const x = 560 + rand() * (W - 560), y = sea + 8 + rand() * (H - sea);
    water += `<path d="M${r1(x)} ${r1(y)}h${r1(2 + rand() * 6)}" stroke="${C.orange}" stroke-width="2" opacity="${r1(0.15 + rand() * 0.35)}"/>`;
  }
  for (let y = sea + 10; y < H; y += 12 + rand() * 10) {
    const x = rand() * W;
    water += `<path d="M${r1(x)} ${r1(y)}h${r1(60 + rand() * 260)}" stroke="${C.sea}" stroke-width="1.5" opacity="${r1(0.06 + rand() * 0.12)}"/>`;
  }
  for (let i = 0; i < 160; i++) {
    const x = rand() * W, y = rand() * H, l = 10 + rand() * 18;
    rain += `<path d="M${r1(x)} ${r1(y)}l${r1(-l * 0.18)} ${r1(l)}" stroke="${C.dim}" stroke-width="1" opacity="${r1(0.08 + rand() * 0.14)}"/>`;
  }

  // Radio rings from the tallest mast: the voice the story follows.
  const rings = [40, 80, 130, 190].map((r, i) => `<circle cx="1005" cy="40" r="${r}" fill="none" stroke="${C.sea}" stroke-width="2" opacity="${r1(0.35 - i * 0.07)}"/>`).join('');

  // Words.
  const tag = text("DIRECTOR'S CUT   /   A TWINE STORY", { size: 20, x: 112, y: 160, fill: C.orange, tracking: 0.14 });
  const t1 = text('THE', { size: 64, x: 80, y: 240 });
  const t2 = text('ABANDONED', { size: 118, x: 78, y: 346 });
  const t3 = text('FACILITY', { size: 118, x: 78, y: 450 });
  const dot = `<rect x="${r1(78 + t3.w + 8)}" y="426" width="24" height="24" rx="12" fill="${C.orange}"/>`;
  const line = text('A FLOODED STATION. A VOICE ON THE RADIO. SEVEN ENDINGS.', { size: 24, x: 80, y: 520, fill: C.dim, tracking: 0.06 });

  const defs = `<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.panel}"/><stop offset=".72" stop-color="${C.ground}"/><stop offset="1" stop-color="${C.ground}"/></linearGradient>` +
    `<linearGradient id="fade" x1="0" y1="0" x2="1" y2="0"><stop offset=".3" stop-color="${C.ground}"/><stop offset=".55" stop-color="${C.ground}" stop-opacity="0"/></linearGradient>` +
    `<linearGradient id="door" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffb07a"/><stop offset="1" stop-color="${C.orange}"/></linearGradient>` +
    `<radialGradient id="glow" cx="1005" cy="420" r="240" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${C.orange}" stop-opacity=".28"/><stop offset="1" stop-color="${C.orange}" stop-opacity="0"/></radialGradient>`;

  return svg(W, H, 'The Abandoned Facility',
    'A flooded radio station at night above dark water, with a lit door at the end of a pier, beside the game title.',
    `<rect width="${W}" height="${H}" fill="url(#sky)"/>${back}${rings}<rect width="${W}" height="${H}" fill="url(#glow)"/>` +
    `${towers}${num.svg}${cables}${lights}${door}${water}${rain}` +
    `<rect width="${W}" height="${H}" fill="url(#fade)"/>` +
    `<path d="M80 154h20" stroke="${C.orange}" stroke-width="3"/>${tag.svg}${t1.svg}${t2.svg}${t3.svg}${dot}${line.svg}`, defs);
}

function write(rel, data) {
  fs.mkdirSync(path.dirname(path.join(ROOT, rel)), { recursive: true });
  fs.writeFileSync(path.join(ROOT, rel), data);
  console.log('wrote', rel, `${(data.length / 1024).toFixed(1)} kB`);
}

const banner = hero();
write('assets/logo.svg', logo());
write('assets/hero.svg', banner);
write('assets/social.png', new Resvg(banner, { fitTo: { mode: 'width', value: 1280 }, font: { loadSystemFonts: false } }).render().asPng());
