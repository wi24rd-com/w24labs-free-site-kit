// Site-Workerens router (site-worker/index.js) uden runtime – stubbet ASSETS.
// HTMLRewriter findes ikke i Node, så selve HTML-omskrivningen testes i `wrangler dev`; her testes alt det, der ikke omskrives.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { haandter, find, haandtering } from '../index.js';

const rod = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const O = 'https://eksempel.dk';
const SIDE = `<!doctype html><html lang="da"><head><meta charset="utf-8"><title>Privatliv · Eksempel ApS</title><meta name="description" content="Intet gemmes.">
<link rel="canonical" href="${O}/privatliv/"><link rel="alternate" hreflang="da" href="${O}/privatliv/"></head>
<body data-side="privatliv"><header class="top"><div data-tv-del="topbar"></div></header><main id="indhold"><h1>Privatliv</h1><p class="lead">Ingen cookies.</p></main><div data-tv-del="footer"></div></body></html>`;
function assets() {
  return { async fetch(req) {
    const u = new URL(typeof req === 'string' || req instanceof URL ? req : req.url);
    if (u.pathname === '/privatliv') return new Response(null, { status: 307, headers: { location: '/privatliv/' } });
    if (u.pathname === '/privatliv/') return new Response(SIDE, { headers: { 'content-type': 'text/html; charset=utf-8' } });
    if (u.pathname === '/assets/colo.json') return Response.json({ CPH: ['København', 'Copenhagen'] });
    return new Response('<!doctype html><title>404</title>', { status: 404, headers: { 'content-type': 'text/html; charset=utf-8' } });
  } };
}
const env = () => ({ ASSETS: assets() });
// Alle sider (index.html) i sitet, uanset hvilke sprog opsætningen beholdt.
function sideFiler(d = '.') {
  const ud = [];
  for (const n of readdirSync(join(rod, d), { withFileTypes: true })) {
    const s = d === '.' ? n.name : join(d, n.name);
    if (n.isDirectory()) { if (!['.git', 'node_modules', 'assets', 'partials', 'site-worker', 'functions', 'build', '.wrangler', '.well-known'].includes(n.name)) ud.push(...sideFiler(s)); }
    else if (n.name === 'index.html') ud.push(s);
  }
  return ud;
}
const req = (sti, init = {}) => new Request(O + sti, init);

