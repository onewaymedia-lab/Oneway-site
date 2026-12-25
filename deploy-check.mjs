// Auto-publish helper for onewayeg.com.
//
//   node deploy-check.mjs --check            is release ahead of / behind what is live?
//   node deploy-check.mjs --deploy           gate main -> release, merge, build, deploy, verify
//   node deploy-check.mjs --gate FROM TO     show what the merge gate thinks of a range
//
// Publishing happens from the `release` branch only; `main` is development.
// A commit may reach release only if it is additive: new event pages, new content,
// data fixes. Anything that removes a page, adds a redirect, changes a slug or sets
// noindex is held back and reported, because the site may not lose a URL without
// Mohammed's word.
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';

const STATE = '/home/sandbox/oneway-deployed-sha';
const LOCK = '/home/sandbox/.oneway-deploy.lock';
const ACCOUNT = 'e750b23000f991f42ef3718329469533';
const SCRIPT = 'oneway-site';
const SITE = 'https://onewayeg.com';
const CARDS_KV = '946c9b857e414be39561229f4ac5248a'; // namespace oneway-cards
const SETTLE_MS = Number((process.argv.find((a) => a.startsWith('--wait=')) || '').split('=')[1] || 90000);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const run = (cmd, args, opts = {}) =>
  execFileSync(cmd, args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 128 * 1024 * 1024, ...opts });
const tryRun = (cmd, args, opts) => {
  try { return run(cmd, args, opts).trim(); } catch (e) { return null; }
};
const out = (o) => console.log(JSON.stringify(o, null, 2));
const git = (...a) => run('git', a).trim();
const tryGit = (...a) => tryRun('git', a);

async function deployedSha() {
  if (fs.existsSync(STATE)) {
    const s = fs.readFileSync(STATE, 'utf8').trim();
    if (s) return { sha: s, from: 'state' };
  }
  const token = process.env.CLOUDFLARE_API_TOKEN;
  if (!token) return { sha: null, from: 'none' };
  try {
    const r = await fetch(`https://api.cloudflare.com/client/v4/accounts/${ACCOUNT}/workers/scripts/${SCRIPT}/deployments`, {
      headers: { authorization: `Bearer ${token}` },
    });
    const j = await r.json();
    const d = (j.result?.deployments || [])[0];
    const ann = d?.annotations || {};
    const m = /([0-9a-f]{7,40})/.exec(ann['workers/tag'] || '') || /sha=([0-9a-f]{7,40})/.exec(ann['workers/message'] || '');
    return { sha: m ? m[1] : null, from: 'api', created: d?.created_on };
  } catch (e) {
    return { sha: null, from: 'error', error: String(e).slice(0, 200) };
  }
}

