// Cloudflare Pages build: node build.mjs  (output directory: dist)
// Builds the Arabic site at / and the English site at /en/ from content/ar and content/en.
// Plain HTML output so search engines see everything without running JavaScript.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';

let SITE = 'https://oneway-site.onewaymediaegypt.workers.dev'; // replaced below by the dashboard setting (settings.siteUrl) when it is filled
const LANGS = ['ar', 'en'];
const PFX = { ar: '', en: '/en' };
const S = {
  ar: {
    dir: 'rtl', locale: 'ar_EG', switchLabel: 'English', switchLang: 'en',
    brand: 'ون واي ميديا', bizName: 'ون واي ميديا (OneWay Media)', city: '6 أكتوبر', region: 'الجيزة',
    home: 'الرئيسية', about: 'من نحن', articles: 'المقالات', contact: 'تواصل معنا', faq: 'الأسئلة الشائعة', privacy: 'سياسة الخصوصية',
    waBtn: 'ابعت رسالة على واتساب', askPkg: 'اسأل عن الباقة', askPrice: 'تواصل معانا لمعرفة السعر', seeWork: 'شوف شغلنا', allArticles: 'كل المقالات', allFaq: 'كل الأسئلة',
    phone: 'التليفون', whatsapp: 'واتساب', address: 'العنوان', email: 'الإيميل', openMap: 'افتح اللوكيشن', map: 'اللوكيشن',
    talkWa: 'كلمنا على واتساب', ready: 'جاهزين نرد عليك.', readyWa: 'جاهزين نرد عليك على واتساب.',
    addYt: 'ضيف لينك يوتيوب من اللوحة', watchFb: 'شاهد على فيسبوك', viewShot: 'مشاهدة', watchDr: 'شاهد على جوجل درايف', revDef: 'رأي عميل', photoHere: 'مكان الصور', defVideo: 'فيديو من ون واي ميديا', ytTitle: 'فيديو', lbOpen: 'كبّر الصورة', lbClose: 'اقفل', lbNext: 'الصورة اللي بعدها', lbPrev: 'الصورة اللي قبلها', lbOf: 'من', menu: 'القائمة', mServices: 'خدماتنا', mWork: 'من شغلنا', mPackages: 'الباقات', workAlt: ' - ون واي ميديا',
    artTitle: 'مقالات ونصائح في التصوير', artHead: 'مقالات ونصائح في التصوير | ون واي ميديا',
    artDesc: 'نصائح عملية في التصوير وتغطية الفعاليات: المؤتمرات والمعارض والبطولات في مصر والخليج، من واقع شغلنا في ون واي ميديا.', artEmpty: 'هننزل مقالات ونصايح جديدة قريباً.',
    artIntro: 'هنا بنكتب عن تصوير وتغطية الفعاليات من واقع شغلنا في المؤتمرات والمعارض والبطولات: نصائح عملية للتحضير قبل اليوم، وإدارة التصوير والبث المباشر في اليوم نفسه، وتسليم المحتوى بعده.',
    faqHead: 'الأسئلة الشائعة | ون واي ميديا', faqDesc: 'إجابات على أسئلة العملاء عن الأسعار ومدة التسليم ومناطق التغطية وطريقة الحجز مع ون واي ميديا.',
    floatWa: 'واتساب', toTop: 'للأعلى', logoAlt: 'شعار ون واي ميديا', defTitle: 'ون واي ميديا',
    latestArt: 'أحدث المقالات', prevArt: 'المقال السابق', nextArt: 'المقال التالي', shareArt: 'شارك المقال',
    tagged: 'وسم', taggedDesc: 'كل المقالات المتعلقة بالوسم ده من ون واي ميديا.',
    followUs: 'تابعنا على', relatedArt: 'مقالات مرتبطة', tagsTitle: 'الوسوم',
  },
  en: {
    dir: 'ltr', locale: 'en_US', switchLabel: 'العربية', switchLang: 'ar',
    brand: 'OneWay Media', bizName: 'OneWay Media', city: '6th of October City', region: 'Giza',
    home: 'Home', about: 'About us', articles: 'Articles', contact: 'Contact us', faq: 'FAQ', privacy: 'Privacy Policy',
    waBtn: 'Message us on WhatsApp', askPkg: 'Ask about this package', askPrice: 'Message us for the price', seeWork: 'See our work', allArticles: 'All articles', allFaq: 'All questions',
    phone: 'Phone', whatsapp: 'WhatsApp', address: 'Address', email: 'Email', openMap: 'Open location', map: 'Location',
    talkWa: 'Talk to us on WhatsApp', ready: "We're ready to reply.", readyWa: "We're ready to reply on WhatsApp.",
    addYt: 'Add a YouTube link from the dashboard', watchFb: 'Watch on Facebook', viewShot: 'View', watchDr: 'Watch on Google Drive', revDef: 'Client feedback', photoHere: 'Photos go here', defVideo: 'Video by OneWay Media', ytTitle: 'Video', lbOpen: 'Enlarge photo', lbClose: 'Close', lbNext: 'Next photo', lbPrev: 'Previous photo', lbOf: 'of', menu: 'Menu', mServices: 'Services', mWork: 'Our work', mPackages: 'Packages', workAlt: ' - OneWay Media',
    artTitle: 'Articles and tips', artHead: 'Articles and Tips on Live Streaming and Photography | OneWay Media',
    artDesc: 'Practical articles and tips on live streaming, video production and photography in Egypt from OneWay Media.', artEmpty: 'New articles and tips are coming soon.',
    faqHead: 'FAQ | OneWay Media', faqDesc: 'Answers to client questions about prices, delivery time, coverage area and how to book with OneWay Media.',
    floatWa: 'WhatsApp', toTop: 'Back to top', logoAlt: 'OneWay Media logo', defTitle: 'OneWay Media',
    latestArt: 'Latest articles', prevArt: 'Previous article', nextArt: 'Next article', shareArt: 'Share this article',
    tagged: 'Tag', taggedDesc: 'All articles under this tag from OneWay Media.',
    followUs: 'Follow us', relatedArt: 'Related articles', tagsTitle: 'Tags',
  },
};

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const abs = (u) => (!u ? '' : /^https?:/.test(u) ? u : SITE + (u.startsWith('/') ? u : '/' + u));
const ext = (u) => `href="${esc(u)}" target="_blank" rel="noopener noreferrer"`;
// External links that stay dofollow (no rel="nofollow"): partner links Mohammed approved to sit inline in a sentence.
const FOLLOW_HOSTS = new Set(['dawphotographia.com', 'www.dawphotographia.com', 'locationeg.net', 'www.locationeg.net']);
const SVG = (inner, fill) => `<svg class="ow-si" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"${fill ? ' fill="currentColor"' : ' fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"'}>${inner}</svg>`;
const SOCIAL_ICONS = {
  map: SVG('<path d="M12 21s-7-6.1-7-11.2A7 7 0 0 1 19 9.8C19 14.9 12 21 12 21z"/><circle cx="12" cy="10" r="2.6"/>'),
  instagram: SVG('<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.3" cy="6.7" r="1" fill="currentColor" stroke="none"/>'),
  facebook: SVG('<path d="M14 8.5V7c0-.8.3-1.2 1.3-1.2H17V3h-2.6C11.7 3 10.5 4.6 10.5 6.8v1.7H8V12h2.5v9H14v-9h2.7l.4-3.5z"/>', true),
  youtube: SVG('<rect x="2.5" y="5" width="19" height="14" rx="4"/><path d="M10 9.2v5.6l4.8-2.8z" fill="currentColor" stroke="none"/>'),
  x: SVG('<path d="M17.8 3h3l-6.6 7.5L22 21h-6.1l-4.8-6.2L5.6 21h-3l7-8L2.2 3h6.2l4.3 5.7zm-1.1 16.2h1.7L7.6 4.7H5.8z"/>', true),
  tiktok: SVG('<path d="M14 3v11.5a3.5 3.5 0 1 1-3.5-3.5"/><path d="M14 3c.4 2.6 2 4.2 5 4.5"/>'),
  linkedin: SVG('<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 10v6M8 7.2v.1M12 16v-6m0 3c0-2 1-3 2.5-3S17 11 17 13v3"/>'),
  snapchat: SVG('<path d="M12 3.5c-3 0-4.6 2.2-4.6 4.8v1.7c-.8.2-1.6.4-2.4.6.5 1 1.3 1.2 2 1.4-.3 1.6-1.6 2.6-3 3 1 .7 2.2.7 3.3.9.3.5.5 1.2 1 1.5 1.3-.3 2.2-.8 3.7-.8s2.4.5 3.7.8c.5-.3.7-1 1-1.5 1.1-.2 2.3-.2 3.3-.9-1.4-.4-2.7-1.4-3-3 .7-.2 1.5-.4 2-1.4-.8-.2-1.6-.4-2.4-.6V8.3c0-2.6-1.6-4.8-4.6-4.8z"/>'),
  whatsapp: SVG('<path d="M12 2a10 10 0 0 0-8.6 15L2 22l5.2-1.4A10 10 0 1 0 12 2zm5 13.9c-.2.6-1.2 1.2-1.7 1.2-.4.1-1 .1-1.6-.1-.4-.1-.9-.3-1.5-.6-2.6-1.1-4.3-3.8-4.4-4-.1-.2-1.1-1.4-1.1-2.7s.7-1.9.9-2.2c.2-.2.5-.3.7-.3h.5c.2 0 .4 0 .6.4l.9 2.1c.1.2.1.4 0 .6l-.4.6-.5.5c-.2.2-.3.3-.1.6.2.3.8 1.4 1.8 2.2 1.3 1.1 2.3 1.5 2.6 1.6.3.1.5.1.7-.1l1-1.2c.2-.3.4-.2.7-.1l2 1c.3.1.5.2.6.4 0 .1 0 .7-.2 1.3z"/>', true),
  telegram: SVG('<path d="M21.6 4.3 2.8 11.5c-1 .4-.9 1.7-.2 2l4.8 1.5 1.8 5.7c.2.8 1.3 1 1.8.3l2.6-3.1 4.9 3.6c.8.6 1.9.1 2.1-.8l3-15.1c.2-1.1-.9-2-2-1.3zM8.6 14.8l8.7-7.6c.3-.3.6.1.4.3l-7.2 7.2-.3 2.9z"/>', true),
  messenger: SVG('<path d="M12 2a10 10 0 0 0-10 9.9c0 3.1 1.5 5.9 3.9 7.7V22l3.7-2c.7.2 1.5.3 2.4.3a10 10 0 0 0 0-20.3zm1.1 13.4-2.6-2.7-4.9 2.7 5.5-5.9 2.6 2.7 4.9-2.7z"/>', true),
  link: SVG('<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3A4 4 0 0 0 11 18.7l1-1"/>'),
};
const BRAND = { facebook: '#1877f2', instagram: 'linear-gradient(45deg,#feda75,#fa7e1e,#d62976,#962fbf,#4f5bd5)', youtube: '#ff0000', x: '#000000', whatsapp: '#25d366', telegram: '#26a5e4', messenger: 'linear-gradient(45deg,#00b2ff,#0068ff)', tiktok: '#000000', linkedin: '#0a66c2', snapchat: '#fffc00', link: '#555555' };
const iconFor = (u) => { const h = String(u || '').toLowerCase(); return h.includes('wa.me') || h.includes('whatsapp.') ? 'whatsapp' : h.includes('t.me') || h.includes('telegram.') ? 'telegram' : h.includes('m.me') || h.includes('messenger.') ? 'messenger' : h.includes('instagram.') ? 'instagram' : h.includes('facebook.') || h.includes('fb.com') || h.includes('fb.me') ? 'facebook' : h.includes('youtube.') || h.includes('youtu.be') ? 'youtube' : h.includes('x.com') || h.includes('twitter.') ? 'x' : h.includes('tiktok.') ? 'tiktok' : h.includes('linkedin.') ? 'linkedin' : h.includes('snapchat.') ? 'snapchat' : 'link'; };
const socialLink = (x, ex) => `<a ${ex(x.url)}>${SOCIAL_ICONS[iconFor(x.url)]}<span>${esc(x.name)}</span></a>`;
const fileOk = (u) => u && fs.existsSync('.' + (u.startsWith('/') ? u : '/' + u));
const srcKey = (u) => String(u || '').trim().toLowerCase().replace(/^https?:\/\//, '').replace(/^www\./, '').replace(/\/+$/, '');
const xsrcs = (i) => {
  const seen = new Set(); const main = srcKey(i && i.source_url); if (main) seen.add(main);
  const out = [];
  for (const s of (Array.isArray(i && i.sources) ? i.sources : [])) {
    const k = srcKey(s && s.url); if (!k || seen.has(k)) continue; seen.add(k); out.push(s);
  }
  return out;
};
const ICONS = {
  live: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="2.2" fill="#fff" stroke="none"/><path d="M7.8 7.8a6 6 0 0 0 0 8.4M16.2 7.8a6 6 0 0 1 0 8.4M4.9 4.9a10 10 0 0 0 0 14.2M19.1 4.9a10 10 0 0 1 0 14.2"/></svg>',
  video: '<svg viewBox="0 0 24 24"><rect x="2.5" y="6" width="13" height="12" rx="2.5"/><path d="M15.5 10.5l6-3.5v10l-6-3.5z"/></svg>',
  photo: '<svg viewBox="0 0 24 24"><path d="M3 8.5A2.5 2.5 0 0 1 5.5 6h2l1.6-2h5.8L16.5 6h2A2.5 2.5 0 0 1 21 8.5v9a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 17.5z"/><circle cx="12" cy="13" r="3.8"/></svg>',
};
const mdInline = (s) => esc(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
  .replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g, '<a href="$2" rel="nofollow noopener noreferrer" target="_blank">$1</a>')
  .replace(/\[([^\]]+)\]\((\/[^)\s]*)(?:\s+&quot;([^)]*?)&quot;)?\)/g, (m, txt, href, ti) => `<a href="${href}"${ti ? ` title="${ti}"` : ''}>${txt}</a>`);
const md = (src) => {
  const out = []; let list = []; let hn = 0;
  const flush = () => { if (list.length) { out.push('<ul>' + list.map((x) => `<li>${mdInline(x)}</li>`).join('') + '</ul>'); list = []; } };
  for (const para of String(src || '').replace(/\r/g, '').split(/\n{2,}/)) {
    for (const line of para.split('\n').filter(Boolean)) {
      if (/^##\s+/.test(line)) { flush(); hn++; out.push(`<h2 id="sec-${hn}">${mdInline(line.replace(/^##\s+/, ''))}</h2>`); }
      else if (/^###\s+/.test(line)) { flush(); out.push(`<h3>${mdInline(line.replace(/^###\s+/, ''))}</h3>`); }
      else if (/^[-*]\s+/.test(line)) list.push(line.replace(/^[-*]\s+/, ''));
      else { flush(); out.push(`<p>${mdInline(line)}</p>`); }
    }
    flush();
  }
  return out.join('\n');
};
const ytId = (u) => { const m = String(u || '').match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/))([\w-]{11})/); return m ? m[1] : ''; };
// uploadDate for VideoObject: valid ISO 8601 with a timezone offset (Africa/Cairo when the source has none). Returns '' when invalid.
const isoUpload = (raw) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2})(?::(\d{2}))?(?:\.\d+)?)?\s*(Z|[+-]\d{2}:?\d{2})?$/.exec(String(raw || '').trim());
  if (!m) return '';
  const [, y, mo, d, hh = '00', mi = '00', ss = '00', tz] = m;
  const t = new Date(Date.UTC(+y, +mo - 1, +d, +hh, +mi, +ss));
  if (t.getUTCFullYear() !== +y || t.getUTCMonth() !== +mo - 1 || t.getUTCDate() !== +d || +hh > 23 || +mi > 59 || +ss > 59) return '';
  let off = tz && tz !== 'Z' ? (tz.length === 5 ? tz.slice(0, 3) + ':' + tz.slice(3) : tz) : tz === 'Z' ? 'Z' : '';
  if (!off) {
    try { const p = new Intl.DateTimeFormat('en-US', { timeZone: 'Africa/Cairo', timeZoneName: 'longOffset' }).formatToParts(new Date(Date.UTC(+y, +mo - 1, +d, 12))).find((x) => x.type === 'timeZoneName'); const g = /GMT([+-])(\d{1,2})(?::(\d{2}))?/.exec(p ? p.value : ''); off = g ? `${g[1]}${g[2].padStart(2, '0')}:${g[3] || '00'}` : '+02:00'; } catch (e) { off = '+02:00'; }
  }
  return `${y}-${mo}-${d}T${hh}:${mi}:${ss}${off}`;
};
const artDate = (a) => String(a.date || '').slice(0, 10);
const readJson = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));

// ---------- load content for both languages ----------
// Share cards (og:image) are drawn at request time by the worker (worker.js / share-render.mjs).
// The build only points each page at its card url, so no image files are generated.
const cardUrl = (lang, slug) => '/share/' + lang + '/' + slug + '.jpg';