test('find: /api/kant, /api/segl, /api/kontakt og /api/bekraeft – intet andet', () => {
  assert.ok(find('/api/kant')); assert.ok(find('/api/kant/')); assert.ok(find('/api/segl')); assert.ok(find('/api/kontakt')); assert.ok(find('/api/bekraeft'));
  assert.equal(find('/api/tilmeld'), null); assert.equal(find('/admin/'), null); assert.equal(find('/'), null);
});
test('haandtering: GET for HEAD, ellers onRequest eller null', () => {
  const mod = { onRequestGet: () => 'g' };
  assert.equal(haandtering(mod, 'HEAD')(), 'g'); assert.equal(haandtering(mod, 'POST'), null); assert.equal(haandtering({ onRequest: () => 'a' }, 'PUT')(), 'a');
});
test('http → https og www → apex', async () => {
  const a = await haandter(new Request('http://eksempel.dk/x'), env());
  assert.equal(a.status, 301); assert.equal(a.headers.get('location'), 'https://eksempel.dk/x');
  const b = await haandter(new Request('https://www.eksempel.dk/privatliv/?a=1'), env());
  assert.equal(b.status, 301); assert.equal(b.headers.get('location'), 'https://eksempel.dk/privatliv/?a=1');
});
test('html_handling 307 bliver 308', async () => {
  const r = await haandter(req('/privatliv'), env());
  assert.equal(r.status, 308); assert.equal(r.headers.get('location'), '/privatliv/');
});
test('Markdown-tvilling: /privatliv/index.md', async () => {
  const r = await haandter(req('/privatliv/index.md'), env());
  assert.equal(r.status, 200); assert.match(r.headers.get('content-type'), /^text\/markdown/);
  const md = await r.text(); assert.match(md, /# Privatliv/); assert.ok(!md.includes('data-tv-del'));
});
test('fejl: 404 som problem+json med Eksempel ApS-forslag; /api/* altid JSON', async () => {
  const p = await haandter(req('/findes-ikke/', { headers: { accept: 'application/problem+json' } }), env());
  assert.equal(p.status, 404); const j = await p.json();
  assert.equal(j.suggestions[0].url, `${O}/`); assert.ok(!/wi24rd/i.test(JSON.stringify(j)));
  const a = await haandter(req('/api/findes-ikke', { headers: { accept: 'text/html' } }), env());
  assert.equal(a.status, 404); assert.equal((await a.json()).code, 'not_found');
});
test('/api/kant læser kun request.cf; POST er 405', async () => {
  const r = new Request(O + '/api/kant'); Object.defineProperty(r, 'cf', { value: { colo: 'CPH', httpProtocol: 'HTTP/3', tlsVersion: 'TLSv1.3', clientTcpRtt: 12 } });
  const j = await (await haandter(r, env())).json();
  assert.equal(j.data.colo, 'CPH'); assert.equal(j.data.by.da, 'København'); assert.ok(!('ip' in j.data));
  assert.equal((await haandter(req('/api/kant', { method: 'POST' }), env())).status, 405);
});
test('.assetsignore holder repoet ude, men aldrig _headers/_redirects', () => {
  const l = readFileSync(join(rod, '.assetsignore'), 'utf8').split('\n').map(s => s.trim()).filter(s => s && !s.startsWith('#'));
  for (const skal of ['functions/', 'site-worker/', 'build/', '*.md', '*.toml', '*.py', '.git', 'node_modules/']) assert.ok(l.includes(skal), skal);
  assert.ok(!l.some(x => /_headers|_redirects/.test(x)));
});
test('wrangler.toml: navn, domæne, statiske undtagelser og ingen hemmeligheder', () => {
  const t = readFileSync(join(rod, 'site-worker', 'wrangler.toml'), 'utf8');
  assert.match(t, /name = "eksempel-site"/); assert.match(t, /pattern = "eksempel.dk", custom_domain = true/);
  for (const ex of ['/assets/*', '/partials/*', '/robots.txt', '/sitemap.xml', '/llms.txt']) assert.ok(t.includes(`"!${ex}"`), ex);
  assert.ok(!/(api_token|secret)\s*=\s*"[^"<]/i.test(t));
});
test('_headers og headers.js har samme CSP og Permissions-Policy', async () => {
  const { SIKKERHED } = await import('../../functions/_lib/headers.js');
  const h = readFileSync(join(rod, '_headers'), 'utf8');
  assert.equal(h.match(/Content-Security-Policy: (.*)/)[1].trim(), SIKKERHED['Content-Security-Policy']);
  assert.equal(h.match(/Permissions-Policy: (.*)/)[1].trim(), SIKKERHED['Permissions-Policy']);
});
test('ingen inline <script> i siderne (CSP tillader det ikke)', () => {
  for (const f of [...sideFiler(), '404.html']) {
    const html = readFileSync(join(rod, f), 'utf8');
    const inline = [...html.matchAll(/<script(?![^>]*\bsrc=)(?![^>]*application\/ld\+json)[^>]*>/g)];
    assert.equal(inline.length, 0, f);
  }
});

