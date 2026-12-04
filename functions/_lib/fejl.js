// Fejlsvar: fejl svarer i klart sprog til mennesker og struktureret til maskiner.
// Samme forhandling som Cloudflares egne fejlsider: Accept: application/problem+json → RFC 9457, application/json → JSON,
// text/markdown → Markdown med frontmatter, alt andet → HTML (404.html gennem middlewaren). /api/* svarer altid JSON.
import { naegl } from './markdown.js';
import { sprogAf, stiPaa } from './sprog.js';

const ORIGIN = 'https://eksempel.dk';
export const FEJL = {
  404: { code: 'not_found', retryable: false,
    da: { titel: 'Siden findes ikke', tekst: 'Der er ingen side på denne adresse. Den kan være flyttet, eller adressen er skrevet forkert.', goer: 'Gå til en af siderne herunder, eller start på forsiden.' },
    en: { titel: 'Page not found', tekst: 'There is no page at this address. It may have moved, or the address may be misspelt.', goer: 'Go to one of the pages below, or start from the front page.' } },
  503: { code: 'unavailable', retryable: true, retryAfter: 30,
    da: { titel: 'Midlertidigt utilgængelig', tekst: 'En del af maskineriet bag sitet svarede ikke.', goer: 'Prøv igen om lidt. Siderne selv er statiske og virker stadig.' },
    en: { titel: 'Temporarily unavailable', tekst: 'Part of the machinery behind the site did not answer.', goer: 'Try again in a moment. The pages themselves are static and still work.' } },
  500: { code: 'internal', retryable: true, retryAfter: 30,
    da: { titel: 'Noget gik galt', tekst: 'Der opstod en fejl i sitets egen kode. Den er registreret.', goer: 'Prøv igen om lidt.' },
    en: { titel: 'Something went wrong', tekst: 'An error occurred in the site’s own code. It has been logged.', goer: 'Try again in a moment.' } },
};
// Forslag i fejlsvar: sitets egne sider (stier i sprogets egen rod; stiPaa sætter /en/ foran, når det er nødvendigt).
export const FORSLAG = {
  da: [['Forside', '/'], ['Ydelser', '/ydelser/'], ['Priser', '/priser/'], ['Kontakt', '/#kontakt'], ['Privatliv', '/privatliv/']],
  en: [['Home', '/'], ['Services', '/services/'], ['Prices', '/prices/'], ['Contact', '/#contact'], ['Privacy', '/privacy/']],
};

/** 'html' | 'markdown' | 'json' | 'problem' ud fra Accept (og /api/* → aldrig html). */
export function fejlFormat(request, sti) {
  const t = naegl(request.headers.get('accept'), ['text/html', 'text/markdown', 'application/problem+json', 'application/json']);
  const api = sti.startsWith('/api/');
  if (t === 'application/problem+json') return 'problem';
  if (t === 'application/json' || (api && t === 'text/html')) return 'json';
  if (t === 'text/markdown') return 'markdown';
  return 'html';
}

export function fejlData(status, sti, lang, extra = {}) {
  const f = FEJL[status] || FEJL[status >= 500 ? 500 : 404];
  const t = f[lang];
  return {
    type: 'about:blank', title: t.titel, status, detail: t.tekst, instance: sti.slice(0, 200),
    code: f.code, retryable: f.retryable, ...(f.retryAfter ? { retry_after: f.retryAfter } : {}), lang,
    what_to_do: t.goer, suggestions: FORSLAG[lang].map(([title, p]) => ({ title, url: ORIGIN + stiPaa(lang, p) })), ...extra,
  };
}

/** Struktureret fejlsvar, eller null når formatet er html (så middlewaren selv tegner 404-siden). */
export function struktureretFejl(request, status, extra = {}) {
  const url = new URL(request.url);
  const lang = sprogAf(url.pathname);
  const fmt = fejlFormat(request, url.pathname);
  const d = fejlData(status, url.pathname, lang, extra);
  const h = { 'cache-control': 'no-store', vary: 'Accept', 'x-content-type-options': 'nosniff' };
  if (d.retry_after) h['retry-after'] = String(d.retry_after);
  if (fmt === 'problem') return new Response(JSON.stringify(d), { status, headers: { ...h, 'content-type': 'application/problem+json; charset=utf-8' } });
  if (fmt === 'json') {
    // Sitets egen fejlkontrakt ({ok:false, code, message, retryAfter?}) plus problem-felterne.
    const j = { ok: false, code: d.code, message: d.detail, ...(d.retry_after ? { retryAfter: d.retry_after } : {}), ...d };
    return new Response(JSON.stringify(j), { status, headers: { ...h, 'content-type': 'application/json; charset=utf-8' } });
  }
  if (fmt === 'markdown') {
    const fm = ['---', `http_status: ${status}`, `error_code: ${d.code}`, `error_category: ${status >= 500 ? 'site' : 'request'}`, `retryable: ${d.retryable}`];
    if (d.retry_after) fm.push(`retry_after: ${d.retry_after}`);
    fm.push(`instance: ${JSON.stringify(d.instance)}`, `lang: ${lang}`, `timestamp: ${new Date().toISOString()}`, '---', '');
    const hv = lang === 'en' ? ['What happened', 'What you can do'] : ['Hvad skete der', 'Hvad du kan gøre'];
    const md = fm.join('\n') + `\n# ${d.title}\n\n## ${hv[0]}\n\n${d.detail}\n\n## ${hv[1]}\n\n${d.what_to_do}\n\n` + d.suggestions.map(s => `- [${s.title}](${s.url})`).join('\n') + '\n';
    return new Response(md, { status, headers: { ...h, 'content-type': 'text/markdown; charset=utf-8', 'x-markdown-tokens': String(Math.ceil(md.length / 4)) } });
  }
  return null;
}

/** Nødside, når selv 404.html ikke kan hentes (fx et nedbrud i asset-laget). Ingen eksterne filer. */
export function noedside(status, lang) {
  const d = fejlData(status, '/', lang);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  return `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${esc(d.title)} · Eksempel ApS</title><meta name="robots" content="noindex"><style>body{margin:0;min-height:100vh;display:grid;place-content:center;text-align:center;background:#050706;color:#eef5f1;font:1.1rem/1.6 system-ui,sans-serif;padding:2rem}h1{color:#3ee8b5;font-size:2.6rem;margin:.2em 0}a{color:#8ff5d4}</style></head><body><main><p>${status}</p><h1>${esc(d.title)}</h1><p>${esc(d.detail)}</p><p>${esc(d.what_to_do)}</p><p>${d.suggestions.map(s => `<a href="${esc(s.url)}">${esc(s.title)}</a>`).join(' · ')}</p></main></body></html>`;
}
