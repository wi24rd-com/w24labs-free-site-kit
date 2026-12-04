// Site-Workeren `eksempel-site`: eksempel.dk som én Worker med Static Assets – bygget på Wi24rd Site Kit (startudgaven).
// Router uden afhængigheder:
//   – side-middlewaren (functions/_lib/side.js) omkring alt: partials, brødkrummer, Markdown til agenter, strukturerede fejl, tælleværket,
//   – /api/kant (hvor svarede kanten fra) og /api/segl (DNSSEC, CAA, SPF, DMARC m.fl. slået op live),
//   – /api/kontakt + /api/bekraeft: kontaktformularen med dobbelt opt-in; beskeden sendes som mail via Resend (functions/_lib/vaern.js, bekraeft.js).
// Hvad der ikke matcher en håndtering, hentes fra de statiske filer via env.ASSETS (html_handling + 404.html).
// Kun stier i run_worker_first (site-worker/wrangler.toml) når hertil; /assets/* m.fl. serveres direkte og gratis.
// Startudgaven har ikke admin bag Access, maskin-Workeren (Maskinrummet), tilmelding, sponsor eller besøgstæller.
import { sideMiddleware } from '../functions/_lib/side.js';
import * as kant from '../functions/api/kant.js';
import * as segl from '../functions/api/segl.js';
import * as kontakt from '../functions/api/kontakt.js';
import * as bekraeft from '../functions/api/bekraeft.js';

const API = { '/api/kant': kant, '/api/segl': segl, '/api/kontakt': kontakt, '/api/bekraeft': bekraeft };

/** onRequestGet/Post/… før onRequest; HEAD bruger GET-håndteringen. Ingen håndtering → null (videre til filerne). */
export function haandtering(mod, method) {
  const m = method === 'HEAD' ? 'Get' : method.charAt(0) + method.slice(1).toLowerCase();
  return mod['onRequest' + m] || mod.onRequest || null;
}

/** Finder modul + params for en sti, eller null. Afsluttende skråstreg accepteres. */
export function find(sti) {
  const s = sti.length > 1 ? sti.replace(/\/$/, '') : sti;
  if (API[s]) return { mod: API[s], params: {} };
  return null;
}

/** Statiske filer. html_handling svarer med 307; kanoniske omdirigeringer (/privatliv → /privatliv/) sendes som 308. */
async function filer(env, request) {
  const r = await env.ASSETS.fetch(request);
  if (r.status === 307 && r.headers.has('location')) return new Response(null, { status: 308, headers: r.headers });
  const html = r.headers.get('content-type') === 'text/html';
  if (!html && r.status !== 404) return r;
  const x = new Response(r.body, r);
  if (html) x.headers.set('content-type', 'text/html; charset=utf-8');
  if (r.status === 404) x.headers.set('cache-control', 'no-store');
  return x;
}

export async function haandter(request, env, ectx = {}) {
  const url = new URL(request.url);
  // http:// → https:// også i Workeren (kun på vores egne navne, så wrangler dev på http://localhost stadig virker).
  if (url.protocol === 'http:' && /(^|\.)eksempel\.dk$/.test(url.hostname)) {
    url.protocol = 'https:';
    return new Response(null, { status: 301, headers: { Location: url.toString(), 'cache-control': 'public, max-age=3600' } });
  }
  // www.eksempel.dk → eksempel.dk (virker, når www også er routet til Workeren; ellers en Redirect Rule i dashboardet).
  if (url.hostname === 'www.eksempel.dk') {
    url.hostname = 'eksempel.dk';
    return new Response(null, { status: 301, headers: { Location: url.toString(), 'cache-control': 'public, max-age=86400' } });
  }
  const data = {};
  const waitUntil = p => (typeof ectx.waitUntil === 'function' ? ectx.waitUntil(p) : undefined);
  const hit = find(url.pathname);
  const indre = async () => {
    const h = hit && haandtering(hit.mod, request.method);
    if (h) return h({ request, env, params: hit.params, data, waitUntil, next: () => filer(env, request) });
    return filer(env, request);
  };
  return sideMiddleware({ request, env, data, waitUntil, next: indre });
}

export default {
  fetch: (request, env, ectx) => haandter(request, env, ectx),
};
