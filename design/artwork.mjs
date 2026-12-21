// Draws assets/logo.svg, assets/hero.svg and assets/social.png.
// Deterministic: the banner uses the game's own title picture (media/scenes/coast.jpg) and every word is
// turned into outlines with the game's own font, so the files never change between runs and render the
// same on GitHub, in a browser or as a PNG.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import opentype from 'opentype.js';
import { Resvg } from '@resvg/resvg-js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const FONT = opentype.parse(fs.readFileSync(path.join(ROOT, 'media/fonts/barlow.ttf')).buffer.slice(0));

// The game's palette (src/style.css, "Field recorder").
const C = {
  ground: '#061014', hull: '#071419', hullTop: '#0b1c22', seam: '#1c3a42', seam2: '#16323a',
  ink: '#eff3eb', dim: '#adc2c4', tick: '#3d6168', major: '#5c858b', sea: '#90e2dc', orange: '#ff8954',
};
const r1 = (n) => Math.round(n * 10) / 10;

function text(str, { size, x, y, fill = C.ink, anchor = 'start', tracking = 0, opacity }) {
  const w = FONT.getAdvanceWidth(str, size, { letterSpacing: tracking, kerning: true });
  const x0 = anchor === 'middle' ? x - w / 2 : anchor === 'end' ? x - w : x;
  const d = FONT.getPath(str, x0, y, size, { letterSpacing: tracking, kerning: true }).toPathData(1);
  return { w, svg: `<path d="${d}" fill="${fill}"${opacity != null ? ` opacity="${opacity}"` : ''}/>` };
}

const svg = (w, h, title, desc, body, defs = '', box = `0 0 ${w} ${h}`) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${box}" role="img" aria-labelledby="t d">` +
  `<title id="t">${title}</title><desc id="d">${desc}</desc>${defs ? `<defs>${defs}</defs>` : ''}${body}</svg>\n`;

// The mark: the lit door at the end of the pier, the first thing the player walks toward.
function logo() {
  const defs = `<linearGradient id="sq" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#14343c"/><stop offset="1" stop-color="${C.hull}"/></linearGradient>` +
    `<linearGradient id="sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1f5a5e"/><stop offset="1" stop-color="#08201f"/></linearGradient>` +
    `<radialGradient id="glow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffb07a" stop-opacity=".9"/><stop offset="1" stop-color="${C.orange}" stop-opacity="0"/></radialGradient>` +
    `<linearGradient id="door" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe0bf"/><stop offset="1" stop-color="${C.orange}"/></linearGradient>` +
    `<clipPath id="c"><rect width="100" height="100" rx="23"/></clipPath>`;
  return svg(256, 256, 'The Abandoned Facility', 'A lit doorway in a dark station at the end of a pier over the sea.',
    `<rect width="100" height="100" rx="23" fill="url(#sq)"/><g clip-path="url(#c)">` +
    `<rect y="63" width="100" height="37" fill="url(#sea)"/>` +
    `<path d="M20 63V30h60v33z" fill="#0c2229"/><path d="M29 30v-8h42v8z" fill="#12303a"/><rect x="48" y="11" width="4" height="11" fill="#12303a"/><circle cx="50" cy="10" r="2.8" fill="${C.orange}"/>` +
    `<circle cx="50" cy="51" r="25" fill="url(#glow)"/><rect x="40" y="38" width="20" height="25" rx="1" fill="url(#door)"/>` +
    `<path d="M44 63h12l13 37H31z" fill="#2a474c"/><path d="M46.5 63h7l8 37H38.5z" fill="${C.orange}" opacity=".35"/>` +
    `<rect x="47.5" y="54" width="5" height="9" rx="2" fill="#0b1a1f"/><circle cx="50" cy="53" r="2.8" fill="#0b1a1f"/></g>` +
    `<rect x=".5" y=".5" width="99" height="99" rx="22.5" fill="none" stroke="#ffffff1f"/>`, defs, '0 0 100 100');
}

