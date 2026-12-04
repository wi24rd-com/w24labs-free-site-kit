// Mails via Resend (secret RESEND_API_KEY). Wi24rd Site Kit, startudgave.
//  – sendBrev: bekræftelseslinket til afsenderen (venter på svar, så formularen kan melde fejl).
//  – sendBesked: den bekræftede besked til den, der driver sitet (secret BESKED_TIL). Venter på svar, så en fejl kan prøves igen.
// Afsenderen er BESKED_FRA (var) – adressens domæne skal være verificeret i Resend. Standard: et domæne, Resend allerede kender.
const RESEND = 'https://api.resend.com/emails';
const fra = env => (env && env.BESKED_FRA) || 'Eksempel ApS <hej@eksempel.dk>';

export async function sendBesked(env, { emne, tekst, svarTil }) {
  const noegle = env && env.RESEND_API_KEY, til = env && env.BESKED_TIL;
  if (!noegle || !til) return false;
  const brev = { from: fra(env), to: String(til).split(',').map(s => s.trim()).filter(Boolean), subject: String(emne).slice(0, 200), text: tekst };
  if (svarTil) brev.reply_to = svarTil;
  try {
    const r = await fetch(RESEND, { method: 'POST', headers: { authorization: `Bearer ${noegle}`, 'content-type': 'application/json' }, body: JSON.stringify(brev) });
    if (!r.ok) console.error('sendBesked: Resend svarede', r.status, (await r.text()).slice(0, 200));
    return r.ok;
  } catch (e) { console.error('sendBesked: Resend fejlede', String(e)); return false; }
}

export async function sendBrev(env, { til, emne, tekst }) {
  const noegle = env && env.RESEND_API_KEY;
  if (!noegle || !til) return false;
  try {
    const r = await fetch(RESEND, { method: 'POST', headers: { authorization: `Bearer ${noegle}`, 'content-type': 'application/json' },
      body: JSON.stringify({ from: fra(env), to: [til], subject: String(emne).slice(0, 200), text: tekst }) });
    if (!r.ok) console.error('sendBrev: Resend svarede', r.status, (await r.text()).slice(0, 200));
    return r.ok;
  } catch (e) { console.error('sendBrev: Resend fejlede', String(e)); return false; }
}
