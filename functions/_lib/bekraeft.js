// Dobbelt opt-in (Wi24rd Site Kit, startudgave): en kontaktbesked gemmes først som »afventer« i KV (binding BEKRAEFT) i 24 timer, og
// afsenderen får en mail med et link. Først når linket er åbnet OG knappen trykket (POST), sendes beskeden som mail via Resend
// til den, der driver sitet (BESKED_TIL), med afsenderen som svar-til. GET viser kun siden – mailscannere, der forhåndsåbner links, bekræfter intet.
// Højst tre bekræftelsesmails pr. adresse i timen (ingen mailbombning af tredjepart).
import { json, fejl } from './vaern.js';
import { sendBesked, sendBrev } from './besked.js';

export const LEVETID = 86400, PAUSE = 3600, MAKS_PR_TIME = 3;

export async function sha(s, n = 32) { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)); return [...new Uint8Array(b)].slice(0, n).map(x => x.toString(16).padStart(2, '0')).join(''); }
export function nytToken() { const b = crypto.getRandomValues(new Uint8Array(32)); return btoa(String.fromCharCode(...b)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
export const gyldigtToken = t => typeof t === 'string' && /^[A-Za-z0-9_-]{43}$/.test(t);
export const postNoegle = async t => `afventer:${await sha(t)}`;

export function brev(sprog, site, link) {
  return sprog === 'en'
    ? { emne: `Please confirm your message to ${site.navn}`, tekst: `Hi,\n\nSomeone sent a message through the contact form on ${site.domaene} using this email address. It will only be passed on once you confirm it:\n\n${link}\n\nThe link works for 24 hours. If you did not write to us, just ignore this email – the message is deleted automatically and you will not hear from us again.\n\n– ${site.navn}` }
    : { emne: `Bekræft din besked til ${site.navn}`, tekst: `Hej\n\nDer er skrevet en besked via kontaktformularen på ${site.domaene} med denne e-mailadresse som afsender. Den bliver først sendt videre, når du bekræfter den:\n\n${link}\n\nLinket virker i 24 timer. Har du ikke skrevet til os, så ignorér bare mailen – beskeden slettes automatisk, og du hører ikke fra os igen.\n\n– ${site.navn}` };
}

/** Gem en afventende besked og send bekræftelsesmailen. Svarer med den Response, formularen skal have. */
export async function afvent(env, { email, sprog, site, data }) {
  if (!env.BEKRAEFT) return fejl('not_configured', 'Formularen er ikke tilsluttet (KV-binding mangler).', 503);
  if (!env.RESEND_API_KEY) return fejl('not_configured', 'Bekræftelsesmails er ikke sat op endnu.', 503);
  const pause = `afventer:adr:kontakt:${await sha(email.toLowerCase(), 16)}`;
  // Samme adresse for mange gange inden for en time: ingen ny mail, men samme svar – så formularen ikke afslører noget.
  const sendt = parseInt((await env.BEKRAEFT.get(pause)) || '0', 10) || 0;
  if (sendt >= MAKS_PR_TIME) return json({ ok: true, bekraeft: true });
  const t = nytToken();
  await env.BEKRAEFT.put(await postNoegle(t), JSON.stringify({ type: 'kontakt', email, sprog, site, data, tid: new Date().toISOString() }), { expirationTtl: LEVETID });
  const { emne, tekst } = brev(sprog, site, `https://${site.domaene}/api/bekraeft?t=${t}`);
  if (!(await sendBrev(env, { til: email, emne, tekst }))) {
    await env.BEKRAEFT.delete(await postNoegle(t));
    return fejl('mail', 'Bekræftelsesmailen kunne ikke sendes lige nu. Prøv igen senere.', 503);
  }
  await env.BEKRAEFT.put(pause, String(sendt + 1), { expirationTtl: PAUSE });
  return json({ ok: true, bekraeft: true });
}

/** Aflevér en bekræftet besked som mail til BESKED_TIL. Svarer true, når Resend har taget imod den. */
export async function udfoer(env, waitUntil, post) {
  const { type, email, site, data } = post;
  if (type !== 'kontakt') return false;
  return sendBesked(env, { emne: `${site.navn} · ny besked (${data.category})${data.name ? ' fra ' + data.name : ''}`, svarTil: email,
    tekst: `Ny bekræftet besked via kontaktformularen på ${site.domaene}\n\nKategori: ${data.category}\nNavn: ${data.name || '–'}\nE-mail: ${email} (bekræftet)\n\n${data.message}\n\n— Svar direkte på denne mail for at skrive tilbage.` });
}
