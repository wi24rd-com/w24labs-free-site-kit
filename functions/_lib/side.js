// Fælles side-middleware for eksempel.dk (fra Wi24rd Site Kit): topbar/sidenav/footer via HTMLRewriter, brødkrummer, Markdown til agenter,
// strukturerede fejl og tælleværkets sidevisninger. Kører i site-Workeren (site-worker/index.js) omkring alt.
// Hver side har pladsholdere som <div data-tv-del="topbar"></div>; HTMLRewriter erstatter dem undervejs i streamen med
// /partials/<navn>.<sprog>.html, så navigationen findes ét sted. Sprogskifte-links udfyldes fra sidens egne
// <link rel="alternate" hreflang>, og den aktuelle side markeres med aria-current ud fra <body data-side>.
// /assets/* m.fl. går uden om (run_worker_first i site-worker/wrangler.toml).
import { SIKKERHED } from './headers.js';
import { naegl, htmlTilMarkdown } from './markdown.js';
import { struktureretFejl, noedside } from './fejl.js';
import { tael } from './tael.js';
import { sprogAf, stiPaa } from './sprog.js';

const ORIGIN = 'https://eksempel.dk';
const DELE = ['topbar', 'sidenav', 'footer'];
const cache = new Map(); // pr. isolat; et nyt deploy giver nye isolater

// Brødkrummer: ud fra sidekortet i assets/sider.json ({ nøgle: { da, en, navn: { da, en } } }). Kun på undersider under en
// hovedside (fx /maskinrummet/kortet/), så man altid kan gå ét eller to trin tilbage.
async function hentSider(env, origin) {
  if (cache.has('sider')) return cache.get('sider');
  let k = null;
  try { const r = await env.ASSETS.fetch(new URL('/assets/sider.json', origin)); if (r.ok) k = await r.json(); } catch {}
  if (k) cache.set('sider', k);
  return k;
}
const escH = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export function kaede(sider, sti, lang, min = 2) {
  const liste = Object.values(sider || {}).filter(v => v && v[lang] && v.navn);
  const her = liste.find(v => v[lang] === sti);
  if (!her) return [];
  const forfaedre = liste.filter(v => v[lang] !== sti && sti.startsWith(v[lang])).sort((a, b) => a[lang].length - b[lang].length);
  return forfaedre.length >= min ? [...forfaedre, her].map(v => ({ sti: v[lang], navn: v.navn[lang] })) : [];
}
function kruemmeHtml(k, lang) {
  const li = k.map((x, i) => i === k.length - 1 ? `<li aria-current="page">${escH(x.navn)}</li>` : `<li><a href="${escH(x.sti)}">${escH(x.navn)}</a></li>`).join('');
  return `<nav class="brodkrummer" aria-label="${lang === 'en' ? 'Breadcrumbs' : 'Brødkrummer'}"><ol>${li}</ol></nav>`;
}
function kruemmeLd(k, origin) {
  const ld = { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: k.map((x, i) => ({ '@type': 'ListItem', position: i + 1, name: x.navn, item: origin + x.sti })) };
  return `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>`;
}

async function hentDel(env, origin, navn, lang) {
  const key = navn + '.' + lang;
  if (cache.has(key)) return cache.get(key);
  let r = await env.ASSETS.fetch(new URL(`/partials/${key}`, origin));
  if (r.status >= 300 && r.status < 400 && r.headers.get('location')) r = await env.ASSETS.fetch(new URL(r.headers.get('location'), origin));
  const txt = r.ok ? (await r.text()).replace(/^<!--.*?-->\s*/s, '') : '';
  if (txt) cache.set(key, txt);
  return txt;
}

// Sidenøgle til tælleværket: afkortet sti, så tilfældige stier ikke bliver til lange rækker (404'er tælles samlet).
const sideNoegle = sti => sti.slice(0, 64);
const coloAf = request => (request.cf && /^[A-Z]{3}$/.test(request.cf.colo || '') ? request.cf.colo : '');
const mdHeaders = (h, tokens) => { h.set('content-type', 'text/markdown; charset=utf-8'); h.set('x-markdown-tokens', String(tokens)); h.set('vary', 'Accept'); h.delete('content-length'); h.delete('content-encoding'); h.delete('etag'); return h; };