// ── Kontaktformularen (dobbelt opt-in, besked som mail via Resend) ──
function kv() { const m = new Map(); return { m, async get(k) { return m.has(k) ? m.get(k) : null; }, async put(k, v) { m.set(k, v); }, async delete(k) { m.delete(k); } }; }
function kontaktEnv(ekstra = {}) {
  const e = { ASSETS: assets(), MILJOE: 'production', TURNSTILE_SECRET: 's', RESEND_API_KEY: 're_test', BESKED_TIL: 'ejer@example.com', BEKRAEFT: kv(),
    SKRIV_LOFT: { async limit() { return { success: true }; } }, ...ekstra };
  return { e };
}
const post = (body, origin = O) => req('/api/kontakt', { method: 'POST', headers: { 'content-type': 'application/json', origin, 'cf-connecting-ip': '192.0.2.1' }, body: JSON.stringify(body) });
const gyldig = { category: 'bug', name: 'Test', email: 'a@example.com', message: 'Hej\r\nverden', sprog: 'da', web: '', 'cf-turnstile-response': 'tok' };
async function medFetch(fn) {
  const gammel = globalThis.fetch, mails = [];
  globalThis.fetch = async (u, init) => {
    if (String(u).includes('siteverify')) return Response.json({ success: true, hostname: 'eksempel.dk', action: 'kontakt' });
    if (String(u).includes('api.resend.com')) { mails.push(JSON.parse(init.body)); return Response.json({ id: 'x' }); }
    throw new Error('uventet fetch ' + u);
  };
  try { return await fn(mails); } finally { globalThis.fetch = gammel; }
}

test('kontakt GET: kun det offentlige site-key', async () => {
  const r = await haandter(req('/api/kontakt'), { ASSETS: assets(), TURNSTILE_SITEKEY: '0xabc' });
  assert.deepEqual(await r.json(), { ok: true, turnstile: '0xabc' });
});
test('kontakt: fremmed oprindelse 403, honningkrukke lader som om, uden secret i produktion 503', async () => {
  assert.equal((await haandter(post(gyldig, 'https://ond.example'), kontaktEnv().e)).status, 403);
  const { e } = kontaktEnv();
  const h = await haandter(post({ ...gyldig, web: 'spam' }), e); assert.equal(h.status, 200); assert.equal(e.BEKRAEFT.m.size, 0);
  assert.equal((await haandter(post(gyldig), kontaktEnv({ BESKED_TIL: '' }).e)).status, 503, 'uden modtager er formularen lukket');
  assert.equal((await haandter(post(gyldig), kontaktEnv({ TURNSTILE_SECRET: '' }).e)).status, 503);
  assert.equal((await haandter(post(gyldig), kontaktEnv({ SKRIV_LOFT: { async limit() { return { success: false }; } } }).e)).status, 429);
});
test('kontakt: ugyldig mail 400, Turnstile fra andet værtsnavn 403', async () => {
  await medFetch(async () => { assert.equal((await haandter(post({ ...gyldig, email: 'nej' }), kontaktEnv().e)).status, 400); });
  const gammel = globalThis.fetch; globalThis.fetch = async () => Response.json({ success: true, hostname: 'fremmed.example' });
  try { assert.equal((await haandter(post(gyldig), kontaktEnv().e)).status, 403); } finally { globalThis.fetch = gammel; }
});
test('kontakt → bekræftelsesmail → GET viser knap → POST sender beskeden én gang til BESKED_TIL', async () => {
  await medFetch(async mails => {
    const { e } = kontaktEnv(); const ventet = []; const ectx = { waitUntil: p => ventet.push(p) };
    const r = await haandter(post(gyldig), e, ectx);
    assert.equal(r.status, 200); assert.deepEqual(await r.json(), { ok: true, bekraeft: true });
    assert.equal(mails.length, 1, 'kun bekræftelsesmailen før bekræftelse');
    assert.equal(mails.length, 1); assert.deepEqual(mails[0].to, ['a@example.com']); assert.ok(mails[0].subject.includes('Eksempel ApS'));
    const link = /https:\/\/eksempel\.dk\/api\/bekraeft\?t=[A-Za-z0-9_-]{43}/.exec(mails[0].text)[0];
    const g = await haandter(new Request(link), e); assert.equal(g.status, 200); const html = await g.text();
    assert.match(html, /Ja, send beskeden/); assert.match(g.headers.get('content-security-policy'), /default-src 'none'/);
    const t = new URL(link).searchParams.get('t');
    const p = () => haandter(new Request(O + '/api/bekraeft', { method: 'POST', headers: { origin: O }, body: new URLSearchParams({ t }) }), e, ectx);
    const ok = await p(); assert.equal(ok.status, 200); await Promise.all(ventet);
    assert.equal(mails.length, 2, 'beskeden til BESKED_TIL'); assert.deepEqual(mails[1].to, ['ejer@example.com']); assert.equal(mails[1].reply_to, 'a@example.com');
    assert.match(mails[1].subject, /bug/); assert.match(mails[1].text, /Hej\nverden/); assert.match(mails[1].text, /eksempel\.dk/);
    assert.equal((await p()).status, 410, 'linket virker kun én gang');
  });
});
test('kontakt: højst tre bekræftelsesmails pr. adresse i timen', async () => {
  await medFetch(async mails => {
    const { e } = kontaktEnv();
    for (let i = 0; i < 5; i++) assert.equal((await haandter(post(gyldig), e)).status, 200);
    assert.equal(mails.length, 3);
  });
});
test('kontaktformularen findes på forsiden med honningkrukke og Turnstile-plads, uden feedback-Worker', () => {
  const h = readFileSync(join(rod, 'index.html'), 'utf8');
  assert.match(h, /id="contactForm"/); assert.match(h, /id="cfWeb"/); assert.match(h, /data-turnstile/); assert.match(h, /\/assets\/kontakt\.js/);
  assert.ok(!h.includes('wi24rd.com/kontakt'));
  const t = readFileSync(join(rod, 'site-worker', 'wrangler.toml'), 'utf8');
  assert.ok(!/FEEDBACK|wi24rd-feedback/.test(t), 'startudgaven bruger ingen feedback-Worker'); assert.match(t, /name = "SKRIV_LOFT"/); assert.match(t, /binding = "BEKRAEFT"/);
});

