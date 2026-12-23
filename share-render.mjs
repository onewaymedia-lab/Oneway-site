// Draws the share card (og:image) for one event page, at request time.
// No image files exist in the repo or the build; each card is rasterised on the first
// request and then cached at the edge.
import { Resvg, initWasm } from '@resvg/resvg-wasm';
import resvgWasm from '@resvg/resvg-wasm/index_bg.wasm';
import jpeg from 'jpeg-js';
import { Buffer } from 'node:buffer';
import { cardSvg } from './share-card.mjs';
import EVENTS from './content/ar/events.json';
import GROUPFILE from './content/ar/event-groups.json';

// jpeg-js expects a Node-style Buffer global.
globalThis.Buffer = globalThis.Buffer || Buffer;

const FONTS = [
  '/uploads/fonts/IBMPlexSansArabic-Bold.ttf',
  '/uploads/fonts/IBMPlexSansArabic-Medium.ttf',
  '/uploads/fonts/Poppins-Bold.ttf',
  '/uploads/fonts/Poppins-Medium.ttf',
];
const LOGO = '/uploads/logo.png';
// Sections whose own hero image has its title baked into the pixels: the card takes a
// clean photo from the same section instead.
const CLEAN_BG = {
  '/uploads/events-hero-exhibitions.jpg': '/uploads/share-bg-hall.jpg',
  '/uploads/events-hero-exhibitions-eg.jpg': '/uploads/share-bg-hall.jpg',
  '/uploads/events-hero-exhibitions-en.jpg': '/uploads/share-bg-hall.jpg',
  '/uploads/events-hero-championships.jpg': '/uploads/share-bg-sports.jpg',
  '/uploads/events-hero-championships-en.jpg': '/uploads/share-bg-sports.jpg',
};

const BY_SLUG = new Map((EVENTS.events.items || []).map((i) => [i.slug, i]));
const GROUP_BY_ID = new Map(((GROUPFILE.eventGroups) || []).map((g) => [g.id, g]));

const assetCache = new Map();
let wasmReady = null;

const ready = () => (wasmReady = wasmReady || initWasm(resvgWasm));

async function asset(env, origin, path) {
  if (assetCache.has(path)) return assetCache.get(path);
  let out = null;
  try {
    const r = await env.ASSETS.fetch(new URL(path, origin));
    if (r.ok) out = new Uint8Array(await r.arrayBuffer());
  } catch (e) { out = null; }
  assetCache.set(path, out);
  return out;
}

function b64(bytes) {
  let s = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) s += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
  return btoa(s);
}
const dataUri = (bytes, mime) => `data:${mime};base64,${b64(bytes)}`;

function bgFor(lang, item) {
  const g = GROUP_BY_ID.get(item.group) || {};
  const ex = g.kind === 'x' || g.kind === 'g';
  const own = item.image && String(item.image).startsWith('/uploads/') ? item.image : '';
  const bg = own || (lang === 'en'
    ? (ex ? '/uploads/events-hero-exhibitions-en.jpg' : '/uploads/events-hero-championships-en.jpg')
    : (ex ? (g.kind === 'g' ? '/uploads/events-hero-exhibitions.jpg' : '/uploads/events-hero-exhibitions-eg.jpg') : '/uploads/events-hero-championships.jpg'));
  return { own, bg };
}

async function renderCard(env, origin, lang, item) {
  await ready();
  const title = lang === 'en' ? (item.name_en || item.name) : item.name;
  const { own, bg } = bgFor(lang, item);
  const bgBytes = (own && await asset(env, origin, own)) || (await asset(env, origin, CLEAN_BG[bg] || bg));
  if (!bgBytes) return null;
  const logoBytes = await asset(env, origin, LOGO);
  if (!logoBytes) return null;
  const fontBufs = [];
  for (const f of FONTS) {
    const b = await asset(env, origin, f);
    if (b) fontBufs.push(b);
  }
  const svg = cardSvg(lang, title, dataUri(bgBytes, 'image/jpeg'), dataUri(logoBytes, 'image/png'));
  const img = new Resvg(svg, {
    font: { fontBuffers: fontBufs, loadSystemFonts: false, defaultFontFamily: 'Poppins' },
    background: '#08080a',
  }).render();
  const out = jpeg.encode({ data: img.pixels, width: img.width, height: img.height }, 84);
  return out.data;
}

export async function renderShare(request, env, ctx, lang, slug) {
  const item = BY_SLUG.get(slug);
  if (!item) return null;
  const url = new URL(request.url);
  const cache = caches.default;
  const key = new Request(url.toString(), { method: 'GET' });
  const hit = await cache.match(key);
  if (hit) return hit;

  const body = await renderCard(env, url.origin, lang, item);
  if (!body) return null;
  const res = new Response(body, {
    headers: {
      'content-type': 'image/jpeg',
      'cache-control': 'public, max-age=604800',
    },
  });
  if (ctx && ctx.waitUntil) ctx.waitUntil(cache.put(key, res.clone()));
  return res;
}