/** /<sti>/index.md → sidens HTML hentet fra de statiske filer og konverteret. Admin er udelukket. */
async function mdFil(ctx, url) {
  const { request, env } = ctx;
  const sti = url.pathname.slice(0, -'index.md'.length) || '/';
  if (sti.startsWith('/admin') || sti.startsWith('/api/') || sti.startsWith('/partials/')) return struktureretFejl(new Request(request.url, { headers: { accept: 'text/markdown' } }), 404);
  const r = await env.ASSETS.fetch(new Request(new URL(sti, url.origin), { headers: { accept: 'text/html' } }));
  if (!r.ok || !(r.headers.get('content-type') || '').includes('text/html')) return struktureretFejl(new Request(request.url, { headers: { accept: 'text/markdown' } }), 404);
  const { markdown, tokens, meta } = htmlTilMarkdown(await r.text(), url.origin + sti);
  tael(env, 'md', sideNoegle(sti), { lang: sprogAf(sti), colo: coloAf(request) });
  const h = mdHeaders(new Headers(SIKKERHED), tokens);
  h.set('cache-control', 'public, max-age=300'); h.set('link', `<${meta.url || url.origin + sti}>; rel="canonical"`);
  return new Response(request.method === 'HEAD' ? null : markdown, { status: 200, headers: h });
}

/** /llms-full.txt → alle offentlige sider (fra sitemap.xml) som én Markdown-fil, til agenter der hellere henter alt på én gang.
 *  Cachet på Edge i en time; admin og maskinrummets live-sider er med som tekst, men intet personligt. */
async function llmsFuld(ctx, url) {
  const { request, env } = ctx;
  const cache = caches.default, noegle = new Request(url.origin + '/llms-full.txt');
  const hit = await cache.match(noegle);
  if (hit) return request.method === 'HEAD' ? new Response(null, hit) : hit;
  const sm = await env.ASSETS.fetch(new Request(url.origin + '/sitemap.xml'));
  if (!sm.ok) return struktureretFejl(new Request(request.url, { headers: { accept: 'text/markdown' } }), 404);
  const stier = [...(await sm.text()).matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/g)].map(m => { try { return new URL(m[1]).pathname; } catch { return null; } })
    .filter(p => p && p.endsWith('/') && !p.startsWith('/admin') && !p.startsWith('/partials/'));
  const dele = [];
  let tokens = 0;
  for (const sti of stier.slice(0, 120)) {
    try {
      const r = await env.ASSETS.fetch(new Request(url.origin + sti, { headers: { accept: 'text/html' } }));
      if (!r.ok || !(r.headers.get('content-type') || '').includes('text/html')) continue;
      const md = htmlTilMarkdown(await r.text(), url.origin + sti);
      tokens += md.tokens || 0;
      dele.push(md.markdown.replace(/^---[\s\S]*?---\s*/, '').trim() + `\n\n<!-- ${url.origin + sti} · markdown: ${url.origin + sti}index.md -->`);
    } catch { /* en side, der ikke kan konverteres, springes over */ }
  }
  const hoved = `# Eksempel ApS – alle sider som Markdown\n\nSamlet ${new Date().toISOString().slice(0, 16)}Z fra ${dele.length} sider. Oversigt: ${url.origin}/llms.txt · Hver side kan også hentes alene: tilføj index.md til adressen.\n\n---\n\n`;
  const h = mdHeaders(new Headers(SIKKERHED), tokens);
  h.set('cache-control', 'public, max-age=3600'); h.set('link', `<${url.origin}/llms.txt>; rel="alternate"; type="text/plain"`);
  const res = new Response(hoved + dele.join('\n\n---\n\n'), { status: 200, headers: h });
  if (typeof ctx.waitUntil === 'function') ctx.waitUntil(cache.put(noegle, res.clone())); else await cache.put(noegle, res.clone());
  return request.method === 'HEAD' ? new Response(null, res) : res;
}

