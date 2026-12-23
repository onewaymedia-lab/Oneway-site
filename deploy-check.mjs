// Auto-publish helper for onewayeg.com.
//
//   node deploy-check.mjs --check     is origin/main ahead of what is live?
//   node deploy-check.mjs --deploy    build + deploy + verify, then record the sha
//
// Nothing is deployed when the live sha already matches origin/main.
// The deploy is recorded twice: in the Worker version message (sha=...) and in
// /home/sandbox/oneway-deployed-sha, so a rebuilt sandbox can still recover it.
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';

const STATE = '/home/sandbox/oneway-deployed-sha';
const LOCK = '/home/sandbox/.oneway-deploy.lock';
const ACCOUNT = 'e750b23000f991f42ef3718329469533';
const SCRIPT = 'oneway-site';
const SITE = 'https://onewayeg.com';

const run = (cmd, args, opts = {}) =>
  execFileSync(cmd, args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], ...opts });
const tryRun = (cmd, args, opts) => {
  try { return run(cmd, args, opts).trim(); } catch (e) { return null; }
};
const out = (o) => console.log(JSON.stringify(o, null, 2));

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
    const tag = ann['workers/tag'] || '';
    const msg = ann['workers/message'] || '';
    const m = /([0-9a-f]{7,40})/.exec(tag) || /sha=([0-9a-f]{7,40})/.exec(msg);
    return { sha: m ? m[1] : null, from: 'api', created: d?.created_on };
  } catch (e) {
    return { sha: null, from: 'error', error: String(e).slice(0, 200) };
  }
}

// Publishing happens from the release branch; main is development.
const base = () => (tryRun('git', ['rev-parse', '--verify', 'origin/release']) ? 'origin/release' : 'origin/main');

async function check() {
  run('git', ['fetch', '-q', 'origin']);
  const local = run('git', ['rev-parse', base()]).trim();
  const dep = await deployedSha();
  const same = dep.sha && (dep.sha === local || local.startsWith(dep.sha) || dep.sha.startsWith(local));
  return { local, deployed: dep.sha, deployedFrom: dep.from, action: same ? 'none' : 'deploy' };
}

function lockFresh() {
  if (!fs.existsSync(LOCK)) return false;
  const age = (Date.now() - fs.statSync(LOCK).mtimeMs) / 60000;
  return age < 15;
}

async function verify(localSha, changedFiles) {
  const res = { home: null, sitemap: null, page: null, schema: null, core: {} };
  const code = async (u) => (await fetch(u + (u.includes('?') ? '&' : '?') + 'cb=' + Date.now(), { redirect: 'manual' })).status;
  res.core = {
    home: await code(SITE + '/'),
    events: await code(SITE + '/events/'),
    en: await code(SITE + '/en/'),
    admin: await code(SITE + '/admin/'),
    notFound: await code(SITE + '/nope'),
    aboutRedirect: await code(SITE + '/about'),
  };
  const sm = await (await fetch(SITE + '/sitemap.xml')).text();
  res.sitemap = { live: (sm.match(/<loc>/g) || []).length, local: (fs.readFileSync('dist/sitemap.xml', 'utf8').match(/<loc>/g) || []).length };

  // A page of the kind that changed: newest event slug when events.json moved, else an event page.
  let slug = null;
  if (changedFiles.includes('content/ar/events.json')) {
    const items = JSON.parse(fs.readFileSync('content/ar/events.json', 'utf8')).events.items;
    slug = items[items.length - 1].slug;
  } else {
    slug = 'food-africa';
  }
  const arUrl = `${SITE}/events/${slug}/`;
  const enUrl = `${SITE}/en/events/${slug}/`;
  res.page = { slug, ar: await code(arUrl), en: await code(enUrl) };

  try {
    const r = await fetch('https://validator.schema.org/validate', { method: 'POST', body: new URLSearchParams({ url: arUrl }) });
    const txt = (await r.text()).split('\n').slice(1).join('\n');
    const j = JSON.parse(txt);
    res.schema = { url: arUrl, errors: (j.errors || []).length, warnings: (j.warnings || []).length };
  } catch (e) {
    res.schema = { error: String(e).slice(0, 120) };
  }
  return res;
}

async function deploy() {
  if (lockFresh()) return { action: 'busy', note: 'another deploy is running' };
  fs.writeFileSync(LOCK, String(Date.now()));
  try {
    const c = await check();
    if (c.action === 'none') return { action: 'none', ...c };
    const before = c.deployed;
    run('git', ['reset', '--hard', base()]);
    const localSha = run('git', ['rev-parse', 'HEAD']).trim();
    const known = before && tryRun('git', ['cat-file', '-e', before + '^{commit}']) !== null;
    const changed = (known ? tryRun('git', ['diff', '--name-only', before, localSha]) : tryRun('git', ['diff', '--name-only', 'HEAD~1', 'HEAD'])) || '';
    fs.rmSync('dist', { recursive: true, force: true });
    run('node', ['build.mjs']);
    const deployOut = run('npx', ['--yes', 'wrangler@4', 'deploy', '--tag', localSha.slice(0, 7)], {
      env: { ...process.env, CLOUDFLARE_ACCOUNT_ID: ACCOUNT, CI: '1' },
    });
    const version = (/Current Version ID:\s*([0-9a-f-]+)/.exec(deployOut) || /Version ID:\s*([0-9a-f-]+)/.exec(deployOut) || [])[1] || null;
    const ver = await verify(localSha, changed.split('\n').filter(Boolean));
    const k = ver.core;
    const ok = k.home === 200 && k.events === 200 && k.en === 200 && k.admin === 200 && k.notFound === 404 && k.aboutRedirect === 301
      && ver.page.ar === 200 && ver.page.en === 200 && ver.sitemap.live === ver.sitemap.local && (ver.schema.errors ?? 1) === 0;
    if (ok) fs.writeFileSync(STATE, localSha + '\n');
    return { action: ok ? 'deployed' : 'deployed-with-problems', local: localSha, previous: before, version, verified: ver, changed: changed.split('\n').filter(Boolean) };
  } finally {
    try { fs.unlinkSync(LOCK); } catch (e) {}
  }
}

const mode = process.argv.includes('--deploy') ? 'deploy' : 'check';
if (mode === 'deploy') out(await deploy());
else out(await check());
