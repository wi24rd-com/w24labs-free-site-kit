// eksempel.dk — fælles script (Wi24rd Site Kit, startudgave): scanlinjen i menuen, kommando-paletten, beviset der skriver sig selv,
// værktøjsvinduet, lyskeglen på kortene, målingen fra Edge og værnets segl. Ingen tredjeparter; intet gemmes om gæsten
// (kun temavalget i localStorage). Uden JavaScript virker siden stadig – alt står fremme.
(function () {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const stille = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // ── Sproget følger <html lang>. Teksterne, scriptet selv skriver, står her – alt andet står i siderne og partials/.
  const en = (document.documentElement.lang || '').startsWith('en');
  const T = en
    ? { kopieret: 'Copied ✓', kopier: 'Copy', rtt: ' ms round trip', cookies: 'No cookies set by the site', md: 'Get this page as Markdown', tema: 'Switch theme', sektion: 'section', side: 'page', kopi: 'copy', handling: 'action' }
    : { kopieret: 'Kopieret ✓', kopier: 'Kopiér', rtt: ' ms tur-retur', cookies: 'Ingen cookies sat af siden', md: 'Hent denne side som Markdown', tema: 'Skift tema', sektion: 'sektion', side: 'side', kopi: 'kopiér', handling: 'handling' };

  // ── Tema: knappen skifter mellem lyst og mørkt og husker valget.
  const temaKnap = $('#tema');
  const saetTema = t => { document.documentElement.toggleAttribute('data-tema', t === 'moerk'); if (t === 'moerk') document.documentElement.setAttribute('data-tema', 'moerk'); if (temaKnap) temaKnap.setAttribute('aria-pressed', String(t === 'moerk')); };
  saetTema(document.documentElement.getAttribute('data-tema') === 'moerk' ? 'moerk' : 'lys');
  if (temaKnap) temaKnap.addEventListener('click', () => { const ny = document.documentElement.getAttribute('data-tema') === 'moerk' ? 'lys' : 'moerk'; saetTema(ny); try { localStorage.setItem('tema', ny); } catch (e) {} });

  // ── Frem i billedet: sektioner glider stille op, når de kommer ind.
  const frem = $$('.frem');
  if ('IntersectionObserver' in window && !stille) {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('set'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
    frem.forEach(el => io.observe(el));
  } else frem.forEach(el => el.classList.add('set'));

  // ── Scanlinjen: den mint streg under menuen glider hen til det link, man peger på, og bliver på den sektion, man læser.
  const nav = $('.nav'), scan = $('.nav .scan');
  if (nav && scan) {
    let aktiv = null;
    const flyt = a => { if (!a) { scan.style.opacity = 0; return; } scan.style.left = a.offsetLeft + 12 + 'px'; scan.style.width = a.offsetWidth - 24 + 'px'; scan.style.opacity = 1; };
    $$('a', nav).forEach(a => { a.addEventListener('mouseenter', () => flyt(a)); a.addEventListener('focus', () => flyt(a)); });
    nav.addEventListener('mouseleave', () => flyt(aktiv));
    // Links til en sektion på den side, man står på (fx /#om eller /en/#about).
    const hash = a => { const h = a.getAttribute('href'), i = h.indexOf('#'); return i > -1 && h.slice(0, i) === location.pathname ? h.slice(i + 1) : ''; };
    const links = $$('a[href*="#"]', nav).filter(hash), afsnit = links.map(a => document.getElementById(hash(a))).filter(Boolean);
    if (afsnit.length && 'IntersectionObserver' in window) {
      const io = new IntersectionObserver(es => es.forEach(e => {
        if (!e.isIntersecting) return;
        links.forEach(a => a.removeAttribute('aria-current'));
        aktiv = links.find(a => hash(a) === e.target.id) || null;
        if (aktiv) aktiv.setAttribute('aria-current', 'true');
        flyt(aktiv);
      }), { rootMargin: '-45% 0px -50% 0px' });
      afsnit.forEach(s => io.observe(s));
    }
  }

  // ── Lyskeglen på projektkortene følger musen.
  $$('.stof').forEach(k => k.addEventListener('pointermove', e => { const r = k.getBoundingClientRect(); k.style.setProperty('--mx', e.clientX - r.left + 'px'); k.style.setProperty('--my', e.clientY - r.top + 'px'); }));

  // ── Værktøjsvinduet (valgfrit): vælg et punkt, og skærmbilledet skifter (piletaster virker som faner).
  const faner = $$('.liste [role="tab"]'), vBillede = $('[data-vindue-billede]'), vAdr = $('[data-vindue-adresse]'), vLink = $('[data-vindue-link]');
  const vaelg = b => {
    faner.forEach(f => f.setAttribute('aria-selected', String(f === b)));
    if (!vBillede) return;
    vBillede.classList.add('skifter');
    const ny = new Image(); ny.src = b.dataset.billede;
    const vis = () => { vBillede.src = b.dataset.billede; vBillede.alt = b.dataset.alt || ''; vBillede.parentElement.href = b.dataset.billede; vAdr.textContent = b.dataset.adresse; vLink.href = b.dataset.link; requestAnimationFrame(() => vBillede.classList.remove('skifter')); };
    ny.decode ? ny.decode().then(vis, vis) : (ny.onload = vis);
  };
  faner.forEach((b, i) => {
    b.addEventListener('click', () => vaelg(b));
    b.addEventListener('keydown', e => { const d = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? -1 : 0; if (!d) return; e.preventDefault(); const n = faner[(i + d + faner.length) % faner.length]; n.focus(); vaelg(n); });
  });

  // ── Skærmbilleder: klik åbner den store udgave i en dialog. Uden JS følger linket bare billedfilen.
  const lys = $('#lysboks');
  if (lys && lys.showModal) {
    document.addEventListener('click', e => { const a = e.target.closest('[data-lysboks]'); if (!a) return; e.preventDefault(); $('img', lys).src = a.getAttribute('href'); $('img', lys).alt = ($('img', a) || {}).alt || ''; lys.showModal(); });
    lys.addEventListener('click', e => { if (e.target === lys || e.target.closest('[data-luk]')) lys.close(); });
  }

  // ── Beviset skriver sig selv, når terminalen kommer ind i billedet (én gang; ingen animation ved reduceret bevægelse).
  const pre = $('[data-skriv]');
  if (pre && !stille && 'IntersectionObserver' in window) {
    const html = pre.innerHTML, linjer = html.split('\n');
    pre.innerHTML = '<span class="markoer"></span>';
    const io = new IntersectionObserver(es => { if (!es[0].isIntersecting) return; io.disconnect(); let i = 0;
      const naeste = () => { i++; pre.innerHTML = linjer.slice(0, i).join('\n') + (i < linjer.length ? '\n<span class="markoer"></span>' : ''); if (i < linjer.length) setTimeout(naeste, /\$/.test(linjer[i] || '') ? 520 : 140); };
      setTimeout(naeste, 300); }, { threshold: .4 });
    io.observe(pre);
  }

  // ── Kopiér-knapper.
  $$('[data-kopier]').forEach(b => b.addEventListener('click', async () => { try { await navigator.clipboard.writeText(b.dataset.kopier); b.textContent = T.kopieret; b.classList.add('ok'); setTimeout(() => { b.textContent = T.kopier; b.classList.remove('ok'); }, 1800); } catch (e) {} }));

  // ── Tidslinjen fyldes, mens man scroller forbi den.
  const tl = $('[data-tidslinje]');
  if (tl && !stille) { const fyld = () => { const r = tl.getBoundingClientRect(), h = innerHeight; tl.style.setProperty('--fyld', Math.min(1, Math.max(0, (h * .85 - r.top) / r.height)).toFixed(3)); }; addEventListener('scroll', fyld, { passive: true }); fyld(); }

  // ── Til toppen med læse-ring.
  const top = $('.til-top');
  if (top) { const opd = () => { const max = document.documentElement.scrollHeight - innerHeight; top.classList.toggle('vis', scrollY > 600); top.style.setProperty('--laest', max > 0 ? (scrollY / max).toFixed(3) : 0); }; addEventListener('scroll', opd, { passive: true }); opd(); }

  // ── Målingen fra kanten: datacenter og protokol fra /api/kant (request.cf – ingen IP, intet gemmes).
  const kant = $('[data-kant]');
  if (kant) fetch('/api/kant', { headers: { accept: 'application/json' } }).then(r => r.ok ? r.json() : null).then(j => {
    const d = j && j.ok && j.data; if (!d || !d.colo) return;
    $('[data-kant-colo]', kant).textContent = d.colo + (d.by && d.by[en ? 'en' : 'da'] ? ' · ' + d.by[en ? 'en' : 'da'] : '');
    if (d.protokol) { const p = $('[data-kant-proto]', kant); p.textContent = d.protokol + (d.tls ? ' · ' + d.tls : ''); p.hidden = false; }
    if (d.rttMs) { const p = $('[data-kant-rtt]', kant); p.textContent = d.rttMs + T.rtt; p.hidden = false; }
  }).catch(() => {});

  // ── Værnets segl: sitets egne sikkerhedsheaders (HEAD-kald til siden selv) og DNSSEC/CAA fra /api/segl. Intet er skrevet i hånden.
  const strip = $('[data-segl-strip]');
  if (strip) {
    const segl = (navn, ok, titel) => { const s = document.createElement('span'); s.className = 'segl' + (ok ? ' ok' : ''); s.textContent = (ok ? '✓ ' : '– ') + navn; s.title = titel; strip.append(s); };
    fetch(location.pathname, { method: 'HEAD', cache: 'no-store' }).then(r => {
      const h = n => r.headers.get(n) || '';
      segl('HSTS', /max-age=\d{7,}/.test(h('strict-transport-security')), 'Strict-Transport-Security');
      segl('CSP', /default-src 'self'/.test(h('content-security-policy')), 'Content-Security-Policy');
      segl('nosniff', h('x-content-type-options') === 'nosniff', 'X-Content-Type-Options');
      segl('Cookies 0', !document.cookie, T.cookies);
      return fetch('/api/segl').then(x => x.ok ? x.json() : null).then(j => { if (j && j.ok) { segl('DNSSEC', !!j.data.dnssec, 'DNSSEC (AD-flaget)'); segl('CAA', (j.data.caa || []).length > 0, 'CAA-poster'); } });
    }).catch(() => {}).finally(() => { const f = $('[data-segl-forklaring]'); if (f && strip.children.length) f.hidden = false; });
  }

  // ── Kommando-paletten: Ctrl/Cmd+K eller "/" åbner; piletaster, Enter, Esc. Kommandoer kopieres ved Enter.
  const dlg = $('#palet'), inp = $('#paletInput'), ul = $('#paletListe');
  if (dlg && dlg.showModal) {
    // Paletten bygges af sidens egne sektioner (alle <section id> med en overskrift), så den passer, uanset hvad siden indeholder.
    // Plus sitets egne sider fra menuen og footeren (links uden #), så man også kan hoppe til Ydelser, Priser, Privatliv osv.
    const sete = new Set();
    const sider = $$('.nav a[href], .foden a[data-side-link]').map(a => [a.textContent.trim(), a.getAttribute('href'), T.side])
      .filter(p => !p[1].includes('#') && p[1] !== location.pathname && !sete.has(p[1]) && sete.add(p[1]));
    const P = $$('main section[id]').map(sek => { const h = $('h2, h1', sek); return h ? [h.textContent.trim(), location.pathname + '#' + sek.id, T.sektion] : null; }).filter(Boolean)
      .concat(sider)
      .concat([[T.md, 'curl -H "Accept: text/markdown" ' + location.origin + location.pathname, T.kopi], [T.tema, '#tema', T.handling]]);
    let valgt = 0, vist = P;
    const tegn = () => { ul.innerHTML = ''; vist.forEach((p, i) => { const li = document.createElement('li'); li.setAttribute('role', 'option'); li.setAttribute('aria-selected', String(i === valgt)); li.innerHTML = '<span></span><small></small>'; li.firstChild.textContent = p[0]; li.lastChild.textContent = p[2]; li.addEventListener('click', () => koer(p)); li.addEventListener('mousemove', () => { if (valgt !== i) { valgt = i; tegn(); } }); ul.append(li); }); const s = ul.children[valgt]; if (s) s.scrollIntoView({ block: 'nearest' }); };
    const filtrer = () => { const q = inp.value.trim().toLowerCase(); vist = P.filter(p => (p[0] + ' ' + p[2]).toLowerCase().includes(q)); valgt = 0; tegn(); };
    const aabn = () => { inp.value = ''; filtrer(); dlg.showModal(); inp.focus(); };
    const koer = p => { dlg.close(); if (p[2] === T.kopi) { navigator.clipboard && navigator.clipboard.writeText(p[1]); return; } if (p[1] === '#tema') { temaKnap && temaKnap.click(); return; } if (/^https?:/.test(p[1])) location.href = p[1]; else location.assign(p[1]); };
    inp.addEventListener('input', filtrer);
    inp.addEventListener('keydown', e => { if (e.key === 'ArrowDown') { e.preventDefault(); valgt = Math.min(vist.length - 1, valgt + 1); tegn(); } else if (e.key === 'ArrowUp') { e.preventDefault(); valgt = Math.max(0, valgt - 1); tegn(); } else if (e.key === 'Enter' && vist[valgt]) { e.preventDefault(); koer(vist[valgt]); } });
    dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
    const knap = $('#paletKnap'); if (knap) knap.addEventListener('click', aabn);
    document.addEventListener('keydown', e => { const skriver = /INPUT|TEXTAREA|SELECT/.test((e.target.tagName || '')) || e.target.isContentEditable; if (((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') || (e.key === '/' && !skriver)) { e.preventDefault(); dlg.open ? dlg.close() : aabn(); } });
  }

  // ── Mobilmenuen lukker, når man vælger et punkt.
  $$('.mobilmenu-liste a').forEach(a => a.addEventListener('click', () => { const d = a.closest('details'); if (d) d.open = false; }));

  // ── Service worker (offline-side), kun på det rigtige domæne.
  if ('serviceWorker' in navigator && /eksempel\.dk$/.test(location.hostname)) navigator.serviceWorker.register('/sw.js').catch(() => {});
})();
