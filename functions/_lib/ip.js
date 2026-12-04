// IP-nøgle til rate limits: IPv4 som hel adresse, IPv6 som /64-præfiks (et almindeligt IPv6-abonnement har 2^64 adresser,
// så hele adressen som nøgle kunne omgås ved at skifte adresse for hvert kald). '::' ekspanderes korrekt, så samme /64 altid
// giver samme nøgle. Bruges kun som nøgle (rate limiting); den gemmes aldrig.
// Filen findes i to ens kopier: functions/_lib/ip.js (site-Workeren) og worker/src/lib/ip.js (maskin-Workeren).
// En test (site-worker/test/router.test.js) sikrer, at de er identiske.
const GRUPPE = /^[0-9a-f]{1,4}$/;
const V4 = /^\d{1,3}(\.\d{1,3}){3}$/;

export function ipNoegle(ip) {
  let s = String(ip == null ? '' : ip).trim().toLowerCase();
  if (!s) return 'x';
  if (!s.includes(':')) return s; // IPv4: hel adresse
  s = s.split('%')[0]; // zone-id (fe80::1%eth0)
  const mapped = /^(?:0{1,4}:){0,4}(?:0{1,4})?:?:ffff:(\d{1,3}(?:\.\d{1,3}){3})$/.exec(s);
  if (mapped) return mapped[1]; // IPv4-mapped IPv6 (::ffff:1.2.3.4) er en IPv4-adresse
  const dele = s.split('::');
  if (dele.length > 2) return s; // ugyldig: mere end ét '::' – brug strengen, som den er
  const del = x => (x ? x.split(':') : []);
  const hoved = del(dele[0]), hale = dele.length === 2 ? del(dele[1]) : [];
  // En indlejret IPv4 sidst i adressen fylder to grupper.
  const antal = g => g.reduce((n, x) => n + (V4.test(x) ? 2 : 1), 0);
  const fyld = dele.length === 2 ? 8 - antal(hoved) - antal(hale) : 0;
  if (fyld < 0) return s;
  const grupper = [...hoved, ...Array(fyld).fill('0'), ...hale];
  const foerste = grupper.slice(0, 4);
  if (foerste.length < 4 || !foerste.every(g => GRUPPE.test(g))) return s;
  return foerste.map(g => parseInt(g, 16).toString(16)).join(':') + '::/64';
}
