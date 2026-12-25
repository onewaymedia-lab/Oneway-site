// Pre-generates the share cards (og:image) for every event page into a folder.
// The cards live in Cloudflare KV (oneway-cards), not in the repo and not in the deploy,
// so the worker only reads a stored jpeg at request time and does no rendering.
//
//   node gen-cards.mjs --out /tmp/cards            # all cards
//   node gen-cards.mjs --out /tmp/cards --from 0 --to 200   # a slice, for long runs
//
// After generating, upload the folder into the KV namespace (oneway-cards):
//   node -e "..."  to build [{key,value,base64:true}] chunks of ~120 keys, then
//   npx wrangler kv bulk put chunk-0.json --namespace-id <id>   (repeat per chunk)
// KV keys are "<lang>/<slug>.jpg". New events need their cards generated and uploaded.
import fs from 'node:fs';
import path from 'node:path';
import { Resvg, initWasm } from '@resvg/resvg-wasm';
import jpeg from 'jpeg-js';
import { Buffer } from 'node:buffer';
import { cardSvg } from './share-card.mjs';

globalThis.Buffer = globalThis.Buffer || Buffer;

const args = process.argv.slice(2);
const arg = (n, d) => {
  const i = args.indexOf('--' + n);
  return i >= 0 ? args[i + 1] : d;
};
const OUT = arg('out', '/tmp/cards');
const FROM = Number(arg('from', '0'));
const TO = Number(arg('to', '999999'));

const FONTS = [
  'uploads/fonts/IBMPlexSansArabic-Bold.ttf',
  'uploads/fonts/IBMPlexSansArabic-Medium.ttf',
  'uploads/fonts/Poppins-Bold.ttf',
  'uploads/fonts/Poppins-Medium.ttf',
];
const LOGO = 'uploads/logo.png';
// Sections whose own hero image has its title baked into the pixels: the card takes a
// clean photo from the same section instead.
const CLEAN_BG = {
  '/uploads/events-hero-exhibitions.jpg': 'uploads/share-bg-hall.jpg',
  '/uploads/events-hero-exhibitions-eg.jpg': 'uploads/share-bg-hall.jpg',
  '/uploads/events-hero-exhibitions-en.jpg': 'uploads/share-bg-hall.jpg',
  '/uploads/events-hero-championships.jpg': 'uploads/share-bg-sports.jpg',
  '/uploads/events-hero-championships-en.jpg': 'uploads/share-bg-sports.jpg',
};

const EVENTS = JSON.parse(fs.readFileSync('content/ar/events.json', 'utf8'));
const GROUPFILE = JSON.parse(fs.readFileSync('content/ar/event-groups.json', 'utf8'));
const BY_ID = new Map((GROUPFILE.eventGroups || []).map((g) => [g.id, g]));

const read = (p) => fs.readFileSync(p.replace(/^\//, ''));
const b64 = (buf) => buf.toString('base64');
const dataUri = (buf, mime) => `data:${mime};base64,${b64(buf)}`;

function bgFor(lang, item) {
  const g = BY_ID.get(item.group) || {};
  const ex = g.kind === 'x' || g.kind === 'g';
  const own = item.image && String(item.image).startsWith('/uploads/') ? item.image : '';
  const bg = own || (lang === 'en'
    ? (ex ? '/uploads/events-hero-exhibitions-en.jpg' : '/uploads/events-hero-championships-en.jpg')
    : (ex ? (g.kind === 'g' ? '/uploads/events-hero-exhibitions.jpg' : '/uploads/events-hero-exhibitions-eg.jpg') : '/uploads/events-hero-championships.jpg'));
  return { own, bg };
}

const jobs = [];
for (const item of EVENTS.events.items || []) {
  for (const lang of ['ar', 'en']) jobs.push({ lang, item });
}

async function main() {
  await initWasm(fs.readFileSync('node_modules/@resvg/resvg-wasm/index_bg.wasm'));
  const logo = read(LOGO);
  const fonts = FONTS.map((f) => new Uint8Array(read(f)));
  const bgCache = new Map();
  const bg = (p) => {
    if (!bgCache.has(p)) bgCache.set(p, read(CLEAN_BG[p] || p));
    return bgCache.get(p);
  };
  const slice = jobs.slice(FROM, TO);
  let n = 0;
  let skipped = 0;
  const t0 = Date.now();
  for (const { lang, item } of slice) {
    // A card with missing data is skipped, never fatal: the build must not fail over one event.
    if (!item || !item.slug) { skipped++; console.warn('skip card', lang, item && item.slug, 'no slug'); continue; }
    try {
      const title = lang === 'en' ? (item.name_en || item.name) : item.name;
      const { own, bg: bgPath } = bgFor(lang, item);
      const bgBytes = bg(own || bgPath);
      const svg = cardSvg(lang, title, dataUri(bgBytes, 'image/jpeg'), dataUri(logo, 'image/png'));
      const img = new Resvg(svg, {
        font: { fontBuffers: fonts, loadSystemFonts: false, defaultFontFamily: 'Poppins' },
        background: '#08080a',
      }).render();
      const out = jpeg.encode({ data: img.pixels, width: img.width, height: img.height }, 84);
      const dir = path.join(OUT, lang);
      fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(path.join(dir, item.slug + '.jpg'), out.data);
      n++;
      if (n % 25 === 0) console.log(`${n}/${slice.length} ${((Date.now() - t0) / n).toFixed(0)}ms/card`);
    } catch (e) {
      skipped++;
      console.warn('skip card', lang, item && item.slug, e.message);
      continue;
    }
  }
  console.log(`cards: ${n} written, ${skipped} skipped in ${((Date.now() - t0) / 1000).toFixed(1)}s`);
}

main();
