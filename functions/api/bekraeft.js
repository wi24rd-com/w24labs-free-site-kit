// /api/bekraeft?t=<token>: siden fra bekræftelsesmailen. GET viser kun en knap; POST (knappen) sender beskeden videre.
// Tokenet står i URL'en, så siden sender kun referrer til sitet selv (same-origin), indlæses ikke af søgemaskiner og kører ingen scripts.
// (Med no-referrer sender Chrome »Origin: null« på formularens POST – derfor same-origin, og »null« godtages også: tokenet er nøglen.)
import { gyldigtToken, postNoegle, udfoer } from '../_lib/bekraeft.js';
import { oprindelseOk } from '../_lib/vaern.js';

const T = {
  da: { titel: 'Bekræft', h: 'Send din besked?', p: 'Tryk på knappen, så bliver beskeden sendt videre. Først da læser vi den.', k: 'Ja, send beskeden',
    okH: 'Bekræftet', ok: 'Tak – beskeden er sendt. Den bliver læst af et menneske og besvaret på din e-mail.',
    vaekH: 'Linket virker ikke længere', vaekP: 'Det er enten brugt eller ældre end 24 timer. Ubekræftede beskeder slettes automatisk. Du er velkommen til at skrive igen.',
    fejlH: 'Det lykkedes ikke lige nu', fejlP: 'Prøv linket igen om lidt – det virker stadig en time endnu.', tilbage: 'Til forsiden', uddrag: 'Din besked begynder sådan:' },
  en: { titel: 'Confirm', h: 'Send your message?', p: 'Press the button and the message is passed on. Only then do we read it.', k: 'Yes, send the message',
    okH: 'Confirmed', ok: 'Thank you – your message has been sent. A human will read it and reply to your email.',
    vaekH: 'This link no longer works', vaekP: 'It has either been used or is older than 24 hours. Unconfirmed messages are deleted automatically. You are welcome to write again.',
    fejlH: 'That did not work right now', fejlP: 'Please try the link again shortly – it still works for another hour.', tilbage: 'Back to the front page', uddrag: 'Your message starts like this:' },
};
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function side(url, sprog, h, indhold, status = 200) {
  const t = T[sprog] || T.da;
  const html = `<!doctype html><html lang="${sprog}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><meta name="referrer" content="same-origin"><title>${esc(t.titel)} · Eksempel ApS</title>
<style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#070a09;color:#eef5f1;font:17px/1.6 system-ui,-apple-system,"Segoe UI",sans-serif}main{max-width:34rem;margin:2rem;padding:2rem 2.25rem;background:#0d1210;border:1px solid #26322d;border-radius:18px;box-shadow:0 0 0 1px rgba(62,232,181,.08),0 30px 60px -30px rgba(62,232,181,.25)}h1{margin:0 0 .75rem;font-size:1.5rem;color:#fff}p{margin:0 0 1.1rem}blockquote{margin:0 0 1.25rem;padding:.75rem 1rem;border-left:3px solid #3ee8b5;background:#0a0e0c;white-space:pre-wrap;word-break:break-word}button{font:inherit;font-weight:650;padding:.8rem 1.4rem;border:0;border-radius:12px;background:#3ee8b5;color:#070a09;cursor:pointer}button:focus-visible,a:focus-visible{outline:2px solid #3ee8b5;outline-offset:3px}a{color:#3ee8b5}</style></head>
<body><main><h1>${esc(h)}</h1>${indhold}<p><a href="/">${esc(t.tilbage)}</a></p></main></body></html>`;
  return new Response(html, { status, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'referrer-policy': 'same-origin', 'x-robots-tag': 'noindex, nofollow',
    'x-content-type-options': 'nosniff', 'content-security-policy': "default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'" } });
}
const sprogFra = post => (post && post.sprog === 'en' ? 'en' : 'da');
const vaek = (url, post) => { const s = sprogFra(post), t = T[s]; return side(url, s, t.vaekH, `<p>${esc(t.vaekP)}</p>`, 410); };

async function hent(env, t) {
  if (!env.BEKRAEFT || !gyldigtToken(t)) return { post: null };
  const noegle = await postNoegle(t), raa = await env.BEKRAEFT.get(noegle);
  try { return { noegle, post: raa ? JSON.parse(raa) : null }; } catch { return { noegle, post: null }; }
}

export async function onRequestGet({ request, env }) {
  const url = new URL(request.url), t = url.searchParams.get('t') || '';
  const { post } = await hent(env, t);
  if (!post) return vaek(url, null);
  const s = sprogFra(post), tx = T[s];
  const m = post.data && post.data.message;
  const uddrag = m ? `<p>${esc(tx.uddrag)}</p><blockquote>${esc(m.slice(0, 280))}${m.length > 280 ? '…' : ''}</blockquote>` : '';
  return side(url, s, tx.h, `<p>${esc(tx.p)}</p>${uddrag}<form method="post" action="/api/bekraeft"><input type="hidden" name="t" value="${esc(t)}"><p><button type="submit">${esc(tx.k)}</button></p></form>`);
}

export async function onRequestPost({ request, env, waitUntil }) {
  const url = new URL(request.url);
  const origin = request.headers.get('origin');
  if (origin !== 'null' && !oprindelseOk(origin, env)) return new Response('Forbidden', { status: 403 });
  let t = '';
  try { t = String((await request.formData()).get('t') || ''); } catch { /* tomt */ }
  const { noegle, post } = await hent(env, t);
  if (!post) return vaek(url, null);
  // Slet først, så et dobbeltklik ikke sender to gange; lægges tilbage i en time, hvis afleveringen fejler.
  await env.BEKRAEFT.delete(noegle);
  const s = sprogFra(post), tx = T[s];
  if (!(await udfoer(env, waitUntil, post))) {
    await env.BEKRAEFT.put(noegle, JSON.stringify(post), { expirationTtl: 3600 });
    return side(url, s, tx.fejlH, `<p>${esc(tx.fejlP)}</p>`, 503);
  }
  return side(url, s, tx.okH, `<p>${esc(tx.ok)}</p>`);
}