// Would merging FROM..TO lose or move a URL?
function gate(from, to) {
  const log = tryGit('log', '--format=%H%x09%s', `${from}..${to}`) || '';
  const commits = log.split('\n').filter(Boolean).map((l) => {
    const [sha, ...s] = l.split('\t');
    return { sha, subject: s.join('\t') };
  });
  const problems = [];
  for (const c of commits) {
    const short = c.sha.slice(0, 7);
    const files = (tryGit('diff', '--name-status', `${c.sha}^`, c.sha) || '').split('\n').filter(Boolean);
    for (const line of files) {
      const parts = line.split('\t');
      const status = parts[0];
      const file = parts.slice(1).join('\t');
      if (status.startsWith('D')) problems.push(`${short} deletes ${file}`);
      if (status.startsWith('R')) problems.push(`${short} renames ${file}`);
      if (/(^|\/)_redirects$/.test(file)) problems.push(`${short} touches ${file}`);
      if (file === 'build.mjs' || file.startsWith('content/')) {
        const d = tryGit('diff', `${c.sha}^`, c.sha, '--', file) || '';
        if (d.split('\n').some((l) => l.startsWith('+') && !l.startsWith('+++') && /noindex\s*:\s*(?!false)|content=["']noindex/i.test(l))) {
          problems.push(`${short} adds a noindex rule in ${file}`);
        }
      }
    }
    if (files.some((l) => l.includes('content/ar/events.json'))) {
      const diff = tryGit('diff', `${c.sha}^`, c.sha, '--', 'content/ar/events.json') || '';
      const count = (re) => (diff.split('\n').filter((l) => re.test(l)).join('\n').match(/"slug":/g) || []).length;
      const removed = count(/^-(?!-)/);
      if (removed > 0) problems.push(`${short} removes ${removed} slug line(s) from events.json`);
    }
  }
  return { commits: commits.map((c) => `${c.sha.slice(0, 7)} ${c.subject}`.slice(0, 120)), problems };
}

function lockFresh() {
  if (!fs.existsSync(LOCK)) return false;
  return (Date.now() - fs.statSync(LOCK).mtimeMs) / 60000 < 15;
}

async function verify(changedFiles) {
  const code = async (u) => (await fetch(u + (u.includes('?') ? '&' : '?') + 'cb=' + Date.now(), { redirect: 'manual' })).status;
  const res = { core: {}, page: {}, sitemap: {}, schema: {} };
  res.core = {
    home: await code(SITE + '/'),
    events: await code(SITE + '/events/'),
    en: await code(SITE + '/en/'),
    admin: await code(SITE + '/admin/'),
    notFound: await code(SITE + '/nope'),
    aboutRedirect: await code(SITE + '/about'),
  };
  const sm = await (await fetch(SITE + '/sitemap.xml?cb=' + Date.now())).text();
  res.sitemap = { live: (sm.match(/<loc>/g) || []).length, local: (fs.readFileSync('dist/sitemap.xml', 'utf8').match(/<loc>/g) || []).length };

  let slug = 'food-africa';
  if (changedFiles.includes('content/ar/events.json')) {
    const items = JSON.parse(fs.readFileSync('content/ar/events.json', 'utf8')).events.items;
    slug = items[items.length - 1].slug;
  }
  const arUrl = `${SITE}/events/${slug}/`;
  res.page = { slug, ar: await code(arUrl), en: await code(`${SITE}/en/events/${slug}/`) };

  try {
    const r = await fetch('https://validator.schema.org/validate', { method: 'POST', body: new URLSearchParams({ url: arUrl }) });
    const j = JSON.parse((await r.text()).split('\n').slice(1).join('\n'));
    res.schema = { url: arUrl, errors: (j.errors || []).length, warnings: (j.warnings || []).length };
  } catch (e) {
    res.schema = { error: String(e).slice(0, 120) };
  }
  return res;
}

// New pages must have their two share cards in KV before the page goes live:
// og:image points at /share/<lang>/<slug>.jpg and a 404 there breaks every share.
async function ensureCards(newOnes) {
  if (!newOnes.length) return null;
  const has = async (lang, slug) => (await fetch(`${SITE}/share/${lang}/${slug}.jpg`, { method: 'HEAD' })).status === 200;
  const missing = [];
  for (const n of newOnes) for (const lang of ['ar', 'en']) if (!(await has(lang, n.slug))) missing.push(`${lang}/${n.slug}`);
  if (!missing.length) return { checked: newOnes.map((n) => n.slug), missing: [], uploaded: [] };
  const keys = [];
  for (const n of newOnes) {
    const dir = `/tmp/cards-auto-${n.slug}`;
    fs.rmSync(dir, { recursive: true, force: true });
    try { run('node', ['gen-cards.mjs', '--out', dir, '--from', String(n.idx), '--to', String(n.idx + 2)]); } catch (e) { /* reported below */ }
    for (const lang of ['ar', 'en']) {
      const p = `${dir}/${lang}/${n.slug}.jpg`;
      if (fs.existsSync(p)) keys.push({ key: `${lang}/${n.slug}.jpg`, value: fs.readFileSync(p).toString('base64'), base64: true });
    }
  }
  const uploaded = [];
  if (keys.length) {
    const f = '/tmp/cards-auto-bulk.json';
    fs.writeFileSync(f, JSON.stringify(keys));
    try {
      run('npx', ['--yes', 'wrangler@3.114.0', 'kv', 'bulk', 'put', f, '--namespace-id', CARDS_KV], {
        env: { ...process.env, CLOUDFLARE_ACCOUNT_ID: ACCOUNT, CI: '1' },
      });
      uploaded.push(...keys.map((k) => k.key));
    } catch (e) {
      return { checked: newOnes.map((n) => n.slug), missing, uploaded, error: String(e.stdout || e).slice(0, 200) };
    }
    for (let i = 0; i < 8; i++) {
      await sleep(15000);
      const bad = [];
      for (const k of keys) if ((await fetch(`${SITE}/share/${k.key}`, { method: 'HEAD' })).status !== 200) bad.push(k.key);
      if (!bad.length) break;
    }
  }
  const stillMissing = [];
  for (const n of newOnes) for (const lang of ['ar', 'en']) if (!(await has(lang, n.slug))) stillMissing.push(`${lang}/${n.slug}`);
  return { checked: newOnes.map((n) => n.slug), missing, uploaded, stillMissing };
}

function pushRelease(token) {
  const b = Buffer.from(`x-access-token:${token}`).toString('base64');
  git('-c', `http.extraheader=Authorization: Basic ${b}`, 'push', 'origin', 'release');
}

async function deploy() {
  if (lockFresh()) return { action: 'busy', note: 'another deploy is running' };
  fs.writeFileSync(LOCK, String(Date.now()));
  try {
    git('fetch', '-q', 'origin');
    const main = git('rev-parse', 'origin/main');
    const hasRelease = tryGit('rev-parse', '--verify', 'origin/release');
    let rel = hasRelease || main;
    const steps = [];

    // 1. main -> release, only through the gate
    if (hasRelease && main !== rel) {
      const g = gate(rel, main);
      if (g.problems.length) return { action: 'held', from: rel.slice(0, 7), to: main.slice(0, 7), problems: g.problems, commits: g.commits };
      git('checkout', '-q', '-B', 'release', 'origin/release');
      git('merge', '--ff-only', '-q', main);
      const token = process.env.GITHUB_TOKEN;
      if (!token) return { action: 'held', note: 'GITHUB_TOKEN missing, release not pushed', to: main.slice(0, 7) };
      pushRelease(token);
      rel = main;
      steps.push(`release fast-forwarded to ${main.slice(0, 7)}`);
    }

    // 2. is the live site already on that sha?
    const dep = await deployedSha();
    const same = dep.sha && (dep.sha === rel || rel.startsWith(dep.sha) || dep.sha.startsWith(rel));
    if (same) return { action: 'none', release: rel.slice(0, 7), deployed: dep.sha.slice(0, 7), steps };

    // 3. build and publish release
    const before = dep.sha;
    git('reset', '--hard', 'origin/release');
    const localSha = git('rev-parse', 'HEAD');
    const known = before && tryGit('cat-file', '-e', before + '^{commit}') !== null;
    const changed = ((known ? tryGit('diff', '--name-only', before, localSha) : tryGit('diff', '--name-only', 'HEAD~1', 'HEAD')) || '').split('\n').filter(Boolean);

    // new event pages in this range: their share cards must exist before the page is live
    let newOnes = [];
    if (changed.includes('content/ar/events.json')) {
      try {
        const read = (rev) => (JSON.parse(tryGit('show', `${rev}:content/ar/events.json`) || '{}').events?.items) || [];
        const oldSlugs = new Set(known ? read(before).map((x) => x.slug) : []);
        newOnes = read(localSha).map((x, i) => ({ slug: x.slug, idx: i * 2 })).filter((x) => !oldSlugs.has(x.slug));
      } catch (e) { newOnes = []; }
    }
    const cards = await ensureCards(newOnes);

    fs.rmSync('dist', { recursive: true, force: true });
    run('node', ['build.mjs']);
    const deployOut = run('npx', ['--yes', 'wrangler@4', 'deploy', '--tag', localSha.slice(0, 7)], {
      env: { ...process.env, CLOUDFLARE_ACCOUNT_ID: ACCOUNT, CI: '1' },
    });
    const version = (/Current Version ID:\s*([0-9a-f-]+)/.exec(deployOut) || /Version ID:\s*([0-9a-f-]+)/.exec(deployOut) || [])[1] || null;
    // the deploy is live from here on: record it before verifying, so a second run never re-publishes it
    fs.writeFileSync(STATE, localSha + '\n');
    const deployedAt = Date.now();
    const okOf = (v) => {
      const k = v.core;
      return k.home === 200 && k.events === 200 && k.en === 200 && k.admin === 200 && k.notFound === 404 && k.aboutRedirect === 301
        && v.page.ar === 200 && v.page.en === 200 && v.sitemap.live === v.sitemap.local && (v.schema.errors ?? 1) === 0;
    };
    // edge cache takes a while for a brand new page and the sitemap: keep re-checking for SETTLE_MS
    let ver = await verify(changed);
    let ok = okOf(ver);
    let waited = Math.round((Date.now() - deployedAt) / 1000);
    while (!ok && Date.now() - deployedAt < SETTLE_MS) {
      await sleep(15000);
      ver = await verify(changed);
      ok = okOf(ver);
      waited = Math.round((Date.now() - deployedAt) / 1000);
    }
    const out0 = { action: ok ? 'deployed' : 'deployed-with-problems', version, commit: localSha, previous: before, steps, verified: ver, changed };
    if (ok) out0.note = `settled after ${waited}s`;
    if (cards) out0.cards = cards;
    return out0;
  } finally {
    try { fs.unlinkSync(LOCK); } catch (e) {}
  }
}

if (process.argv.includes('--gate')) {
  const i = process.argv.indexOf('--gate');
  out(gate(process.argv[i + 1], process.argv[i + 2]));
} else if (process.argv.includes('--deploy')) {
  out(await deploy());
} else {
  git('fetch', '-q', 'origin');
  const rel = tryGit('rev-parse', '--verify', 'origin/release') || git('rev-parse', 'origin/main');
  const dep = await deployedSha();
  out({ release: rel, main: git('rev-parse', 'origin/main'), deployed: dep.sha, from: dep.from, action: dep.sha === rel ? 'none' : 'deploy' });
}