test('startudgaven: ingen rester af W24 Labs eller wi24rd.com i sitets filer (ud over krediteringen i footeren)', () => {
  const ud = [];
  const gaa = d => { for (const n of readdirSync(join(rod, d), { withFileTypes: true })) {
    const s = join(d, n.name);
    if (n.isDirectory()) { if (!['.git', 'node_modules', 'fonts', 'img', 'test', '.wrangler'].includes(n.name)) gaa(s); continue; }
    if (!/\.(html|js|css|json|txt|toml|webmanifest)$|^_headers$|^_redirects$/.test(n.name)) continue;
    const t = readFileSync(join(rod, s), 'utf8');
    if (/w24labs|W24 Labs|wi24rd\.com|wi24rd-feedback|asewave|pofflebay/i.test(t.replaceAll(new URL(O).hostname, '').replaceAll(new URL(O).hostname.replaceAll('.', '\\.'), '').replace(/github\.com\/wi24rd-com\/(Wi24rd-Site-Kit|w24labs-free-site-kit)/g, '').replace(/W24Labs Free Site Kit/g, ''))) ud.push(s);
  } };
  gaa('.');
  assert.deepEqual(ud, []);
});

// ── Sprog, sider og SEO (W24Labs Free Site Kit) ──
test('sprog: sider.json, sprog.js, partials og filerne passer sammen', async () => {
  const { ROD_SPROG, SPROG, sprogAf, stiPaa } = await import('../../functions/_lib/sprog.js');
  assert.ok(SPROG.includes(ROD_SPROG));
  const sider = JSON.parse(readFileSync(join(rod, 'assets', 'sider.json'), 'utf8'));
  const filer = new Set(sideFiler().map(f => '/' + f.replace(/\\/g, '/').replace(/index\.html$/, '')));
  const kendte = new Set();
  for (const [noegle, v] of Object.entries(sider)) for (const l of SPROG) {
    assert.ok(v[l], `${noegle} mangler ${l}`); assert.ok(filer.has(v[l]), `${v[l]} findes ikke`); assert.equal(sprogAf(v[l]), l, v[l]); kendte.add(v[l]);
    assert.ok(v.navn[l], `${noegle} mangler navn.${l}`);
  }
  assert.deepEqual([...filer].sort(), [...kendte].sort(), 'hver side står i assets/sider.json');
  for (const l of SPROG) for (const del of ['topbar', 'footer', 'sidenav']) assert.ok(readdirSync(join(rod, 'partials')).includes(`${del}.${l}.html`), `${del}.${l}.html`);
  assert.equal(stiPaa(ROD_SPROG, '/x/'), '/x/');
});
test('sprog: <html lang> følger stien, og sprogskiftet findes kun med to sprog', async () => {
  const { SPROG, sprogAf } = await import('../../functions/_lib/sprog.js');
  for (const f of sideFiler()) {
    const sti = '/' + f.replace(/\\/g, '/').replace(/index\.html$/, '');
    assert.match(readFileSync(join(rod, f), 'utf8'), new RegExp(`<html lang="${sprogAf(sti)}">`), f);
  }
  const top = SPROG.map(l => readFileSync(join(rod, 'partials', `topbar.${l}.html`), 'utf8')).join('');
  assert.equal(top.includes('class="sprogskift"'), SPROG.length > 1);
});
test('fejl: forslagene peger på sider, der findes', async () => {
  const { FORSLAG } = await import('../../functions/_lib/fejl.js');
  const { SPROG, stiPaa } = await import('../../functions/_lib/sprog.js');
  const filer = new Set(sideFiler().map(f => '/' + f.replace(/\\/g, '/').replace(/index\.html$/, '')));
  for (const l of SPROG) for (const [, p] of FORSLAG[l]) assert.ok(filer.has(stiPaa(l, p).split('#')[0]), stiPaa(l, p));
});
test('SEO: hver side har titel, beskrivelse, canonical, og:/twitter:-felter, gensidige hreflang og læsbar JSON-LD', () => {
  const canon = {};
  const sider = sideFiler().map(f => [f, readFileSync(join(rod, f), 'utf8')]);
  for (const [f, h] of sider) canon[(h.match(/<link rel="canonical" href="([^"]+)"/) || [])[1]] = h;
  for (const [f, h] of sider) {
    const c = (h.match(/<link rel="canonical" href="([^"]+)"/) || [])[1];
    assert.ok(c && c.startsWith(O + '/'), `${f}: canonical`);
    assert.equal(c, O + '/' + f.replace(/\\/g, '/').replace(/index\.html$/, ''), `${f}: canonical = sidens egen adresse`);
    for (const m of ['<title>', 'name="description"', 'property="og:title"', 'property="og:description"', `property="og:url" content="${c}"`, 'property="og:image"', 'name="twitter:card"', 'name="twitter:title"', 'data-auto>'])
      assert.ok(h.includes(m), `${f}: ${m}`);
    assert.equal((h.match(/<h1[\s>]/g) || []).length, 1, `${f}: én <h1>`);
    for (const [, l, href] of h.matchAll(/hreflang="(da|en)" href="([^"]+)"/g)) { assert.ok(canon[href], `${f}: hreflang ${l} → ${href}`); assert.ok(canon[href].includes(`href="${c}"`), `${href} peger ikke tilbage til ${c}`); }
    for (const [, j] of h.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)) JSON.parse(j);
  }
});
test('Web Analytics: beaconen må indlæses (CSP), og side-middlewaren indsætter den kun med et gyldigt token', () => {
  const h = readFileSync(join(rod, '_headers'), 'utf8');
  assert.match(readFileSync(join(rod, 'functions', '_lib', 'side.js'), 'utf8'), /\^\[a-f0-9\]\{32\}\$/);
  assert.match(h, /script-src[^\n]*https:\/\/static\.cloudflareinsights\.com/); assert.match(h, /connect-src[^\n]*https:\/\/cloudflareinsights\.com/);
});
