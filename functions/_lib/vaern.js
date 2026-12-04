// Fælles værn for kontaktformularen (/api/kontakt) (Wi24rd Site Kit): oprindelse, størrelse, honningkrukke,
// rate limiting og Turnstile. Turnstile slår til af sig selv, når TURNSTILE_SITEKEY (var) og TURNSTILE_SECRET (secret) er sat.
// I produktion (MILJOE = "production") fejler værnet lukket: mangler TURNSTILE_SECRET, eller svigter rate limit-bindingen,
// afvises formularen hellere end at blive sendt uden værn. Intet her logger eller gemmer IP-adresser.
import { ipNoegle } from './ip.js';
export const json = (d, s = 200) => new Response(JSON.stringify(d), { status: s, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
export const fejl = (code, message, s) => json({ ok: false, code, message }, s);

export const TILLADT = ['https://eksempel.dk', 'https://www.eksempel.dk'];
const lokal = o => /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(o) || /\.workers\.dev$/.test(new URL(o).hostname);
const produktion = env => (env.MILJOE || 'production') === 'production';
// Værtsnavne, en Turnstile-token må være udstedt på (siteverify svarer med hostname). Uden for produktion også localhost/workers.dev.
export const TURNSTILE_VAERTER = ['eksempel.dk', 'www.eksempel.dk'];
const lokalVaert = h => /^(localhost|127\.0\.0\.1)$/.test(h) || /\.workers\.dev$/.test(h);

/** Er Origin tilladt? Tom Origin er tilladt her (kaldet afgøres af Sec-Fetch-Site hos den, der spørger). */
export function oprindelseOk(origin, env) {
  if (!origin || TILLADT.includes(origin)) return true;
  if (env.MILJOE === 'production') return false;
  try { return lokal(origin); } catch { return false; }
}

/** Konfiguration til siden (GET): kun det offentlige Turnstile-site-key – eller null. */
export const konfig = env => json({ ok: true, turnstile: typeof env.TURNSTILE_SITEKEY === 'string' && env.TURNSTILE_SITEKEY && !env.TURNSTILE_SITEKEY.startsWith('<') ? env.TURNSTILE_SITEKEY : null });

/** Læser og tjekker en formular-POST. Returnerer { data } eller { svar } (en færdig fejl). */
export async function modtag(request, env, { maks = 8000, noegle = 'formular' } = {}) {
  const origin = request.headers.get('origin') || '';
  if (!oprindelseOk(origin, env)) return { svar: fejl('origin', 'Forkert oprindelse.', 403) };
  if (!(request.headers.get('content-type') || '').includes('application/json')) return { svar: fejl('type', 'Forventede JSON.', 415) };
  const raa = await request.text();
  if (raa.length > maks) return { svar: fejl('stoerrelse', 'For stor besked.', 413) };
  let data; try { data = JSON.parse(raa); } catch { return { svar: fejl('json', 'Ugyldig JSON.', 400) }; }
  if (!data || typeof data !== 'object') return { svar: fejl('json', 'Ugyldig JSON.', 400) };
  // Honningkrukke: feltet er skjult for mennesker. Udfyldt → lad som om alt gik godt, men gør intet.
  if (typeof data.web === 'string' && data.web.trim()) return { svar: json({ ok: true }) };
  if (env.SKRIV_LOFT && typeof env.SKRIV_LOFT.limit === 'function') {
    // Nøglen er IPv4-adressen eller IPv6-/64-præfikset (ip.js). Kaster bindingen, fejler vi lukket (429), ikke åbent.
    const ip = ipNoegle(request.headers.get('cf-connecting-ip'));
    let success = false;
    try { ({ success } = await env.SKRIV_LOFT.limit({ key: noegle + ':' + ip })); } catch { success = false; }
    if (!success) return { svar: fejl('for_mange', 'For mange forsøg. Prøv igen om lidt.', 429) };
  }
  // Uden secret i produktion er formularen lukket: en slettet eller glemt secret må ikke stille fjerne botværnet.
  if (!env.TURNSTILE_SECRET && produktion(env)) return { svar: fejl('turnstile', 'Formularen er midlertidigt lukket.', 503) };
  if (env.TURNSTILE_SECRET) {
    const token = typeof data['cf-turnstile-response'] === 'string' ? data['cf-turnstile-response'] : '';
    if (!token) return { svar: fejl('turnstile', 'Bekræft, at du er et menneske.', 400) };
    const form = new FormData(); form.append('secret', env.TURNSTILE_SECRET); form.append('response', token);
    const ip = request.headers.get('cf-connecting-ip'); if (ip) form.append('remoteip', ip);
    try {
      const r = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body: form });
      const v = await r.json();
      // Årsagen logges (fejlkoder, værtsnavn, action – aldrig token eller secret), så en fejl kan findes i Workers-loggen.
      const afvis = grund => { console.warn('turnstile afvist', grund); return { svar: fejl('turnstile', 'Turnstile-tjekket fejlede. Prøv igen.', 403) }; };
      if (!v.success) return afvis({ fejlkoder: v['error-codes'] || [] });
      const vaert = String(v.hostname || '').toLowerCase();
      if (!(TURNSTILE_VAERTER.includes(vaert) || (!produktion(env) && lokalVaert(vaert)))) return afvis({ vaert });
      if (v.action && v.action !== noegle) return afvis({ action: v.action });
    } catch { return { svar: fejl('turnstile', 'Turnstile kunne ikke tjekkes lige nu.', 503) }; }
  }
  return { data };
}
export const gyldigMail = s => typeof s === 'string' && s.length <= 200 && /^[^\s@<>()",;:]+@[^\s@<>()",;:]+\.[a-z]{2,}$/i.test(s);
