// /api/kontakt: kontaktformularen sender hertil på sitets eget domæne. Efter bekræftelse via mail (dobbelt opt-in) sendes beskeden
// som mail via Resend til BESKED_TIL (functions/_lib/bekraeft.js). Startudgaven af Wi24rd Site Kit – ingen feedback-Worker.
import { fejl, konfig, modtag, gyldigMail } from '../_lib/vaern.js';
import { afvent } from '../_lib/bekraeft.js';

export const SITE = { domaene: 'eksempel.dk', navn: 'Eksempel ApS', sprog: 'da' };
export const KATEGORIER = ['feature', 'bug', 'question', 'other'];
// Enkeltlinjefelter (navn, e-mail) mister alle styretegn inkl. CR/LF, så de aldrig kan bryde en mail-header hos modtageren.
export const linje = (s, n) => (typeof s === 'string' ? s.replace(/[\u0000-\u001f\u007f\u0085\u2028\u2029]/g, ' ').replace(/ {2,}/g, ' ').trim().slice(0, n) : '');
export const flerlinje = (s, n) => (typeof s === 'string' ? s.replace(/\r\n?/g, '\n').replace(/[\u0000-\u0009\u000b-\u001f\u007f\u0085\u2028\u2029]/g, '').trim().slice(0, n) : '');

export const onRequestGet = ({ env }) => konfig(env);

export async function onRequestPost({ request, env }) {
  const { data, svar } = await modtag(request, env, { noegle: 'kontakt' });
  if (svar) return svar;
  const tekst = flerlinje(data.message, 4000);
  if (!tekst) return fejl('besked', 'Beskeden mangler.', 400);
  const email = linje(data.email, 200).toLowerCase();
  if (!gyldigMail(email)) return fejl('email', 'Skriv en gyldig e-mailadresse – vi sender et bekræftelseslink til den.', 400);
  if (!env.BESKED_TIL) return fejl('not_configured', 'Kontaktformularen er ikke sat op endnu (BESKED_TIL mangler).', 503);
  const ud = { category: KATEGORIER.includes(data.category) ? data.category : 'other', name: linje(data.name, 120), email, message: tekst, source: SITE.domaene };
  return afvent(env, { email, sprog: data.sprog === 'en' ? 'en' : SITE.sprog, site: SITE, data: ud });
}