/** ctx = { request, env, next } – site-Workerens egen kontekst (site-worker/index.js). */
export async function sideMiddleware(ctx) {
  const { request, env } = ctx;
  const url0 = new URL(request.url);
  // mta-sts.<domæne> findes kun for policyfilen (RFC 8461); alt andet på det værtsnavn sendes til hoveddomænet.
  // Står først, så ingen anden håndtering (fx /llms-full.txt) svarer på det værtsnavn.
  if (url0.hostname.startsWith('mta-sts.') && url0.pathname !== '/.well-known/mta-sts.txt')
    return Response.redirect('https://' + url0.hostname.slice('mta-sts.'.length) + url0.pathname + url0.search, 301);
  if ((request.method === 'GET' || request.method === 'HEAD') && url0.pathname === '/llms-full.txt' && env.ASSETS) return llmsFuld(ctx, url0);
  if ((request.method === 'GET' || request.method === 'HEAD') && url0.pathname.endsWith('/index.md') && env.ASSETS) return mdFil(ctx, url0);
  let res;
  try { res = await ctx.next(); }
  catch (e) { // noget under middlewaren faldt: aldrig en tom 500, altid et ordentligt fejlsvar
    return struktureretFejl(request, 503) || new Response(noedside(503, sprogAf(url0.pathname)), { status: 503, headers: { ...SIKKERHED, 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'retry-after': '30', vary: 'Accept' } });
  }
  const type = res.headers.get('content-type') || '';
  if (request.method !== 'GET' || !type.includes('text/html')) return res;

  // Fejl (404 fra de statiske filer, 5xx): struktureret svar til maskiner; HTML-404'en tegnes videre herunder.
  if (res.status === 404 || res.status >= 500) {
    const s = struktureretFejl(request, res.status >= 500 ? 503 : 404);
    if (s) { tael(env, 'fejl', String(res.status), { lang: sprogAf(url0.pathname), colo: coloAf(request), detalje: 'struktureret' }); return s; }
  }

  // /api/* tegner selv sine sider (fx /api/bekraeft med egen CSP): ingen partials, ingen Markdown-tvilling, ingen optælling af tokens.
  if (url0.pathname.startsWith('/api/')) if (res.status !== 404 && res.status < 500) return res;
  const headers = new Headers(res.headers);
  for (const [k, v] of Object.entries(SIKKERHED)) if (!headers.has(k)) headers.set(k, v);
  if (!headers.has('Cache-Control')) headers.set('Cache-Control', 'public, max-age=0, must-revalidate');
  headers.set('Vary', 'Accept'); // samme URL giver HTML eller Markdown efter Accept
  const fejlside = res.status === 404;
  if (!res.body || (res.status !== 200 && !fejlside)) return new Response(res.body, { status: res.status, statusText: res.statusText, headers });

  // Markdown til agenter: kun når klienten udtrykkeligt foretrækker det (browsere sender aldrig text/markdown).
  if (!fejlside && naegl(request.headers.get('accept')) === 'text/markdown') {
    const { markdown, tokens } = htmlTilMarkdown(await res.text(), url0.origin + url0.pathname);
    tael(env, 'md', sideNoegle(url0.pathname), { lang: sprogAf(url0.pathname), colo: coloAf(request) });
    return new Response(markdown, { status: 200, headers: mdHeaders(headers, tokens) });
  }
  if (!request.headers.has('x-site-hent')) tael(env, fejlside ? 'fejl' : 'side', fejlside ? '404' : sideNoegle(url0.pathname), { lang: sprogAf(url0.pathname), colo: coloAf(request), detalje: fejlside ? 'html' : '' });
  const harMd = !fejlside && url0.pathname.endsWith('/') && !url0.pathname.startsWith('/admin'); // statiske sider har en /index.md-tvilling
  if (harMd) headers.append('Link', `<${url0.pathname}index.md>; rel="alternate"; type="text/markdown"`);

  const url = new URL(request.url);
  const lang = sprogAf(url.pathname);
  const [dele, sider] = await Promise.all([
    Promise.all(DELE.map(async n => [n, await hentDel(env, url.origin, n, lang)])).then(Object.fromEntries),
    hentSider(env, url.origin),
  ]);
  const krummer = sider ? kaede(sider, url.pathname, lang) : [];
  // Til søgemaskiner: BreadcrumbList allerede fra første niveau (Forside › Software), også hvor siden ikke viser krummen
  const krummerLd = sider ? kaede(sider, url.pathname, lang, 1) : [];
  const alt = { da: stiPaa('da', '/'), en: stiPaa('en', '/') };
  let side = '', harKrummer = false;

  const rw = new HTMLRewriter()
    .on('link[rel="alternate"][hreflang]', { element(el) { const h = el.getAttribute('hreflang'), href = el.getAttribute('href'); if ((h === 'da' || h === 'en') && href) { try { alt[h] = new URL(href).pathname; } catch {} } } })
    .on('body', { element(el) {
      side = el.getAttribute('data-side') || '';
      // Web Analytics: beaconen indsættes kun, når WEB_ANALYTICS_TOKEN er sat (produktion – ikke previews). Tokenet er offentligt.
      if (!fejlside && /^[a-f0-9]{32}$/.test(String(env.WEB_ANALYTICS_TOKEN || ''))) el.append(`<script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='{"token":"${env.WEB_ANALYTICS_TOKEN}"}'></script>`, { html: true });
    } })
    .on('head', { element(el) {
      if (krummerLd.length) el.append(kruemmeLd(krummerLd, ORIGIN), { html: true });
      if (harMd) el.append(`<link rel="alternate" type="text/markdown" href="${escH(url.pathname)}index.md">`, { html: true });
    } })
    // 404-siden findes én gang med begge sprog; den forkerte halvdel fjernes her.
    .on('[data-fejl-sprog]', { element(el) { if (el.getAttribute('data-fejl-sprog') !== lang) el.remove(); } })
    .on('html', { element(el) { if (fejlside) el.setAttribute('lang', lang); } })
    .on('title', { element(el) { if (fejlside) el.setInnerContent((lang === 'en' ? 'Page not found' : 'Siden findes ikke') + ' · Eksempel ApS'); } })
    // Sider, skabelonen selv har givet en krumme (nav.r12s-krumme før <main>), får ikke en til.
    .on('.r12s-krumme', { element() { harKrummer = true; } })
    .on('.side-hoved-tekst', { element(el) { if (krummer.length && !harKrummer) el.prepend(kruemmeHtml(krummer, lang), { html: true }); } })
    .on('[data-tv-del]', {
      element(el) {
        const navn = el.getAttribute('data-tv-del');
        let html = dele[navn];
        if (!html) return; // pladsholderen bliver stående tom; siden virker stadig
        html = html.replaceAll('{{alt-da}}', alt.da).replaceAll('{{alt-en}}', alt.en);
        if (side && html.includes(`data-side="${side}"`)) html = html.replace(`data-side="${side}"`, `data-side="${side}" aria-current="page"`);
        else if (!fejlside && (navn === 'sidenav' || navn === 'topbar')) { const far = url.pathname.replace(/[^/]+\/$/, ''); html = html.replace(`href="${far}"`, `href="${far}" aria-current="true"`); } // underside uden eget menupunkt: marker forælderen (også i mobilmenuen i topbaren)
        el.replace(html, { html: true });
      },
    });
  headers.delete('content-length');
  headers.set('x-site-dele', DELE.filter(n => dele[n]).concat(krummer.length ? ['krummer'] : []).join(','));
  return rw.transform(new Response(res.body, { status: res.status, statusText: res.statusText, headers }));
}