// The banner: the game's title picture with its title panel, as the title screen shows them.
function hero(W = 1280, H = 640) {
  const jpg = fs.readFileSync(path.join(ROOT, 'media/scenes/coast.jpg')).toString('base64');
  // The picture is 1600 x 1000. Scale it to the banner's width and keep the station and pier in frame.
  const iw = W, ih = W * 1000 / 1600, iy = -(ih - H) * 0.3;
  const px = 48, pw = 600, ph = 484, py = (H - ph) / 2, pad = 40, head = 92;

  const tag = text("DIRECTOR'S CUT   /   HARVEY RAYHANSON", { size: 17, x: px + pad, y: py + 40, fill: C.orange, tracking: 0.16 });
  const scaleY = py + head - 14, left = px + pad, span = pw - 2 * pad;
  let ticks = '';
  for (let x = 0; x <= span; x += 8) ticks += `<path d="M${r1(left + x)} ${scaleY}v-7" stroke="${C.tick}" stroke-width="1"/>`;
  for (const f of [0.14, 0.38, 0.62, 0.86]) ticks += `<path d="M${r1(left + span * f)} ${scaleY}v-15" stroke="${C.major}" stroke-width="2"/>`;
  const needle = `<rect x="${r1(left + span * 0.05 - 1)}" y="${scaleY - 24}" width="2" height="28" rx="1" fill="${C.orange}"/>`;

  const t1 = text('THE', { size: 60, x: left - 2, y: py + head + 92 });
  const t2 = text('ABANDONED', { size: 112, x: left - 4, y: py + head + 196 });
  const t3 = text('FACILITY', { size: 112, x: left - 4, y: py + head + 298 });
  if (t2.w > span) throw new Error('Title is wider than the panel');
  const dot = `<rect x="${r1(left - 4 + t3.w + 6)}" y="${py + head + 276}" width="22" height="22" rx="11" fill="${C.orange}"/>`;
  const line = text('A FLOODED STATION. A VOICE ON THE RADIO. SEVEN ENDINGS.', { size: 21, x: left, y: py + head + 352, fill: C.dim, tracking: 0.05 });
  if (line.w > span) throw new Error('Line is wider than the panel');

  const defs = `<linearGradient id="shade" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${C.ground}" stop-opacity=".92"/><stop offset=".42" stop-color="${C.ground}" stop-opacity=".55"/><stop offset=".62" stop-color="${C.ground}" stop-opacity="0"/></linearGradient>` +
    `<linearGradient id="hull" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.hullTop}"/><stop offset=".3" stop-color="${C.hull}"/></linearGradient>` +
    `<linearGradient id="dial" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0d2128"/><stop offset="1" stop-color="#08171c"/></linearGradient>` +
    `<clipPath id="panel"><rect x="${px}" y="${py}" width="${pw}" height="${ph}" rx="14"/></clipPath>`;

  return svg(W, H, 'The Abandoned Facility',
    'The title screen of the game: a flooded radio station at night with a lit door at the end of a pier, and the title in an instrument panel with a tuning dial.',
    `<image href="data:image/jpeg;base64,${jpg}" x="0" y="${r1(iy)}" width="${iw}" height="${r1(ih)}" preserveAspectRatio="none"/>` +
    `<rect width="${W}" height="${H}" fill="url(#shade)"/>` +
    `<rect x="${px}" y="${py + 6}" width="${pw}" height="${ph}" rx="14" fill="#01080b" opacity=".45"/>` +
    `<rect x="${px}" y="${py}" width="${pw}" height="${ph}" rx="14" fill="url(#hull)" opacity=".97"/>` +
    `<g clip-path="url(#panel)"><rect x="${px}" y="${py}" width="${pw}" height="${head}" fill="url(#dial)"/><path d="M${px} ${py + head}h${pw}" stroke="${C.seam2}"/></g>` +
    `<rect x="${px + 0.5}" y="${py + 0.5}" width="${pw - 1}" height="${ph - 1}" rx="13.5" fill="none" stroke="${C.seam}"/>` +
    `${tag.svg}${ticks}${needle}${t1.svg}${t2.svg}${t3.svg}${dot}${line.svg}`, defs);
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
