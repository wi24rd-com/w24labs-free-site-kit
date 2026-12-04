// Kontaktformularen (Wi24rd Site Kit): sender til /api/kontakt på sitet selv. Ingen cookies, intet gemmes i browseren.
// Turnstile indlæses kun, når sitet har et site-key (GET /api/kontakt svarer { turnstile }).
(function () {
  'use strict';
  var ENDPOINT = '/api/kontakt';
  var form = document.getElementById('contactForm');
  if (!form) return;
  var da = document.documentElement.lang !== 'en';
  var category = 'feature';
  var chips = form.querySelectorAll('#cfChips .chip');
  chips.forEach(function (btn) {
    btn.addEventListener('click', function () {
      chips.forEach(function (c) { c.classList.remove('on'); c.setAttribute('aria-pressed', 'false'); });
      btn.classList.add('on'); btn.setAttribute('aria-pressed', 'true');
      category = btn.dataset.value;
    });
  });

  // Turnstile: usynlig (interaction-only), indtil Cloudflare faktisk har brug for et klik. Panelet er sort, så widgetten er mørk.
  var plads = form.querySelector('[data-turnstile]');
  if (plads && window.fetch) {
    fetch(ENDPOINT, { credentials: 'same-origin' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
      if (!j || !j.turnstile) return;
      var d = document.createElement('div'); d.className = 'cf-turnstile'; d.setAttribute('data-sitekey', j.turnstile); d.setAttribute('data-theme', 'dark');
      d.setAttribute('data-size', 'flexible'); d.setAttribute('data-appearance', 'interaction-only'); d.setAttribute('data-action', 'kontakt'); d.setAttribute('data-language', da ? 'da' : 'en');
      plads.appendChild(d); plads.classList.add('turnstile-plads');
      var n = document.createElement('p'); n.className = 'note turnstile-note'; n.textContent = da ? 'Beskyttet af Cloudflare Turnstile – vises kun, hvis der er brug for et klik.' : 'Protected by Cloudflare Turnstile – shown only if a click is needed.'; plads.appendChild(n);
      var s = document.createElement('script'); s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js'; s.async = true; s.defer = true; document.head.appendChild(s);
    }).catch(function () {});
  }

  form.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var ok = document.getElementById('cfSuccess'), err = document.getElementById('cfError'), btn = document.getElementById('cfSubmit');
    var t = document.getElementById('cfMessage'), mf = document.getElementById('cfMessageFejl');
    var mailEl = document.getElementById('cfEmail'), ef = document.getElementById('cfEmailFejl');
    ok.hidden = true; err.hidden = true;
    if (!mailEl.value.trim() || !mailEl.checkValidity()) { mailEl.setAttribute('aria-invalid', 'true'); ef.hidden = false; mailEl.focus(); return; }
    mailEl.removeAttribute('aria-invalid'); ef.hidden = true;
    var msg = t.value.trim();
    if (!msg) { t.setAttribute('aria-invalid', 'true'); mf.hidden = false; t.focus(); return; }
    t.removeAttribute('aria-invalid'); mf.hidden = true;
    var label = btn.textContent; btn.disabled = true; btn.textContent = da ? 'Sender…' : 'Sending…';
    fetch(ENDPOINT, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ category: category, name: document.getElementById('cfName').value.trim(), email: mailEl.value.trim(), message: msg, sprog: da ? 'da' : 'en', web: (document.getElementById('cfWeb') || {}).value || '', 'cf-turnstile-response': (form.querySelector('[name="cf-turnstile-response"]') || {}).value || '' })
    }).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      // Beskeden foldes sammen til en mint-stribe, og kvitteringen stemples.
      var rolig = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (!ok.querySelector('.stempel')) { var sg = document.createElement('span'); sg.className = 'stempel'; sg.setAttribute('aria-hidden', 'true'); sg.innerHTML = '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>'; ok.insertBefore(sg, ok.firstChild); }
      var seg = ok.querySelector('.stempel'); seg.classList.remove('stemplet');
      var vis = function () { form.reset(); t.classList.remove('foldes'); ok.hidden = false; void seg.offsetWidth; seg.classList.add('stemplet'); if (window.turnstile) try { window.turnstile.reset(); } catch (e) {} };
      if (rolig) { vis(); return; }
      t.classList.add('foldes'); setTimeout(vis, 520);
    })
      .catch(function () { err.hidden = false; })
      .finally(function () { btn.disabled = false; btn.textContent = label; });
  });
})();
