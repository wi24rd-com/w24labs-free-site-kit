// GET /api/segl — »Værnets segl«: dokumentérbare sikkerhedsegenskaber ved eksempel.dk, slået op live fra serveren.
// DNSSEC (AD-flaget fra en validerende resolver), CAA, SPF, DMARC, MTA-STS og TLS-RPT via DNS-over-HTTPS, plus udløbsdatoen i
// security.txt. Headerne vises af siden selv (HEAD-kald). Bruges af /sikkerhed/ (selvrevisionen) og af seglstriben i footeren.
const json = (d, s = 200, maxAge = 0) => new Response(JSON.stringify(d), { status: s, headers: {
  'content-type': 'application/json; charset=utf-8', 'x-content-type-options': 'nosniff',
  'cache-control': maxAge ? `public, max-age=${maxAge}` : 'no-store' } });

async function doh(navn, type) {
  const r = await fetch(`https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(navn)}&type=${type}&do=1`, { headers: { accept: 'application/dns-json' } });
  if (!r.ok) throw new Error('doh ' + r.status);
  return r.json();
}
const txt = svar => (svar.Answer || []).filter(x => x.type === 16).map(x => String(x.data).replace(/^"|"$/g, '').replace(/"\s*"/g, ''));
const dmarcPolitik = s => { const m = /(?:^|;)\s*p=([a-z]+)/i.exec(s || ''); return m ? m[1].toLowerCase() : null; };

export async function onRequestGet({ env }) {
  const vaert = 'eksempel.dk';
  try {
    const [a, caa, spf, dmarc, mta, tlsrpt] = await Promise.all([
      doh(vaert, 'A'), doh(vaert, 'CAA'), doh(vaert, 'TXT'), doh('_dmarc.' + vaert, 'TXT'), doh('_mta-sts.' + vaert, 'TXT'), doh('_smtp._tls.' + vaert, 'TXT')]);
    const caaPoster = (caa.Answer || []).filter(x => x.type === 257).map(x => String(x.data).slice(0, 120));
    const spfPost = txt(spf).find(t => /^v=spf1/i.test(t)) || null;
    const dmarcPost = txt(dmarc).find(t => /^v=DMARC1/i.test(t)) || null;
    const mtaPost = txt(mta).find(t => /^v=STSv1/i.test(t)) || null;
    const tlsPost = txt(tlsrpt).find(t => /^v=TLSRPTv1/i.test(t)) || null;
    let securityTxt = null;
    try {
      if (env && env.ASSETS) {
        const r = await env.ASSETS.fetch(new Request('https://' + vaert + '/.well-known/security.txt'));
        if (r.ok) { const m = /^Expires:\s*(\S+)/m.exec(await r.text()); securityTxt = { findes: true, udloeber: m ? m[1] : null }; }
        else securityTxt = { findes: false, udloeber: null };
      }
    } catch { securityTxt = null; }
    return json({ ok: true, data: { vaert, dnssec: !!a.AD, caa: caaPoster, spf: spfPost, dmarc: dmarcPost, dmarcPolitik: dmarcPolitik(dmarcPost), mtaSts: mtaPost, tlsRpt: tlsPost, securityTxt, hentet: new Date().toISOString() } }, 200, 600);
  } catch {
    return json({ ok: false, code: 'dns_unavailable', message: 'DNS-opslaget svarede ikke lige nu.' }, 503);
  }
}

export function onRequest() { return json({ ok: false, code: 'method_not_allowed', message: 'GET' }, 405); }
