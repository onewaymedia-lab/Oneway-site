// Share cards (og:image) drawn at request time.
// The SVG is built here; the worker rasterises it with resvg (see worker.mjs).
import { ADV } from './share-widths.mjs';

export const W = 1200, H = 630;

const LOOK = {
  ar: {
    font: 'IBM Plex Sans Arabic', sub: 'IBM Plex Sans Arabic',
    sizes: [58, 52, 46, 40, 35, 30], maxW: 660, cap: 158,
    margin: 64, top: 186, subSize: 28, subGap: 10,
    subText: 'تصوير فوتوغرافي وفيديو وبث مباشر',
    dir: 'rtl', factor: 0.80,
  },
  en: {
    font: 'Poppins', sub: 'Poppins',
    sizes: [56, 50, 44, 38, 33, 28], maxW: 660, cap: 118,
    margin: 66, top: 179, subSize: 24, subGap: 8,
    subText: 'Photography, video and live streaming',
    dir: 'ltr', factor: 0.99,
  },
};

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const clean = (lang, t) => {
  let x = String(t || '').replace(/\s+/g, ' ').trim();
  if (lang === 'ar') x = x.replace(/\s*\([^)]*[A-Za-z][^)]*\)/g, '').trim();
  return x;
};

const measure = (lang, text, size) => {
  const t = ADV[lang] || {};
  let w = 0;
  for (const ch of text) w += (t[ch] !== undefined ? t[ch] : 0.55);
  return w * size * (LOOK[lang] || LOOK.ar).factor;
};

// greedy word wrap at a fixed size; returns the lines or null when they do not fit
function wrapWords(lang, text, size, maxW, maxLines) {
  const words = text.split(' ').filter(Boolean);
  const lines = [];
  let cur = '';
  for (const word of words) {
    const next = cur ? cur + ' ' + word : word;
    if (measure(lang, next, size) <= maxW || !cur) cur = next;
    else { lines.push(cur); cur = word; }
  }
  if (cur) lines.push(cur);
  if (lines.length > maxLines) return null;
  if (lines.length === 2) {
    const w1 = measure(lang, lines[0], size), w2 = measure(lang, lines[1], size);
    const words0 = lines[0].split(' ');
    if (words0.length > 1 && w2 < w1 * 0.45) {
      const moved = words0[words0.length - 1];
      const cand1 = words0.slice(0, -1).join(' ');
      const cand2 = moved + ' ' + lines[1];
      if (measure(lang, cand2, size) <= maxW) { lines[0] = cand1; lines[1] = cand2; }
    }
  }
  if (lines.some((l) => measure(lang, l, size) > maxW * 1.06)) return null;
  return lines;
}

export function layoutTitle(lang, rawTitle) {
  const p = LOOK[lang] || LOOK.ar;
  const title = clean(lang, rawTitle);
  for (const size of p.sizes) {
    const lines = wrapWords(lang, title, size, p.maxW, 2);
    if (!lines) continue;
    const lh = Math.round(size * 1.18);
    if (lines.length * lh > p.cap) continue;
    return { lines, size, lh };
  }
  const size = p.sizes[p.sizes.length - 1];
  return { lines: wrapWords(lang, title, size, p.maxW * 1.3, 2) || [title], size, lh: Math.round(size * 1.18) };
}

export function cardSvg(lang, rawTitle, bgHref, logoHref) {
  const p = LOOK[lang] || LOOK.ar;
  const rtl = lang === 'ar';
  const { lines, size, lh } = layoutTitle(lang, rawTitle);
  const anchor = rtl ? 'end' : 'start';
  const x = rtl ? W - p.margin : p.margin;
  const ascent = Math.round(size * 0.86);
  let y = p.top + ascent;
  const titleTspans = lines.map((l, i) => `<tspan x="${x}" y="${y + i * lh}">${esc(l)}</tspan>`).join('');
  const subTop = p.top + lines.length * lh + p.subGap;
  const subY = subTop + Math.round(p.subSize * 0.86);
  const ruleX = rtl ? 60 : W - 60 - 65;
  const urlX = rtl ? 62 : W - 63;
  const urlY = 557 + Math.round(28 * 0.86);
  const logoX = rtl ? W - 63 - 175 : 60;
  const hx1 = rtl ? 0 : 1, hx2 = rtl ? 1 : 0;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<defs>
<linearGradient id="v" x1="0" y1="0" x2="0" y2="1"><stop offset="0.60" stop-color="#08080a" stop-opacity="0"/><stop offset="0.86" stop-color="#08080a" stop-opacity="0.22"/><stop offset="1" stop-color="#08080a" stop-opacity="0.66"/></linearGradient>
<radialGradient id="b" gradientUnits="userSpaceOnUse" cx="${rtl ? 150 : W - 150}" cy="596" r="360"><stop offset="0" stop-color="#08080a" stop-opacity="0.72"/><stop offset="0.55" stop-color="#08080a" stop-opacity="0.35"/><stop offset="1" stop-color="#08080a" stop-opacity="0"/></radialGradient>
<linearGradient id="h" x1="${hx1}" y1="0" x2="${hx2}" y2="0"><stop offset="0.34" stop-color="#08080a" stop-opacity="0"/><stop offset="0.66" stop-color="#08080a" stop-opacity="0.55"/><stop offset="1" stop-color="#08080a" stop-opacity="0.94"/></linearGradient>
</defs>
<image href="${bgHref}" x="0" y="0" width="${W}" height="${H}" preserveAspectRatio="xMidYMid slice"${rtl ? '' : ` transform="translate(${W},0) scale(-1,1)"`}/>
<rect width="${W}" height="${H}" fill="url(#v)"/>
<rect width="${W}" height="${H}" fill="url(#h)"/>
<rect width="${W}" height="${H}" fill="url(#b)"/>
<image href="${logoHref}" x="${logoX}" y="40" height="55" preserveAspectRatio="xMidYMid meet"/>
<text font-family="${p.font}" font-size="${size}" font-weight="bold" fill="#ffffff" direction="${p.dir}" text-anchor="${anchor}">${titleTspans}</text>
<text x="${x}" y="${subY}" font-family="${p.sub}" font-size="${p.subSize}" fill="#ffffff" direction="${p.dir}" text-anchor="${anchor}">${esc(p.subText)}</text>
<rect x="${ruleX}" y="534" width="65" height="5" fill="#e11d2e"/>
<text x="${urlX}" y="${urlY}" font-family="Poppins" font-size="28" font-weight="bold" fill="#ffffff" text-anchor="${rtl ? 'start' : 'end'}">onewayeg.com</text>
</svg>`;
}