const DATA = {};
for (const lang of LANGS) {
  const base = `content/${lang}`;
  let d = {};
  try { d = readJson(`${base}/site.json`); } catch (e) {}
  // section files (content/<lang>/<section>.json) override the same keys of the old site.json
  for (const f of fs.existsSync(base) ? fs.readdirSync(base).sort() : []) {
    if (!f.endsWith('.json') || f === 'site.json') continue;
    try { const o = readJson(`${base}/${f}`); if (o && typeof o === 'object' && !Array.isArray(o)) { if (/^works-(live|videos|reels|albums)\.json$/.test(f)) d[f.slice(0, -5)] = o; else for (const k of Object.keys(o)) d[k] = o[k]; } } catch (e) { console.log('skipped unreadable ' + base + '/' + f); }
  }
  // works split into 4 small admin files; old works.json stays as fallback
  const SPLIT_WORKS = [['works-live', 'live'], ['works-videos', 'videos'], ['works-reels', 'reels'], ['works-albums', 'photos']];
  const mergedWorks = [];
  let anySplit = false;
  for (const [key, ty] of SPLIT_WORKS) {
    const secs = d[key] && Array.isArray(d[key].sections) ? d[key].sections : null;
    if (secs) { anySplit = true; for (const s of secs) if (s && s.name) { const bulk = (Array.isArray(s.photos_bulk) ? s.photos_bulk : []).filter((u) => typeof u === 'string' && u.trim()).map((u) => ({ image: u })); const { photos_bulk, ...rest } = s; mergedWorks.push({ ...rest, ...(bulk.length ? { photos: [...(Array.isArray(s.photos) ? s.photos : []), ...bulk] } : {}), type: ty }); } }
    delete d[key];
  }
  if (anySplit) d.works = mergedWorks;
  const articles = (d.articles || []).filter((a) => a && a.slug && a.title && (!a.draft || process.env.INCLUDE_DRAFTS))
    .sort((x, y) => String(y.date).localeCompare(String(x.date)));
  const pages = ['about', 'contact', 'privacy'].filter((k) => d.pages && d.pages[k] && d.pages[k].title && String(d.pages[k].body || '').trim()).map((k) => ({ slug: k, ...d.pages[k] }));
  DATA[lang] = { d, articles, pages, faqs: d.faq || [] };
}
{
  let u = String((DATA.ar.d.settings || {}).siteUrl || '').trim().replace(/\/+$/, '');
  if (u && !/^https?:\/\//i.test(u)) u = 'https://' + u;
  if (/^https?:\/\/[^\s/]+\.[^\s/]+$/i.test(u)) SITE = u; else if (u) console.log('settings.siteUrl ignored (not a plain domain): ' + u);
}
// Arabic is the single source for entry. English only overrides prose; shared data always comes from Arabic,
// and empty English prose falls back to the Arabic text so no blanks appear.
const SHARED = [/^hero\.eyebrow$/, /^hero\.image$/, /^about\.image$/, /^works\.\d+\.(videos|type)$/, /^services\.\d+\.icon$/, /^videos\.\d+\.(url|youtube|facebook|drive)$/, /^packages\.\d+\.(price|hot)$/, /^clients$/, /^sections\./, /^socials\.\d+\.url$/, /^settings\.(articlesContactImage|mapCoords|whatsapp|phone|email|map|siteUrl)$/, /^logo\.image$/, /^favicon$/];
const isShared = (p) => SHARED.some((r) => r.test(p));
const mergeEn = (a, e, p = '') => {
  // album photos: the image list is shared from Arabic, but each photo's alt is prose and comes from English
  if (/^works\.\d+\.photos$/.test(p)) {
    const arA = Array.isArray(a) ? a : [], enA = Array.isArray(e) ? e : [];
    return arA.map((x, i) => (enA[i] && String(enA[i].alt || '').trim() ? { ...x, alt: enA[i].alt } : x));
  }
  if (isShared(p)) return a;
  if (Array.isArray(a)) return a.map((x, i) => mergeEn(x, Array.isArray(e) ? e[i] : undefined, `${p}${p ? '.' : ''}${i}`));
  if (a && typeof a === 'object') { const o = {}; for (const k of Object.keys(a)) o[k] = mergeEn(a[k], e && typeof e === 'object' ? e[k] : undefined, `${p}${p ? '.' : ''}${k}`); return o; }
  return e === undefined || e === null || String(e).trim() === '' ? a : e;
};
{
  const ar = DATA.ar.d, en = DATA.en.d;
  const merged = mergeEn({ ...ar, articles: undefined, pages: undefined }, { ...en, articles: undefined, pages: undefined });
  merged.articles = en.articles || []; merged.pages = en.pages || {};
  merged.labels = en.labels || {}; // button/menu labels are per language, never inherited from Arabic
  // reviews and FAQ are prose that cannot be shown in Arabic on an English page: keep only items that have English text
  merged.reviews = (ar.reviews || []).map((a, i) => { const e = (en.reviews || [])[i] || {}; return { ...a, who: e.who || a.who, what: e.what || a.what, image: a.image, text: e.text || '' }; }).filter((r) => r && (r.image || String(r.text || '').trim()));
  merged.faq = (en.faq || []).filter((f) => f && String(f.q || '').trim() && String(f.a || '').trim());
  DATA.en.d = merged; DATA.en.faqs = merged.faq;
}
// tags: normalized per article; slug keeps Arabic letters, dashes for spaces
const artTags = (a) => (Array.isArray(a.tags) ? a.tags : []).map((t) => String(t || '').trim()).filter(Boolean);
const tslug = (t) => t.replace(/\s+/g, '-').replace(/[\/\\?#%&]/g, '');
const tagMapOf = (list) => { const m = new Map(); for (const a of list) for (const tg of artTags(a)) { if (!m.has(tg)) m.set(tg, []); m.get(tg).push(a); } return m; };
// event tags: separate from article tags; AR and EN tags are paired by position, the page slug comes from the English tag (or Arabic when none)
const evTags = (i) => { const a = Array.isArray(i.tags) ? i.tags : [], e = Array.isArray(i.tags_en) ? i.tags_en : []; return a.map((t, k) => ({ ar: String(t || '').trim(), en: String(e[k] || '').trim() })).filter((x) => x.ar).map((x) => ({ ...x, slug: (x.en || x.ar).toLowerCase().replace(/[^a-z0-9\u0600-\u06ff]+/g, '-').replace(/^-+|-+$/g, '') })); };
const evTagPath = (slug) => `/events/tags/${encodeURIComponent(slug)}/`;
// ---------- events section (Arabic only): paths ----------
const EV_SEC = { x: ['exhibitions', 'معارض ومؤتمرات'], s: ['championships', 'البطولات الرياضية'], g: ['gulf', 'معارض ومؤتمرات الخليج'] };
// Section pages carry their own share card. /events/ has no card of its own, so it takes the
// exhibitions card (the largest section); the gulf hub takes the gulf card.
const SEC_CARD = { '/events/': '/uploads/events-card-exhibitions.jpg', '/events/exhibitions/': '/uploads/events-card-exhibitions.jpg', '/events/championships/': '/uploads/events-card-championships.jpg', '/events/gulf/': '/uploads/events-card-gulf.jpg' };
const PAGE_IMG = { about: '/uploads/about-onair.jpg', contact: '/uploads/contact-studio.jpg' };
const evOf0 = (d) => { const e = d && d.events; if (!e || !Array.isArray(e.items)) return null; const groups = (d.eventGroups || []).filter((g) => g && g.id && g.slug); const items = e.items.filter((i) => i && i.slug && i.name && !i.hidden && groups.some((g) => g.id === i.group)); return items.length ? { groups, items } : null; };
const AMN = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر']; const evKey = (x) => { const s = String(x || '').trim(); if (/^لم يتم/.test(s)) return 9e9; const y = s.match(/(\d{4})/), dn = s.match(/(\d{1,2})/); let m = -1, pos = 1e9; AMN.forEach((n, k) => { const q = s.indexOf(n); if (q >= 0 && q < pos) { pos = q; m = k; } }); return y && m >= 0 ? (+y[1]) * 10000 + (m + 1) * 100 + (dn ? +dn[1] : 1) : 9e9; };
const evSorted = (arr) => arr.map((x, k) => [x, k]).sort((p, q) => (evKey(p[0].dates) - evKey(q[0].dates)) || (p[1] - q[1])).map((p) => p[0]);
const evChev = (r) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${r ? 'M9 6l6 6-6 6' : 'M15 6l-6 6 6 6'}" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const evNavHtml = (arr, k, { url, esc, nm, dt, lp, ln, rtl }) => { const pv = arr[k - 1], nx = arr[k + 1]; if (!pv && !nx) return ''; const card = (x, lab, ch, first, col) => `<a class="ow-anav ow-enav"${col ? ' style="grid-column:2"' : ''} href="${url(`/events/${x.slug}/`)}" title="${esc(nm(x))}"><span class="ow-anav-h">${first ? ch : ''}<span>${lab}</span>${first ? '' : ch}</span><span class="ow-anav-t"><b>${esc(nm(x))}</b><small>${esc(dt(x))}</small></span></a>`; return `<nav class="ow-anavs ow-enavs">${pv ? card(pv, lp, evChev(rtl), true, false) : ''}${nx ? card(nx, ln, evChev(!rtl), false, !pv) : ''}</nav>`; };
const bdiLatin = (s) => s.replace(/\(([^()]*[A-Za-z][^()]*)\)/g, '<bdi dir="ltr">($1)</bdi>');
const shortLabel = (s) => s.replace(/\s*\([^()]*[A-Za-z][^()]*\)\s*/g, ' ').replace(/\s+/g, ' ').trim();
const artSecChips = (a, p) => String(a.body || '').split('\n').filter((l) => /^##\s+/.test(l)).slice(0, 5).map((l, i) => ({ href: `${p}#sec-${i + 1}`, name: l.replace(/^##\s+/, '').replace(/\*\*/g, '').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1') }));
const alsoSearchHtml = (label, rows, { url, esc }) => { const seen = new Set(); const uniq = rows.filter((r) => (seen.has(r.href) ? false : (seen.add(r.href), true))).slice(0, 5); return uniq.length ? `<section class="ow-alsos"><h3 class="ow-alsos-h">${label}</h3><div class="ow-pills">${uniq.map((r) => `<a href="${url(r.href)}" title="${esc(r.name)}">${bdiLatin(esc(shortLabel(r.name)))}</a>`).join('')}</div></section>` : ''; };
const evOf = (d) => { const r = evOf0(d); return r ? { groups: r.groups, items: evSorted(r.items) } : r; };
const evOkEn = (ev) => { const gs = ev.groups.filter((g) => g.name_en && g.desc_en); const its = ev.items.filter((i) => i.about_en && i.dates_en && i.name_en && gs.some((g) => g.id === i.group)); return { gs, its }; };
const evPathsEn = (ev) => { const { gs, its } = evOkEn(ev); if (!its.length) return []; const out = ['/events/', '/events/exhibitions/', '/events/championships/']; if (its.some((i) => gs.some((g) => g.id === i.group && g.kind === 'g'))) out.push('/events/gulf/'); for (const g of gs) { if (!g.hidden && g.kind !== 'g' && its.filter((i) => i.group === g.id).length >= 3) out.push(`/events/${EV_SEC[g.kind][0]}/${g.slug}/`); } for (const i of its) out.push(`/events/${i.slug}/`); for (const sg of new Set(its.flatMap((i) => evTags(i).filter((t) => t.en).map((t) => t.slug)))) out.push(evTagPath(sg)); return out; };
const evPaths = (ev) => { const out = ['/events/', '/events/exhibitions/', '/events/championships/']; if (ev.items.some((i) => ev.groups.some((g) => g.id === i.group && g.kind === 'g'))) out.push('/events/gulf/'); for (const g of ev.groups) { if (!g.hidden && g.kind !== 'g' && ev.items.filter((i) => i.group === g.id).length >= 3) out.push(`/events/${EV_SEC[g.kind][0]}/${g.slug}/`); } for (const i of ev.items) out.push(`/events/${i.slug}/`); for (const sg of new Set(ev.items.flatMap((i) => evTags(i).map((t) => t.slug)))) out.push(evTagPath(sg)); return out; };
// which paths (without language prefix) exist per language

// Internal keyword links: first occurrence of each phrase per page, only in body paragraphs/list items of article and event pages (never headings, links, buttons).
const autoLink = (html, rel, items) => {
  if (!items.length || !(rel.startsWith('articles/') || rel.startsWith('events/')) || rel === 'articles/index.html' || /^articles\/tags/.test(rel)) return html;
  const self = '/' + rel.replace(/index\.html$/, '');
  const list = items.filter((i) => i && i.phrase && i.target && i.target !== self).sort((a, b) => b.phrase.length - a.phrase.length);
  if (!list.length) return html;
  const esc2 = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const re = new RegExp(list.map((i) => esc2(i.phrase)).join('|'), 'g');
  const map = new Map(list.map((i) => [i.phrase, i.target]));
  const used = new Set();
  const SKIP = new Set(['a', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'button', 'script', 'style', 'svg', 'nav', 'header', 'footer', 'aside', 'title', 'head', 'label', 'figcaption']);
  const OK = new Set(['p', 'li', 'span']);
  const VOID = new Set(['br', 'img', 'hr', 'input', 'meta', 'link', 'source', 'path']);
  const stack = [];
  return html.split(/(<[^>]+>)/).map((tok) => {
    if (tok[0] === '<') {
      const m = tok.match(/^<(\/?)([a-zA-Z0-9]+)([^>]*)>/); if (!m) return tok;
      const n = m[2].toLowerCase();
      if (VOID.has(n) || /\/>$/.test(tok)) return tok;
      if (m[1]) { const k = stack.lastIndexOf(n); if (k >= 0) stack.length = k; } else stack.push(n);
      return tok;
    }
    if (!tok.trim() || stack.some((n) => SKIP.has(n)) || !stack.some((n) => OK.has(n))) return tok;
    if (stack.includes('div') && false) return tok;
    return tok.replace(re, (ph) => { if (used.has(ph)) return ph; used.add(ph); return `<a class="ow-al" href="${map.get(ph)}">${ph}</a>`; });
  }).join('');
};
const PATHS = {};
for (const lang of LANGS) {
  const x = DATA[lang];
  PATHS[lang] = new Set(['/', ...x.pages.map((p) => `/${p.slug}/`), '/articles/', ...(x.faqs.length ? ['/faq/'] : []), ...x.articles.map((a) => `/articles/${a.slug}/`), ...[...tagMapOf(x.articles).keys()].map((tg) => `/tags/${encodeURIComponent(tslug(tg))}/`), ...(lang === 'ar' && evOf(x.d) ? evPaths(evOf(x.d)) : []), ...(lang === 'en' && evOf(x.d) ? evPathsEn(evOf(x.d)) : [])]);
}
// tag archives: an article's AR and EN tags are paired by position, so each tag page can point at
// its counterpart in the other language. Tags that do not pair cleanly get no alternate.
const TAGPAIR = {}; // a path in either language -> { ar: path, en: path }
{
  const enBySlug = new Map(DATA.en.articles.map((a) => [a.slug, a]));
  const fwd = new Map();
  for (const a of DATA.ar.articles) {
    const b = enBySlug.get(a.slug);
    if (!b) continue;
    const at = artTags(a), bt = artTags(b);
    if (!at.length || at.length !== bt.length) continue;
    for (let i = 0; i < at.length; i++) {
      const ap = `/tags/${encodeURIComponent(tslug(at[i]))}/`, bp = `/tags/${encodeURIComponent(tslug(bt[i]))}/`;
      if (fwd.has(ap) && fwd.get(ap) !== bp) { fwd.set(ap, null); continue; }
      fwd.set(ap, bp);
    }
  }
  const back = new Map();
  for (const [ap, bp] of fwd) { if (!bp) continue; if (back.has(bp) && back.get(bp) !== ap) { back.set(bp, null); continue; } back.set(bp, ap); }
  for (const [ap, bp] of fwd) if (bp && back.get(bp) === ap) { TAGPAIR[ap] = { ar: ap, en: bp }; TAGPAIR[bp] = { ar: ap, en: bp }; }
}
const pathIn = (l, p) => (TAGPAIR[p] ? TAGPAIR[p][l] : p);
// event pages: optional extra facts (i.extra_facts / i.extra_facts_en), a value may be {text,url} for a link
const factVal = (v, esc) => {
  // a leading slash is one of our own pages: link it in place, with no nofollow and no new tab
  if (v && typeof v === 'object' && /^\//.test(String(v.url || ''))) return `<a href="${esc(v.url)}">${esc(v.text)}</a>`;
  if (v && typeof v === 'object') return `<a href="${esc(v.url)}" rel="nofollow noopener noreferrer" target="_blank">${esc(v.text)}</a>`;
  const t = String(v == null ? '' : v);
  return /^[+]?[\d][\d\s()+-]{5,}$/.test(t.trim()) ? `<span dir="ltr">${esc(t)}</span>` : esc(t);
};
// Arabic counting for event counts in meta descriptions: 3-10 takes the plural
const arEvN = (n) => (n === 1 ? 'فعالية واحدة' : n === 2 ? 'فعاليتين' : n <= 10 ? `${n} فعاليات` : `${n} فعالية`);
// meta descriptions: keep them inside the ~160 characters search shows
const clipDesc = (s, max = 158) => { const v = String(s || '').replace(/\s+/g, ' ').trim(); if (v.length <= max) return v; const cut = v.slice(0, max - 1); const sp = cut.lastIndexOf(' '); return (sp > 60 ? cut.slice(0, sp) : cut).replace(/[\s,;:.\-–—]+$/, '') + '…'; };
const alternates = (p) => LANGS.filter((l) => PATHS[l].has(pathIn(l, p)));
const hreflangTags = (p) => {
  const alts = alternates(p);
  if (alts.length < 2) return '';
  return alts.map((l) => `<link rel="alternate" hreflang="${l}" href="${SITE}${PFX[l]}${pathIn(l, p)}">`).join('\n') + `\n<link rel="alternate" hreflang="x-default" href="${SITE}${pathIn('ar', p)}">`;
};

fs.rmSync('dist', { recursive: true, force: true });
fs.mkdirSync('dist', { recursive: true });
fs.copyFileSync('style.css', 'dist/style.css');
if (fs.existsSync('favicon.ico')) fs.copyFileSync('favicon.ico', 'dist/favicon.ico');
for (const dir of ['content', 'admin', 'uploads']) if (fs.existsSync(dir)) fs.cpSync(dir, path.join('dist', dir), { recursive: true });

// ---------- lightweight photo thumbnails ----------
// Sliders, the album ring and the photo marquee show a small webp (520px) so pages stay light;
// the lightbox always loads the original full-quality file (data-full). Thumbnails are generated
// here at build time, so dashboard uploads need no extra step. If sharp is not installed, the
// site still builds: thumbOf falls back to the original image.
const thumbName = (u) => '/uploads/_th/' + crypto.createHash('md5').update(u).digest('hex').slice(0, 12) + '.webp';
const photoUrls = new Set();
for (const w of (DATA.ar.d.works || [])) for (const p of (w.photos || [])) if (p && p.image) photoUrls.add(String(p.image));
for (const r of (DATA.ar.d.reviews || [])) if (r && r.image) photoUrls.add(String(r.image));
let sharpMod = null;
try { sharpMod = (await import('sharp')).default; } catch (e) { console.log('sharp unavailable: photo thumbnails skipped, originals will be used'); }
const thGenerated = new Set();
if (sharpMod) {
  for (const u of photoUrls) {
    const m = String(u).match(/^\/uploads\/(.+)$/);
    if (!m) continue;
    const src = path.join('uploads', decodeURIComponent(m[1]));
    if (!fs.existsSync(src)) continue;
    const out = path.join('dist', thumbName(u));
    fs.mkdirSync(path.dirname(out), { recursive: true });
    try { await sharpMod(src).rotate().resize({ width: 520, withoutEnlargement: true }).webp({ quality: 78 }).toFile(out); thGenerated.add(u); }
    catch (e) { console.log('thumb failed: ' + u); }
  }
  console.log('photo thumbs: ' + thGenerated.size + ' of ' + photoUrls.size);
}
const thumbOf = (u) => { const su = String(u || ''); return thGenerated.has(su) ? thumbName(su) : su; };
// ---------- full-size WebP for every uploaded image ----------
// Each <img> that points at a local jpg/png is wrapped in a <picture> with a WebP source and the
// original file as the fallback, so browsers that do not read WebP still get the old image. The
// WebP is generated here at build time (dashboard uploads need no extra step) and never replaces
// the original, so every old path keeps working. Width and height come from the real file, and
// images below the fold get loading="lazy" so the first screen stays light.
const wpHash = (u) => '/uploads/_wp/' + crypto.createHash('md5').update(u).digest('hex').slice(0, 12) + '.webp';
const wpInfo = new Map();
const IMG_EXT = /\.(jpe?g|png)$/i;
if (sharpMod && fs.existsSync('uploads')) {
  const files = fs.readdirSync('uploads').filter((f) => IMG_EXT.test(f) && fs.statSync(path.join('uploads', f)).isFile());
  for (const f of files) {
    const src = path.join('uploads', f);
    const out = path.join('dist', wpHash('/uploads/' + f));
    fs.mkdirSync(path.dirname(out), { recursive: true });
    try {
      const q = /\.png$/i.test(f) ? { quality: 88, alphaQuality: 90 } : { quality: 82 };
      const meta = await sharpMod(src).rotate().resize({ width: 1600, height: 1600, fit: 'inside', withoutEnlargement: true }).webp({ ...q, effort: 5 }).toFile(out);
      wpInfo.set('/uploads/' + f, { webp: wpHash('/uploads/' + f), w: meta.width, h: meta.height });
    } catch (e) { console.log('webp failed: ' + f); }
  }
  console.log('webp: ' + wpInfo.size + ' of ' + files.length);
}
const EAGER_RE = /ow-hero-img|ow-cover|ow-hero-logo|ow-logo\b/;
const optimizeImages = (html) => {
  if (!wpInfo.size) return html;
  return html.split(/(<picture[\s\S]*?<\/picture>)/i).map((seg) => {
    if (/^<picture/i.test(seg)) return seg;
    return seg.replace(/<img\b[^>]*>/gi, (tag) => {
      const m = tag.match(/\ssrc="([^"]+)"/i);
      const info = m && wpInfo.get(m[1]);
      if (!info) return tag;
      let out = tag;
      if (!/\swidth=/i.test(out) && !/\sheight=/i.test(out)) out = out.replace(/<img/i, `<img width="${info.w}" height="${info.h}"`);
      if (!/\sloading=/i.test(out)) out = out.replace(/<img/i, `<img loading="${EAGER_RE.test(out) ? 'eager' : 'lazy'}"`);
      if (!/\sdecoding=/i.test(out)) out = out.replace(/<img/i, '<img decoding="async"');
      return `<picture class="wp-pic"><source type="image/webp" srcset="${info.webp}">${out}</picture>`;
    });
  }).join('');
};
const imgFb = 'onerror="this.onerror=null;if(this.dataset.full)this.src=this.dataset.full"';
let placeholderCount = 0;
const sitemapEntries = [];
const today = new Date().toISOString().slice(0, 10);

function buildLang(lang) {
  const LABEL_KEYS = ['menu', 'home', 'mServices', 'mWork', 'mPackages', 'mClients', 'articles', 'faq', 'about', 'contact', 'seeWork', 'askPkg', 'waBtn', 'allArticles', 'allFaq', 'talkWa', 'ready', 'readyWa', 'floatWa', 'phone', 'whatsapp', 'address', 'email', 'openMap', 'viewShot', 'revDef', 'watchFb', 'watchDr'];
  const labelOverrides = {};
  for (const k of LABEL_KEYS) { const v = DATA[lang].d.labels && DATA[lang].d.labels[k]; if (typeof v === 'string' && v.trim() && !/^\[.*\]$/.test(v.trim())) labelOverrides[k] = v.trim(); }
  const s = { ...S[lang], ...labelOverrides };
  const P = PFX[lang];
  const other = s.switchLang;
  const { d, articles, pages, faqs } = DATA[lang];
  // Default hero for pages that have no photo of their own (sections, groups, tag pages, static pages).
  // One default cover per language, each with a light-theme version; dark is the default.
  const DEF_ALT = lang === 'ar' ? 'ون واي ميديا، فريق تصوير وبث مباشر' : 'OneWay Media photography, videography and live streaming team';
  const DEF_DK = lang === 'ar' ? '/uploads/default-hero.jpg' : '/uploads/default-hero-en.jpg';
  const DEF_LT = lang === 'ar' ? '/uploads/default-hero-light.jpg' : '/uploads/default-hero-en-light.jpg';
  const DEF_HERO = !fileOk(DEF_DK) ? '' : '<div class="ev-hero ev-hero-def"><img class="dk" src="' + DEF_DK + '" alt="' + DEF_ALT + '" loading="eager" decoding="async">' + (fileOk(DEF_LT) ? '<img class="lt" src="' + DEF_LT + '" alt="' + DEF_ALT + '" loading="lazy" decoding="async">' : '') + '</div>';
  const defHero = (img) => (img || !DEF_HERO ? '' : DEF_HERO);
  const outDir = path.join('dist', P);
  const extLinks = (html) => html.replace(/<a\s[^>]*>/gi, (tag) => {
    const m = tag.match(/\shref="(https?:\/\/[^"]*)"/i); if (!m) return tag;
    let host = ''; try { host = new URL(m[1]).host; } catch { return tag; }
    let own = ''; try { own = new URL(SITE).host; } catch {}
    if (host === own) return tag;
    if (FOLLOW_HOSTS.has(host)) {
      const t2 = tag.replace(/\s(target|rel)="[^"]*"/gi, '');
      return t2.slice(0, -1) + ' target="_blank" rel="noopener noreferrer">';
    }
    const nf = /\srel="[^"]*nofollow/i.test(tag);
    const t = tag.replace(/\s(target|rel)="[^"]*"/gi, '');
    return t.slice(0, -1) + ` target="_blank" rel="nofollow noopener noreferrer">`;
  });
  // Add a title to every <a> that has none (tooltip + SEO), built from the link's own label.
  const unEnt = (v) => String(v == null ? '' : v)
    .replace(/&nbsp;/g, ' ').replace(/&quot;/g, '"').replace(/&#0*39;|&#x27;/gi, "'")
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&#(\d+);/g, (m, d) => String.fromCharCode(+d))
    .replace(/&amp;/g, '&');
  const tagTxt = (h) => unEnt(String(h).replace(/<svg[\s\S]*?<\/svg>/gi, ' ').replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ').trim();
  const attrOf = (attrs, n) => { const x = attrs.match(new RegExp('\\s' + n + '\\s*=\\s*"([^"]*)"', 'i')); return x ? x[1] : ''; };
  const tagEnd = (html, i) => { let q = ''; for (let k = i + 1; k < html.length; k++) { const ch = html[k]; if (q) { if (ch === q) q = ''; } else if (ch === '"' || ch === "'") q = ch; else if (ch === '>') return k; } return -1; };
  const linkTitle = (attrs, inner) => {
    const href = attrOf(attrs, 'href'), cls = attrOf(attrs, 'class'), aria = attrOf(attrs, 'aria-label'), hl = attrOf(attrs, 'hreflang');
    const isEn = lang === 'en';
    let title = '';
    if (/ow-lang/.test(cls) && hl) title = hl === 'ar' ? (isEn ? 'Arabic version of this page' : 'النسخة العربية من هذه الصفحة') : (isEn ? 'English version of this page' : 'النسخة الإنجليزية من هذه الصفحة');
    else if (/ow-brand/.test(cls)) title = isEn ? 'OneWay Media — home page' : 'ون واي ميديا — الصفحة الرئيسية';
    else if (/ow-share-b/.test(cls)) { const l = tagTxt(inner) || 'X'; title = isEn ? `Share on ${l}` : `شارك على ${l}`; }
    else if (/ow-ytlink|ow-fblink/.test(cls)) title = /drive\.google/i.test(href) ? (isEn ? 'Watch the video on Google Drive' : 'مشاهدة الفيديو على جوجل درايف') : /facebook/i.test(href) ? (isEn ? 'Watch the video on Facebook' : 'مشاهدة الفيديو على فيسبوك') : (isEn ? 'Watch the video on YouTube' : 'مشاهدة الفيديو على يوتيوب');
    else if (/ow-pg/.test(cls) && /^\d+$/.test(tagTxt(inner))) title = isEn ? `Page ${tagTxt(inner)}` : `صفحة ${tagTxt(inner)}`;
    if (!title) { const b = inner.match(/<b[^>]*>([\s\S]*?)<\/b>/i); if (b) title = tagTxt(b[1]); }
    if (!title) title = tagTxt(inner);
    if (!title && aria) title = unEnt(aria);
    if (!title) { const im = inner.match(/<img\b[^>]*\salt\s*=\s*"([^"]*)"/i); if (im && im[1].trim()) title = unEnt(im[1]); }
    if (!title) {
      if (/^tel:/.test(href)) title = isEn ? 'Call us' : 'اتصال تليفوني';
      else if (/wa\.me|whatsapp/i.test(href)) title = isEn ? 'Chat with OneWay Media on WhatsApp' : 'محادثة واتساب مع ون واي ميديا';
      else if (/^mailto:/.test(href)) title = isEn ? 'Send us an email' : 'ابعتلنا إيميل';
      else if (/^#/.test(href)) title = isEn ? 'Jump to section' : 'انتقال للقسم';
      else title = isEn ? 'Link' : 'لينك';
    }
    if (/ow-side-soc|ow-social/.test(cls) && title) title = isEn ? `${title} — OneWay Media` : `${title} — ون واي ميديا`;
    return title.replace(/\s+/g, ' ').trim().slice(0, 150);
  };
  const withTitles = (html) => {
    const keep = [];
    const stripped = String(html).replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, (m) => { keep.push(m); return '\u0000' + (keep.length - 1) + '\u0000'; });
    let out = '', i = 0;
    for (;;) {
      const j = stripped.indexOf('<a', i);
      if (j < 0) { out += stripped.slice(i); break; }
      const nx = stripped[j + 2] || '';
      if (!/[\s>]/.test(nx)) { out += stripped.slice(i, j + 2); i = j + 2; continue; }
      const te = tagEnd(stripped, j);
      if (te < 0) { out += stripped.slice(i); break; }
      const attrs = stripped.slice(j + 2, te);
      out += stripped.slice(i, j);
      if (/\stitle\s*=/i.test(attrs)) { out += stripped.slice(j, te + 1); i = te + 1; continue; }
      const close = stripped.toLowerCase().indexOf('</a>', te);
      if (close < 0) { out += stripped.slice(j, te + 1); i = te + 1; continue; }
      const inner = stripped.slice(te + 1, close);
      out += '<a' + attrs + ` title="${esc(linkTitle(attrs, inner))}">` + inner + '</a>';
      i = close + 4;
    }
    return out.replace(/\u0000(\d+)\u0000/g, (m, n) => keep[+n]);
  };
  const w = (rel, content) => { const f = path.join(outDir, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, (typeof content === 'string' && rel.endsWith('.html')) ? withTitles(optimizeImages(extLinks(lang === 'ar' ? autoLink(content, rel, (DATA.ar.d.autolinks || [])) : content))) : content); };
  const url = (p) => P + p;
  // <title> builder: keep the title inside ~60 characters, dropping the tail phrase first and the brand last
  const clipT = (t, max = 60) => { const str = String(t || '').replace(/\s+/g, ' ').trim(); if (str.length <= max) return str; const cut = str.slice(0, max - 1); const sp = cut.lastIndexOf(' '); return (sp > max * 0.55 ? cut.slice(0, sp) : cut).replace(/[\s–\-:،,|]+$/, '') + '…'; };
  const pickT = (list, max = 60) => { for (const c of list) { const t = String(c || '').replace(/\s+/g, ' ').trim(); if (t && t.length <= max) return t; } return clipT(list[list.length - 1] || '', max); };
  const pickTNoClip = (list, max = 60) => { for (const c of list) { const t = String(c || '').replace(/\s+/g, ' ').trim(); if (t && t.length <= max) return t; } return String(list[list.length - 1] || '').replace(/\s+/g, ' ').trim(); };
  const switchHref = (p) => (PATHS[other].has(pathIn(other, p)) ? PFX[other] + pathIn(other, p) : PFX[other] + '/');
  const switcher = (p) => `<a class="ow-lang" href="${switchHref(p)}" hreflang="${other}" lang="${other}">${s.switchLabel}</a>`;
  const t = d.titles;
  const wa = `https://wa.me/${d.settings.whatsapp}?text=` + encodeURIComponent(d.settings.whatsappMessage);
  const btn = (label) => `<a class="ow-btn" ${ext(wa)}>${esc(label)}</a>`;
  const on = (k) => !(d.sections && d.sections[k] === false);
  const sec = (cls, id, title, body) => id && !on(id) ? '' : `<section class="ow-sec ${cls}"${id ? ` id="${id}"` : ''}><h2>${esc(title)}</h2>${body}</section>`;
  const seo = d.seo || {};
  const title = seo.title || s.defTitle;
  const desc = seo.description || d.hero.text;
  const share = abs(seo.shareImage || '');
  const realSocials = d.socials.filter((x) => x.url && !/[\[\]]/.test(x.url));
  const SIDEBAR_SCRIPT = `<script>(function(){var mq=matchMedia('(min-width:1000px)');function f(){var b=document.querySelectorAll('.ev-sb-box:not(.ev-sb-soc-box)');for(var i=0;i<b.length;i++)b[i].open=mq.matches?true:i===0}f();try{mq.addEventListener('change',f)}catch(e){mq.addListener(f)}})();(function(){var a=document.querySelector('.ow-aside')||document.querySelector('.ev-sb');if(!a)return;var r=a.querySelector('.sb-range'),s=a.querySelector('.sb-stick');if(!r||!s)return;var hero=document.querySelector('.ow-cover')||document.querySelector('.ev-hero');function fit(){if(window.innerWidth<1000){r.style.height='';return}var at=a.getBoundingClientRect().top+window.pageYOffset;var hb=hero?hero.getBoundingClientRect().bottom+window.pageYOffset:at;var d=Math.max(0,Math.round(hb-at));r.style.height=(d+s.offsetHeight)+'px'}fit();window.addEventListener('load',fit);window.addEventListener('resize',fit);if(window.ResizeObserver&&hero){try{new ResizeObserver(fit).observe(hero)}catch(e){}}})();</script>`;
  const logoOk = fileOk(d.logo && d.logo.image);
  const logo = logoOk ? `<img class="ow-logo" src="${esc(d.logo.image)}" alt="${esc(d.logo.alt || s.logoAlt)}" height="56">` : `<span class="ow-wordmark">${esc(s.brand)}</span>`;

  const ld = {
    '@context': 'https://schema.org', '@type': 'LocalBusiness', name: s.bizName, url: SITE + url('/'), description: desc, inLanguage: lang,
    telephone: '+' + d.settings.whatsapp, email: d.settings.email,
    address: { '@type': 'PostalAddress', streetAddress: d.settings.address, addressLocality: s.city, addressRegion: s.region, addressCountry: 'EG' }, areaServed: (lang === 'ar' ? ['القاهرة', 'الجيزة', 'مدينة نصر', 'التجمع الخامس', 'العاصمة الإدارية الجديدة', 'مصر'] : ['Cairo', 'Giza', 'Nasr City', 'New Cairo', 'New Administrative Capital', 'Egypt']).map((n) => ({ '@type': n === 'Egypt' || n === 'مصر' ? 'Country' : 'AdministrativeArea', name: n })),
    hasMap: d.settings.map, sameAs: realSocials.map((x) => x.url),
  };
  if (share) ld.image = share;
  if (logoOk) ld.logo = abs(d.logo.image);

  const videoLd = [];
  const isFb = (u) => /^https?:\/\/([\w-]+\.)?(facebook\.com|fb\.watch)\//i.test(String(u || '').trim());
  const fbOf = (v) => { const u = String(v.facebook || (isFb(v.url) ? v.url : '') || '').trim(); return u ? (FBMAP[u] || u) : ''; };
  const fbLink = (fu) => `<a class="ow-fblink" href="${esc(fu)}" target="_blank" rel="noopener noreferrer">${SOCIAL_ICONS.facebook}<span>${s.watchFb}</span></a>`;
  const drId = (u) => { const m = String(u || '').match(/drive\.google\.com\/(?:file\/d\/|open\?(?:[^#]*&)?id=|uc\?(?:[^#]*&)?id=)([\w-]{10,})/i); return m ? m[1] : ''; };
  const driveOf = (v) => drId(v.drive) || drId(v.url);
  const drView = (id) => `https://drive.google.com/file/d/${id}/view`;
  const drLink = (id) => `<a class="ow-fblink ow-drl" href="${drView(id)}" target="_blank" rel="noopener noreferrer">${SOCIAL_ICONS.link}<span>${s.watchDr}</span></a>`;
  const ytCard0 = (v) => {
    const id = ytId(v.youtube) || ytId(v.url);
    const fu = fbOf(v);
    const dr = driveOf(v);
    const name = (lang === 'en' && String(v.title_en || '').trim()) || v.title || s.defVideo;
    if (!id && dr) {
      return `<div class="ow-yt"><a class="ow-ytlink ow-dr" href="${drView(dr)}" data-dr="${dr}" target="_blank" rel="noopener noreferrer"><span class="ow-fbbg">${SOCIAL_ICONS.link}<b>Google Drive</b></span><img class="ow-drthumb" src="https://drive.google.com/thumbnail?id=${dr}&amp;sz=w800" alt="${esc(name)}" loading="lazy" decoding="async" onerror="this.remove()"><span class="ow-ytplay">▶</span></a><p>${esc(name)}</p>${fu ? fbLink(fu) : ''}</div>`;
    }
    if (!id && fu) {
      return `<div class="ow-yt"><a class="ow-ytlink ow-fb" href="${esc(fu)}" data-fb="${esc(encodeURIComponent(fu))}" target="_blank" rel="noopener noreferrer"><span class="ow-fbbg">${SOCIAL_ICONS.facebook}<b>Facebook</b></span><span class="ow-ytplay">▶</span></a><p>${esc(name)}</p></div>`;
    }
    if (!id) return '';
    const thumb = `https://i.ytimg.com/vi/${id}/maxresdefault.jpg`;
    const thumbSd = `https://i.ytimg.com/vi/${id}/sddefault.jpg`;
    const thumbHq = `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
    const thumbErr = `var s=this.dataset.s||'';if(this.naturalWidth&&this.naturalWidth>320)return;this.classList.add('ow-lq');if(!s){this.dataset.s='1';this.src='${thumbSd}';}else if(s==='1'){this.dataset.s='2';this.src='${thumbHq}';}else{this.onerror=null;this.onload=null;}`;
    if (isoUpload(v.date)) videoLd.push({ '@context': 'https://schema.org', '@type': 'VideoObject', name, description: v.description || name, thumbnailUrl: thumbHq, uploadDate: isoUpload(v.date), embedUrl: `https://www.youtube.com/embed/${id}`, contentUrl: `https://www.youtube.com/watch?v=${id}` });
    return `<div class="ow-yt"><a class="ow-ytlink" href="https://www.youtube.com/watch?v=${id}" data-yt="${id}" target="_blank" rel="noopener noreferrer"><img src="${thumb}" alt="${esc(name)}" loading="lazy" decoding="async" width="1280" height="720" onload="${thumbErr}" onerror="${thumbErr}"><span class="ow-ytplay">▶</span></a><p>${esc(name)}</p>${fu ? fbLink(fu) : ''}${dr ? drLink(dr) : ''}</div>`;
  };
  const ytPlayJs = `document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('.ow-ytlink');if(!a)return;e.preventDefault();var f=document.createElement('iframe');f.src=a.dataset.dr?'https://drive.google.com/file/d/'+a.dataset.dr+'/preview':a.dataset.fb?'https://www.facebook.com/plugins/video.php?href='+a.dataset.fb+'&show_text=false&autoplay=true':'https://www.youtube-nocookie.com/embed/'+a.dataset.yt+'?autoplay=1&rel=0&modestbranding=1&playsinline=1&iv_load_policy=3';f.setAttribute('sandbox','allow-scripts allow-same-origin allow-presentation');f.allow='accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen';f.setAttribute('allowfullscreen','');f.referrerPolicy='strict-origin-when-cross-origin';f.title='${s.ytTitle}';f.className='ow-ytframe'+(a.dataset.dr?' ow-drframe':'');document.querySelectorAll('.ow-vwrap').forEach(function(w){if(w._orig){w.replaceWith(w._orig);}});var w=document.createElement('div');w.className='ow-vwrap';w._orig=a;var fb=document.createElement('button');fb.type='button';fb.className='ow-fsbtn';fb.setAttribute('aria-label','${s.dir === 'rtl' ? 'ملء الشاشة' : 'Fullscreen'}');fb.innerHTML='<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>';w.appendChild(f);w.appendChild(fb);a.replaceWith(w);});(function(){var de=document.documentElement;function off(){var w=document.querySelector('.ow-vwrap.ow-fs');if(w){w.classList.remove('ow-fs');}de.classList.remove('ow-fs-lock');if(document.fullscreenElement&&document.exitFullscreen){document.exitFullscreen().catch(function(){});}}document.addEventListener('click',function(e){var bt=e.target.closest&&e.target.closest('.ow-fsbtn');if(!bt)return;var w=bt.parentNode;if(w.classList.contains('ow-fs')){off();return;}w.classList.add('ow-fs');de.classList.add('ow-fs-lock');if(w.requestFullscreen){w.requestFullscreen().catch(function(){});}});document.addEventListener('fullscreenchange',function(){if(!document.fullscreenElement){var w=document.querySelector('.ow-vwrap.ow-fs');if(w){w.classList.remove('ow-fs');de.classList.remove('ow-fs-lock');}}});document.addEventListener('keydown',function(e){if(e.key==='Escape')off();});})();`;
  const evVid = (i, cap) => { const dv = DATA.ar.d.eventVideos || {}; const u = String(i.video || '').trim() || String(i.kind === 's' ? dv.champ_video : dv.expo_video || '').trim(); return ytId(u) ? `<div class="ev-vid">${ytCard0({ youtube: u, title: cap, title_en: cap })}</div><script>${ytPlayJs}</script>` : ''; };
  const isPh = (x) => /\((demo|sample)\)|\(تجريبي\)|\[[^\]]*\]/i.test(String(x || ''));
  const shotItem = (r, dup) => { const cap = (isPh(r.who) || isPh(r.what)) ? '' : [r.who, r.what].map((x) => String(x || '').trim()).filter(Boolean).join(' - '); const alt = cap || t.reviews; return `<figure class="ow-shot" dir="${lang === 'ar' ? 'rtl' : 'ltr'}"><div class="ow-shotbox"><img class="ow-shotimg" ${dup ? 'data-dup="1" aria-hidden="true" alt="" tabindex="-1"' : `role="button" tabindex="0" alt="${esc(alt)}"`} data-lb="1" loading="lazy" decoding="async" src="${esc(thumbOf(r.image))}" data-full="${esc(r.image)}" ${imgFb}></div><figcaption><span>${esc(cap || s.revDef)}</span><button class="ow-shotv" type="button"${dup ? ' tabindex="-1" aria-hidden="true"' : ''}>${s.viewShot}</button></figcaption></figure>`; };
  const shots = d.reviews.filter((r) => r.image);
  const textRevs = d.reviews.filter((r) => !r.image && String(r.text || '').trim() && !(shots.length && isPh(r.text)));
  const reviewsBody = (shots.length ? (() => {
    const half = Array.from({ length: Math.max(1, Math.ceil(6 / shots.length)) }, () => shots).flat();
    const dur = Math.max(30, Math.round(half.length * 7));
    return `<div class="ow-marquee ow-shots" dir="ltr"><div class="ow-track" style="--dur:${dur}s">${half.map((r) => shotItem(r, false)).join('')}${half.map((r) => shotItem(r, true)).join('')}</div></div>`;
  })() : '') + (textRevs.length ? `<div class="ow-grid">${textRevs.map((r) => `<figure class="ow-card"><blockquote>${esc(r.text)}</blockquote><figcaption>${esc(r.who)}${lang === 'ar' ? '،' : ','} ${esc(r.what)}</figcaption></figure>`).join('')}</div>` : '');
  const ALBUM_LAYOUT = 'beside';
  const phWord = (n) => lang === 'ar' ? (n === 1 ? 'صورة واحدة' : n === 2 ? 'صورتين' : n <= 10 ? `${n} صور` : `${n} صورة`) : (n === 1 ? '1 photo' : `${n} photos`);
  const albumCard = (x) => {
    const ph = (x.photos || []).filter((p) => p && String(p.image || '').trim());
    if (!ph.length) return `<div class="ow-album-empty"><h4 class="ow-cat">${esc(x.name)}</h4><div class="ow-tiles3">${[0, 1, 2].map(() => `<div class="ow-tile"><span>${esc(x.name)}</span><small>${esc(s.photoHere)}</small></div>`).join('')}</div></div>`;
    const hid = ph.slice(1).map((p) => `<img data-lb="1" hidden alt="${esc(String(p.alt || '').trim())}" loading="lazy" src="${esc(thumbOf(p.image))}" data-full="${esc(p.image)}" ${imgFb}>`).join('');
    const view = lang === 'ar' ? 'اضغط لعرض الألبوم' : 'Tap to open the album';
    return `<figure class="ow-album ow-album-${ALBUM_LAYOUT}"><img class="ow-albumcov" role="button" tabindex="0" data-lb="1" loading="lazy" decoding="async" src="${esc(thumbOf(ph[0].image))}" data-full="${esc(ph[0].image)}" ${imgFb} alt="${esc(String(ph[0].alt || '').trim() || (x.name + s.workAlt))}">${hid}<figcaption><b>${esc(x.name)}</b><small>${phWord(ph.length)} · ${view}</small></figcaption></figure>`;
  };
  const liveHead = lang === 'ar' ? 'خدمة البث المباشر' : 'Live streaming service';
  const vidsHead = lang === 'ar' ? 'خدمة تصوير الفيديو' : 'Videography service';
  const reelsHead = lang === 'ar' ? 'خدمة تصوير الريلز' : 'Reels shooting service';
  const picsHead = lang === 'ar' ? 'خدمة التصوير الفوتوغرافي' : 'Photography service';
  // VIDEO_BADGE_PREVIEW: type badge in the top corner of every video card. Text comes from the per-video badge (AR) / badge_en (EN) admin field; falls back to a type default.
  const badgeDef = { live: lang === 'ar' ? 'بث مباشر' : 'Live streaming', videos: lang === 'ar' ? 'فيديو' : 'Video', reels: lang === 'ar' ? 'ريلز' : 'Reel' };
  const ytCard = (v, kind) => { const h = ytCard0(v); if (!h) return h; const b = String((lang === 'en' ? (v.badge_en || v.badge) : v.badge) || '').trim() || badgeDef[kind] || ''; return b ? h.replace('<div class="ow-yt">', `<div class="ow-yt"><span class="ow-vbadge">${esc(b)}</span>`) : h; };
  const vidCards = (list) => list.flatMap((x) => (x.videos || []).map((v) => [v, x.type || 'videos'])).map(([v, k]) => ytCard(v, k)).filter(Boolean).join('');
  const liveCards = vidCards(d.works.filter((x) => x.type === 'live'));
  const normCards = vidCards(d.works.filter((x) => x.type === 'videos' || !x.type));
  const reelsCards = vidCards(d.works.filter((x) => x.type === 'reels'));
  // PHOTO_RING_PREVIEW: 3D draggable ring for albums with photos; empty albums keep their old placeholder tiles.
  const albumSrc = d.works.filter((x) => x.type === 'photos' || (!x.type && (x.photos || []).length));
  const hasPh = (x) => (x.photos || []).some((p) => p && String(p.image || '').trim());
  const ringAlbums = albumSrc.filter(hasPh);
  const ringHint = lang === 'ar' ? 'اسحب لتحريك الصور' : 'Drag to move the photos';
  const ringCell = (x) => { const items = (x.photos || []).filter((p) => p && String(p.image || '').trim()); const sl = []; while (sl.length < 10) { const it = items[sl.length % items.length]; sl.push({ src: it.image, alt: String(it.alt || '').trim(), dup: sl.length >= items.length }); } const nm = String(x.name || '').trim();
    return `<div class="ow-ringcell"><div class="ow-ring3d" data-ring tabindex="0" role="group" aria-label="${esc(nm || ringHint)}"><div class="ow-ring-stage"><div class="ow-ring-spin">${sl.map((p) => `<button type="button" class="ow-ring-s" data-a="0"${p.dup ? ' aria-hidden="true" tabindex="-1" data-dup="1"' : ''} aria-label="${esc(nm)}"><img loading="lazy" decoding="async" draggable="false" src="${esc(thumbOf(p.src))}" data-full="${esc(p.src)}" ${imgFb} alt="${esc(p.alt || '')}"></button>`).join('')}</div></div>${nm ? `<div class="ow-ring-name">${esc(nm)}</div>` : ''}<div class="ow-ring-hint"><span aria-hidden="true">&#8249;</span> ${esc(ringHint)} <span aria-hidden="true">&#8250;</span></div></div><div class="ow-ring-src" hidden>${albumCard(x)}</div></div>`; };
  const ringGrid = albumSrc.filter(hasPh).map(ringCell).join('');
  const phGrid = albumSrc.filter((x) => !hasPh(x)).map(albumCard).filter(Boolean).join('');
  const ringHtml = (ringGrid ? `<div class="ow-ringgrid">${ringGrid}</div>` : '') + (phGrid ? `<div class="ow-ringgrid ow-ringgrid-ph">${phGrid}</div>` : '');
  const albums = [];
  const works =
    (liveCards ? `<h3 class="ow-big">${liveHead}</h3><div class="ow-vgrid ow-vgrid-live">${liveCards}</div>` : '') +
    (normCards ? `<h3 class="ow-big">${vidsHead}</h3><div class="ow-vgrid">${normCards}</div>` : '') +
    (reelsCards ? `<h3 class="ow-big">${reelsHead}</h3><div class="ow-vgrid ow-vgrid-reels">${reelsCards}</div>` : '') +
    ((albums.length || ringHtml) ? `<h3 class="ow-big">${picsHead}</h3>${ringHtml}${albums.length ? `<div class="ow-albums">${albums.join('')}</div>` : ''}` : '');

  const tagChips = (a) => artTags(a).map((tg) => `<a class="ow-tag" href="${url(`/tags/${encodeURIComponent(tslug(tg))}/`)}" title="${esc(tg)}">${esc(tg)}</a>`).join('');
  const artCard = (a) => `<a class="ow-card ow-art" href="${url(`/articles/${a.slug}/`)}" title="${esc(a.title)}">${a.cover ? `<span class="ow-art-i"><img src="${esc(a.cover)}" alt="${esc(a.title)}" loading="lazy" decoding="async" width="640" height="360"></span>` : ''}<h3>${esc(a.title)}</h3><p>${esc(a.description)}</p></a>`;
  const articlesSec = articles.length ? sec('ow-alt', 'articles', t.articles || s.artTitle, `<div class="ow-grid">${articles.slice(0, 3).map(artCard).join('')}</div><p><a class="ow-link" href="${url('/articles/')}">${s.allArticles}</a></p>`) : '';

  const clientItem = (c) => c.logo ? `<div class="ow-logo-i"><img src="${esc(c.logo)}" alt="${esc(c.name)}" loading="lazy" decoding="async"></div>` : `<div class="ow-logo-i ow-logo-ph"><span>${esc(c.name)}</span></div>`;
  const clientsSec = (d.clients && d.clients.length) ? (() => {
    const reps = Math.max(1, Math.ceil(14 / d.clients.length));
    const half = Array.from({ length: reps }, () => d.clients).flat();
    const dur = Math.max(20, Math.round(half.length * 2.3));
    return sec('ow-clients', 'clients', t.clients, `<div class="ow-marquee" dir="ltr"><div class="ow-track" style="--dur:${dur}s">${half.map(clientItem).join('')}${half.map((c) => clientItem(c).replace('<div class="ow-logo-i', '<div aria-hidden="true" class="ow-logo-i').replace(' alt="' + esc(c.name) + '"', ' alt=""')).join('')}</div></div>`);
  })() : '';
  const faqHtml = faqs.map((f) => `<details class="ow-faq"><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join('');

  const head2 = ({ ttl, dsc, p, type = 'website', image = '', imgW = 0, imgH = 0, ldList = [], noindex = false }) => `<!doctype html>
<html lang="${lang}" dir="${s.dir}">
<head>
<meta charset="utf-8">
<script>if(location.protocol==='http:'&&location.hostname.indexOf('onewayeg.com')>-1)location.replace('https://'+location.host+location.pathname+location.search+location.hash)</script>
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(ttl)}</title>
<meta name="description" content="${esc(dsc)}">
<link rel="canonical" href="${SITE}${url(p)}">
${noindex ? '<meta name="robots" content="noindex,follow">' : ''}
${hreflangTags(p)}
${d.favicon ? `<link rel="icon" href="${esc(d.favicon)}">` : ''}
<meta property="og:type" content="${type}">
<meta property="og:locale" content="${s.locale}">
<meta property="og:site_name" content="${esc(s.brand)}">
<meta property="og:title" content="${esc(ttl)}">
<meta property="og:description" content="${esc(dsc)}">
<meta property="og:url" content="${SITE}${url(p)}">
${(() => { const og = abs(image || seo.shareImage || ''); return og ? `<meta property="og:image" content="${esc(og)}">${imgW && imgH ? `\n<meta property="og:image:width" content="${imgW}">\n<meta property="og:image:height" content="${imgH}">` : ''}\n<meta name="twitter:card" content="summary_large_image">\n<meta name="twitter:image" content="${esc(og)}">` : '<meta name="twitter:card" content="summary">'; })()}
<meta name="twitter:title" content="${esc(ttl)}">
<meta name="twitter:description" content="${esc(dsc)}">
${ldList.map((x) => `<script type="application/ld+json">${JSON.stringify(x).replace(/</g, '\\u003c')}</script>`).join('\n')}
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&family=Poppins:wght@400;500;600;700;800&display=swap">
<link rel="stylesheet" href="/style.css">
<script>try{if(localStorage.getItem('ow-theme')==='light')document.documentElement.setAttribute('data-theme','light')}catch(e){}</script>
</head>`;
  const footerHtml = (p) => `<footer class="ow-foot"><div class="ow-fcols"><div class="ow-fbrand">${logoOk ? `<img class="ow-flogo" src="${esc(d.logo.image)}" alt="${esc(d.logo.alt || s.logoAlt)}"><img class="ow-flogo ow-fl" src="/uploads/logo-light.png" alt="${esc(d.logo.alt || s.logoAlt)}">` : ''}<span class="ow-flead">${lang === 'ar' ? '«ون واي ميديا» | شريكك الإعلامي المتكامل في مصر والخليج' : 'OneWay Media | Your integrated media partner in Egypt and the Gulf'}</span><p class="ow-fabout">${lang === 'ar' ? 'إنتاج وبث مباشر من القاهرة الكبرى لكل أنحاء مصر والإمارات والسعودية وقطر: تغطية المؤتمرات والبطولات الرياضية وفعاليات الشركات الكبرى، بكاميرات حديثة وفريق إخراج محترف، من الفكرة للتسليم النهائي.' : 'Live production and streaming from Greater Cairo to all of Egypt, the UAE, Saudi Arabia and Qatar: coverage of conferences, sports championships and major corporate events, with modern cameras and a professional production crew, from concept to final delivery.'}</p></div><nav class="ow-fnav ow-fcol" aria-label="${s.brand}"><h2 class="ow-fh">${lang === 'ar' ? 'عن الموقع' : 'About the site'}</h2><a href="${url('/')}">${s.home}</a><a href="${url('/about/')}">${s.about}</a>${faqs.length ? `<a href="${url('/faq/')}">${s.faq}</a>` : ''}<a href="${url('/contact/')}">${s.contact}</a><a href="${url('/privacy/')}">${s.privacy}</a>${switcher(p)}</nav><nav class="ow-fnav ow-fcol" aria-label="${lang === 'ar' ? 'الفعاليات' : 'Events'}"><h2 class="ow-fh">${lang === 'ar' ? 'الأقسام الرئيسية' : 'Main sections'}</h2><a href="${url('/articles/')}">${s.articles}</a>${(() => { const e0 = evOf(d); if (!e0) return ''; let ar = lang === 'ar', its = e0.items, gs = e0.groups; if (!ar) { const k = evOkEn(e0); if (!k.its.length) return ''; its = k.its; gs = k.gs; } const hasG = its.some((i) => gs.some((g) => g.id === i.group && g.kind === 'g')); const L2 = ar ? ['الفعاليات', 'معارض ومؤتمرات مصر', 'البطولات الرياضية مصر', EV_SEC.g[1]] : ['Events', 'Exhibitions &amp; Conferences Egypt', 'Sports Championships Egypt', 'Gulf Exhibitions &amp; Conferences']; return `<a href="${url('/events/')}">${L2[0]}</a><a href="${url('/events/exhibitions/')}">${L2[1]}</a><a href="${url('/events/championships/')}">${L2[2]}</a>${hasG ? `<a href="${url('/events/gulf/')}">${L2[3]}</a>` : ''}`; })()}</nav></div>${(realSocials.length && /^\/events(\/|$)/.test(p || '')) ? `<div class="ow-fsoc">${realSocials.map((x) => { const ic = iconFor(x.url); return `<a ${ext(x.url)} aria-label="${esc(x.name)}" title="${esc(x.name)}" style="background:${BRAND[ic] || BRAND.link}${ic === 'x' ? ';border:1px solid #555' : ''}">${SOCIAL_ICONS[ic]}</a>`; }).join('')}</div>` : ''}<div class="ow-fcopy">© ${esc(s.brand)} 2026</div></footer>`;
  const ICO = { home: '<path d="M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10"/>', services: '<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>', work: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M10 9.5v5l4.5-2.5z"/>', packages: '<path d="M20 12l-8 8-9-9V3h8z"/><circle cx="7.5" cy="7.5" r="1.2"/>', clients: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.6-3.6 3.2-5.5 6.5-5.5s5.9 1.9 6.5 5.5M16 4.8a3.5 3.5 0 010 6.4M18.5 14.8c1.7.7 2.8 2.4 3 5.2"/>', articles: '<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 13h7M9 17h7"/>', faq: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 114 2c-.9.6-1.5 1.1-1.5 2.3M12 17.2v.1"/>', about: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.1"/>', events: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>', contact: '<path d="M21 12a8 8 0 01-11.6 7.1L4 20l1-4.6A8 8 0 1121 12z"/>' };
  const SUB = lang === 'ar' ? { home: 'ابدأ من هنا', services: 'بنعمل إيه بالظبط', work: 'فيديوهات وصور من شغلنا', packages: 'اختار اللي يناسب حدثك', clients: 'شركات اشتغلنا معاها', articles: 'نصايح وأخبار', faq: 'إجابات سريعة', about: 'تعرّف علينا', contact: 'كلمنا على واتساب', events: 'معارض وبطولات في مصر' } : { home: 'Start here', services: 'What we do', work: 'Videos and photos from our work', packages: 'Pick what fits your event', clients: 'Companies we have worked with', articles: 'Tips and news', faq: 'Quick answers', about: 'Get to know us', contact: 'Message us on WhatsApp', events: 'Exhibitions and championships in Egypt' };
  const THEME_L = lang === 'ar' ? ['تبديل بين الوضع الفاتح والداكن'] : ['Switch between light and dark mode'];
  const srchIdx = url(`/search-${lang}.json`);
  const srchNone = lang === 'ar' ? 'مفيش فعالية بالاسم ده' : 'No event with that name';
  const srchPh = lang === 'ar' ? 'دوّر على فعالية بالاسم…' : 'Search events by name…';
  const srchLbl = lang === 'ar' ? 'بحث في أسماء الفعاليات' : 'Search event names';
  const evSearch = `<div class="ow-msearch ow-ms" data-idx="${srchIdx}" data-none="${srchNone}"><input type="search" class="ow-ms-in" placeholder="${srchPh}" aria-label="${srchLbl}" autocomplete="off" enterkeyhint="search"><div class="ow-ms-res" aria-live="polite"></div></div>`;
  const evSearchTop = `<div class="ow-dsearch ow-ms" data-idx="${srchIdx}" data-none="${srchNone}"><button type="button" class="ow-ds-btn" aria-expanded="false" aria-label="${srchLbl}"><svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M16.5 16.5 21 21"/></svg></button><div class="ow-ds-panel"><input type="search" class="ow-ms-in" placeholder="${srchPh}" aria-label="${srchLbl}" autocomplete="off"><div class="ow-ms-res" aria-live="polite"></div></div></div>`;
  const topbar = (p) => {
    const L = (href, label, k) => `<a href="${href}"><span class="ow-mi" aria-hidden="true"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${ICO[k]}</svg></span><span class="ow-mt"><b>${esc(label)}</b><small>${esc(SUB[k])}</small></span></a>`;
    const items = [L(url('/'), s.home, 'home'), on('services') ? L(url('/') + '#services', s.mServices, 'services') : '', on('work') ? L(url('/') + '#work', s.mWork, 'work') : '', on('packages') ? L(url('/') + '#packages', s.mPackages, 'packages') : '', (on('clients') && d.clients && d.clients.length ? L(url('/') + '#clients', s.mClients || (lang === 'ar' ? 'عملاؤنا' : t.clients), 'clients') : ''), on('articles') ? L(url('/articles/'), s.articles, 'articles') : '', (lang === 'ar' && evOf(d)) ? L(url('/events/'), 'الفعاليات', 'events') : (lang === 'en' && evOf(d) && evOkEn(evOf(d)).its.length) ? L(url('/events/'), 'Events', 'events') : '', on('faq') && faqs.length ? L(url('/faq/'), s.faq, 'faq') : '', on('about') ? L(url('/about/'), s.about, 'about') : '', on('contact') ? L(url('/contact/'), s.contact, 'contact') : ''].filter(Boolean).join('');
    const themeBtn = `<button type="button" class="ow-theme" aria-label="${THEME_L[0]}"><svg class="ow-t-moon" viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 14.5A8.5 8.5 0 019.5 4 8.5 8.5 0 1020 14.5z"/></svg><svg class="ow-t-sun" viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg></button>`;
    return `<header class="ow-top"><a href="${url('/')}" class="ow-brand">${logo}</a><div class="ow-topr">${evSearchTop}${switcher(p)}${themeBtn}<details class="ow-menu"><summary aria-label="${s.menu}"><span class="ow-burger" aria-hidden="true"></span><span class="ow-menutxt">${s.menu}</span></summary><nav aria-label="${s.menu}">${evSearch}${items}</nav></details></div></header>`;
  };
  const menuJs = `<script>(function(){var h=document.documentElement,t=document.querySelector('.ow-theme');if(!t)return;t.addEventListener('click',function(){var l=h.getAttribute('data-theme')==='light';if(l)h.removeAttribute('data-theme');else h.setAttribute('data-theme','light');try{localStorage.setItem('ow-theme',l?'dark':'light')}catch(e){}})})();</script><script>(function(){var m=document.querySelector('.ow-menu');if(!m)return;m.addEventListener('click',function(e){if(e.target.closest('nav a'))m.open=false});document.addEventListener('click',function(e){if(m.open&&!m.contains(e.target))m.open=false});document.addEventListener('keydown',function(e){if(e.key==='Escape'&&m.open){m.open=false;m.querySelector('summary').focus()}})})();</script>`
    + `<script>(function(){var b=document.createElement('button');b.type='button';b.className='ow-top-btn';b.setAttribute('aria-label','${s.toTop}');b.innerHTML='<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M5 12l7-7 7 7"/></svg>';document.body.appendChild(b);function u(){b.classList.toggle('ow-show',(window.pageYOffset||document.documentElement.scrollTop)>500)}window.addEventListener('scroll',u,{passive:true});u();b.addEventListener('click',function(){window.scrollTo({top:0,behavior:'smooth'})});})();</script>`
    + `<script>(function(){var boxes=document.querySelectorAll('.ow-ms');if(!boxes.length)return;var cache={},pending={};function nm(s){return String(s||'').toLowerCase().replace(/[\u064B-\u0652\u0670\u0640]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ؤ/g,'و').replace(/ئ/g,'ي').replace(/ة/g,'ه').replace(/[^0-9a-z\u0600-\u06ff\s]/g,' ').replace(/\s+/g,' ').trim()}function st(s){return s.split(' ').map(function(w){return w.length>3&&w.slice(0,2)==='ال'?w.slice(2):w}).join(' ')}function prep(s){return st(nm(s))}function load(u,cb){if(cache[u]){cb(cache[u]);return}if(pending[u]){pending[u].push(cb);return}pending[u]=[cb];fetch(u).then(function(r){return r.json()}).then(function(j){cache[u]=(j||[]).map(function(e){return {n:e.n,u:e.u,d:e.d,t:e.t,k:prep(e.n)+' '+prep(e.n2)}});var q=pending[u]||[];pending[u]=null;for(var i=0;i<q.length;i++)q[i](cache[u])}).catch(function(){pending[u]=null})}function bind(b){var inp=b.querySelector('.ow-ms-in'),res=b.querySelector('.ow-ms-res'),btn=b.querySelector('.ow-ds-btn');function close(){b.classList.remove('is-open');if(btn)btn.setAttribute('aria-expanded','false')}function open(){b.classList.add('is-open');if(btn)btn.setAttribute('aria-expanded','true');try{inp.focus()}catch(e){}}if(btn)btn.addEventListener('click',function(e){e.stopPropagation();if(b.classList.contains('is-open'))close();else open()});function show(){var q=prep(inp.value);res.textContent='';if(!q){res.removeAttribute('data-open');return}load(b.getAttribute('data-idx'),function(idx){var n=0;for(var i=0;i<idx.length&&n<8;i++){if(idx[i].k.indexOf(q)<0)continue;n++;var a=document.createElement('a');a.className='ow-ms-r';a.href=idx[i].u;var bb=document.createElement('b');bb.textContent=idx[i].n;a.appendChild(bb);var sm=document.createElement('small');sm.textContent=idx[i].d||idx[i].t||'';if(sm.textContent)a.appendChild(sm);res.appendChild(a)}if(!n){var p=document.createElement('p');p.className='ow-ms-none';p.textContent=b.getAttribute('data-none');res.appendChild(p)}res.setAttribute('data-open','1')})}inp.addEventListener('input',show);inp.addEventListener('focus',function(){load(b.getAttribute('data-idx'),function(){})});inp.addEventListener('keydown',function(e){if(e.key==='Escape'){inp.value='';res.textContent='';res.removeAttribute('data-open');close()}});document.addEventListener('click',function(e){if(!b.contains(e.target))close()})}for(var i=0;i<boxes.length;i++)bind(boxes[i])})();</script>`;
  const WA_LOGO = 'M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38a9.9 9.9 0 0 0 4.79 1.22h.01c5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2zm0 18.13c-1.48 0-2.93-.4-4.2-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.22 8.22 0 0 1-1.26-4.36c0-4.54 3.7-8.24 8.25-8.24 2.2 0 4.27.86 5.83 2.42a8.2 8.2 0 0 1 2.41 5.83c0 4.54-3.7 8.24-8.24 8.24zm4.52-6.17c-.25-.12-1.47-.72-1.69-.8-.23-.08-.39-.12-.56.12-.16.25-.64.8-.79.97-.14.16-.29.18-.54.06-.25-.12-.94-.35-1.79-1.11-.66-.59-1.11-1.32-1.24-1.57-.13-.25-.01-.38.11-.5.11-.11.25-.29.37-.43.12-.14.16-.25.25-.41.08-.16.04-.31-.02-.43-.06-.12-.56-1.35-.77-1.85-.2-.48-.41-.42-.56-.42h-.48c-.16 0-.43.06-.65.31-.23.25-.86.84-.86 2.05s.88 2.38 1 2.55c.12.16 1.74 2.65 4.21 3.72.59.25 1.05.4 1.41.52.59.19 1.13.16 1.55.1.47-.07 1.47-.6 1.68-1.18.21-.58.21-1.07.14-1.18-.06-.1-.23-.16-.48-.28z';
  const waFab = (msg) => { const m = msg || (lang === 'ar' ? 'مرحبا، عايز أستفسر عن خدماتكم' : "Hello, I'd like to ask about your services"); return `<a class="wa-fab" href="https://wa.me/${esc(String(d.settings.whatsapp || '201157661811'))}?text=${encodeURIComponent(m)}" target="_blank" rel="nofollow noopener noreferrer" aria-label="${lang === 'ar' ? 'كلمنا واتساب' : 'Message us on WhatsApp'}"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="${WA_LOGO}"/></svg><span>${lang === 'ar' ? 'كلمنا واتساب' : 'Message us'}</span></a>`; };
  const shell = (inner, p, cls = '', opts = {}) => `<body>
<div class="ow" dir="${s.dir}" lang="${lang}">
  ${topbar(p)}
  <main class="ow-page${cls ? ' ' + cls : ''}">${inner}</main>
  ${(() => { if (/^\/events(\/|$)/.test(p || '')) return ''; if (/^\/(faq|about|privacy)(\/|$)/.test(p || '')) { const fci = d.settings.articlesContactImage; const fimg = fci && fileOk(fci); return `<section class="ow-sec ow-alt ow-contact${fimg ? ' ow-contact-img' : ''}">${fimg ? `<img class="ow-cimg-pic" src="${esc(fci)}" alt="" loading="lazy" decoding="async" aria-hidden="true"><img class="ow-cimg-pic ow-cp" src="/uploads/contact-light.jpg" alt="" loading="lazy" decoding="async" aria-hidden="true">${logoOk ? `<img class="ow-cimg-logo" src="${esc(d.logo.image)}" alt="" aria-hidden="true"><img class="ow-cimg-logo ow-cl" src="/uploads/logo-light.png" alt="" aria-hidden="true">` : ''}` : ''}<h2>${s.talkWa}</h2><p>${s.ready}</p>${btn(s.waBtn)}<dl><dt>${s.phone}</dt><dd dir="ltr"><a href="tel:+${esc(d.settings.whatsapp)}">${esc(d.settings.phone)}</a></dd><dt>${s.address}</dt><dd>${esc(d.settings.address)}</dd><dt>${s.email}</dt><dd dir="ltr">${esc(d.settings.email)}</dd></dl><div class="ow-social"><a ${ext(d.settings.map)}>${SOCIAL_ICONS.map}<span>${s.map}</span></a>${d.socials.map((x) => socialLink(x, ext)).join('')}</div></section>`; } const ci = d.settings.articlesContactImage; if (!/^\/(articles|tags|contact)(\/|$)/.test(p || '') || !ci || !fileOk(ci)) return `<section class="ow-sec ow-alt ow-contact"><h2>${s.talkWa}</h2><p>${s.ready}</p>${btn(s.waBtn)}</section>`; return `<section class="ow-sec ow-alt ow-contact ow-contact-img"><img class="ow-cimg-pic" src="${esc(ci)}" alt="" loading="lazy" decoding="async" aria-hidden="true"><img class="ow-cimg-pic ow-cp" src="/uploads/contact-light.jpg" alt="" loading="lazy" decoding="async" aria-hidden="true">${logoOk ? `<img class="ow-cimg-logo" src="${esc(d.logo.image)}" alt="" aria-hidden="true"><img class="ow-cimg-logo ow-cl" src="/uploads/logo-light.png" alt="" aria-hidden="true">` : ''}<h2>${s.talkWa}</h2><p>${s.ready}</p>${btn(s.waBtn)}</section>`; })()}
  ${(()=>/^\/(articles|events)(\/|$)/.test(p || '') && !/^\/events\/(championships\/?|[^/]+\/?)$/.test(p || '') ? `<section class="ow-band"><h2>${lang==='ar'?'فكرتك تستاهل تتصوّر صح':'Your idea deserves to be shot right'}</h2><p>${lang==='ar'?'احجز دلوقتي تصويرك مع ون واي ميديا':'Book your shoot with OneWay Media'}</p><div class="ow-band-b"><a class="ow-btn" ${ext(wa)}>${lang==='ar'?'احجز دلوقتي':'Book now'}</a></div></section>` : '')()}
  ${footerHtml(p)}${waFab(opts.waMsg)}
</div>
<script>(function(){var rm=window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches;[].forEach.call(document.querySelectorAll('[data-ring]'),function(root){var st=root.querySelector('.ow-ring-stage'),sp=root.querySelector('.ow-ring-spin'),sl=[].slice.call(sp.children),N=sl.length,step=360/N,rot=0,vel=0,down=false,cap=false,moved=0,lx=0,raf=0,R=0;function draw(){for(var i=0;i<N;i++){var a=rot-i*step,c=Math.cos(a*Math.PI/180),el=sl[i];el.style.transform='rotateY('+a+'deg) translateZ('+R+'px)';el.style.opacity=(0.35+0.65*(c+1)/2).toFixed(2);el.style.pointerEvents=c>0.05?'auto':'none'}sp.style.transform='translateZ('+(-R)+'px)'}function layout(){R=sl[0].offsetWidth/2/Math.tan(Math.PI/N)+16;draw()}function coast(){if(Math.abs(vel)<0.05||rm){vel=0;raf=0;return}rot+=vel;vel*=0.94;draw();raf=requestAnimationFrame(coast)}function front(){var b=null,bc=-2;sl.forEach(function(el,i){var c=Math.cos((rot-i*step)*Math.PI/180);if(c>bc&&!el.getAttribute('data-dup')){bc=c;b=el}});return b}function openFor(b){if(!b)return;var f=root.parentNode.querySelectorAll('.ow-ring-src .ow-album')[+b.getAttribute('data-a')],i=f&&f.querySelector('img[data-lb]');if(i)i.click()}
st.addEventListener('pointerdown',function(e){if(e.pointerType==='mouse'&&e.button!==0)return;down=true;cap=false;moved=0;lx=e.clientX;vel=0;if(raf){cancelAnimationFrame(raf);raf=0}});
st.addEventListener('pointermove',function(e){if(!down)return;var dx=e.clientX-lx;lx=e.clientX;moved+=Math.abs(dx);if(moved>6){if(!cap){cap=true;try{st.setPointerCapture(e.pointerId)}catch(x){}st.classList.add('is-drag')}rot+=dx*0.35;vel=dx*0.35;draw()}});
function end(){if(!down)return;down=false;st.classList.remove('is-drag');if(cap&&!rm){raf=requestAnimationFrame(coast)}}
st.addEventListener('pointerup',end);st.addEventListener('pointercancel',end);
st.addEventListener('click',function(e){if(moved>6){e.preventDefault();e.stopPropagation();moved=0;return}var b=e.target.closest&&e.target.closest('.ow-ring-s');if(b)openFor(b)},true);
root.addEventListener('keydown',function(e){if(e.key==='ArrowLeft'){rot+=step;draw();e.preventDefault()}else if(e.key==='ArrowRight'){rot-=step;draw();e.preventDefault()}else if((e.key==='Enter'||e.key===' ')&&e.target===root){openFor(front());e.preventDefault()}});
window.addEventListener('resize',layout);layout()})})();</script>
${menuJs}
</body>
</html>
`;
  const crumbs = (items) => ({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: items.map((x, i) => ({ '@type': 'ListItem', position: i + 1, name: x[0], item: SITE + url(x[1]) })) });

  let sideBar = null;
  // ----- home -----
  const home = `${head2({ ttl: title, dsc: desc, p: '/', image: seo.shareImage || '', ldList: [ld, ...videoLd] }).replace('</head>', '</head>')}
<body>
<div class="ow" dir="${s.dir}" lang="${lang}">
  ${topbar('/')}
  <header class="ow-hero${d.hero.image ? ' ow-hero-has-img' : ''}"><picture class="ow-hero-light" aria-hidden="true"><source media="(min-width:720px)" srcset="/uploads/hero-light-desktop.jpg"><img src="/uploads/hero-light-mobile.jpg" alt="" loading="eager" decoding="async"></picture>${d.hero.image ? `<img class="ow-hero-img" src="${esc(d.hero.image)}" alt="" loading="eager" decoding="async" aria-hidden="true">${logoOk ? `<img class="ow-hero-logo" src="${esc(d.logo.image)}" alt="" aria-hidden="true">` : ''}` : ''}${(() => { const e = d.hero.eyebrow === undefined ? 'OneWay Media Production' : String(d.hero.eyebrow || '').trim(); if (!e) return ''; const w = e.split(/\s+/); return `<div class="ow-eyebrow" dir="ltr" lang="en"><span>${esc(w[0])}</span>${w[1] ? ` <span class="ow-er">${esc(w[1])}</span>` : ''}${w.length > 2 ? ` <span class="ow-ew">${esc(w.slice(2).join(' '))}</span>` : ''}</div>`; })()}<h1>${(() => { const bd = '<span class="ow-live"><i aria-hidden="true"></i>LIVE</span>'; const t = esc(d.hero.title); return t.includes('{live}') ? t.replace(/\{live\}/g, bd) : t.replace(/(^|\s)(و?نبث|stream)(?=\s|$)/i, (m, sp, w) => sp + bd + ' ' + w); })()}</h1><p>${esc(d.hero.text)}</p><div class="ow-cta">${btn(d.hero.button)}<a class="ow-btn2" href="#work">${s.seeWork}</a></div></header>
  <main>
  ${sec('', 'services', t.services, `<div class="ow-grid">${d.services.map((x) => `<div class="ow-card ow-svc"><span class="ow-icon">${ICONS[x.icon] || ICONS.video}</span><h3>${esc(x.name)}</h3><p>${esc(x.text)}</p></div>`).join('')}</div>`)}
  ${sec('ow-alt', 'work', t.work, works)}
  ${sec('', 'videos', t.videos, `<div class="ow-grid">${d.videos.map((v) => { const yu = String(v.youtube || '').trim(); const fu = fbOf(v); const dr = driveOf(v); const main = yu || (dr ? drView(dr) : '') || fu || v.url; const card = `<a class="ow-card ow-vid" ${ext(main)}><span class="ow-play">▶</span><h3>${esc(v.title)}</h3><p>${esc(v.note)}</p></a>`; const ex = (fu && main !== fu ? fbLink(fu) : '') + (dr && main !== drView(dr) ? drLink(dr) : ''); return ex ? `<div class="ow-vwrap">${card}${ex}</div>` : card; }).join('')}</div>`)}
  ${sec('ow-alt', 'packages', t.packages, `<div class="ow-pk" data-pk><div class="ow-grid ow-pk-track">${d.packages.map((x) => `<div class="ow-card${x.hot ? ' ow-hot' : ''}"><h3>${esc(x.name)}</h3>${(() => { const pr = String(x.price || '').trim(); return !pr || /^\[.*\]$/.test(pr) ? `<div class="ow-price ow-price-ask">${s.askPrice}</div>` : `<div class="ow-price">${esc(pr)}</div>`; })()}<ul>${x.items.map((i) => `<li>${esc(i.text)}</li>`).join('')}</ul><a class="ow-btn" ${ext(`https://wa.me/${d.settings.whatsapp}?text=` + encodeURIComponent((lang === 'ar' ? `أهلاً ون واي ميديا، أنا بسأل عن تفاصيل ${x.name}.` : `Hello OneWay Media, I'm asking about the details of ${x.name}.`)))}>${esc(s.askPkg)}</a></div>`).join('')}</div></div>`)}
  ${sec('', 'steps', t.steps, `<ol class="ow-steps">${d.steps.map((x) => `<li>${esc(x.text)}</li>`).join('')}</ol>`)}
  ${clientsSec}
  ${d.reviews.length ? sec('ow-alt', 'reviews', t.reviews, reviewsBody) : ''}
  ${articlesSec}
  ${faqs.length ? sec('', 'faq', t.faq, faqHtml + `<p><a class="ow-link" href="${url('/faq/')}">${s.allFaq}</a></p>`) : ''}
  ${(() => { const ai = d.about.image && fileOk(d.about.image); return sec('ow-alt' + (ai ? ' ow-about-has-img' : ''), 'about', t.about, (ai ? `<img class="ow-about-pic" src="${esc(d.about.image)}" alt="" loading="lazy" decoding="async" aria-hidden="true">${logoOk ? `<img class="ow-about-logo" src="${esc(d.logo.image)}" alt="" aria-hidden="true">` : ''}` : '') + `<p class="ow-about">${esc(d.about.text)}</p>`); })()}
  ${on('contact') ? (() => { const mc = String(d.settings.mapCoords || '').replace(/\s/g, ''); const mapOk = /^-?\d{1,3}(\.\d+)?,-?\d{1,3}(\.\d+)?$/.test(mc); const embSrc = /^https:\/\/www\.google\.com\/maps\/embed\?pb=/.test(String(d.settings.mapEmbed || '').trim()) ? String(d.settings.mapEmbed).trim() : `https://maps.google.com/maps?q=${mc}&z=17&output=embed`; const info = `<h2>${esc(t.contact)}</h2><p>${s.readyWa}</p>${btn(s.waBtn)}
    <dl><dt>${s.phone}</dt><dd dir="ltr"><a href="tel:+${esc(d.settings.whatsapp)}">${esc(d.settings.phone)}</a></dd><dt>${s.address}</dt><dd>${esc(d.settings.address)}</dd><dt>${s.email}</dt><dd dir="ltr">${esc(d.settings.email)}</dd></dl>
    <div class="ow-social"><a ${ext(d.settings.map)}>${SOCIAL_ICONS.map}<span>${s.map}</span></a>${d.socials.map((x) => socialLink(x, ext)).join('')}</div>`; return mapOk ? `<section class="ow-sec ow-contact ow-contact-map" id="contact"><div class="ow-cm-info">${info}</div><div class="ow-map ow-map-embed"><iframe src="${embSrc}" title="${esc(s.map)}" loading="lazy" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe><span class="ow-pin" aria-hidden="true"></span><span class="ow-pinl" aria-hidden="true">${esc(s.brand)}</span></div></section>` : `<section class="ow-sec ow-contact" id="contact">${info}</section>`; })() : ''}
  </main>
  ${footerHtml('/')}${waFab()}
</div>
${(d.works.some((w)=>(w.photos||[]).length) || d.reviews.some((r)=>r.image)) ? `<script>(function(){var rtl=document.documentElement.dir==='rtl'||document.querySelector('.ow').dir==='rtl';var L=${JSON.stringify({c:s.lbClose,n:s.lbNext,p:s.lbPrev,o:s.lbOf})};var g=[],i=0,box,im,ct,th,last,x0=null,tk=null;
function mk(){box=document.createElement('div');box.className='ow-lb';box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');box.hidden=true;box.dir=rtl?'rtl':'ltr';
box.innerHTML='<button class="ow-lb-x" type="button"></button><button class="ow-lb-p" type="button"></button><img alt=""><button class="ow-lb-n" type="button"></button><div class="ow-lb-c" aria-live="polite"></div><div class="ow-lb-t"></div>';document.body.appendChild(box);th=box.querySelector('.ow-lb-t');th.addEventListener('touchstart',function(e){e.stopPropagation()},{passive:true});th.addEventListener('touchend',function(e){e.stopPropagation()});th.onclick=function(e){e.stopPropagation();var k=e.target.getAttribute&&e.target.getAttribute('data-k');if(k!==null&&k!==undefined&&k!==''){i=+k;show()}};im=box.querySelector('img');ct=box.querySelector('.ow-lb-c');
var x=box.querySelector('.ow-lb-x'),p=box.querySelector('.ow-lb-p'),n=box.querySelector('.ow-lb-n');x.setAttribute('aria-label',L.c);x.textContent='\u00d7';p.setAttribute('aria-label',L.p);n.setAttribute('aria-label',L.n);
var a=rtl?['\u203a','\u2039']:['\u2039','\u203a'];p.textContent=a[0];n.textContent=a[1];
x.onclick=close;p.onclick=function(e){e.stopPropagation();go(-1)};n.onclick=function(e){e.stopPropagation();go(1)};box.onclick=function(e){if(e.target===box||e.target===im)close()};
box.addEventListener('touchstart',function(e){x0=e.touches[0].clientX},{passive:true});box.addEventListener('touchend',function(e){if(x0===null)return;var d=e.changedTouches[0].clientX-x0;x0=null;if(Math.abs(d)<40)return;go((d>0)===rtl?1:-1)});
box.addEventListener('keydown',function(e){if(e.key==='Escape'){close()}else if(e.key==='ArrowLeft'){go(rtl?1:-1)}else if(e.key==='ArrowRight'){go(rtl?-1:1)}else if(e.key==='Tab'){var f=box.querySelectorAll('button:not([hidden])');if(!f.length)return;var a0=f[0],z=f[f.length-1];if(e.shiftKey&&document.activeElement===a0){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a0.focus()}}});}
function show(){var e=g[i];im.src=(e.dataset&&e.dataset.full)||e.currentSrc||e.src;im.alt=e.alt;ct.textContent=(i+1)+' '+L.o+' '+g.length;box.querySelector('.ow-lb-p').hidden=box.querySelector('.ow-lb-n').hidden=g.length<2;th.hidden=g.length<2;box.classList.toggle('ow-lb-has-t',g.length>1);if(tk!==g){tk=g;th.innerHTML='';g.forEach(function(z,k){var m=document.createElement('img');m.src=z.currentSrc||z.src;m.alt='';m.setAttribute('data-k',k);th.appendChild(m)})}[].forEach.call(th.children,function(m,k){m.classList.toggle('on',k===i)});var cur=th.children[i];if(cur&&cur.scrollIntoView)cur.scrollIntoView({block:'nearest',inline:'center'});}
function go(d){i=(i+d+g.length)%g.length;show()}
function open(e){if(!box)mk();g=[].slice.call((e.closest('.ow-track')||e.parentNode).querySelectorAll('img[data-lb]:not([data-dup])')).filter(function(z,k,arr){return arr.findIndex(function(y){return y.src===z.src})===k});i=g.findIndex(function(z){return z.src===e.src});if(i<0)i=0;last=e;tk=null;box.hidden=false;show();document.documentElement.classList.add('ow-lbo');box.querySelector('.ow-lb-x').focus()}
function close(){box.hidden=true;document.documentElement.classList.remove('ow-lbo');im.removeAttribute('src');if(last)last.focus()}
document.addEventListener('click',function(e){var t=e.target;if(t.matches&&t.matches('img[data-lb]'))open(t);else if(t.closest&&t.closest('.ow-shotv')){var f=t.closest('.ow-shot'),m=f&&f.querySelector('img[data-lb]');if(m)open(m)}else if(t.closest&&t.closest('.ow-album')){var f2=t.closest('.ow-album'),m2=f2&&f2.querySelector('img[data-lb]');if(m2)open(m2)}});
document.addEventListener('keydown',function(e){var t=e.target;if((e.key==='Enter'||e.key===' ')&&t.matches&&t.matches('img[data-lb]')){e.preventDefault();open(t)}});})();</script>
` : ''}
<script>${ytPlayJs}</script>
<script>(function(){var rtl='${s.dir}'==='rtl';var T=${s.dir === 'rtl' ? "['السابق','التالي','فوق','تحت']" : "['Previous','Next','Up','Down']"};var P='<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="';var ic={l:P+'M15 5l-7 7 7 7"/></svg>',r:P+'M9 5l7 7-7 7"/></svg>',d:P+'M5 9l7 7 7-7"/></svg>',u:P+'M5 15l7-7 7 7"/></svg>'};var cars=[];document.querySelectorAll('.ow-vgrid').forEach(function(g){var rl=g.classList.contains('ow-vgrid-reels');var n=g.children.length;if(n<=(rl?2:3))return;var c=document.createElement('div');c.className='ow-car ow-many'+(rl?' ow-car-r':'')+(rl&&n>4?' ow-r4':'');g.parentNode.insertBefore(c,g);c.appendChild(g);function mk(cls,lab,svg){var b=document.createElement('button');b.type='button';b.className=cls;b.setAttribute('aria-label',lab);b.innerHTML=svg;c.appendChild(b);return b;}var bl=mk('ow-arr ow-arr-l',T[0],ic.l),br=mk('ow-arr ow-arr-r',T[1],ic.r),bt=rl?null:mk('ow-arr ow-arr-t',T[2],ic.u),bb=rl?null:mk('ow-arr ow-arr-b',T[3],ic.d);var chip=null;if(!rl){var hd=c.previousElementSibling;while(hd&&!/^H[1-4]$/.test(hd.tagName))hd=hd.previousElementSibling;if(!hd){var sec0=c.closest('section');hd=sec0?sec0.querySelector('h1,h2,h3'):null;}if(hd){chip=document.createElement('span');chip.className='ow-vcount';hd.appendChild(chip);}}function arNum(x){return String(x).replace(/[0-9]/g,function(d){return '٠١٢٣٤٥٦٧٨٩'[d];});}function chipUpd(){if(!chip)return;var k=g.children,st=g.scrollTop,chh=g.clientHeight,vis=0;for(var i=0;i<k.length;i++){if(k[i].offsetTop+k[i].offsetHeight<=st+chh+4)vis=i+1;}chip.textContent=rtl?(arNum(vis)+' من '+arNum(k.length)+' فيديوهات'):(vis+' of '+k.length+' videos');}function unpulse(){[bl,br,bt,bb].forEach(function(x){if(x)x.classList.remove('ow-pulse');});}(rtl?bl:br).classList.add('ow-pulse');function st(){var m=g.scrollWidth-g.clientWidth;var pl=rtl?g.scrollLeft+m:g.scrollLeft;c.classList.toggle('ow-sl',pl>2);c.classList.toggle('ow-sr',pl<m-2);}bl.onclick=function(){if(raf){cancelAnimationFrame(raf);raf=0;}unpulse();g.scrollBy({left:-g.clientWidth*0.8,behavior:'smooth'});};br.onclick=function(){if(raf){cancelAnimationFrame(raf);raf=0;}unpulse();g.scrollBy({left:g.clientWidth*0.8,behavior:'smooth'});};var mq=window.matchMedia('(max-width:767px)');function vertApply(){if(rl)return;if(mq.matches){var k=g.children;if(!k.length)return;var l3=k[Math.min(2,k.length-1)];g.style.maxHeight=(l3.offsetTop+l3.offsetHeight+Math.round(l3.offsetHeight*0.32))+'px';}else g.style.maxHeight='';}function step(d){var k=g.children,st=g.scrollTop,i,t=null;if(d>0){for(i=0;i<k.length;i++){if(k[i].offsetTop>st+4){t=k[i].offsetTop;break;}}}else{for(i=k.length-1;i>=0;i--){if(k[i].offsetTop<st-4){t=k[i].offsetTop;break;}}}if(t!==null)g.scrollTo({top:t,behavior:'smooth'});}function stv(){if(rl||!bt)return;var k=g.children;var m=k.length?k[k.length-1].offsetTop+k[k.length-1].offsetHeight-g.clientHeight:0;bt.classList.toggle('ow-dim',g.scrollTop<=2);bb.classList.toggle('ow-dim',g.scrollTop>=m-2);chipUpd();}if(bt){bb.classList.add('ow-pulse');bt.onclick=function(){step(-1);unpulse();};bb.onclick=function(){step(1);unpulse();};g.addEventListener('scroll',stv,{passive:true});if(mq.addEventListener)mq.addEventListener('change',function(){vertApply();stv();});}g.addEventListener('scroll',st,{passive:true});var dn=false,sx=0,s0=0,mv=false,lx=0,lt=0,vel=0,raf=0,upT=0;var settle=function(){g.style.scrollSnapType='';if(g.scrollWidth-g.clientWidth<=0)return;var gl=g.getBoundingClientRect().left,best=null,bd=1e18;for(var i=0;i<g.children.length;i++){var d=Math.abs(g.children[i].getBoundingClientRect().left-gl);if(d<bd){bd=d;best=g.children[i];}}if(best){var dl=best.getBoundingClientRect().left-gl;if(Math.abs(dl)>2)g.scrollBy({left:dl,behavior:'smooth'});}};g.addEventListener('pointerdown',function(e){if(e.pointerType!=='mouse'||e.button!==0)return;dn=true;mv=false;sx=e.clientX;s0=g.scrollLeft;lx=e.clientX;lt=performance.now();vel=0;if(raf){cancelAnimationFrame(raf);raf=0;}});window.addEventListener('pointermove',function(e){if(!dn)return;var dx=e.clientX-sx;if(!mv&&Math.abs(dx)>4){mv=true;g.classList.add('ow-pk-drag');g.style.scrollSnapType='none';}if(mv){g.scrollLeft=s0-dx;var nw=performance.now(),dt=nw-lt;if(dt>4){vel=0.7*vel+0.3*((e.clientX-lx)*16.7/dt);lx=e.clientX;lt=nw;}}});var up=function(){if(!dn)return;dn=false;upT=performance.now();if(mv){setTimeout(function(){g.classList.remove('ow-pk-drag');},0);var v=vel;if(Math.abs(v)>1){var last=performance.now();var step=function(nw){var dt=Math.min(nw-last,50);last=nw;g.scrollLeft-=v*dt/16.7;v*=Math.pow(0.94,dt/16.7);if(Math.abs(v)>0.5){raf=requestAnimationFrame(step);}else{raf=0;settle();}};raf=requestAnimationFrame(step);}else settle();}};window.addEventListener('pointerup',up);window.addEventListener('pointercancel',up);g.addEventListener('click',function(e){if(mv){e.preventDefault();e.stopPropagation();mv=false;return;}if(raf&&performance.now()-upT>120){cancelAnimationFrame(raf);raf=0;settle();e.preventDefault();e.stopPropagation();}},true);g.addEventListener('dragstart',function(e){e.preventDefault();});cars.push(function(){st();vertApply();stv();});st();vertApply();stv();});window.addEventListener('resize',function(){cars.forEach(function(f){f();});});window.addEventListener('load',function(){cars.forEach(function(f){f();});});})();</script>
<script>(function(){var rtl='${s.dir}'==='rtl';var L=${s.dir === 'rtl' ? "['السابق','التالي']" : "['Previous','Next']"};var P='<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="';document.querySelectorAll('[data-pk]').forEach(function(w){var t=w.firstElementChild;function mk(c,lab,d){var b=document.createElement('button');b.type='button';b.className='ow-pk-arr '+c;b.setAttribute('aria-label',lab);b.innerHTML=P+d+'"/></svg>';w.appendChild(b);return b;}var bl=mk('ow-pk-l',L[rtl?1:0],'M15 5l-7 7 7 7'),br=mk('ow-pk-r',L[rtl?0:1],'M9 5l7 7-7 7');function st(){var m=t.scrollWidth-t.clientWidth;var p=rtl?t.scrollLeft+m:t.scrollLeft;w.classList.toggle('ow-pk-sl',p>2);w.classList.toggle('ow-pk-sr',p<m-2);bl.disabled=!(p>2);br.disabled=!(p<m-2);}function by(k){var c=t.firstElementChild;var step=c?c.getBoundingClientRect().width+16:t.clientWidth*0.8;t.scrollBy({left:k*step,behavior:'smooth'});}bl.onclick=function(){by(-1);};br.onclick=function(){by(1);};t.addEventListener('scroll',st,{passive:true});var dn=false,sx=0,s0=0,mv=false;t.addEventListener('pointerdown',function(e){if(e.pointerType!=='mouse'||e.button!==0)return;dn=true;mv=false;sx=e.clientX;s0=t.scrollLeft;});window.addEventListener('pointermove',function(e){if(!dn)return;var dx=e.clientX-sx;if(!mv&&Math.abs(dx)>4){mv=true;t.classList.add('ow-pk-drag');}if(mv)t.scrollLeft=s0-dx;});window.addEventListener('pointerup',function(){if(!dn)return;dn=false;if(mv){setTimeout(function(){t.classList.remove('ow-pk-drag');},0);}});t.addEventListener('click',function(e){if(mv){e.preventDefault();e.stopPropagation();mv=false;}},true);t.addEventListener('dragstart',function(e){e.preventDefault();});window.addEventListener('resize',st);window.addEventListener('load',st);st();});})();</script>
<script>(function(){var m=document.querySelector('.ow-clients .ow-marquee');if(!m)return;var t=m.firstElementChild,rm=window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches,pos=0,last=0,hold=false,hov=false,resume=0,dn=false,sx=0,ss=0,mv=0;function half(){return (t.scrollWidth+10)/2}function wrap(){var h=half();if(m.scrollLeft>=h)m.scrollLeft-=h;else if(m.scrollLeft<=0)m.scrollLeft+=h}m.scrollLeft=1;pos=1;m.addEventListener('scroll',function(){if(Math.abs(m.scrollLeft-pos)>1.5){resume=Date.now()+2000;wrap();pos=m.scrollLeft}},{passive:true});['touchstart','wheel'].forEach(function(n){m.addEventListener(n,function(){hold=true;resume=Date.now()+2000},{passive:true})});['touchend','touchcancel'].forEach(function(n){m.addEventListener(n,function(){hold=false;resume=Date.now()+2000},{passive:true})});m.addEventListener('mouseenter',function(){hov=true});m.addEventListener('mouseleave',function(){hov=false});m.addEventListener('pointerdown',function(e){if(e.pointerType!=='mouse')return;dn=true;mv=0;sx=e.clientX;ss=m.scrollLeft;m.classList.add('ow-drag')});window.addEventListener('pointermove',function(e){if(!dn)return;var d=e.clientX-sx;mv=Math.max(mv,Math.abs(d));m.scrollLeft=ss-d;wrap();ss=m.scrollLeft+d;resume=Date.now()+2000});window.addEventListener('pointerup',function(){if(!dn)return;dn=false;m.classList.remove('ow-drag');resume=Date.now()+2000});m.addEventListener('click',function(e){if(mv>5){e.preventDefault();e.stopPropagation();mv=0}},true);if(rm)return;function f(ts){var dt=Math.min(ts-(last||ts),60);last=ts;if(!hold&&!hov&&!dn&&Date.now()>resume&&document.visibilityState==='visible'){if(Math.abs(m.scrollLeft-pos)>1.5)pos=m.scrollLeft;pos+=dt*0.04;if(pos>=half())pos-=half();m.scrollLeft=pos}requestAnimationFrame(f)}requestAnimationFrame(f)})();</script>
<script>(function(){var rm=window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches;[].forEach.call(document.querySelectorAll('[data-ring]'),function(root){var st=root.querySelector('.ow-ring-stage'),sp=root.querySelector('.ow-ring-spin'),sl=[].slice.call(sp.children),N=sl.length,step=360/N,rot=0,vel=0,down=false,cap=false,moved=0,lx=0,raf=0,R=0;function draw(){for(var i=0;i<N;i++){var a=rot-i*step,c=Math.cos(a*Math.PI/180),el=sl[i];el.style.transform='rotateY('+a+'deg) translateZ('+R+'px)';el.style.opacity=(0.35+0.65*(c+1)/2).toFixed(2);el.style.pointerEvents=c>0.05?'auto':'none'}sp.style.transform='translateZ('+(-R)+'px)'}function layout(){R=sl[0].offsetWidth/2/Math.tan(Math.PI/N)+16;draw()}function coast(){if(Math.abs(vel)<0.05||rm){vel=0;raf=0;return}rot+=vel;vel*=0.94;draw();raf=requestAnimationFrame(coast)}function front(){var b=null,bc=-2;sl.forEach(function(el,i){var c=Math.cos((rot-i*step)*Math.PI/180);if(c>bc&&!el.getAttribute('data-dup')){bc=c;b=el}});return b}function openFor(b){if(!b)return;var f=root.parentNode.querySelectorAll('.ow-ring-src .ow-album')[+b.getAttribute('data-a')],i=f&&f.querySelector('img[data-lb]');if(i)i.click()}
st.addEventListener('pointerdown',function(e){if(e.pointerType==='mouse'&&e.button!==0)return;down=true;cap=false;moved=0;lx=e.clientX;vel=0;if(raf){cancelAnimationFrame(raf);raf=0}});
st.addEventListener('pointermove',function(e){if(!down)return;var dx=e.clientX-lx;lx=e.clientX;moved+=Math.abs(dx);if(moved>6){if(!cap){cap=true;try{st.setPointerCapture(e.pointerId)}catch(x){}st.classList.add('is-drag')}rot+=dx*0.35;vel=dx*0.35;draw()}});
function end(){if(!down)return;down=false;st.classList.remove('is-drag');if(cap&&!rm){raf=requestAnimationFrame(coast)}}
st.addEventListener('pointerup',end);st.addEventListener('pointercancel',end);
st.addEventListener('click',function(e){if(moved>6){e.preventDefault();e.stopPropagation();moved=0;return}var b=e.target.closest&&e.target.closest('.ow-ring-s');if(b)openFor(b)},true);
root.addEventListener('keydown',function(e){if(e.key==='ArrowLeft'){rot+=step;draw();e.preventDefault()}else if(e.key==='ArrowRight'){rot-=step;draw();e.preventDefault()}else if((e.key==='Enter'||e.key===' ')&&e.target===root){openFor(front());e.preventDefault()}});
window.addEventListener('resize',layout);layout()})})();</script>
${menuJs}
</body>
</html>
`;
  w('index.html', home);
  placeholderCount += (JSON.stringify(d).match(/\[[^\]"]{1,60}\]/g) || []).length;

  // ----- articles -----
  const pubLd = { '@type': 'Organization', name: s.brand, url: SITE + url('/'), ...(logoOk ? { logo: { '@type': 'ImageObject', url: abs(d.logo.image) } } : {}) };
  // articles list: 12 per page on every screen size, numbered pages after that
  const ART_PER = 12;
  const artPageCount = Math.max(1, Math.ceil(articles.length / ART_PER));
  const artPagePath = (n) => (n <= 1 ? '/articles/' : `/articles/page/${n}/`);
  const artPager = (n) => {
    if (artPageCount < 2) return '';
    const nums = [];
    for (let k = 1; k <= artPageCount; k++) nums.push(k === n ? `<span class="ow-pg is-on" aria-current="page">${k}</span>` : `<a class="ow-pg" href="${url(artPagePath(k))}">${k}</a>`);
    const prev = n > 1 ? `<a class="ow-pg ow-pg-nav" href="${url(artPagePath(n - 1))}" rel="prev">${lang === 'ar' ? 'السابق' : 'Previous'}</a>` : '';
    const next = n < artPageCount ? `<a class="ow-pg ow-pg-nav" href="${url(artPagePath(n + 1))}" rel="next">${lang === 'ar' ? 'التالي' : 'Next'}</a>` : '';
    return `<nav class="ow-pager" aria-label="${lang === 'ar' ? 'صفحات المقالات' : 'Article pages'}">${prev}${nums.join('')}${next}</nav>`;
  };
  // date + reading time on the list cards (home page cards stay as they are)
  const AR_MON = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  const artDateTxt = (d) => {
    const m = String(d || '').match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (!m) return String(d || '');
    return lang === 'ar' ? `${+m[3]} ${AR_MON[+m[2] - 1]} ${m[1]}` : `${+m[3]} ${['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][+m[2] - 1]} ${m[1]}`;
  };
  const artMins = (a) => Math.max(1, Math.ceil(String(a.body || '').split(/\s+/).filter(Boolean).length / 180));
  const artCardM = (a) => {
    const m = artMins(a), dt = artDateTxt(a.date);
    const rt = lang === 'ar' ? (m === 1 ? 'دقيقة قراءة' : m === 2 ? 'دقيقتين قراءة' : `${m} دقايق قراءة`) : `${m} min read`;
    return `<a class="ow-card ow-art" href="${url(`/articles/${a.slug}/`)}" title="${esc(a.title)}">${a.cover ? `<span class="ow-art-i"><img src="${esc(a.cover)}" alt="${esc(a.title)}" loading="lazy" decoding="async" width="640" height="360"></span>` : ''}<h3>${esc(a.title)}</h3><p>${esc(a.description)}</p><span class="ow-card-meta">${dt ? `${esc(dt)} · ` : ''}${esc(rt)}</span></a>`;
  };
  const artListPage = (n, sidebar, script) => {
    const slice = articles.slice((n - 1) * ART_PER, n * ART_PER);
    const listLd = slice.length ? { '@context': 'https://schema.org', '@type': 'ItemList', inLanguage: lang, itemListElement: slice.map((x, k) => ({ '@type': 'ListItem', position: k + 1, url: SITE + url(`/articles/${x.slug}/`), name: x.title })) } : null;
    const intro = n === 1 && s.artIntro ? `<p class="ow-artintro">${esc(s.artIntro)}</p>` : '';
    const inner = `<h1>${s.artTitle}</h1>${intro}${slice.length ? `${n === 1 ? `<h2 class="ow-cat">${s.latestArt}</h2>` : ''}<div class="ow-grid">${slice.map(artCardM).join('')}</div>${artPager(n)}` : `<p class="ow-meta">${s.artEmpty}</p>`}`;
    const ttl = n > 1 ? `${s.artTitle} - ${lang === 'ar' ? 'صفحة' : 'page'} ${n} | ${s.brand}` : s.artHead;
    return head2({ ttl, dsc: s.artDesc, p: artPagePath(n), ldList: [crumbs([[s.home, '/'], [s.articles, '/articles/']]), ...(listLd ? [listLd] : [])] })
      + (sidebar ? shell(`<div class="ev ev-grid ev-art"><div class="ev-main">${inner}</div>${sidebar}${script || ''}</div>`, artPagePath(n), 'ow-wide') : shell(inner, artPagePath(n), 'ow-wide'));
  };
  // Arabic gets its sidebar further down, once the events helpers exist
  if (!(lang === 'ar' && evOf(d))) for (let n = 1; n <= artPageCount; n++) w(artPagePath(n).replace(/^\//, '') + 'index.html', artListPage(n, '', ''));
  for (const a of articles) {
    const p = `/articles/${a.slug}/`;
    const ld2 = { '@context': 'https://schema.org', '@type': 'Article', headline: a.title, description: a.description, inLanguage: lang, mainEntityOfPage: SITE + url(p), datePublished: artDate(a), dateModified: a.updated || artDate(a), author: pubLd, publisher: pubLd, ...((a.tags || []).length ? { keywords: a.tags.join(', '), articleSection: a.tags[0] } : {}), ...(a.cover ? { image: abs(a.cover) } : {}) };
    const ai = articles.findIndex((x) => x.slug === a.slug);
    const chevR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    const chevL = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 6l-6 6 6 6" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    const navCard = (x, label, chev, chevFirst) => `<a class="ow-anav" href="${url(`/articles/${x.slug}/`)}" title="${esc(x.title)}"><span class="ow-anav-h">${chevFirst ? chev : ''}<span>${label}</span>${chevFirst ? '' : chev}</span>${x.cover ? `<img src="${esc(x.cover)}" alt="${esc(x.title)}" loading="lazy" decoding="async">` : `<span class="ow-anav-n">${ICONS.photo}</span>`}<span class="ow-anav-t">${esc(x.title)}</span></a>`;
    const shareUrl = `${SITE}${url(p)}`;
    const encU = encodeURIComponent(shareUrl);
    const shareBtns = [
      ['facebook', `https://www.facebook.com/sharer/sharer.php?u=${encU}`, lang === 'ar' ? 'فيسبوك' : 'Facebook', '#1877f2', ''],
      ['x', `https://twitter.com/intent/tweet?url=${encU}&text=${encodeURIComponent(a.title)}`, lang === 'ar' ? 'إكس' : 'X', '#000000', ';border:1px solid #444'],
      ['whatsapp', `https://wa.me/?text=${encodeURIComponent(a.title + ' ' + shareUrl)}`, lang === 'ar' ? 'واتساب' : 'WhatsApp', '#25d366', ''],
      ['telegram', `https://t.me/share/url?url=${encU}&text=${encodeURIComponent(a.title)}`, lang === 'ar' ? 'تليجرام' : 'Telegram', '#26a5e4', ''],
      ['messenger', `fb-messenger://share?link=${encU}`, lang === 'ar' ? 'ماسنجر' : 'Messenger', '#0084ff', ';background:linear-gradient(45deg,#00b2ff,#0068ff)'],
    ];
    const shareBox = `<div class="ow-share"><span class="ow-share-t">${s.shareArt}</span><span class="ow-share-row">${shareBtns.map(([ic, u, nm, col, ex]) => `<a class="ow-share-b" href="${u}" target="_blank" rel="noopener" aria-label="${nm}" title="${nm}" style="background:${col}${ex}">${SOCIAL_ICONS[ic]}</a>`).join('')}</span></div>`;
    const artNav = (ai > 0 || ai + 1 < articles.length) ? `<nav class="ow-anavs">${ai + 1 < articles.length ? navCard(articles[ai + 1], s.prevArt, s.dir === 'rtl' ? chevR : chevL, true) : ''}${ai > 0 ? navCard(articles[ai - 1], s.nextArt, s.dir === 'rtl' ? chevL : chevR, false) : ''}</nav>` : '';
    const aTags = artTags(a);
    const related = aTags.length ? articles.filter((x) => x.slug !== a.slug && artTags(x).some((tg) => aTags.includes(tg))).slice(0, 4) : [];
    const latest = articles.filter((x) => x.slug !== a.slug && !related.includes(x)).slice(0, 5);
    const sideList = (list) => `<ul class="ow-latest-list">${list.map((x) => `<li><a href="${url(`/articles/${x.slug}/`)}" title="${esc(x.title)}">${esc(x.title)}</a></li>`).join('')}</ul>`;
    const socialBox = realSocials.length ? `<div class="ow-side-sec"><h3 class="ow-side-h">${s.followUs}</h3><div class="ow-side-c ow-side-social">${realSocials.map((x) => { const ic = iconFor(x.url); return `<a class="ow-side-soc" ${ext(x.url)}><span class="ow-side-ic" style="background:${BRAND[ic] || BRAND.link}${ic === 'x' ? ';border:1px solid #555' : ''}">${SOCIAL_ICONS[ic]}</span><span>${esc(x.name)}</span></a>`; }).join('')}</div></div>` : '';
    const relatedHtml = related.length ? `<div class="ow-side-sec"><h3 class="ow-side-h">${s.relatedArt}</h3><div class="ow-side-c">${sideList(related)}</div></div>` : '';
    const feat = latest.find((x) => x.cover);
    const rest = feat ? latest.filter((x) => x !== feat) : latest;
    const featHtml = feat ? `<a class="ow-side-feat" href="${url(`/articles/${feat.slug}/`)}"><img src="${esc(feat.cover)}" alt="${esc(feat.title)}" loading="lazy" decoding="async"><span>${esc(feat.title)}</span></a>` : '';
    const latestHtml = latest.length ? `<div class="ow-side-sec"><h3 class="ow-side-h">${s.latestArt}</h3><div class="ow-side-c">${featHtml}${sideList(rest)}</div></div>` : '';
    const allTags = [...tagMapOf(articles).keys()];
    const tagsBox = allTags.length ? `<div class="ow-side-sec"><h3 class="ow-side-h">${s.tagsTitle}</h3><div class="ow-side-c ow-side-tags">${allTags.map((tg) => `<a class="ow-tag" href="${url(`/tags/${encodeURIComponent(tslug(tg))}/`)}" title="${esc(tg)}">${esc(tg)}</a>`).join('')}</div></div>` : '';
    const artFaq = (Array.isArray(a.faq) ? a.faq : []).filter((f) => f && String(f.q || '').trim() && String(f.a || '').trim());
    const plainA = (t) => String(t).replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/[*_`#>]/g, '').trim();
    const artFaqHtml = artFaq.length ? `<h2 id="faq">${lang === 'ar' ? 'الأسئلة الشائعة' : 'Frequently asked questions'}</h2>${artFaq.map((f, i) => `<details class="ow-faq"${i === 0 ? ' open' : ''}><summary>${esc(f.q)}</summary>${md(f.a)}</details>`).join('')}` : '';
    const artFaqLd = artFaq.length ? { '@context': 'https://schema.org', '@type': 'FAQPage', inLanguage: lang, mainEntity: artFaq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: plainA(f.a) } })) } : null;
    w(`articles/${a.slug}/index.html`, head2({ ttl: pickTNoClip([`${a.title} | ${s.brand}`, a.title]), dsc: a.description, p, type: 'article', image: a.cover || '', ldList: [ld2, ...(artFaqLd ? [artFaqLd] : []), crumbs([[s.home, '/'], [s.articles, '/articles/'], [a.title, p]])] }) + shell(`<div class="ow-artpage"><article class="ow-article"><p class="ow-crumb"><a href="${url('/')}" title="${s.home}">${s.home}</a> / <a href="${url('/articles/')}" title="${s.articles}">${s.articles}</a></p><h1>${esc(a.title)}</h1><p class="ow-meta">${esc(artDate(a))}${tagChips(a) ? ` <span class="ow-tags">${tagChips(a)}</span>` : ''}</p>${a.cover ? `<img class="ow-cover" src="${esc(a.cover)}" alt="${esc(a.coverAlt || a.title)}" width="800" height="450">` : ''}${shareBox}${md(a.body)}${artFaqHtml}${alsoSearchHtml(lang === 'ar' ? 'الناس بتدور على إيه؟' : 'What people search for', artSecChips(a, p), { url, esc })}${artNav}</article><aside class="ow-aside"><div class="sb-range"><div class="sb-stick"><div class="ow-side-panel ow-tit-a">${socialBox}${latestHtml}<span data-evside="1"></span>${relatedHtml}${tagsBox}</div></div></div></aside></div>`, p, 'ow-wide', { waMsg: lang === 'ar' ? `مرحبا، عايز أستفسر عن: ${a.title}` : `Hello, I'd like to ask about: ${a.title}` }));
  }

  // ----- pages -----
  for (const pgd of pages) {
    const p = `/${pgd.slug}/`;
    const extra = pgd.slug === 'contact' ? `<div class="ow-card ow-cinfo">${btn(s.waBtn)}<dl><dt>${s.phone}</dt><dd dir="ltr"><a href="tel:+${esc(d.settings.whatsapp)}">${esc(d.settings.phone)}</a></dd><dt>${s.whatsapp}</dt><dd dir="ltr"><a ${ext(wa)}>${esc(d.settings.phone)}</a></dd><dt>${s.address}</dt><dd>${esc(d.settings.address)}</dd><dt>${s.email}</dt><dd dir="ltr"><a href="mailto:${esc(d.settings.email)}">${esc(d.settings.email)}</a></dd></dl><div class="ow-social"><a ${ext(d.settings.map)}>${SOCIAL_ICONS.map}<span>${s.openMap}</span></a>${d.socials.filter((x) => !x.url.includes('[')).map((x) => socialLink(x, ext)).join('')}</div></div>` : '';
    const cmap = pgd.slug === 'contact' ? (() => {
      const emb = String(pgd.mapEmbed || '').trim();
      const mc = String(pgd.mapCoords || '').replace(/\s/g, '');
      const src = /^https:\/\/www\.google\.com\/maps\/embed\?pb=/.test(emb) ? emb
        : (/^-?\d{1,3}(\.\d+)?,-?\d{1,3}(\.\d+)?$/.test(mc) ? `https://maps.google.com/maps?q=${encodeURIComponent(mc + '(' + s.brand + ')')}&z=17&hl=${lang}&output=embed` : '');
      if (!src) return '';
      const ttl = lang === 'ar' ? 'موقع ون واي ميديا على خرائط جوجل' : 'OneWay Media location on Google Maps';
      const h = lang === 'ar' ? 'موقعنا على الخريطة' : 'Our location on the map';
      return `<h2 class="ow-cmap-h">${esc(h)}</h2><div class="ow-card ow-cmap"><iframe src="${esc(src)}" title="${esc(ttl)}" loading="lazy" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe></div>`;
    })() : '';
    w(`${pgd.slug}/index.html`, head2({ ttl: `${pgd.title} | ${s.brand}`, dsc: pgd.description, p, image: PAGE_IMG[pgd.slug] || '', imgW: PAGE_IMG[pgd.slug] ? 1536 : 0, imgH: PAGE_IMG[pgd.slug] ? 1024 : 0, ldList: [crumbs([[s.home, '/'], [pgd.title, p]])] }) + shell(DEF_HERO + `<article class="ow-article"><h1>${esc(pgd.title)}</h1>${md(pgd.body)}${extra}${cmap}</article>`, p));
  }

  // ----- FAQ page (FAQPage data only for answered questions, so placeholders never reach Google) -----
  if (faqs.length) {
    const real = faqs.filter((f) => !/[\[\]]/.test(f.q + f.a));
    const fl = real.length ? [{ '@context': 'https://schema.org', '@type': 'FAQPage', inLanguage: lang, mainEntity: real.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) }] : [];
    w('faq/index.html', head2({ ttl: s.faqHead, dsc: s.faqDesc, p: '/faq/', ldList: [...fl, crumbs([[s.home, '/'], [s.faq, '/faq/']])] }) + shell(DEF_HERO + `<h1>${s.faq}</h1>${faqHtml}`, '/faq/'));
  }

  // ----- events section (Arabic only) -----
  // Event structured data (schema.org). ISO dates are parsed from the same published date string the page
  // already shows; events whose dates are not confirmed get no startDate instead of a guessed one.
  const EV_MON = { ar: ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'], en: ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'] };
  const evIso = (i, lang) => {
    if (!i || !/^(confirmed|secondary)$/.test(String(i.date_status || ''))) return null;
    const raw = String((lang === 'en' ? i.dates_en : i.dates) || '');
    if (/لم يتم تحديد|not announced|انعقدت/i.test(raw)) return null;
    // the published date string carries weekday names for some events ("الجمعة 20 أغسطس – الجمعة 3 سبتمبر 2027",
    // "Thursday 25 – Saturday 27 March 2027"); they sit between the two dates and break every range pattern,
    // which silently fell through to the single-date rule and made startDate = endDate = the last day.
    const WD_AR = /(^|\s)(السبت|الأحد|الاحد|الاثنين|الإثنين|الثلاثاء|الأربعاء|الاربعاء|الخميس|الجمعة|الجمعه)(?=\s|$)/g;
    const WD_EN = /(^|\s)(monday|tuesday|wednesday|thursday|friday|saturday|sunday)(?=\s|$)/gi;
    const str = raw.split(/[()（]/)[0].replace(WD_AR, ' ').replace(WD_EN, ' ').replace(/\s+/g, ' ').trim();
    const MON = EV_MON[lang === 'en' ? 'en' : 'ar'];
    const mk = (t) => MON.findIndex((m) => String(t).toLowerCase().includes(m.toLowerCase()));
    const pad = (n) => String(n).padStart(2, '0');
    const iso = (y, m, d) => `${y}-${pad(m + 1)}-${pad(d)}`;
    let m = str.match(/(?<!\d)(\d{1,2})\s+([^\d]+?)\s+(\d{4})\s*[–-]\s*(\d{1,2})\s+([^\d]+?)\s+(\d{4})/);
    if (m && mk(m[2]) >= 0 && mk(m[5]) >= 0) return { start: iso(m[3], mk(m[2]), +m[1]), end: iso(m[6], mk(m[5]), +m[4]) };
    m = str.match(/(?<!\d)(\d{1,2})\s+([^\d]+?)\s*[–-]\s*(\d{1,2})\s+([^\d]+?)\s+(\d{4})/);
    if (m && mk(m[2]) >= 0 && mk(m[4]) >= 0) { const y = +m[5], y1 = mk(m[2]) > mk(m[4]) ? y - 1 : y; return { start: iso(y1, mk(m[2]), +m[1]), end: iso(y, mk(m[4]), +m[3]) }; }
    m = str.match(/(?<!\d)(\d{1,2})\s*[–-]\s*(\d{1,2})\s+([^\d]+?)\s+(\d{4})/);
    if (m && mk(m[3]) >= 0) return { start: iso(m[4], mk(m[3]), +m[1]), end: iso(m[4], mk(m[3]), +m[2]) };
    m = str.match(/(?<!\d)(\d{1,2})\s+([^\d]+?)\s+(\d{4})/);
    if (m && mk(m[2]) >= 0) {
      const one = iso(m[3], mk(m[2]), +m[1]);
      // a date written as a start only ("من 20 أغسطس 2027", "from 20 August 2027") has no known end: ship
      // startDate alone rather than inventing an endDate that is wrong
      const openEnded = /^(من|يبدأ|بدءا|بدءًا|starting|from|starts)\b/i.test(str);
      return { start: one, end: openEnded ? null : one };
    }
    return null;
  };

  // A past edition whose next edition has no announced date gets one short line under the date/venue block.
  // Same words on every page, computed from the published date string, so it also stops a page from going
  // quiet as soon as its edition ends. Any announced upcoming date (or an already-stated "not announced" note
  // inside the dates field) suppresses it.
  const NEXT_LINE = { ar: 'الدورة القادمة لم يُعلن موعدها بعد.', en: 'The next edition has not been announced yet.' };
  const evPastNoNext = (i) => {
    if (i.next_line === false) return false; // the page already states where the next edition stands
    const txt = [i.dates, i.dates_en].filter(Boolean).join(' ');
    if (!txt.trim()) return false;
    if (/لم يتم تحديد|لم يُعلن موعدها|لم يعلن موعدها|not been announced|not announced|لم يتم الاعلان/i.test(txt)) return false;
    const MON = [...EV_MON.ar, ...EV_MON.en];
    const rx = /(\d{1,2})\s*(?:[–\-—]|to|and|و|ل|حتى|إلى)?\s*(\d{1,2})?\s*(يناير|فبراير|مارس|أبريل|ابريل|مايو|يونيو|يوليو|أغسطس|اغسطس|سبتمبر|أكتوبر|اكتوبر|نوفمبر|ديسمبر|january|february|march|april|may|june|july|august|september|october|november|december)\s*(\d{4})?/gi;
    const toks = [...txt.matchAll(rx)];
    if (!toks.length) return false;
    const yrs = toks.map((m) => (m[4] ? +m[4] : 0)).filter(Boolean);
    if (!yrs.length) return false;
    const yMax = Math.max(...yrs);
    let end = 0;
    for (const m of toks) {
      const y = m[4] ? +m[4] : yMax;
      const mo = MON.findIndex((x) => x.toLowerCase() === String(m[3]).toLowerCase()) % 12 + 1;
      const d1 = +m[1], d2 = m[2] ? +m[2] : d1;
      if (!mo || d1 > 31 || d2 > 31) continue;
      const t = Date.UTC(y, mo - 1, Math.max(d1, d2));
      if (t > end) end = t;
    }
    if (!end) return false;
    const today = Date.UTC(new Date().getUTCFullYear(), new Date().getUTCMonth(), new Date().getUTCDate());
    return end < today;
  };
  // country comes from the site's own section taxonomy (Egypt sections vs the Gulf section); the city is only
  // filled when the venue text already names it
  // Venue -> PostalAddress parts. Every entry is a published, verifiable place name; street numbers and
  // postal codes are deliberately absent because none of these venues publishes one we can cite.
  // Order matters: a specific hall comes before the city it sits in.
  const VENUE_ADDR = [
    ['مركز إكسبو الشارقة', 'الشارقة', 'Sharjah', 'إمارة الشارقة', 'Sharjah', 'AE'],
    ['Expo Centre Sharjah', 'الشارقة', 'Sharjah', 'إمارة الشارقة', 'Sharjah', 'AE'],
    ['مركز دبي التجاري العالمي', 'دبي', 'Dubai', 'إمارة دبي', 'Dubai', 'AE'],
    ['Dubai World Trade Centre', 'دبي', 'Dubai', 'إمارة دبي', 'Dubai', 'AE'],
    ['مركز دبي للمعارض', 'دبي', 'Dubai', 'إمارة دبي', 'Dubai', 'AE'],
    ['Dubai Exhibition Centre', 'دبي', 'Dubai', 'إمارة دبي', 'Dubai', 'AE'],
    ['مركز مصر للمعارض الدولية', 'القاهرة الجديدة', 'New Cairo', 'محافظة القاهرة', 'Cairo Governorate', 'EG'],
    ['Egypt International Exhibition Center', 'القاهرة الجديدة', 'New Cairo', 'محافظة القاهرة', 'Cairo Governorate', 'EG'],
    ['مركز القاهرة الدولي للمؤتمرات', 'مدينة نصر', 'Nasr City', 'محافظة القاهرة', 'Cairo Governorate', 'EG'],
    ['Cairo International Convention', 'مدينة نصر', 'Nasr City', 'محافظة القاهرة', 'Cairo Governorate', 'EG'],
    ['القاهرة الجديدة', 'القاهرة الجديدة', 'New Cairo', 'محافظة القاهرة', 'Cairo Governorate', 'EG'],
    ['New Cairo', 'القاهرة الجديدة', 'New Cairo', 'محافظة القاهرة', 'Cairo Governorate', 'EG'],
    ['مدينة نصر', 'مدينة نصر', 'Nasr City', 'محافظة القاهرة', 'Cairo Governorate', 'EG'],
    ['Nasr City', 'مدينة نصر', 'Nasr City', 'محافظة القاهرة', 'Cairo Governorate', 'EG'],
    ['السادس من أكتوبر', 'السادس من أكتوبر', '6th of October City', 'محافظة الجيزة', 'Giza Governorate', 'EG'],
    ['6th of October', 'السادس من أكتوبر', '6th of October City', 'محافظة الجيزة', 'Giza Governorate', 'EG'],
    ['العاصمة الإدارية', 'العاصمة الإدارية الجديدة', 'New Administrative Capital', 'محافظة القاهرة', 'Cairo Governorate', 'EG'],
    ['قناة السويس', 'الإسماعيلية', 'Ismailia', 'محافظة الإسماعيلية', 'Ismailia', 'EG'],
    ['شرم الشيخ', 'شرم الشيخ', 'Sharm El Sheikh', 'محافظة جنوب سيناء', 'South Sinai', 'EG'],
    ['Sharm El Sheikh', 'شرم الشيخ', 'Sharm El Sheikh', 'محافظة جنوب سيناء', 'South Sinai', 'EG'],
    ['دهب', 'دهب', 'Dahab', 'محافظة جنوب سيناء', 'South Sinai', 'EG'],
    ['Dahab', 'دهب', 'Dahab', 'محافظة جنوب سيناء', 'South Sinai', 'EG'],
    ['سوما باي', 'سوما باي', 'Somabay', 'محافظة البحر الأحمر', 'Red Sea', 'EG'],
    ['Somabay', 'سوما باي', 'Somabay', 'محافظة البحر الأحمر', 'Red Sea', 'EG'],
    ['الجونة', 'الجونة', 'El Gouna', 'محافظة البحر الأحمر', 'Red Sea', 'EG'],
    ['El Gouna', 'الجونة', 'El Gouna', 'محافظة البحر الأحمر', 'Red Sea', 'EG'],
    ['الغردقة', 'الغردقة', 'Hurghada', 'محافظة البحر الأحمر', 'Red Sea', 'EG'],
    ['Hurghada', 'الغردقة', 'Hurghada', 'محافظة البحر الأحمر', 'Red Sea', 'EG'],
    ['العين السخنة', 'العين السخنة', 'Ain Sokhna', 'محافظة السويس', 'Suez', 'EG'],
    ['Ain Sokhna', 'العين السخنة', 'Ain Sokhna', 'محافظة السويس', 'Suez', 'EG'],
    ['العلمين', 'العلمين', 'New Alamein', 'محافظة مطروح', 'Matrouh', 'EG'],
    ['Alamein', 'العلمين', 'New Alamein', 'محافظة مطروح', 'Matrouh', 'EG'],
    ['الجلالة', 'الجلالة', 'Galala', 'محافظة السويس', 'Suez', 'EG'],
    ['رأس البر', 'رأس البر', 'Ras El Bar', 'محافظة دمياط', 'Damietta', 'EG'],
    ['دمياط', 'دمياط', 'Damietta', 'محافظة دمياط', 'Damietta', 'EG'],
    ['Damietta', 'دمياط', 'Damietta', 'محافظة دمياط', 'Damietta', 'EG'],
    ['الإسماعيلية', 'الإسماعيلية', 'Ismailia', 'محافظة الإسماعيلية', 'Ismailia', 'EG'],
    ['Ismailia', 'الإسماعيلية', 'Ismailia', 'محافظة الإسماعيلية', 'Ismailia', 'EG'],
    ['بورسعيد', 'بورسعيد', 'Port Said', 'محافظة بورسعيد', 'Port Said', 'EG'],
    ['Port Said', 'بورسعيد', 'Port Said', 'محافظة بورسعيد', 'Port Said', 'EG'],
    ['المنصورة', 'المنصورة', 'Mansoura', 'محافظة الدقهلية', 'Dakahlia', 'EG'],
    ['Mansoura', 'المنصورة', 'Mansoura', 'محافظة الدقهلية', 'Dakahlia', 'EG'],
    ['طنطا', 'طنطا', 'Tanta', 'محافظة الغربية', 'Gharbia', 'EG'],
    ['Tanta', 'طنطا', 'Tanta', 'محافظة الغربية', 'Gharbia', 'EG'],
    ['المنيا', 'المنيا', 'Minya', 'محافظة المنيا', 'Minya', 'EG'],
    ['Minya', 'المنيا', 'Minya', 'محافظة المنيا', 'Minya', 'EG'],
    ['أسيوط', 'أسيوط', 'Asyut', 'محافظة أسيوط', 'Asyut', 'EG'],
    ['Asyut', 'أسيوط', 'Asyut', 'محافظة أسيوط', 'Asyut', 'EG'],
    ['قنا', 'قنا', 'Qena', 'محافظة قنا', 'Qena', 'EG'],
    ['Qena', 'قنا', 'Qena', 'محافظة قنا', 'Qena', 'EG'],
    ['الأقصر', 'الأقصر', 'Luxor', 'محافظة الأقصر', 'Luxor', 'EG'],
    ['Luxor', 'الأقصر', 'Luxor', 'محافظة الأقصر', 'Luxor', 'EG'],
    ['أسوان', 'أسوان', 'Aswan', 'محافظة أسوان', 'Aswan', 'EG'],
    ['Aswan', 'أسوان', 'Aswan', 'محافظة أسوان', 'Aswan', 'EG'],
    ['الإسكندرية', 'الإسكندرية', 'Alexandria', 'محافظة الإسكندرية', 'Alexandria', 'EG'],
    ['Alexandria', 'الإسكندرية', 'Alexandria', 'محافظة الإسكندرية', 'Alexandria', 'EG'],
    ['الجيزة', 'الجيزة', 'Giza', 'محافظة الجيزة', 'Giza Governorate', 'EG'],
    ['Giza', 'الجيزة', 'Giza', 'محافظة الجيزة', 'Giza Governorate', 'EG'],
    ['Assiut', 'أسيوط', 'Asyut', 'محافظة أسيوط', 'Asyut', 'EG'],
    ['Ras El Bar', 'رأس البر', 'Ras El Bar', 'محافظة دمياط', 'Damietta', 'EG'],
    ['New Administrative Capital', 'العاصمة الإدارية الجديدة', 'New Administrative Capital', 'محافظة القاهرة', 'Cairo Governorate', 'EG'],
    ['Ein Sokhna', 'العين السخنة', 'Ain Sokhna', 'محافظة السويس', 'Suez', 'EG'],
    ['El Galala', 'الجلالة', 'Galala', 'محافظة السويس', 'Suez', 'EG'],
    ['Suez Canal', 'الإسماعيلية', 'Ismailia', 'محافظة الإسماعيلية', 'Ismailia', 'EG'],
    ['Qanater', 'القناطر الخيرية', 'Qanater El Khairiya', 'محافظة القليوبية', 'Qalyubia', 'EG'],
    ['القاهرة', 'القاهرة', 'Cairo', 'محافظة القاهرة', 'Cairo Governorate', 'EG'],
    ['Cairo', 'القاهرة', 'Cairo', 'محافظة القاهرة', 'Cairo Governorate', 'EG'],
    ['تونس العاصمة', 'تونس', 'Tunis', 'ولاية تونس', 'Tunis', 'TN'],
    ['Tunis', 'تونس', 'Tunis', 'ولاية تونس', 'Tunis', 'TN'],
    ['الرياض', 'الرياض', 'Riyadh', 'منطقة الرياض', 'Riyadh', 'SA'],
    ['Riyadh', 'الرياض', 'Riyadh', 'منطقة الرياض', 'Riyadh', 'SA'],
    ['جدة', 'جدة', 'Jeddah', 'منطقة مكة المكرمة', 'Makkah', 'SA'],
    ['Jeddah', 'جدة', 'Jeddah', 'منطقة مكة المكرمة', 'Makkah', 'SA'],
    ['أبوظبي', 'أبوظبي', 'Abu Dhabi', 'إمارة أبوظبي', 'Abu Dhabi', 'AE'],
    ['Abu Dhabi', 'أبوظبي', 'Abu Dhabi', 'إمارة أبوظبي', 'Abu Dhabi', 'AE'],
    ['دبي', 'دبي', 'Dubai', 'إمارة دبي', 'Dubai', 'AE'],
    ['Dubai', 'دبي', 'Dubai', 'إمارة دبي', 'Dubai', 'AE'],
    ['الشارقة', 'الشارقة', 'Sharjah', 'إمارة الشارقة', 'Sharjah', 'AE'],
    ['Sharjah', 'الشارقة', 'Sharjah', 'إمارة الشارقة', 'Sharjah', 'AE'],
    ['الدوحة', 'الدوحة', 'Doha', 'بلدية الدوحة', 'Doha', 'QA'],
    ['Doha', 'الدوحة', 'Doha', 'بلدية الدوحة', 'Doha', 'QA'],
  ];
  const evPlace = (i, lang, country) => {
    const v = String((lang === 'en' ? i.venue_en : i.venue) || '').trim();
    // a page whose venue field is empty still gets a Place with the country alone, the same shape the
    // "venue not announced" pages use, so no Event ships without an address
    if (!v) return country ? { '@type': 'Place', name: lang === 'en' ? 'Venue not announced' : 'لم يتم تحديد المكان', address: { '@type': 'PostalAddress', addressCountry: country } } : null;
    const vN = v.replace(/[\u2013\u2014-]/g, ' ').replace(/\s+/g, ' ').trim();
    const hit = VENUE_ADDR.find((row) => row[0] && vN.includes(row[0]));
    const place = { '@type': 'Place', name: v };
    // real coordinates when the content carries them ("lat,lng"); never guessed from the city name
    const gc = String(i.geo || '').split(',').map((x) => parseFloat(String(x).trim()));
    if (gc.length === 2 && isFinite(gc[0]) && isFinite(gc[1]) && Math.abs(gc[0]) <= 90 && Math.abs(gc[1]) <= 180) place.geo = { '@type': 'GeoCoordinates', latitude: gc[0], longitude: gc[1] };
    const cc = hit ? hit[5] : country;
    if (cc) {
      place.address = { '@type': 'PostalAddress', addressCountry: cc };
      if (hit) {
        place.address.addressLocality = lang === 'en' ? hit[2] : hit[1];
        place.address.addressRegion = lang === 'en' ? hit[4] : hit[3];
      }
    }
    return place;
  };
  const evLd = (i, p, lang, about, heroSrc, country) => {
    const iso = evIso(i, lang), place = evPlace(i, lang, country);
    const o = { '@context': 'https://schema.org', '@type': 'Event', name: lang === 'en' ? (i.name_en || i.name) : i.name, url: SITE + url(p), inLanguage: lang === 'en' ? 'en' : 'ar-EG', eventStatus: 'https://schema.org/EventScheduled', eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode' };
    if (iso) { o.startDate = iso.start; if (iso.end) o.endDate = iso.end; }
    if (place) o.location = place;
    if (about) o.description = about;
    if (heroSrc && fileOk(heroSrc)) o.image = [SITE + heroSrc];
    const org = String((lang === 'en' ? (i.org_en || i.org) : i.org) || '').trim();
    // organizer.url is only added when the organiser's own website was verified and stored in the data;
    // an unverified link is worse than a missing field
    const orgUrl = String(i.org_url || '').trim();
    const orgLd = org ? { '@type': 'Organization', name: org, ...(orgUrl ? { url: orgUrl } : {}) } : null;
    if (orgLd) o.organizer = orgLd;
    // performer: for exhibitions and conferences the organiser is the entity putting the event on. A sports
    // championship's performer is the athletes and teams, which we do not track, so those pages get none.
    if (orgLd && i.kind !== 's') o.performer = { ...orgLd };
    // offers: a real published price only where the data carries one (i.ticket). Otherwise availability and the
    // event page itself, with no price at all rather than a made-up 0. Editions that already took place get none.
    const past = /انعقدت|was held/i.test(String(i.dates || '') + ' ' + String(i.dates_en || ''));
    if (!past) {
      // a published price is a fact: one ticket object, or an array when the price differs by category
      const tk = Array.isArray(i.ticket) ? i.ticket.filter((t) => t && typeof t === 'object') : (i.ticket && typeof i.ticket === 'object' ? [i.ticket] : []);
      const offer = (t) => ({ '@type': 'Offer', ...(t.price != null ? { price: String(t.price) } : {}), priceCurrency: t.currency || 'EGP', availability: t.availability || 'https://schema.org/InStock', ...(t.url ? { url: t.url } : { url: SITE + url(p) }), ...(t.valid_from ? { validFrom: t.valid_from } : {}), ...(t.name ? { name: (lang === 'en' ? (t.name_en || t.name) : t.name) } : {}) });
      const paid = tk.filter((t) => t.price != null);
      if (paid.length === 1) o.offers = offer(paid[0]);
      else if (paid.length > 1) o.offers = paid.map(offer);
      else o.offers = { '@type': 'Offer', availability: 'https://schema.org/InStock', url: SITE + url(p) };
      if (paid.length) o.isAccessibleForFree = false;
    }
    return o;
  };
  if (lang === 'ar' && evOf(d)) {
    const ev = evOf(d);
    // build-time guard: a confirmed date that the ISO parser cannot read must be visible in the build log,
    // otherwise the Event schema would silently ship without startDate
    { const miss = ev.items.filter((i) => /^(confirmed|secondary)$/.test(String(i.date_status || '')) && !evIso(i, 'ar')); if (miss.length) console.log('Event schema: ISO date could not be read for ' + miss.map((i) => i.slug).join(', ')); }
    const gOf = (id) => ev.groups.find((g) => g.id === id);
    const byGroup = (id) => ev.items.filter((i) => i.group === id);
    const AM = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
    const lv = (x) => { const m = String(x || '').match(/^(\d{4})-(\d{2})-(\d{2})/); return m ? `${+m[3]} ${AM[+m[2] - 1]} ${m[1]}` : String(x || ''); };
    const TYPE = { trade: 'معرض تجاري', public: 'معرض للجمهور', champ: 'بطولة', conf: 'مؤتمر', festival: 'مهرجان' };
    // ----- events sidebar: 3 section boxes (7 each, seeded random) + latest articles -----
    const SBPERIOD = 'week'; // 'day' | 'week' — length of the window the random order stays fixed for
    const sbNow = () => new Date(Date.now() + 2 * 3600 * 1000); // Africa/Cairo (UTC+2, no DST since 2015)
    const sbSeed = (() => {
      const n = sbNow(), y = n.getUTCFullYear(), m = n.getUTCMonth(), d = n.getUTCDate();
      if (SBPERIOD !== 'week') return `d${y}-${m + 1}-${d}`;
      const t = new Date(Date.UTC(y, m, d));
      t.setUTCDate(t.getUTCDate() - ((t.getUTCDay() + 6) % 7) + 3); // Thursday of this ISO week
      return `w${t.toISOString().slice(0, 10)}`;
    })();
    const sbHash = (str) => { let h = 2166136261 >>> 0; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return h >>> 0; };
    const sbShuffle = (arr, seed) => {
      let a = sbHash(seed) >>> 0; const r = () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
      const o = arr.slice(); for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); const t = o[i]; o[i] = o[j]; o[j] = t; } return o;
    };
    // end of an event from its Arabic dates string; null when the next edition has no announced date
    const sbClean = (i) => String(i.dates || '').replace(/[（(][^)）]*[)）]/g, ' ').replace(/\s+/g, ' ').trim();
    const sbEnd = (i) => {
      const str = sbClean(i);
      if (/لم يتم تحديد/.test(str)) return null;
      const re = new RegExp(`(\\d{1,2})\\s*(?:[–-]\\s*(\\d{1,2})\\s*)?(${AM.join('|')})\\s*(\\d{4})`, 'g');
      let m, last = null;
      while ((m = re.exec(str))) last = m;
      if (!last) return null;
      return Date.UTC(+last[4], AM.indexOf(last[3]), +(last[2] || last[1]));
    };
    const sbPool = (kind) => {
      const n = sbNow(), today = Date.UTC(n.getUTCFullYear(), n.getUTCMonth(), n.getUTCDate());
      return ev.items.filter((i) => {
        const k = gOf(i.group).kind === 'g' ? 'gulf' : i.kind === 's' ? 'sport' : 'eg';
        if (k !== kind) return false;
        if (k !== 'sport' && i.type === 'conf') return false; // boxes list exhibitions, not conferences or summits
        const e = sbEnd(i);
        return e === null || e >= today;
      });
    };
    const sbDates = (i) => {
      const str = sbClean(i);
      if (/لم يتم تحديد/.test(str)) return 'لم يتم تحديد الميعاد';
      const cross = str.match(new RegExp(`(\\d{1,2})\\s*(${AM.join('|')})\\s*[–-]\\s*(\\d{1,2})\\s*(${AM.join('|')})\\s*(\\d{4})`));
      if (cross) return `${+cross[1]} ${cross[2]} – ${+cross[3]} ${cross[4]} ${cross[5]}`;
      const re = new RegExp(`(\\d{1,2})\\s*(?:[–-]\\s*(\\d{1,2})\\s*)?(${AM.join('|')})\\s*(\\d{4})`, 'g');
      const ms = []; let m;
      while ((m = re.exec(str))) ms.push(m);
      if (!ms.length) return str.slice(0, 48);
      const f = ms[0], l = ms[ms.length - 1];
      const d1 = +f[1], d2 = +(f[2] || f[1]), m1 = f[3], y1 = f[4];
      const dE = +(l[2] || l[1]), mE = l[3], yE = l[4];
      if (ms.length === 1) return d1 === d2 ? `${d1} ${m1} ${y1}` : `${d1} – ${d2} ${m1} ${y1}`;
      if (m1 === mE && y1 === yE) return `${d1} – ${dE} ${mE} ${yE}`;
      return `${d1} ${m1} – ${dE} ${mE} ${yE}`;
    };
    // first day of an event, for ordering the "nearest upcoming" block; null when no announced date
    const sbStart = (i) => {
      const str = sbClean(i);
      if (/لم يتم تحديد/.test(str)) return null;
      const m = str.match(new RegExp(`(\\d{1,2})\\s*(?:[–-]\\s*\\d{1,2}\\s*)?(${AM.join('|')})\\s*(\\d{4})`));
      if (!m) return null;
      return Date.UTC(+m[3], AM.indexOf(m[2]), +m[1]);
    };
    const sbToday = () => { const n = sbNow(); return Date.UTC(n.getUTCFullYear(), n.getUTCMonth(), n.getUTCDate()); };
    let sbUpCache = null;
    const sbUpcoming = (n = 8) => {
      if (!sbUpCache) {
        const t = sbToday();
        sbUpCache = ev.items.filter((i) => { const s = sbStart(i); return s !== null && s >= t; })
          .sort((a, b) => sbStart(a) - sbStart(b) || String(a.name).localeCompare(String(b.name), 'ar'));
      }
      return sbUpCache.slice(0, n);
    };
    const evUpBlock = () => {
      const list = sbUpcoming(8);
      if (!list.length) return '';
      const cards = list.map((i) => `<a class="ev-card ev-card-u" href="${url(`/events/${i.slug}/`)}" title="${esc(i.name)}"><b>${esc(i.name)}</b><small class="ev-u-d">${esc(sbDates(i))}</small><small class="ev-u-v">${esc(i.venue || 'لم نتأكد من المكان بعد')}</small></a>`).join('');
      return `<h2 class="ev-u-h">أقرب ${list.length} فعاليات جاية</h2><p class="ev-u-p">مرتّبة بالتاريخ، وبتتحدّث لوحدها مع كل تحديث للموقع.</p><div class="ev-list ev-list-u">${cards}</div>`;
    };
    // slugs already shown in the page's own content: the sidebar must not repeat them
    const sbExclude = (p) => {
      const out = new Set(), path = String(p || '');
      // /events/exhibitions/ and /events/championships/ only show category cards, so nothing to exclude there;
      // /events/gulf/ lists its events directly
      if (path === '/events/gulf/') { ev.items.filter((i) => gOf(i.group).kind === 'g').forEach((i) => out.add(i.slug)); return out; }
      const grp = (path.match(/^\/events\/(?:exhibitions|championships)\/([^/]+)\/$/) || [])[1];
      if (grp) { const g = ev.groups.find((x) => x.slug === grp); if (g) byGroup(g.id).forEach((i) => out.add(i.slug)); return out; }
      const tg = (path.match(/^\/events\/tags\/([^/]+)\/$/) || [])[1];
      if (tg) { const sg = decodeURIComponent(tg); ev.items.filter((i) => evTags(i).some((t) => t.slug === sg)).forEach((i) => out.add(i.slug)); return out; }
      const one = (path.match(/^\/events\/([^/]+)\/$/) || [])[1];
      if (one) { const k = ev.items.findIndex((i) => i.slug === one); if (k >= 0) { out.add(one); if (ev.items[k - 1]) out.add(ev.items[k - 1].slug); if (ev.items[k + 1]) out.add(ev.items[k + 1].slug); } return out; }
      if (path === '/events/') sbUpcoming(8).forEach((i) => out.add(i.slug));
      return out;
    };
    const socialSbBox = realSocials.length ? `<details class="ev-sb-box ev-sb-soc-box" open><summary class="ev-sb-h"><h2 class="ev-sb-ht">${s.followUs}</h2></summary><div class="ow-side-social ev-sb-soc">${realSocials.map((x) => { const ic = iconFor(x.url); return `<a class="ow-side-soc" ${ext(x.url)}><span class="ow-side-ic" style="background:${BRAND[ic] || BRAND.link}${ic === 'x' ? ';border:1px solid #555' : ''}">${SOCIAL_ICONS[ic]}</span><span>${esc(x.name)}</span></a>`; }).join('')}</div></details>` : '';
    const sbBox = (kind, title, href, label, excl, per = 7) => {
      const list = sbShuffle(sbPool(kind).filter((i) => !excl.has(i.slug)), `${sbSeed}-${kind}`).slice(0, per);
      if (!list.length) return '';
      const lis = list.map((i) => `<li><div><a href="${url(`/events/${i.slug}/`)}" title="${esc(i.name)}">${esc(i.name)}</a><small>${esc(sbDates(i))}</small></div></li>`).join('');
      return `<details class="ev-sb-box" open><summary class="ev-sb-h"><h2 class="ev-sb-ht">${esc(title)}</h2></summary><ol class="ev-sb-list">${lis}</ol><a class="ev-sb-more" href="${url(href)}" title="${esc(label)}">${esc(label)}</a></details>`;
    };
    const sbArts = (per = 5) => {
      const list = articles.slice().sort((x, y) => String(y.date || '').slice(0, 10).localeCompare(String(x.date || '').slice(0, 10))).slice(0, per);
      const lis = list.map((a) => `<li><div><a href="${url(`/articles/${a.slug}/`)}" title="${esc(a.title)}">${esc(a.title)}</a><small>${esc(String(a.date || '').slice(0, 10))}</small></div></li>`).join('');
      return `<details class="ev-sb-box" open><summary class="ev-sb-h"><h2 class="ev-sb-ht">أحدث المقالات</h2></summary><ol class="ev-sb-list">${lis}</ol><a class="ev-sb-more" href="${url('/articles/')}" title="كل المقالات">كل المقالات</a></details>`;
    };
    const evSidebar = (p, opts = {}) => {
      const one = (String(p || '').match(/^\/events\/([^/]+)\/$/) || [])[1];
      const inGulf = /^\/events\/gulf(\/|$)/.test(p || '') || (one && ev.items.some((i) => i.slug === one && gOf(i.group).kind === 'g'));
      const order = inGulf ? ['gulf', 'eg', 'sport'] : ['eg', 'gulf', 'sport'];
      const excl = sbExclude(p), per = opts.per || 7, arNum = (n) => String(n).replace(/\d/g, (x) => '٠١٢٣٤٥٦٧٨٩'[x]);
      const gulfPer = opts.per || 7;
      const boxes = order.map((k) => k === 'gulf' ? sbBox('gulf', `أفضل ${arNum(gulfPer)} معارض في الخليج`, '/events/gulf/', 'كل معارض الخليج', excl, gulfPer)
        : k === 'eg' ? sbBox('eg', `أفضل ${arNum(per)} معارض في مصر`, '/events/exhibitions/', 'كل معارض ومؤتمرات مصر', excl, per)
        : sbBox('sport', `أفضل ${arNum(per)} بطولات`, '/events/championships/', 'كل البطولات', excl, per)).join('');
      const arts = opts.articles === false ? '' : sbArts(per);
      const soc = opts.social === false ? '' : socialSbBox;
      return `<aside class="ev-sb" aria-label="أفضل الفعاليات"><div class="sb-range"><div class="sb-stick">${soc}${opts.articles === 'first' ? arts + boxes : boxes + arts}</div></div></aside>`;
    };
    const sbScript = SIDEBAR_SCRIPT;
    sideBar = (p, o) => evSidebar(p, o) + sbScript;
    sideBar = (p, o) => evSidebar(p, o) + sbScript;
    const wrapEv = (inner, p) => `<div class="ev ev-grid"><div class="ev-main">${inner}</div>${evSidebar(p)}${sbScript}</div>`;
    // article pages: three event boxes of 5 under "أحدث المقالات"
    for (const a of articles) {
      const f = path.join(outDir, `articles/${a.slug}/index.html`);
      if (!fs.existsSync(f)) continue;
      const boxes = evSidebar(`/articles/${a.slug}/`, { articles: false, per: 7, social: false }).replace('<aside class="ev-sb"', '<div class="ev-sb ev-sb-static"').replace('</aside>', '</div>') + sbScript;
      fs.writeFileSync(f, fs.readFileSync(f, 'utf8').replace('<span data-evside="1"></span>', boxes));
    }
    // /articles/ gets the three event boxes (no "latest articles" box on that page)
    for (let n = 1; n <= artPageCount; n++) w(artPagePath(n).replace(/^\//, '') + 'index.html', artListPage(n, evSidebar(artPagePath(n), { articles: false }), sbScript));
    const crumbHtml = (items) => `<p class="ow-crumb">${items.map(([n, u], i) => (i < items.length - 1 ? `<a href="${url(u)}" title="${esc(n)}">${esc(n)}</a>` : esc(n))).join(' / ')}</p>`;
    const evCard = (i) => `<a class="ev-card" href="${url(`/events/${i.slug}/`)}" title="${esc(i.name)}"><b>${esc(i.name)}</b><small>${esc(i.dates)}</small></a>`;
    const secName = (k) => EV_SEC[k][1];
    const evPage = (p, ttl, dsc, crumbItems, inner, { noindex = false, ld2 = [], img = '', heroCrumb = false, type = 'website' } = {}) => w(`${p.replace(/^\//, '')}index.html`, head2({ ttl, dsc, p, noindex, type, image: img || SEC_CARD[p] || '', imgW: (img || SEC_CARD[p] || '').includes('events-card') ? 800 : 0, imgH: (img || SEC_CARD[p] || '').includes('events-card') ? 600 : 0, ldList: [{ '@context': 'https://schema.org', '@type': 'WebPage', name: ttl, description: dsc, url: SITE + url(p), inLanguage: 'ar-EG' }, crumbs(crumbItems), ...ld2] }) + shell(wrapEv(heroCrumb && inner.startsWith('<div class="ev-hero">') ? inner.replace(/(<div class="ev-hero">[\s\S]*?<\/div>)/, '$1' + crumbHtml(crumbItems).replace('class="ow-crumb"', 'class="ow-crumb ev-hcrumb"')) : defHero(img) + crumbHtml(crumbItems) + inner, p), p, 'ow-wide'));
    const HOME = ['الرئيسية', '/'], EVH = ['الفعاليات', '/events/'];
    const cntX = ev.items.filter((i) => i.kind === 'x' && gOf(i.group).kind !== 'g').length, cntS = ev.items.filter((i) => i.kind === 's').length, cntG = ev.items.filter((i) => gOf(i.group).kind === 'g').length;
    const tagRow = (i) => { const t = evTags(i); return t.length ? `<div class="ow-tags ev-tags">${t.map((x) => `<a class="ow-tag" href="${url(evTagPath(x.slug))}" title="${esc(x.ar)}">${esc(x.ar)}</a>`).join('')}</div>` : ''; };
    for (const sg of new Set(ev.items.flatMap((i) => evTags(i).map((t) => t.slug)))) {
      const list = ev.items.filter((i) => evTags(i).some((t) => t.slug === sg)); const nm = evTags(list[0]).find((t) => t.slug === sg).ar; const tp = evTagPath(sg);
      evPage(tp, pickT([`فعاليات: ${nm} | ${s.brand}`, `فعاليات: ${nm}`]), clipDesc(`${list.every((i) => gOf(i.group).kind === 'g') ? 'فعاليات الخليج' : 'فعاليات مصر'} تحت وسم ${nm}: ${arEvN(list.length)} بمواعيدها ومصادرها، وتغطية ون واي ميديا بالصور والفيديو والبث المباشر.`), [HOME, EVH, [nm, tp]], `<h1>${esc(nm)}</h1><p class="ev-sum">${list.every((i) => gOf(i.group).kind === 'g') ? 'فعاليات الخليج' : 'فعاليات مصر'} تحت وسم ${esc(nm)}.</p><div class="ev-list">${list.map(evCard).join('')}</div>`, { noindex: list.length < 8 });
    }
    // main page
    w('search-ar.json', JSON.stringify(ev.items.map((i) => ({ n: i.name, n2: i.name_en || '', u: url(`/events/${i.slug}/`), d: sbDates(i), t: TYPE[i.type] || '' }))));
    const faqHub = (() => {
      const q = [
        ['كام فعالية على موقع ون واي ميديا دلوقتي؟', `${arEvN(ev.items.length)} فعالية: ${arEvN(cntX)} معرض ومؤتمر في مصر، و${arEvN(cntS)} بطولة رياضية${cntG ? `، و${arEvN(cntG)} معرض ومؤتمر في الخليج` : ''}. كل فعالية لها صفحة فيها المواعيد والمكان والمنظّم.`],
        ['الفعاليات مقسمة إزاي على الموقع؟', `تلات أقسام: معارض ومؤتمرات مصر، والبطولات الرياضية،${cntG ? ' ومعارض ومؤتمرات الخليج،' : ''} وتحت كل قسم صفحات مجموعات وصفحات وسوم تجمع الفعاليات اللي ليها نفس الموضوع.`],
        ['المواعيد والمصادر بتيجي منين؟', 'كل صفحة فعالية فيها رابط المصدر الرسمي المنشور اللي أخدنا منه المواعيد والمكان، ومعاه تاريخ آخر مراجعة للبيانات. الفعالية اللي مواعيدها مش مؤكدة من مصدر رسمي مش بتنشر على الموقع.'],
        ['مين ون واي ميديا بالنسبة للفعاليات دي؟', 'ون واي ميديا شركة تغطية إعلامية مستقلة (تصوير وبث مباشر)، وليست منظم الفعالية ولا شريك رسمي لها.'],
        ['إزاي أطلب تغطية فعالية على الموقع؟', 'ابعتلنا على واتساب اسم الفعالية وأيام التغطية، ونرد عليك بالتفاصيل والسعر.'],
      ];
      return `<h2>أسئلة شائعة</h2><div class="ev-faq">${q.map(([a, b]) => `<div><b>${esc(a)}</b><br><span>${esc(b)}</span></div>`).join('')}</div>`;
    })();
    const faqLdHub = (() => {
      const q = [
        ['كام فعالية على موقع ون واي ميديا دلوقتي؟', `${arEvN(ev.items.length)} فعالية: ${arEvN(cntX)} معرض ومؤتمر في مصر، و${arEvN(cntS)} بطولة رياضية${cntG ? `، و${arEvN(cntG)} معرض ومؤتمر في الخليج` : ''}. كل فعالية لها صفحة فيها المواعيد والمكان والمنظّم.`],
        ['الفعاليات مقسمة إزاي على الموقع؟', `تلات أقسام: معارض ومؤتمرات مصر، والبطولات الرياضية،${cntG ? ' ومعارض ومؤتمرات الخليج،' : ''} وتحت كل قسم صفحات مجموعات وصفحات وسوم تجمع الفعاليات اللي ليها نفس الموضوع.`],
        ['المواعيد والمصادر بتيجي منين؟', 'كل صفحة فعالية فيها رابط المصدر الرسمي المنشور اللي أخدنا منه المواعيد والمكان، ومعاه تاريخ آخر مراجعة للبيانات. الفعالية اللي مواعيدها مش مؤكدة من مصدر رسمي مش بتنشر على الموقع.'],
        ['مين ون واي ميديا بالنسبة للفعاليات دي؟', 'ون واي ميديا شركة تغطية إعلامية مستقلة (تصوير وبث مباشر)، وليست منظم الفعالية ولا شريك رسمي لها.'],
        ['إزاي أطلب تغطية فعالية على الموقع؟', 'ابعتلنا على واتساب اسم الفعالية وأيام التغطية، ونرد عليك بالتفاصيل والسعر.'],
      ];
      return { '@context': 'https://schema.org', '@type': 'FAQPage', inLanguage: 'ar-EG', mainEntity: q.map(([a, b]) => ({ '@type': 'Question', name: a, acceptedAnswer: { '@type': 'Answer', text: b } })) };
    })();
    evPage('/events/', pickT(['الفعاليات | ' + s.brand, 'الفعاليات']), 'معارض ومؤتمرات وبطولات رياضية في مصر والخليج 2026–2027: المواعيد والمكان والمنظّم، بمصدر لكل فعالية.', [HOME, EVH], `<h1>الفعاليات</h1><p class="ev-sum">معارض ومؤتمرات وبطولات رياضية في مصر والخليج 2026–2027: المواعيد، المكان، والمنظّم، وبمصدر لكل فعالية.</p><p class="ev-sum">اختار القسم اللي يهمك، أو شوف أقرب الفعاليات الجاية، واعرف إزاي ون واي ميديا تقدر تغطيها تصوير وبث مباشر.</p><div class="ev-list ev-hub-cards"><a class="ev-card ev-card-i" href="${url('/events/exhibitions/')}" title="معارض ومؤتمرات مصر"><span class="ev-card-im"><img src="/uploads/events-card-exhibitions.jpg" alt="معارض ومؤتمرات في مصر" width="800" height="600" loading="lazy"></span><span><b>معارض ومؤتمرات مصر</b><small>${cntX} فعالية</small></span></a><a class="ev-card ev-card-i" href="${url('/events/championships/')}" title="البطولات الرياضية مصر"><span class="ev-card-im"><img src="/uploads/events-card-championships.jpg" alt="بطولات رياضية في مصر" width="800" height="600" loading="lazy"></span><span><b>البطولات الرياضية مصر</b><small>${cntS} فعالية</small></span></a>${cntG ? `<a class="ev-card ev-card-i" href="${url('/events/gulf/')}" title="${EV_SEC.g[1]}"><span class="ev-card-im"><img src="/uploads/events-card-gulf.jpg" alt="معارض ومؤتمرات في الخليج" width="800" height="600" loading="lazy"></span><span><b>${EV_SEC.g[1]}</b><small>${cntG} فعالية</small></span></a>` : ''}</div>${evUpBlock()}${faqHub}`, { ld2: [faqLdHub] });
    // section pages
    for (const k of ['x', 's', 'g']) {
      if (k === 'g' && !ev.items.some((i) => ev.groups.some((g) => g.id === i.group && g.kind === 'g'))) continue;
      const eg = k === 'g', [sl, sn] = EV_SEC[k];
      const gl = ev.groups.filter((g) => g.kind === k && !g.hidden).map((g) => { const n = byGroup(g.id).length; return `<a class="ev-card" href="${url(`/events/${sl}/${g.kind === 'g' ? '' : g.slug + '/'}`)}"><b>${esc(g.name)}</b><small>${n} فعالية</small></a>`; }).join('');
      const secN = ev.items.filter((i) => gOf(i.group).kind === k).length;
      const gN = ev.groups.filter((g) => g.kind === k && !g.hidden).map((g) => [g.name, byGroup(g.id).length]).filter((x) => x[1] >= 3);
      const gTxt = gN.length ? `على ${gN.length} مجموعات: ${gN.map(([n, c]) => `${n} (${c})`).join('، ')}.` : '';
      const faqSec = k === 's' ? [
        ['كام بطولة رياضية على الصفحة؟', `${arEvN(secN)} بطولة، كلها بمواعيد مؤكدة من مصادر منشورة.`],
        ['البطولات متقسمة إزاي؟', `متقسمة ${gTxt || 'على مجموعات حسب نوع الرياضة.'} وكل مجموعة لها صفحة فيها بطولاتها.`],
        ['مين بيطلب تصوير البطولة؟', 'الأندية والاتحادات والأكاديميات اللي بتنظّم البطولة أو بتشارك فيها.'],
        ['إيه اللي بيتغطى في البطولة؟', 'بث مباشر متعدد الكاميرات، وتصوير المنافسات، وريلز جاهزة للنشر، ولحظات الفائزين، وملخص يومي، وفيديو ختامي.'],
        ['مواعيد البطولات بتتأكد إزاي؟', 'من المصدر الرسمي المنشور لكل بطولة، ورابطه موجود في صفحتها ومعاه تاريخ آخر مراجعة للبيانات.'],
      ] : [
        [`كام ${eg ? 'معرض ومؤتمر في الخليج' : 'معرض ومؤتمر في مصر'} على الصفحة؟`, `${arEvN(secN)} فعالية بمواعيد مؤكدة من مصادر منشورة.`],
        ['المعارض والمؤتمرات متقسمة إزاي؟', `متقسمة ${gTxt || 'على مجموعات حسب القطاع.'} وكل مجموعة لها صفحة فيها فعالياتها.`],
        ['هتستلم إيه بعد المعرض؟', 'صور مختارة للجناح، وريلز للموبايل، وفيديو ختامي، ولقطات للزوار والعملاء، ومقاطع جاهزة للنشر.'],
        ['إيه اللي محتاجينه منك قبل أول يوم؟', 'أيام حضورك ورقم الجناح، واسم شخص من فريقك للتنسيق، وتصريح دخول الفريق والمعدات لو المعرض بيطلبه، وأهم اللحظات اللي عايز تتصور.'],
        ['بتصوروا وتبثّوا مباشر من جوه المعرض؟', 'أيوه: تصوير وبث مباشر متعدد الكاميرات من داخل المعرض، والفريق بيتحرك معاك في القاعة.'],
      ];
      const faqBlock = `<h2>أسئلة شائعة</h2><div class="ev-faq">${faqSec.map(([a, b]) => `<div><b>${esc(a)}</b><br><span>${esc(b)}</span></div>`).join('')}</div>`;
      const faqLdSec = { '@context': 'https://schema.org', '@type': 'FAQPage', inLanguage: 'ar-EG', mainEntity: faqSec.map(([a, b]) => ({ '@type': 'Question', name: a, acceptedAnswer: { '@type': 'Answer', text: b } })) };
      evPage(`/events/${sl}/`, pickT([`${sn}${eg ? '' : ' في مصر'} | ${s.brand}`, `${sn}${eg ? '' : ' في مصر'}`]), clipDesc(eg ? `${sn}: ${arEvN(secN)} بمواعيدها ومصادرها، وتغطية ون واي ميديا بالصور والفيديو والبث المباشر.` : `${sn} في مصر: ${arEvN(secN)} بمواعيدها ومصادرها، وتغطية ون واي ميديا بالصور والفيديو والبث المباشر.`), [HOME, EVH, [sn, `/events/${sl}/`]], `<h1>${esc(sn)}${eg ? '' : ' في مصر'}</h1>${eg ? `<p class="ev-sum">معارض ومؤتمرات في الخليج، بمواعيدها ومصادرها، ومعاها إزاي ون واي ميديا يقدر يغطيها تصويرًا وبثًا مباشرًا.</p><h2>الفعاليات</h2><div class="ev-list">${ev.items.filter((i) => gOf(i.group).kind === 'g').map(evCard).join('')}</div>` : `<h2>المجموعات</h2><div class="ev-list">${gl}</div>`}${(k === 'x' || k === 'g') ? `<h2>هتستلم إيه بعد المعرض</h2><div class="ev-chips"><span>صور مختارة للجناح</span><span>ريلز للموبايل</span><span>فيديو ختامي</span><span>لقطات للزوار والعملاء</span><span>مقاطع جاهزة للنشر</span></div><h2>جهّز قبل أول يوم</h2><ul class="ev-prep"><li>أيام حضورك ورقم الجناح</li><li>اسم شخص من فريقك ننسق معاه</li><li>تصريح دخول الفريق والمعدات لو المعرض بيطلبه</li><li>أهم اللحظات اللي عايز تتصور: ضيف مهم، عرض منتج، لقاء عميل</li></ul><div class="ev-cta ev-quote"><div class="ev-cta-h">عندك جناح في معرض؟ محتاج تصوير؟ بث مباشر؟</div><p>ابعتلنا اسم المعرض وأيام حضورك، ونرد عليك على واتساب</p><a class="ow-btn ev-qbtn" href="${esc(`https://wa.me/${d.settings.whatsapp}?text=` + encodeURIComponent('أهلاً ون واي ميديا، عايز عرض سعر لتصوير مشاركتي في معرض. اسم المعرض: ... أيام حضوري: ...'))}" target="_blank" rel="nofollow noopener noreferrer">اطلب عرض سعر على واتساب</a></div>` : ''}${k === 's' ? `<div class="ev-cta ev-quote"><div class="ev-cta-h">نادي أو اتحاد أو أكاديمية؟ محتاج تصوير؟ بث مباشر؟</div><p>ابعتلنا اسم البطولة وأيام المنافسات، ونرد عليك على واتساب</p><a class="ow-btn ev-qbtn" href="${esc(`https://wa.me/${d.settings.whatsapp}?text=` + encodeURIComponent('أهلاً ون واي ميديا، عايز عرض سعر لتصوير بطولة. اسم البطولة: ... أنا من (نادي / اتحاد / أكاديمية): ... وأيام المنافسات: ...'))}" target="_blank" rel="nofollow noopener noreferrer">اطلب عرض سعر على واتساب</a></div>` : ''}${faqBlock}`, { ld2: [faqLdSec] });
    }
    // group pages (noindex under 3 events; no link to them is needed, they stay reachable from the section page)
    for (const g of ev.groups) {
      if (g.kind === 'g' || g.hidden) continue;
      const rows = byGroup(g.id), [sl, sn] = EV_SEC[g.kind];
      evPage(`/events/${sl}/${g.kind === 'g' ? '' : g.slug + '/'}`, pickT([`${g.desc} | ${s.brand}`, g.desc]), clipDesc(`${g.desc}: ${arEvN(rows.length)} بمواعيدها ومصادرها، وتغطية ون واي ميديا بالصور والفيديو والبث المباشر.`), [HOME, EVH, [sn, `/events/${sl}/`], [g.name, `/events/${sl}/${g.kind === 'g' ? '' : g.slug + '/'}`]], `<h1>${esc(g.desc)}</h1><p class="ev-sum">ون واي ميديا شركة تغطية مستقلة. دي الفعاليات اللي قدرنا نتأكد من مواعيدها من مصادر منشورة، وكل صفحة فيها المصدر.</p><h2>الفعاليات (${rows.length})</h2><div class="ev-list">${rows.map(evCard).join('')}</div>`, { noindex: rows.length < 3 });
    }
    // event pages
    for (const [evK, i] of ev.items.entries()) {
      const g = gOf(i.group), [sl, sn] = EV_SEC[g.kind], ex = (g.kind === 'x' || g.kind === 'g'), cf = i.type === 'conf', p = `/events/${i.slug}/`;
      const venue = i.venue || 'لم نتأكد من المكان بعد، راجع المصدر';
      const facts = [['التاريخ', esc(i.dates)], ['المكان', esc(venue)], ...(i.org ? [['المنظم', esc(i.org)]] : []), ['النوع', esc(TYPE[i.type] || '')], ...(g.hidden ? [] : [['المجموعة', `<a href="${url(`/events/${sl}/${g.kind === 'g' || g.hidden ? '' : g.slug + '/'}`)}" title="${esc(g.name)}">${esc(g.name)}</a>`]])];
      const evYear = /لم يتم تحديد/.test(String(i.dates || '')) ? '' : ((String(i.name).match(/\b(20\d\d)\b/) || String(i.dates || '').match(/\b(20\d\d)\b/) || [''])[0]);
      const named = evYear && !/\b(20\d\d)\b/.test(i.name) ? (/\s*\([^)]*\)\s*$/.test(i.name) ? i.name.replace(/\s*(\([^)]*\))\s*$/, ` ${evYear} $1`) : `${i.name} ${evYear}`) : i.name;
      const h1 = ex ? `تصوير ${named} – المواعيد والمكان` : `تصوير وبث مباشر: ${named} – المواعيد والمكان`;
      const mid = ex ? `تصوير ${named}` : `تصوير وبث مباشر: ${named}`;
      const ttl = pickT([`${h1} | ${s.brand}`, `${mid} | ${s.brand}`, mid, named]);
      // meta description: real dates + venue from the event's own data, aimed at 150-160 characters
      const evDsc = () => {
        const clean = (x) => String(x || '').replace(/\s+/g, ' ').trim();
        const vFull = clean(i.venue);
        const vShort = vFull.replace(/\([^)]*\)/g, ' ').replace(/\s+/g, ' ').split('،')[0].trim();
        const names = [clean(named), clean(named).replace(/\s*\([^)]*\)/g, '').replace(/\s+/g, ' ').trim()];
        const tbd = /لم يتم تحديد/.test(sbClean(i));
        const d = tbd ? '' : sbDates(i);
        const venues = [vShort, vFull].filter(Boolean).filter((v, k, a) => a.indexOf(v) === k);
        const tails = [
          ' المواعيد والمكان، وتغطية ون واي ميديا بالصور والفيديو ومقاطع الريلز للنشر على السوشيال ميديا.',
          ' المواعيد والمكان، وتغطية ون واي ميديا بالصور والفيديو والريلز.',
          ' المواعيد والمكان، وتغطية ون واي ميديا بالصور والفيديو.',
          ' المواعيد والمكان، مع تغطية كاملة من ون واي ميديا.',
        ];
        const out = [];
        for (const nm of names) for (const v of (venues.length ? venues : [''])) for (const tl of tails) {
          const place = v && !nm.includes(v) ? ` في ${v}` : '';
          if (tbd) { out.push(`${nm}${place}: الميعاد لسه مش متحدد رسميًا،${tl}`); out.push(`${nm}${place} — الميعاد لسه مش متحدد رسميًا.${tl}`); out.push(`${nm}: الميعاد لسه مش متحدد رسميًا.${tl}`); }
          else { out.push(`${nm}${place} ${d}:${tl}`); out.push(`${nm} ${d}${place}:${tl}`); out.push(`${nm}${place} ${d} —${tl}`); out.push(`${nm} ${d}:${tl}`); }
        }
        const fits = out.filter((x) => x.length >= 150 && x.length <= 160);
        const under = out.filter((x) => x.length <= 160);
        return fits[0] || under.sort((a, b) => Math.abs(a.length - 155) - Math.abs(b.length - 155))[0] || clipDesc(out.slice().sort((a, b) => a.length - b.length)[0]);
      };
      const dsc = String(i.desc || '').trim() ? clipDesc(i.desc) : evDsc();
      const fs = i.type === 'festival';
      const sum = fs ? `فريق ون واي ميديا يقدر يغطي المهرجان بالصور والفيديو ومقاطع ريلز، ويقدر يسلمك محتوى جاهز للنشر.` : ex ? `فريق ون واي ميديا يقدر يغطي مشاركتك في ${i.name} بالصور والفيديو ومقاطع ريلز، ويقدر يسلمك محتوى جاهز للنشر.` : `فريق ون واي ميديا يقدر يقدم تصوير وبث مباشر ومقاطع ريلز لـ${i.name} للأندية والاتحادات والرعاة.`;
      const cov = fs ? [['تصوير فعاليات المهرجان', 'تغطية كاملة للعروض والجلسات والمعارض المصاحبة'], ['مقاطع ريلز', 'لقطات قصيرة جاهزة للنشر على مدار اليوم'], ['لقاءات مع الفنانين والمشاركين', 'تصوير اللقاءات والكواليس'], ['تصوير الجمهور', 'لقطات من الحضور والتفاعل'], ['فيديو ختامي', 'فيديو نهائي بعد انتهاء المهرجان'], ['تسليم سريع', 'محتوى جاهز للنشر خلال أيام المهرجان']] : cf ? [['بث مباشر للجلسات', 'بث متعدد الكاميرات للمحاضرات والجلسات'], ['تصوير الجلسات', 'تغطية كاملة للجلسات العلمية وورش العمل'], ['مقاطع ريلز', 'لقطات قصيرة جاهزة للنشر على مدار اليوم'], ['لقطات المتحدثين والحضور', 'تغطية اللقاءات والكواليس'], ['فيديو ختامي', 'فيديو نهائي بعد انتهاء المؤتمر'], ['تسليم سريع', 'محتوى جاهز للنشر خلال أيام المؤتمر']] : ex ? [['تصوير الجناح والمنتجات (إن وجدت)', 'صور احترافية للجناح وللمنتجات لو موجودة'], ['فيديو الجناح', 'لقطات وفيديو تعريفي قصير'], ['مقاطع ريلز', 'تصوير بالموبايل وتسليم سريع'], ['لقطات الزوار والعملاء', 'تغطية اللقاءات في الجناح'], ['فيديو ختامي', 'فيديو نهائي بعد انتهاء المعرض'], ['تسليم سريع', 'محتوى جاهز للنشر خلال أيام المعرض']] : [['تصوير وبث مباشر', 'نقل المنافسات بكاميرات متعددة'], ['تصوير المنافسات', 'صور ولقطات اللحظات الحاسمة'], ['مقاطع ريلز على مدار اليوم', 'مقاطع قصيرة جاهزة للنشر'], ['لقطات الفائزين والمتسابقين', 'مقابلات ولقطات منصة التتويج'], ['ملخص يومي', 'فيديو ملخص نهاية كل يوم'], ['فيديو ختامي', 'فيديو نهائي للبطولة']];
      const aboutGen = `${i.name} (${i.name_en}) ${i.type === 'festival' ? 'مهرجان' : ex ? (i.type === 'conf' ? 'مؤتمر' : i.type === 'public' ? 'معرض للجمهور' : 'معرض تجاري') : 'بطولة'}${i.org ? `${ex ? '، ينظمه' : '، ينظمها'} ${i.org}` : ''}، وموعده: ${i.dates}.`;
      const about = i.about && String(i.about).trim() ? i.about : aboutGen;
      const q = [[`إمتى ${i.name}؟`, i.dates], [`أين يقام ${i.name}؟`, venue], [`هل ون واي ميديا هي منظمة ${i.name}؟`, 'لا، إحنا فريق تصوير مستقل يقدر يغطي مشاركتك، وما عندناش علاقة تنظيمية بالفعالية.'], ex ? [`هل يقدر فريق ون واي ميديا يصوّر مشاركتي في ${i.name}؟`, 'يقدر، ابعتلنا أيام حضورك على واتساب ونأكد لك التصوير.'] : [`هل يقدر فريق ون واي ميديا يصوّر ${i.name}؟`, 'يقدر، ابعتلنا اسم ناديك أو اتحادك وأيام المنافسات على واتساب ونأكد لك التصوير.']];
      const cta = fs ? [`منظم أو مشارك في ${i.name}؟ محتاج تصوير أو بث مباشر؟`, 'احجز تغطية المهرجان مع ون واي ميديا. ابعتلنا اسم المهرجان وأيامه، ونأكد لك التصوير على واتساب'] : cf ? [`منظم أو مشارك في ${/^(مؤتمر|المؤتمر)/.test(i.name) ? i.name : 'مؤتمر ' + i.name}؟ محتاج تصوير أو بث مباشر؟`, 'احجز تغطية مؤتمرك مع ون واي ميديا. ابعتلنا اسم المؤتمر وأيامه، ونأكد لك التصوير على واتساب'] : ex ? [`عندك جناح في ${i.name}؟ محتاج تصوير؟ بث مباشر؟ تصوير فيديو؟ تصوير فوتو؟`, 'احجز تصوير جناحك مع ون واي ميديا. ابعتلنا أيام حضورك ورقم جناحك، ونأكد لك التصوير على واتساب'] : [`نادي أو اتحاد أو أكاديمية في ${i.name}؟ محتاج تصوير؟ بث مباشر؟ تصوير فيديو؟ تصوير فوتو؟`, 'احجز تصوير مشاركتك مع ون واي ميديا. ابعتلنا اسم ناديك وأيام المنافسات، ونأكد لك التصوير على واتساب'];
      const heroSrc = i.image && fileOk(i.image) ? i.image : (ex ? (i.kind === 'g' ? '/uploads/events-hero-exhibitions.jpg' : '/uploads/events-hero-exhibitions-eg.jpg') : '/uploads/events-hero-championships.jpg'); const heroAlt = i.image && fileOk(i.image) ? `${i.name} — صورة الفعالية` : (ex ? (i.kind === 'g' ? 'زوار وأجنحة عرض في معرض ومؤتمر بالخليج — صورة عامة من ون واي ميديا' : 'قاعة معارض ومؤتمرات في مصر بأجنحة عرض — صورة عامة من ون واي ميديا') : 'منافسات بطولة رياضية في مصر — صورة عامة من ون واي ميديا'); const img = heroSrc && fileOk(heroSrc) ? `<div class="ev-hero"><img src="${esc(heroSrc)}" alt="${esc(heroAlt)}" loading="eager" decoding="async"></div>` : '';
      const shUrl = `${SITE}${url(p)}`, eU = encodeURIComponent(shUrl), eT = encodeURIComponent(h1);
      const shB = [['facebook', `https://www.facebook.com/sharer/sharer.php?u=${eU}`, 'فيسبوك', '#1877f2', ''], ['x', `https://twitter.com/intent/tweet?url=${eU}&text=${eT}`, 'إكس', '#000000', ';border:1px solid #444'], ['whatsapp', `https://wa.me/?text=${encodeURIComponent(h1 + ' ' + shUrl)}`, 'واتساب', '#25d366', ''], ['telegram', `https://t.me/share/url?url=${eU}&text=${eT}`, 'تليجرام', '#26a5e4', ''], ['messenger', `fb-messenger://share?link=${eU}`, 'ماسنجر', '#0084ff', ';background:linear-gradient(45deg,#00b2ff,#0068ff)']];
      const shBox = `<div class="ow-share ow-share-ev"><span class="ow-share-t">شارك الفعالية</span><span class="ow-share-row">${shB.map(([ic, u, nm, col, ex]) => `<a class="ow-share-b" href="${u}" target="_blank" rel="nofollow noopener noreferrer" aria-label="${nm}" title="${nm}" style="background:${col}${ex}">${SOCIAL_ICONS[ic]}</a>`).join('')}</span></div>`;
      const imgHero = img ? img.replace(/<\/div>$/, shBox.replace('ow-share ow-share-ev', 'ow-share ow-share-hero').replace('<div class="ow-share ow-share-hero">', '<span class="ow-share ow-share-hero">').replace(/<\/div>$/, '</span>') + '</div>') : '';
      const inner = `${imgHero}${shBox}<h1>${esc(h1)}</h1><div class="ev-en" dir="ltr">${esc(i.type !== 'champ' && i.type !== 'conf' && i.type !== 'festival' && !/expo/i.test(i.name_en) ? i.name_en + ' EXPO' : i.name_en)}</div>${tagRow(i)}<p class="ev-sum">${esc(sum)}</p><div class="ev-facts">${facts.map(([k, v]) => `<div class="ev-f"><b>${k}</b>${v}</div>`).join('')}</div>${evPastNoNext(i) ? `<div class="ev-next">${NEXT_LINE.ar}</div>` : ''}${i.last_verified ? `<div class="ev-ver">آخر مراجعة للبيانات: ${esc(lv(i.last_verified))}</div>` : ''}<div class="ev-ver"><b>المصدر:</b> ${String(i.source_url||"").trim()?`<a href="${esc(i.source_url)}" rel="nofollow noopener noreferrer" target="_blank">${esc(i.source_label)}</a>`:esc(i.source_label||"")}</div>${xsrcs(i).length?`<div class="ev-ver"><b>مصادر إضافية:</b> ${xsrcs(i).map((x)=>`<a href="${esc(x.url)}" rel="nofollow noopener noreferrer" target="_blank">${esc(x.label)}</a>`).join(" · ")}</div>`:""}<h2>نبذة</h2><p>${esc(about)}</p>${(Array.isArray(i.extra_facts) && i.extra_facts.length) ? `<h2>معلومات إضافية</h2><div class="ev-facts">${i.extra_facts.map(([k, v]) => `<div class="ev-f"><b>${esc(k)}</b>${factVal(v, esc)}</div>`).join('')}</div>` : ''}${(i.note_public||'').trim()?`<div class="ev-ver"><b>ملاحظة:</b> ${esc(i.note_public)}</div>`:''}<h2>${fs ? 'إزاي نقدر نغطي المهرجان' : cf ? 'إزاي نقدر نغطي المؤتمر' : ex ? 'إزاي نقدر نغطي جناحك' : 'إزاي نقدر نغطي البطولة'}</h2><div class="ev-cov">${cov.map(([a, b]) => `<div class="ev-c"><b>${esc(a)}</b>${esc(b)}</div>`).join('')}</div>${ex ? `<div class="ev-cta ev-quote"><div class="ev-cta-h">${esc(cta[0])}</div><p>${esc(cta[1])}</p><ol class="ev-qsteps"><li>${fs ? 'ابعت اسم المهرجان وأيامه' : cf ? 'ابعت اسم المؤتمر وأيامه' : 'ابعت اسم المعرض وأيام حضورك'}</li><li>نأكد لك التصوير والسعر</li><li>${fs || cf ? 'نصوّر ونسلّمك المحتوى' : 'نصوّر ونسلّمك الصور والفيديو'}</li></ol><a class="ow-btn ev-qbtn" href="${esc(`https://wa.me/${d.settings.whatsapp}?text=` + encodeURIComponent(`أهلاً ون واي ميديا، ${cf ? `عايز عرض سعر لتغطية ${i.name}. أيام المؤتمر: ...` : `عايز عرض سعر لتصوير مشاركتي في ${i.name}. أيام حضوري: ... ورقم الجناح: ...`}`))}" target="_blank" rel="nofollow noopener noreferrer">اطلب عرض سعر على واتساب</a></div>` : `<div class="ev-cta ev-quote"><div class="ev-cta-h">${esc(cta[0])}</div><p>${esc(cta[1])}</p><ol class="ev-qsteps"><li>ابعت اسم البطولة وأيام المنافسات</li><li>نأكد لك التصوير والسعر</li><li>نصوّر ونسلّمك الصور والفيديو</li></ol><a class="ow-btn ev-qbtn" href="${esc(`https://wa.me/${d.settings.whatsapp}?text=` + encodeURIComponent(`أهلاً ون واي ميديا، عايز عرض سعر لتصوير ${i.name}. أنا من (نادي / اتحاد / أكاديمية): ... وأيام المنافسات: ...`))}" target="_blank" rel="nofollow noopener noreferrer">اطلب عرض سعر على واتساب</a></div>`}<p class="ev-disc">فريق ون واي ميديا شركة تغطية إعلامية مستقلة، وليس منظم الفعالية ولا شريكاً رسمياً لها.</p>${evVid(i, 'فيديو من أعمالنا')}<h2>أسئلة سريعة</h2><div class="ev-faq">${q.map(([a, b]) => `<div><b>${esc(a)}</b><br><span>${esc(b)}</span></div>`).join('')}</div>${alsoSearchHtml('الناس بتدور على إيه؟', [{ href: `/events/${sl}/`, name: `تصوير ${sn}` }, { href: `/events/${sl}/${g.kind === 'g' || g.hidden ? '' : g.slug + '/'}`, name: g.name }, { href: '/events/', name: 'كل الفعاليات بمصر والخليج' }, { href: '/articles/', name: 'مقالات عن تصوير الفعاليات' }, { href: '/contact/', name: 'حجز مصور فعاليات' }], { url, esc })}${evNavHtml(ev.items, evK, { url, esc, nm: (x) => x.name, dt: (x) => x.dates, lp: 'الفعالية السابقة', ln: 'الفعالية التالية', rtl: true })}`;
      const faqLd = { '@context': 'https://schema.org', '@type': 'FAQPage', inLanguage: 'ar-EG', mainEntity: q.map(([a, b]) => ({ '@type': 'Question', name: a, acceptedAnswer: { '@type': 'Answer', text: b } })) };
      evPage(p, ttl, dsc, [HOME, EVH, [sn, `/events/${sl}/`], ...(g.kind === 'g' || g.hidden ? [] : [[g.name, `/events/${sl}/${g.slug + '/'}`]]), [i.name, p]], inner, { heroCrumb: true, type: 'article', ld2: [evLd(i, p, 'ar', about, heroSrc, g.kind === 'g' ? null : 'EG'), faqLd], img: cardUrl('ar', i.slug) });
    }
  }

  // ----- events section (English). An event or group shows in English only when its English fields are filled -----
  if (lang === 'en' && evOf(d)) {
    const ev0 = evOf(d);
    const items = ev0.items.filter((i) => i.about_en && i.dates_en && i.name_en);
    const groups = ev0.groups.filter((g) => g.name_en && g.desc_en);
    const gOf = (id) => groups.find((g) => g.id === id);
    const its = items.filter((i) => gOf(i.group));
    const byGroup = (id) => its.filter((i) => i.group === id);
    const EN_SEC = { x: ['exhibitions', 'Exhibitions and conferences'], s: ['championships', 'Sports championships'], g: ['gulf', 'Gulf Exhibitions & Conferences'] };
    const MN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    const lv = (x) => { const m = String(x || '').match(/^(\d{4})-(\d{2})-(\d{2})/); return m ? `${+m[3]} ${MN[+m[2] - 1]} ${m[1]}` : String(x || ''); };
    const TYPE = { trade: 'Trade exhibition', public: 'Public exhibition', champ: 'Championship', conf: 'Conference', festival: 'Festival' };
    const crumbHtml = (list) => `<p class="ow-crumb">${list.map(([n, u], k) => (k < list.length - 1 ? `<a href="${url(u)}" title="${esc(n)}">${esc(n)}</a>` : esc(n))).join(' / ')}</p>`;
    const evUpEn = () => {
      const today = new Date().toISOString().slice(0, 10);
      const list = its.filter((i) => { const d = evIso(i, 'en'); return d && d.start >= today; })
        .sort((a, b) => evIso(a, 'en').start.localeCompare(evIso(b, 'en').start) || String(a.name_en).localeCompare(String(b.name_en)))
        .slice(0, 8);
      if (!list.length) return '';
      const cards = list.map((i) => `<a class="ev-card ev-card-u" href="${url(`/events/${i.slug}/`)}" title="${esc(i.name_en)}"><b>${esc(i.name_en)}</b><small class="ev-u-d">${esc(i.dates_en)}</small><small class="ev-u-v">${esc(i.venue_en || 'Venue not confirmed yet')}</small></a>`).join('');
      return `<h2 class="ev-u-h">The next ${list.length} upcoming events</h2><p class="ev-u-p">Sorted by date, and updated automatically every time the site updates.</p><div class="ev-list ev-list-u">${cards}</div>`;
    };
    const evPage = (p, ttl, dsc, crumbItems, inner, { noindex = false, ld2 = [], img = '', heroCrumb = false, type = 'website' } = {}) => w(`${p.replace(/^\//, '')}index.html`, head2({ ttl, dsc, p, noindex, type, image: img || SEC_CARD[p] || '', imgW: (img || SEC_CARD[p] || '').includes('events-card') ? 800 : 0, imgH: (img || SEC_CARD[p] || '').includes('events-card') ? 600 : 0, ldList: [{ '@context': 'https://schema.org', '@type': 'WebPage', name: ttl, description: dsc, url: SITE + url(p), inLanguage: 'en' }, crumbs(crumbItems), ...ld2] }) + shell(wrapEvEn(heroCrumb && inner.startsWith('<div class="ev-hero">') ? inner.replace(/(<div class="ev-hero">[\s\S]*?<\/div>)/, '$1' + crumbHtml(crumbItems).replace('class="ow-crumb"', 'class="ow-crumb ev-hcrumb"')) : defHero(img) + crumbHtml(crumbItems) + inner, p), p, 'ow-wide'));
    const card = (i) => `<a class="ev-card" href="${url(`/events/${i.slug}/`)}" title="${esc(i.name_en)}"><b>${esc(i.name_en)}</b><small>${esc(i.dates_en)}</small></a>`;
    const sbEnHash = (str) => { let h = 2166136261; for (let k = 0; k < str.length; k++) { h ^= str.charCodeAt(k); h = Math.imul(h, 16777619); } return h >>> 0; };
    const sbEnShuffle = (arr, seed) => { let a = sbEnHash(seed) >>> 0; const r = () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; const o = arr.slice(); for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); const t = o[i]; o[i] = o[j]; o[j] = t; } return o; };
    const sbEnDates = (i) => {
      const d = evIso(i, 'en');
      if (d) {
        const f = (x) => { const [y, m, dd] = x.split('-'); return `${+dd} ${MN[+m - 1]} ${y}`; };
        if (d.start === d.end) return f(d.start);
        const [y1, m1, d1] = d.start.split('-'), [y2, m2, d2] = d.end.split('-');
        if (y1 === y2 && m1 === m2) return `${+d1} – ${+d2} ${MN[+m2 - 1]} ${y2}`;
        if (y1 === y2) return `${+d1} ${MN[+m1 - 1]} – ${+d2} ${MN[+m2 - 1]} ${y2}`;
        return `${f(d.start)} – ${f(d.end)}`;
      }
      const raw = String(i.dates_en || '').replace(/[（(][^)）]*[)）]/g, ' ').replace(/\s+/g, ' ').trim();
      if (/^(dates not announced|next edition not announced)/i.test(raw)) return 'Dates not announced yet';
      return raw.split(/\s+(?:per|according to)\s+/i)[0].slice(0, 60);
    };
    const sbEnBox = (kind, title, href, label, excl = new Set(), per = 7, seed = '') => {
      const today = new Date().toISOString().slice(0, 10);
      const pool = its.filter((i) => {
        const k = gOf(i.group).kind === 'g' ? 'gulf' : i.kind === 's' ? 'sport' : 'eg';
        if (k !== kind) return false;
        if (k !== 'sport' && i.type === 'conf') return false; // the boxes list exhibitions, not conferences or summits
        const d = evIso(i, 'en');
        return !d || d.end >= today;
      });
      const list = sbEnShuffle(pool.filter((i) => !excl.has(i.slug)), `${seed}-${kind}`).slice(0, per);
      if (!list.length) return '';
      const lis = list.map((i) => `<li><div><a href="${url(`/events/${i.slug}/`)}" title="${esc(i.name_en)}">${esc(i.name_en)}</a><small>${esc(sbEnDates(i))}</small></div></li>`).join('');
      return `<details class="ev-sb-box" open><summary class="ev-sb-h"><h2 class="ev-sb-ht">${esc(title)}</h2></summary><ol class="ev-sb-list">${lis}</ol><a class="ev-sb-more" href="${url(href)}" title="${esc(label)}">${esc(label)}</a></details>`;
    };
    const sbEnSocial = realSocials.length ? `<details class="ev-sb-box ev-sb-soc-box" open><summary class="ev-sb-h"><h2 class="ev-sb-ht">Follow us</h2></summary><div class="ow-side-social ev-sb-soc">${realSocials.map((x) => { const ic = iconFor(x.url); return `<a class="ow-side-soc" ${ext(x.url)}><span class="ow-side-ic" style="background:${BRAND[ic] || BRAND.link}${ic === 'x' ? ';border:1px solid #555' : ''}">${SOCIAL_ICONS[ic]}</span><span>${esc(x.name)}</span></a>`; }).join('')}</div></details>` : '';
    const sbEnArts = (per = 5) => {
      const list = articles.slice().sort((x, y) => String(y.date || '').slice(0, 10).localeCompare(String(x.date || '').slice(0, 10))).slice(0, per);
      if (!list.length) return '';
      const lis = list.map((a) => `<li><div><a href="${url(`/articles/${a.slug}/`)}" title="${esc(a.title)}">${esc(a.title)}</a><small>${esc(String(a.date || '').slice(0, 10))}</small></div></li>`).join('');
      return `<details class="ev-sb-box" open><summary class="ev-sb-h"><h2 class="ev-sb-ht">Latest articles</h2></summary><ol class="ev-sb-list">${lis}</ol><a class="ev-sb-more" href="${url('/articles/')}" title="All articles">All articles</a></details>`;
    };
    const evSidebarEn = (p, o = {}) => {
      const seed = String(p || ''), excl = new Set();
      if (seed === '/events/gulf/') { its.filter((i) => gOf(i.group).kind === 'g').forEach((i) => excl.add(i.slug)); }
      const one = (seed.match(/^\/events\/([^/]+)\/$/) || [])[1];
      if (one) { excl.add(one); const k = its.findIndex((i) => i.slug === one); if (k >= 0) { if (its[k - 1]) excl.add(its[k - 1].slug); if (its[k + 1]) excl.add(its[k + 1].slug); } }
      const grp = (seed.match(/^\/events\/(?:exhibitions|championships)\/([^/]+)\/$/) || [])[1];
      if (grp) { const g = groups.find((x) => x.slug === grp); if (g) byGroup(g.id).forEach((i) => excl.add(i.slug)); }
      const tg = (seed.match(/^\/events\/tags\/([^/]+)\/$/) || [])[1];
      if (tg) { const sg = decodeURIComponent(tg); its.filter((i) => evTags(i).some((t) => t.en && t.slug === sg)).forEach((i) => excl.add(i.slug)); }
      const soc = o.social === false ? '' : sbEnSocial, arts = o.articles === false ? '' : sbEnArts();
      return `<aside class="ev-sb" aria-label="Top events">${soc}${sbEnBox('eg', 'Top 7 exhibitions in Egypt', '/events/exhibitions/', 'All Egypt exhibitions', excl, 7, seed)}${sbEnBox('gulf', 'Top 7 exhibitions in the Gulf', '/events/gulf/', 'All Gulf exhibitions', excl, 7, seed)}${sbEnBox('sport', 'Top 7 championships', '/events/championships/', 'All championships', excl, 7, seed)}${arts}</aside>`;
    };
    const wrapEvEn = (inner, p) => `<div class="ev ev-grid"><div class="ev-main">${inner}</div>${evSidebarEn(p)}${SIDEBAR_SCRIPT}</div>`;
    sideBar = (p, o) => evSidebarEn(p) + SIDEBAR_SCRIPT;
    const waLink = (msg) => esc(`https://wa.me/${d.settings.whatsapp}?text=` + encodeURIComponent(msg));
    const HOME = ['Home', '/'], EVH = ['Events', '/events/'];
    const cnt = (k) => its.filter((i) => gOf(i.group).kind === k).length;
    const tagRow = (i) => { const t = evTags(i).filter((x) => x.en); return t.length ? `<div class="ow-tags ev-tags">${t.map((x) => `<a class="ow-tag" href="${url(evTagPath(x.slug))}" title="${esc(x.en)}">${esc(x.en)}</a>`).join('')}</div>` : ''; };
    for (const sg of new Set(its.flatMap((i) => evTags(i).filter((t) => t.en).map((t) => t.slug)))) {
      const list = its.filter((i) => evTags(i).some((t) => t.en && t.slug === sg)); const nm = evTags(list[0]).find((t) => t.slug === sg).en; const tp = evTagPath(sg);
      evPage(tp, pickT([`Events: ${nm} | ${s.brand}`, `Events: ${nm}`]), clipDesc(`${list.every((i) => gOf(i.group).kind === 'g') ? 'Gulf events' : 'Events in Egypt'} tagged ${nm}: ${list.length} events with dates and sources, and how OneWay Media can cover them with photo, video and live streaming.`), [HOME, EVH, [nm, tp]], `<h1>${esc(nm)}</h1><p class="ev-sum">${list.every((i) => gOf(i.group).kind === 'g') ? 'Gulf events' : 'Events in Egypt'} tagged ${esc(nm)}.</p><div class="ev-list">${list.map(card).join('')}</div>`, { noindex: list.length < 8 });
    }
    w('search-en.json', JSON.stringify(its.map((i) => ({ n: i.name_en || i.name, n2: i.name || '', u: url(`/events/${i.slug}/`), d: sbEnDates(i), t: TYPE[i.type] || '' }))));
    const faqHubEn = (() => {
      const q = [
        ['How many events are on the OneWay Media site right now?', `${its.length} events: ${cnt('x')} exhibitions and conferences in Egypt, ${cnt('s')} sports championships${cnt('g') ? `, and ${cnt('g')} exhibitions and conferences in the Gulf` : ''}. Every event has its own page with the dates, venue and organiser.`],
        ['How are the events organised on the site?', `Three sections: exhibitions and conferences in Egypt, sports championships,${cnt('g') ? ' and Gulf exhibitions and conferences,' : ''} with group pages and tag pages that collect events on the same subject.`],
        ['Where do the dates and sources come from?', 'Every event page carries the published official source the dates and venue came from, with the date the data was last reviewed. An event without a confirmed official date is not published.'],
        ['What is OneWay Media in relation to these events?', 'OneWay Media is an independent media coverage company (photo, video and live streaming). We are not the event organiser or an official partner of the event.'],
        ['How do I book coverage for an event on the site?', 'Message us on WhatsApp with the event name and the days you need, and we come back with the details and the price.'],
      ];
      return `<h2>Frequently asked questions</h2><div class="ev-faq">${q.map(([a, b]) => `<div><b>${esc(a)}</b><br><span>${esc(b)}</span></div>`).join('')}</div>`;
    })();
    const faqLdHubEn = (() => {
      const q = [
        ['How many events are on the OneWay Media site right now?', `${its.length} events: ${cnt('x')} exhibitions and conferences in Egypt, ${cnt('s')} sports championships${cnt('g') ? `, and ${cnt('g')} exhibitions and conferences in the Gulf` : ''}. Every event has its own page with the dates, venue and organiser.`],
        ['How are the events organised on the site?', `Three sections: exhibitions and conferences in Egypt, sports championships,${cnt('g') ? ' and Gulf exhibitions and conferences,' : ''} with group pages and tag pages that collect events on the same subject.`],
        ['Where do the dates and sources come from?', 'Every event page carries the published official source the dates and venue came from, with the date the data was last reviewed. An event without a confirmed official date is not published.'],
        ['What is OneWay Media in relation to these events?', 'OneWay Media is an independent media coverage company (photo, video and live streaming). We are not the event organiser or an official partner of the event.'],
        ['How do I book coverage for an event on the site?', 'Message us on WhatsApp with the event name and the days you need, and we come back with the details and the price.'],
      ];
      return { '@context': 'https://schema.org', '@type': 'FAQPage', inLanguage: 'en', mainEntity: q.map(([a, b]) => ({ '@type': 'Question', name: a, acceptedAnswer: { '@type': 'Answer', text: b } })) };
    })();
    evPage('/events/', pickT(['Events | ' + s.brand, 'Events']), clipDesc('Exhibitions, conferences and sports championships in Egypt and the Gulf, with dates and sources, and how we cover them with photo, video and live streaming.'), [HOME, EVH], `<h1>Events</h1><p class="ev-sum">Exhibitions, conferences and sports championships in Egypt and the Gulf, with their dates and sources, and how OneWay Media can cover them with photo, video and live streaming.</p><p class="ev-sum">Pick a section, or see the nearest upcoming events, and find out how OneWay Media can cover them with photo, video and live streaming.</p><div class="ev-list"><a class="ev-card ev-card-i" href="${url('/events/exhibitions/')}" title="Exhibitions and conferences in Egypt"><span class="ev-card-im"><img src="/uploads/events-card-exhibitions.jpg" alt="Exhibitions and conferences in Egypt" width="800" height="600" loading="lazy"></span><span><b>Exhibitions &amp; Conferences Egypt</b><small>${cnt('x')} ${cnt('x') === 1 ? 'event' : 'events'}</small></span></a><a class="ev-card ev-card-i" href="${url('/events/championships/')}" title="Sports championships in Egypt"><span class="ev-card-im"><img src="/uploads/events-card-championships.jpg" alt="Sports championships in Egypt" width="800" height="600" loading="lazy"></span><span><b>Sports Championships Egypt</b><small>${cnt('s')} ${cnt('s') === 1 ? 'event' : 'events'}</small></span></a>${cnt('g') ? `<a class="ev-card ev-card-i" href="${url('/events/gulf/')}" title="${EV_SEC.g[1]}"><span class="ev-card-im"><img src="/uploads/events-card-gulf.jpg" alt="Exhibitions and conferences in the Gulf" width="800" height="600" loading="lazy"></span><span><b>${esc(EN_SEC.g[1])}</b><small>${cnt('g')} ${cnt('g') === 1 ? 'event' : 'events'}</small></span></a>` : ''}</div>${evUpEn()}${faqHubEn}`, { ld2: [faqLdHubEn] });
    for (const k of ['x', 's', 'g']) {
      if (k === 'g' && !cnt('g')) continue;
      const eg = k === 'g', [sl, sn] = EN_SEC[k];
      const gNE = groups.filter((g) => g.kind === k && !g.hidden).map((g) => [g.name_en, byGroup(g.id).length]).filter((x) => x[1] >= 3);
      const gTxtE = gNE.length ? `split across ${gNE.length} groups: ${gNE.map(([n, c]) => `${n} (${c})`).join(', ')}.` : '';
      const nSec = cnt(k);
      const faqSecEn = k === 's' ? [
        ['How many sports championships are on this page?', `${nSec} championships, all with dates confirmed from published sources.`],
        ['How are the championships grouped?', `They are ${gTxtE || 'grouped by sport.'} Each group has its own page listing its championships.`],
        ['Who books coverage for a championship?', 'The clubs, federations and academies that organise the championship or take part in it.'],
        ['What do you cover at a championship?', 'Multi-camera live streaming, competition photography, reels ready to post, winners and podium moments, a daily recap and a final video.'],
        ['How are the championship dates confirmed?', 'From the published official source for each championship, linked on its page together with the date the data was last reviewed.'],
      ] : [
        [`How many ${eg ? 'exhibitions and conferences in the Gulf' : 'exhibitions and conferences in Egypt'} are on this page?`, `${nSec} events with dates confirmed from published sources.`],
        ['How are the exhibitions and conferences grouped?', `They are ${gTxtE || 'grouped by sector.'} Each group has its own page listing its events.`],
        ['What do we get after the exhibition?', 'Selected booth photos, reels for mobile, a final video, visitor and client moments, and clips ready to post.'],
        ['What do you need from us before the first day?', 'Your attendance days and booth number, a contact on your team, the crew and equipment access permit if the venue requires one, and the moments you care about most.'],
        ['Do you shoot and stream live inside the exhibition?', 'Yes: multi-camera filming and live streaming from inside the exhibition, with the crew moving with you on the floor.'],
      ];
      const faqBlockEn = `<h2>Frequently asked questions</h2><div class="ev-faq">${faqSecEn.map(([a, b]) => `<div><b>${esc(a)}</b><br><span>${esc(b)}</span></div>`).join('')}</div>`;
      const faqLdSecEn = { '@context': 'https://schema.org', '@type': 'FAQPage', inLanguage: 'en', mainEntity: faqSecEn.map(([a, b]) => ({ '@type': 'Question', name: a, acceptedAnswer: { '@type': 'Answer', text: b } })) };
      const gl = groups.filter((g) => g.kind === k && !g.hidden && byGroup(g.id).length).map((g) => `<a class="ev-card" href="${url(`/events/${sl}/${g.kind === 'g' ? '' : g.slug + '/'}`)}"><b>${esc(g.name_en)}</b><small>${byGroup(g.id).length} ${byGroup(g.id).length === 1 ? 'event' : 'events'}</small></a>`).join('');
      const xBlock = `<h2>What you get after the exhibition</h2><div class="ev-chips"><span>Selected booth photos</span><span>Reels for mobile</span><span>A final video</span><span>Visitor and client moments</span><span>Clips ready to post</span></div><h2>Get ready before day one</h2><ul class="ev-prep"><li>Your attendance days and booth number</li><li>A contact person on your team</li><li>Entry permits for the team and equipment, if the exhibition requires them</li><li>The moments you most want captured: a key guest, a product demo, a client meeting</li></ul><div class="ev-cta ev-quote"><div class="ev-cta-h">Have a booth at an exhibition? Need photo, video or live streaming?</div><p>Send us the exhibition name and your days, and we reply on WhatsApp</p><a class="ow-btn ev-qbtn" href="${waLink('Hello OneWay Media, I would like a quote to cover my participation in an exhibition. Exhibition name: ... My days: ...')}" target="_blank" rel="nofollow noopener noreferrer">Get a quote on WhatsApp</a></div>`;
      const sBlock = `<div class="ev-cta ev-quote"><div class="ev-cta-h">A club, federation or academy? Need photo, video or live streaming?</div><p>Send us the championship name and the competition days, and we reply on WhatsApp</p><a class="ow-btn ev-qbtn" href="${waLink('Hello OneWay Media, I would like a quote to cover a championship. Championship name: ... I am from (club / federation / academy): ... Competition days: ...')}" target="_blank" rel="nofollow noopener noreferrer">Get a quote on WhatsApp</a></div>`;
      evPage(`/events/${sl}/`, pickT([`${sn}${eg ? '' : ' in Egypt'} | ${s.brand}`, `${sn}${eg ? '' : ' in Egypt'}`]), clipDesc(`${sn}${eg ? '' : ' in Egypt'}: ${cnt(k)} events with dates, venues and organizers, with sources, and how OneWay Media can cover them.`), [HOME, EVH, [sn, `/events/${sl}/`]], `<h1>${esc(sn)}${eg ? '' : ' in Egypt'}</h1>${eg ? `<p class="ev-sum">Exhibitions and conferences in the Gulf, with their dates and sources, and how OneWay Media can cover them with photo, video and live streaming.</p><h2>Events</h2><div class="ev-list">${its.filter((i) => gOf(i.group).kind === 'g').map(card).join('')}</div>` : `<h2>Groups</h2><div class="ev-list">${gl}</div>`}${(k === 'x' || k === 'g') ? xBlock : sBlock}${faqBlockEn}`, { ld2: [faqLdSecEn] });
    }
    for (const g of groups) {
      const rows = byGroup(g.id); if (!rows.length || g.kind === 'g' || g.hidden) continue;
      const [sl, sn] = EN_SEC[g.kind];
      evPage(`/events/${sl}/${g.kind === 'g' ? '' : g.slug + '/'}`, pickT([`${g.desc_en} | ${s.brand}`, g.desc_en]), clipDesc(`${g.desc_en}: ${rows.length} events with dates and sources, plus photo, video and live streaming coverage.`), [HOME, EVH, [sn, `/events/${sl}/`], [g.name_en, `/events/${sl}/${g.kind === 'g' ? '' : g.slug + '/'}`]], `<h1>${esc(g.desc_en)}</h1><p class="ev-sum">OneWay Media is an independent coverage company. These are the events whose dates we could confirm from published sources, and every page links to its source.</p><h2>Events (${rows.length})</h2><div class="ev-list">${rows.map(card).join('')}</div>`, { noindex: rows.length < 3 });
    }
    for (const [evK, i] of its.entries()) {
      const g = gOf(i.group), [sl, sn] = EN_SEC[g.kind], ex = (g.kind === 'x' || g.kind === 'g'), cf = i.type === 'conf', p = `/events/${i.slug}/`;
      const nm = i.name_en, venue = i.venue_en || 'We have not confirmed the venue yet, please check the source';
      const facts = [['Date', esc(i.dates_en)], ['Venue', esc(venue)], ...(i.org_en ? [['Organizer', esc(i.org_en)]] : []), ['Type', esc(TYPE[i.type] || '')], ...(g.hidden ? [] : [['Group', `<a href="${url(`/events/${sl}/${g.kind === 'g' || g.hidden ? '' : g.slug + '/'}`)}" title="${esc(g.name_en)}">${esc(g.name_en)}</a>`]])];
      const h1 = ex ? `${nm}: photo and video coverage` : `${nm}: photo, video and live streaming`;
      const ttl = pickT([`${h1} | ${s.brand}`, h1, `${nm}: photo and video coverage`, nm]);
      const dsc = (() => {
        if (String(i.desc_en || '').trim()) return clipDesc(i.desc_en);
        const pre = ex ? 'Photo and video coverage for ' : 'Photo, video and live streaming for ';
        const tails = ex
          ? [': date, venue, organizer, and how OneWay Media can cover your participation.', ': date, venue, organizer, and how we can cover your participation.', ': date, venue and organizer.', '.']
          : [': date, venue, organizer, and how OneWay Media can cover the championship.', ': date, venue, organizer, and how we can cover the championship.', ': date, venue and organizer.', '.'];
        const out = tails.map((t) => pre + nm + t);
        const fits = out.filter((x) => x.length >= 150 && x.length <= 160);
        const under = out.filter((x) => x.length <= 160);
        return fits[0] || under.sort((a, b) => Math.abs(a.length - 155) - Math.abs(b.length - 155))[0] || clipDesc(out[out.length - 1]);
      })();
      const fs = i.type === 'festival';
      const sum = fs ? `The OneWay Media team can cover the festival with photos, video and reels, and deliver content that is ready to post.` : ex ? `The OneWay Media team can cover your participation in ${nm} with photos, video and reels, and deliver content that is ready to post.` : `The OneWay Media team can provide photo, video, live streaming and reels for ${nm}, for clubs, federations and sponsors.`;
      const cov = fs ? [['Festival programme coverage', 'Full coverage of performances, sessions and the accompanying exhibitions'], ['Reels', 'Short clips ready to post throughout the day'], ['Interviews with artists and participants', 'Filming meetings and behind the scenes'], ['Audience moments', 'Shots of the crowd and the interaction'], ['Final video', 'A final video after the festival ends'], ['Fast delivery', 'Content ready to post during the festival days']] : cf ? [['Live streaming of sessions', 'Multi-camera broadcast of lectures and sessions'], ['Session filming', 'Full coverage of scientific sessions and workshops'], ['Reels', 'Short clips ready to post throughout the day'], ['Speakers and attendees', 'Coverage of meetings and behind the scenes'], ['Final video', 'A final video after the conference ends'], ['Fast delivery', 'Content ready to post during the conference days']] : ex ? [['Booth and product photos (if any)', 'Professional photos of the booth and products, if you have them'], ['Booth video', 'Clips and a short intro video'], ['Reels', 'Shot on mobile and delivered fast'], ['Visitor and client moments', 'Coverage of meetings at the booth'], ['Final video', 'A final video after the exhibition ends'], ['Fast delivery', 'Content ready to post during the exhibition days']] : [['Live streaming', 'Multi-camera broadcast of the competitions'], ['Competition photography', 'Photos of the decisive moments'], ['Reels throughout the day', 'Short clips ready to post'], ['Winners and athletes', 'Interviews and podium moments'], ['Daily recap', 'A recap video at the end of each day'], ['Final video', 'A final video of the championship']];
      const q = [[`When is ${nm}?`, i.dates_en], [`Where is ${nm} held?`, venue], [`Is OneWay Media the organizer of ${nm}?`, 'No. We are an independent coverage team that can cover your participation, and we have no organizing role in the event.'], ex ? [`Can OneWay Media cover my participation in ${nm}?`, 'Yes. Send us your attendance days on WhatsApp and we will confirm the coverage.'] : [`Can OneWay Media cover ${nm}?`, 'Yes. Send us your club or federation name and the competition days on WhatsApp and we will confirm the coverage.']];
      const faqLdEn = { '@context': 'https://schema.org', '@type': 'FAQPage', inLanguage: 'en', mainEntity: q.map(([a, b]) => ({ '@type': 'Question', name: a, acceptedAnswer: { '@type': 'Answer', text: b } })) };
      const cta = fs ? [`Organizing or taking part in ${nm}? Need filming or live streaming?`, 'Book festival coverage with OneWay Media. Send us the festival name and its days, and we confirm on WhatsApp'] : cf ? [`Organizing or attending ${nm}? Need filming or live streaming?`, 'Book coverage of your conference with OneWay Media. Send us the conference name and its days, and we confirm on WhatsApp'] : ex ? [`Have a booth at ${nm}? Need photo, video or live streaming?`, 'Book coverage of your booth with OneWay Media. Send us your attendance days and booth number, and we confirm on WhatsApp'] : [`A club, federation or academy at ${nm}? Need photo, video or live streaming?`, 'Book coverage of your participation with OneWay Media. Send us your club name and the competition days, and we confirm on WhatsApp'];
      const heroSrc = i.image && fileOk(i.image) ? i.image : (ex ? '/uploads/events-hero-exhibitions-en.jpg' : '/uploads/events-hero-championships-en.jpg');
      const heroAlt = i.image && fileOk(i.image) ? `${i.name_en || i.name} — event photo` : (ex ? 'Exhibition hall with stands in Egypt — general photo by OneWay Media' : 'Sports championship in Egypt — general photo by OneWay Media'); const img = heroSrc && fileOk(heroSrc) ? `<div class="ev-hero"><img src="${esc(heroSrc)}" alt="${esc(heroAlt)}" loading="eager" decoding="async"></div>` : '';
      const shUrl = `${SITE}${url(p)}`, eU = encodeURIComponent(shUrl), eT = encodeURIComponent(h1);
      const shB = [['facebook', `https://www.facebook.com/sharer/sharer.php?u=${eU}`, 'Facebook', '#1877f2', ''], ['x', `https://twitter.com/intent/tweet?url=${eU}&text=${eT}`, 'X', '#000000', ';border:1px solid #444'], ['whatsapp', `https://wa.me/?text=${encodeURIComponent(h1 + ' ' + shUrl)}`, 'WhatsApp', '#25d366', ''], ['telegram', `https://t.me/share/url?url=${eU}&text=${eT}`, 'Telegram', '#26a5e4', ''], ['messenger', `fb-messenger://share?link=${eU}`, 'Messenger', '#0084ff', ';background:linear-gradient(45deg,#00b2ff,#0068ff)']];
      const shBox = `<div class="ow-share ow-share-ev"><span class="ow-share-t">Share this event</span><span class="ow-share-row">${shB.map(([ic, u, n2, col, x2]) => `<a class="ow-share-b" href="${u}" target="_blank" rel="nofollow noopener noreferrer" aria-label="${n2}" title="${n2}" style="background:${col}${x2}">${SOCIAL_ICONS[ic]}</a>`).join('')}</span></div>`;
      const imgHero = img ? img.replace(/<\/div>$/, shBox.replace('ow-share ow-share-ev', 'ow-share ow-share-hero').replace('<div class="ow-share ow-share-hero">', '<span class="ow-share ow-share-hero">').replace(/<\/div>$/, '</span>') + '</div>') : '';
      const steps = cf ? ['Send the conference name and its days', 'We confirm coverage and price', 'We shoot and deliver the content'] : ex ? ['Send the exhibition name and your days', 'We confirm coverage and price', 'We shoot and deliver the photos and video'] : ['Send the championship name and the competition days', 'We confirm coverage and price', 'We shoot and deliver the photos and video'];
      const waMsg = cf ? `Hello OneWay Media, I would like a quote to cover ${nm}. Conference days: ...` : ex ? `Hello OneWay Media, I would like a quote to cover my participation in ${nm}. My days: ... Booth number: ...` : `Hello OneWay Media, I would like a quote to cover ${nm}. I am from (club / federation / academy): ... Competition days: ...`;
      const inner = `${imgHero}${shBox}<h1>${esc(h1)}</h1>${tagRow(i)}<p class="ev-sum">${esc(sum)}</p><div class="ev-facts">${facts.map(([k, v]) => `<div class="ev-f"><b>${k}</b>${v}</div>`).join('')}</div>${evPastNoNext(i) ? `<div class="ev-next">${NEXT_LINE.en}</div>` : ''}${i.last_verified ? `<div class="ev-ver">Data last reviewed: ${esc(lv(i.last_verified))}</div>` : ''}<div class="ev-ver"><b>Source:</b> <a href="${esc(i.source_url)}" rel="nofollow noopener noreferrer" target="_blank">${esc(i.source_label_en || i.source_label)}</a></div>${xsrcs(i).length?`<div class="ev-ver"><b>Additional source:</b> ${xsrcs(i).map((x)=>`<a href="${esc(x.url)}" rel="nofollow noopener noreferrer" target="_blank">${esc(x.label_en || x.label)}</a>`).join(" · ")}</div>`:""}<h2>About</h2><p>${esc(i.about_en)}</p>${(Array.isArray(i.extra_facts_en) && i.extra_facts_en.length) ? `<h2>More information</h2><div class="ev-facts">${i.extra_facts_en.map(([k, v]) => `<div class="ev-f"><b>${esc(k)}</b>${factVal(v, esc)}</div>`).join('')}</div>` : ''}${(i.note_public_en||'').trim()?`<div class="ev-ver"><b>Note:</b> ${esc(i.note_public_en)}</div>`:''}<h2>${cf ? 'How we can cover the conference' : ex ? 'How we can cover your booth' : 'How we can cover the championship'}</h2><div class="ev-cov">${cov.map(([a, b]) => `<div class="ev-c"><b>${esc(a)}</b>${esc(b)}</div>`).join('')}</div><div class="ev-cta ev-quote"><div class="ev-cta-h">${esc(cta[0])}</div><p>${esc(cta[1])}</p><ol class="ev-qsteps">${steps.map((x) => `<li>${esc(x)}</li>`).join('')}</ol><a class="ow-btn ev-qbtn" href="${waLink(waMsg)}" target="_blank" rel="nofollow noopener noreferrer">Get a quote on WhatsApp</a></div><p class="ev-disc">OneWay Media is an independent media coverage company. We are not the event organizer or an official partner of the event.</p>${evVid(i, 'Video from our work')}<h2>Quick questions</h2><div class="ev-faq">${q.map(([a, b]) => `<div><b>${esc(a)}</b><br><span>${esc(b)}</span></div>`).join('')}</div>${alsoSearchHtml('What people search for', [{ href: `/events/${sl}/`, name: 'Events we cover' }, { href: '/events/', name: 'All events in Egypt and the Gulf' }, { href: '/articles/', name: 'Articles on event photography' }, { href: '/contact/', name: 'Book a photographer' }], { url, esc })}${evNavHtml(its, evK, { url, esc, nm: (x) => x.name_en, dt: (x) => x.dates_en, lp: 'Previous event', ln: 'Next event', rtl: false })}`;
      evPage(p, ttl, dsc, [HOME, EVH, [sn, `/events/${sl}/`], ...(g.kind === 'g' || g.hidden ? [] : [[g.name_en, `/events/${sl}/${g.slug + '/'}`]]), [nm, p]], inner, { heroCrumb: true, type: 'article', ld2: [evLd(i, p, 'en', i.about_en, heroSrc, g.kind === 'g' ? null : 'EG'), faqLdEn], img: cardUrl('en', i.slug) });
    }
    // article pages and the articles index: the same event boxes the Arabic pages carry
    for (const a of articles) {
      const f = path.join(outDir, `articles/${a.slug}/index.html`);
      if (!fs.existsSync(f)) continue;
      const boxes = evSidebarEn(`/articles/${a.slug}/`, { social: false, articles: false }).replace('<aside class="ev-sb"', '<div class="ev-sb ev-sb-static"').replace('</aside>', '</div>') + SIDEBAR_SCRIPT;
      fs.writeFileSync(f, fs.readFileSync(f, 'utf8').replace('<span data-evside="1"></span>', boxes));
    }
    for (let n = 1; n <= artPageCount; n++) w(artPagePath(n).replace(/^\//, '') + 'index.html', artListPage(n, evSidebarEn(artPagePath(n), { articles: false }), SIDEBAR_SCRIPT));
  }

  // ----- tag archive pages -----
  const tagDsc = (tg, n) => (lang === 'ar'
    ? `${tg}: ${n === 1 ? 'مقال واحد' : n + ' مقالات'} على ون واي ميديا بنصايح عملية في تصوير المؤتمرات والمعارض والفعاليات في مصر والخليج.`
    : `${tg}: ${n} ${n === 1 ? 'article' : 'articles'} from OneWay Media with practical tips on covering conferences, exhibitions and events in Egypt and the Gulf.`);
  for (const [tg, list] of tagMapOf(articles)) {
    const tp = `/tags/${encodeURIComponent(tslug(tg))}/`;
    const tagBody = `<p class="ow-crumb"><a href="${url('/')}" title="${s.home}">${s.home}</a> / <a href="${url('/articles/')}" title="${s.articles}">${s.articles}</a></p><h1>${s.tagged}: ${esc(tg)}</h1><div class="ow-grid ow-g${Math.min(list.length, 3)}">${list.map(artCard).join('')}</div><p><a class="ow-link" href="${url('/articles/')}">${s.allArticles}</a></p>`;
    const tagSb = sideBar ? sideBar(tp, { articles: false }) : '';
    w(`tags/${tslug(tg)}/index.html`, head2({ ttl: `${s.tagged}: ${tg} | ${s.brand}`, dsc: tagDsc(tg, list.length), p: tp, noindex: true, ldList: [crumbs([[s.home, '/'], [s.articles, '/articles/'], [tg, tp]])] }) + shell(tagSb ? `<div class="sb-grid"><div class="ev-main">${tagBody}</div>${tagSb}</div>` : tagBody, tp, tagSb ? 'ow-wide' : ''));
  }

  const evData = evOf(d);
  const thinTagPaths = new Set();
  if (evData) {
    const src = lang === 'en' ? ((evOkEn(evData) || {}).its || []) : evData.items;
    const counts = new Map();
    for (const i of src) {
      const seen = new Set();
      for (const t of evTags(i)) {
        if (lang === 'en' && !t.en) continue;
        if (seen.has(t.slug)) continue;
        seen.add(t.slug);
        counts.set(t.slug, (counts.get(t.slug) || 0) + 1);
      }
    }
    for (const [sl, n] of counts) if (n < 8) thinTagPaths.add(evTagPath(sl));
  }
  for (const p of PATHS[lang]) {
    const last = p.startsWith('/articles/') && p !== '/articles/' ? (((articles.find((a) => `/articles/${a.slug}/` === p) || {}).updated) || artDate(articles.find((a) => `/articles/${a.slug}/` === p) || {}) || today) : today;
    if (!/^\/tags\//.test(p) && !thinTagPaths.has(p)) sitemapEntries.push({ p, lang, last });
  }
  // ----- 404 page (served with status 404 by assets not_found_handling / worker.js) -----
  const NF = lang === 'ar'
    ? { ttl: 'الصفحة غير موجودة | ون واي ميديا', dsc: 'الصفحة اللي بتدور عليها مش موجودة. ابدأ من الرئيسية أو شوف الفعاليات أو كلمنا.', h1: 'الصفحة غير موجودة', p1: 'الرابط اللي فتحته مش موجود — يمكن الصفحة اتغير اسمها، أو الرابط فيه غلطة في الكتابة.', p2: 'تقدر تبدأ من الرئيسية، أو تشوف الفعاليات، أو تكلمنا ونساعدك توصل للي بتدور عليه.', b1: 'الرئيسية', b2: 'الفعاليات', b3: 'تواصل معنا' }
    : { ttl: 'Page not found | OneWay Media', dsc: 'The page you are looking for does not exist. Start from the home page, browse the events, or get in touch.', h1: 'Page not found', p1: 'The link you opened does not exist — the page may have been renamed, or the address has a typo.', p2: 'You can start from the home page, browse the events, or message us and we will help you find what you need.', b1: 'Home', b2: 'Events', b3: 'Contact us' };
  const nfInner = `<h1>${NF.h1}</h1><p>${NF.p1}</p><p>${NF.p2}</p><div class="ow-cta"><a class="ow-btn" href="${url('/')}">${NF.b1}</a><a class="ow-btn2" href="${url('/events/')}">${NF.b2}</a><a class="ow-btn2" href="${url('/contact/')}">${NF.b3}</a></div>`;
  fs.writeFileSync(`dist${PFX[lang]}/404.html`, (head2({ ttl: NF.ttl, dsc: NF.dsc, p: '/404/', noindex: true }) + shell(nfInner, '/404/', '', {}))
    .replace(/<link rel="canonical"[^>]*>\n?/g, '').replace(/<link rel="alternate"[^>]*>\n?/g, ''));
}

const FBMAP = {};
{
  const found = new Set();
  const walk = (o) => { if (typeof o === 'string') { const t = o.trim(); if (/^https?:\/\/([\w-]+\.)?(facebook\.com\/(share\/|watch\/?\?|reel\/|[^\s]*\/videos\/)|fb\.watch\/)/i.test(t)) found.add(t); } else if (o && typeof o === 'object') Object.values(o).forEach(walk); };
  for (const l of LANGS) { try { for (const f of fs.readdirSync('content/' + l)) if (f.endsWith('.json')) walk(readJson('content/' + l + '/' + f)); } catch (e) {} }
  for (const u of found) {
    if (!/\/share\/|fb\.watch/i.test(u)) continue;
    try {
      const r = await fetch(u, { redirect: 'follow', signal: AbortSignal.timeout(10000) });
      const f = r.url || '';
      const m = f.match(/facebook\.com\/reel\/(\d+)/) || f.match(/facebook\.com\/(?:[^/?#]+\/videos\/|watch\/?\?v=)(\d+)/);
      if (m) FBMAP[u] = 'https://www.facebook.com/reel/' + m[1] + '/';
    } catch (e) { console.log('fb link not resolved, kept as is: ' + u); }
  }
}
for (const lang of LANGS) buildLang(lang);

// ---------- permanent redirects for merged pages ----------
// Two pages for one event were merged into the page named as the organiser names it.
// Cloudflare Pages reads dist/_redirects, so the old URLs keep working as 301s.
const REDIRECTS = [
  ['/events/windoorex-middle-east-2027/', '/events/windoorex-egypt-2027/'],
  ['/en/events/windoorex-middle-east-2027/', '/en/events/windoorex-egypt-2027/'],
  ['/events/lift-city-expo/', '/events/lift-city-expo-egypt-2027/'],
  ['/en/events/lift-city-expo/', '/en/events/lift-city-expo-egypt-2027/'],
  ['/events/workspace-expo-2027/', '/events/the-design-show/'],
  ['/en/events/workspace-expo-2027/', '/en/events/the-design-show/'],
  ['/events/middle-east-lighting-expo-2026/', '/events/middle-east-lighting-expo-2027/'],
  ['/en/events/middle-east-lighting-expo-2026/', '/en/events/middle-east-lighting-expo-2027/'],
  ['/events/paper-me-2027/', '/events/paper-me-egypt-2027/'],
  ['/en/events/paper-me-2027/', '/en/events/paper-me-egypt-2027/'],
  ['/events/cairo-junior-epee-world-cup-2027/', '/events/fie-cairo-world-cup-junior/'],
  ['/en/events/cairo-junior-epee-world-cup-2027/', '/en/events/fie-cairo-world-cup-junior/'],
  ['/events/handling-expo-2026/', '/events/handling-expo/'],
  ['/en/events/handling-expo-2026/', '/en/events/handling-expo/'],
  ['/events/metals-steel-egypt-2027/', '/events/metal-steel-egypt-2027/'],
  ['/en/events/metals-steel-egypt-2027/', '/en/events/metal-steel-egypt-2027/'],
  ['/events/print2pack-2027/', '/events/print-2-pack/'],
  ['/en/events/print2pack-2027/', '/en/events/print-2-pack/'],
  ['/events/aea-2026/', '/events/aea-arab-eye-academy-2026/'],
  ['/en/events/aea-2026/', '/en/events/aea-arab-eye-academy-2026/'],
];
const walkDir = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walkDir(path.join(dir, e.name)) : [path.join(dir, e.name)]);
const pagePaths = walkDir('dist').filter((f) => f.endsWith(path.sep + 'index.html'))
  .map((f) => '/' + path.relative('dist', f).split(path.sep).join('/').replace(/index\.html$/, ''))
  .filter((u) => u !== '/');
const slashRules = pagePaths.map((u) => `${u.replace(/\/$/, '')} ${u} 301`);
fs.writeFileSync('dist/_redirects', [...REDIRECTS.map(([a, b]) => `${a} ${b} 301`), ...slashRules].join('\n') + '\n');
console.log(`redirects: ${REDIRECTS.length} merged-page + ${slashRules.length} trailing-slash 301s`);
fs.writeFileSync('dist/robots.txt', `User-agent: *\nAllow: /\nDisallow: /admin/\nDisallow: /content/\n\nSitemap: ${SITE}/sitemap.xml\n`);
const entry = (e) => {
  const alts = alternates(e.p);
  const links = alts.length > 1 ? alts.map((l) => `<xhtml:link rel="alternate" hreflang="${l}" href="${SITE}${PFX[l]}${pathIn(l, e.p)}"/>`).join('') + `<xhtml:link rel="alternate" hreflang="x-default" href="${SITE}${pathIn('ar', e.p)}"/>` : '';
  return `<url><loc>${SITE}${PFX[e.lang]}${e.p}</loc><lastmod>${e.last}</lastmod>${links}</url>`;
};
fs.writeFileSync('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">${sitemapEntries.map(entry).join('')}</urlset>\n`);
console.log(`built dist/ (ar at /, en at /en/). urls in sitemap: ${sitemapEntries.length}. placeholders still in content: ${placeholderCount}`);
// Share cards (og:image -> /share/<lang>/<slug>.jpg). The live domain is served by the Cloudflare Pages
// project, so these are shipped as static files in the deployment instead of coming from the Worker's KV.
// The card set lives outside dist so a rebuild does not have to re-render 770 images; when the folder is
// missing (a fresh clone), gen-cards.mjs renders it once.
{
  const cardsDir = process.env.CARDS_DIR || '/home/sandbox/oneway-share-cards';
  const distCards = path.join('dist', 'share');
  const count = (d) => (fs.existsSync(d) ? fs.readdirSync(d, { withFileTypes: true }).reduce((n, x) => n + (x.isDirectory() ? count(path.join(d, x.name)) : x.name.endsWith('.jpg') ? 1 : 0), 0) : 0);
  if (count(cardsDir) === 0) {
    fs.mkdirSync(cardsDir, { recursive: true });
    console.log('share cards: none on disk, rendering them with gen-cards.mjs (this takes a few minutes)');
    try { execFileSync('node', ['gen-cards.mjs', '--out', cardsDir], { stdio: 'inherit' }); } catch (e) { console.log('share cards: gen-cards failed —', String(e).slice(0, 160)); }
  }
  fs.rmSync(distCards, { recursive: true, force: true });
  if (fs.existsSync(cardsDir)) fs.cpSync(cardsDir, distCards, { recursive: true });
  console.log(`share cards in dist/share: ${count(distCards)}`);
}
