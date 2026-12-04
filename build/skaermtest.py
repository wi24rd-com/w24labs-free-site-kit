#!/usr/bin/env python3
"""Skærmtest: åbner hver side som telefon, tablet og computer, tager skærmbilleder og finder typiske designfejl.

Kræver Playwright for Python i et virtuelt miljø i projektmappen (én gang):
    Mac:      python3 -m venv .venv && .venv/bin/pip install playwright && .venv/bin/python -m playwright install chromium
    Windows:  py -m venv .venv && .venv/Scripts/pip install playwright && .venv/Scripts/python -m playwright install chromium
(.venv og skaermtest/ er holdt ude af git og af det, der udgives.)

Brug (fra projektmappen):
    .venv/bin/python build/skaermtest.py                      # starter selv forhåndsvisningen og tester alle sider
    .venv/bin/python build/skaermtest.py --url https://firma.dk   # tester den rigtige side i stedet
    .venv/bin/python build/skaermtest.py --kun /priser/ --enheder telefon,tablet
På Windows: .venv/Scripts/python build/skaermtest.py

Den finder:
  FEJL      vandret scroll (siden er bredere end skærmen), elementer der stikker ud over kanten, billeder der ikke kan
            hentes eller mangler alt-tekst, JavaScript-fejl, og sider der ikke svarer 200.
  ADVARSEL  knapper og links (ikke dem inde i brødtekst), der er under 24 × 24 px på telefon og tablet, og tekst under 10,5 px.
Skærmbillederne lægges i skaermtest/<enhed>/<side>.png og en rapport i skaermtest/rapport.md, så Claude kan se dem.
Afslutter med kode 1, hvis der er fejl.
"""
import argparse, json, os, re, socket, subprocess, sys, time, urllib.request

ROD = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
UD = os.path.join(ROD, 'skaermtest')

# Størrelser, der dækker de fleste skærme. touch = telefon og tablet (der gælder kravet til trykflader).
ENHEDER = {
    'telefon-lille': dict(gruppe='telefon', width=360, height=740, scale=3, touch=True),    # mindre Android
    'telefon':       dict(gruppe='telefon', width=390, height=844, scale=3, touch=True),    # iPhone 12–15
    'telefon-stor':  dict(gruppe='telefon', width=430, height=932, scale=3, touch=True),    # iPhone Pro Max
    'tablet':        dict(gruppe='tablet', width=768, height=1024, scale=2, touch=True),    # iPad på højkant
    'tablet-bred':   dict(gruppe='tablet', width=1180, height=820, scale=2, touch=True),    # iPad Air på tværs
    'laptop':        dict(gruppe='computer', width=1366, height=768, scale=1, touch=False),
    'computer':      dict(gruppe='computer', width=1920, height=1080, scale=1, touch=False),
}

MAAL = r"""() => {
  const W = document.documentElement.clientWidth, ud = [], smaa = [], lille = [], billeder = [];
  const synlig = el => { const s = getComputedStyle(el); return s.display !== 'none' && s.visibility !== 'hidden' && el.getClientRects().length; };
  const navn = el => (el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + (el.classList.length ? '.' + [...el.classList].slice(0, 2).join('.') : '')).slice(0, 60);
  // Links midt i en tekstlinje (fx »Se privatliv« i footeren) er undtaget fra kravet om trykflader (WCAG 2.5.8).
  const inline = el => getComputedStyle(el).display === 'inline' && [...(el.parentElement || {}).childNodes || []].some(n => n.nodeType === 3 && n.textContent.trim());
  const klippet = el => { for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) { const o = getComputedStyle(p).overflowX; if (o === 'hidden' || o === 'clip' || o === 'auto' || o === 'scroll') return true; } return false; };
  // Menuer i topbjælken (fx mobilmenuen) åbnes under målingen, så en menu, der falder ud over kanten, også bliver fundet.
  const aabnet = [...document.querySelectorAll('header details:not([open])')].filter(synlig);
  aabnet.forEach(d => { d.open = true; });
  for (const el of document.querySelectorAll('body *')) {
    if (!synlig(el) || el.closest('dialog:not([open]), [aria-hidden="true"], .skip, .sr-kun, .honning')) continue;
    if (el.closest('details:not([open])') && !el.closest('summary') && el.closest('details:not([open])') !== el) continue; // lukket menu/FAQ
    const r = el.getBoundingClientRect();
    if (r.width && (r.right > W + 1 || r.left < -1) && getComputedStyle(el).position !== 'fixed' && !klippet(el)) ud.push(navn(el) + ` (${Math.round(r.left)}–${Math.round(r.right)} px, skærmen er ${W})`);
    if (el.matches('a[href], button, input:not([type=hidden]), select, textarea, summary, [role=button]') && !el.closest('p, li > span, figcaption, .prosa, td') && !inline(el)) {
      if (r.width < 24 || r.height < 24) smaa.push(navn(el) + ` (${Math.round(r.width)} × ${Math.round(r.height)} px)` + (el.textContent.trim() ? ' »' + el.textContent.trim().slice(0, 30) + '«' : ''));
    }
    if (el.childNodes.length && [...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) {
      const fs = parseFloat(getComputedStyle(el).fontSize); if (fs < 10.5) lille.push(navn(el) + ` (${fs} px)`);
    }
  }
  aabnet.forEach(d => { d.open = false; });
  for (const img of document.images) {
    if (!img.getAttribute('src') || img.closest('dialog:not([open])')) continue;
    if (!img.hasAttribute('alt')) billeder.push('mangler alt-tekst: ' + (img.currentSrc || img.src));
    else if (img.complete && img.naturalWidth === 0 && img.loading !== 'lazy') billeder.push('kan ikke hentes: ' + (img.currentSrc || img.src));
  }
  return { bredde: document.documentElement.scrollWidth, skaerm: window.innerWidth, ud: ud.slice(0, 8), smaa: [...new Set(smaa)].slice(0, 8), lille: [...new Set(lille)].slice(0, 5), billeder };
}"""


def ledig_port():
    s = socket.socket(); s.bind(('127.0.0.1', 0)); p = s.getsockname()[1]; s.close(); return p


def sider_fra_filer():
    stier = []
    for rod, mapper, filer in os.walk(ROD):
        mapper[:] = sorted(m for m in mapper if m not in {'assets', 'partials', 'site-worker', 'functions', 'build', 'node_modules', 'skaermtest', 'docs'} and not m.startswith('.'))
        if 'index.html' in filer:
            rel = os.path.relpath(rod, ROD).replace(os.sep, '/')
            stier.append('/' if rel == '.' else '/' + rel + '/')
    return sorted(stier, key=lambda s: (s.count('/'), s))


def sider_fra_sitemap(base):
    with urllib.request.urlopen(base.rstrip('/') + '/sitemap.xml', timeout=20) as r:
        xml = r.read().decode('utf-8', 'replace')
    return [re.sub(r'^https?://[^/]+', '', u) or '/' for u in re.findall(r'<loc>\s*([^<]+?)\s*</loc>', xml)]


def filnavn(sti):
    return (sti.strip('/').replace('/', '_') or 'forside') + '.png'


def main():
    a = argparse.ArgumentParser(description='Skærmtest på telefon, tablet og computer.')
    a.add_argument('--url', help='test den rigtige side (fx https://firma.dk) i stedet for forhåndsvisningen')
    a.add_argument('--kun', help='kun disse stier, kommasepareret (fx /,/priser/)')
    a.add_argument('--enheder', help='kun disse enheder eller grupper, kommasepareret: ' + ', '.join(ENHEDER) + ', telefon, tablet, computer')
    a.add_argument('--chromium', help='sti til en Chromium, hvis Playwrights egen ikke er installeret')
    arg = a.parse_args()
    try:
        from playwright.sync_api import sync_playwright
    except ImportError:
        sys.exit('Playwright mangler. Installér det i et virtuelt miljø – se øverst i build/skaermtest.py.')

    valgte = ENHEDER
    if arg.enheder:
        ord_ = {x.strip() for x in arg.enheder.split(',')}
        valgte = {k: v for k, v in ENHEDER.items() if k in ord_ or v['gruppe'] in ord_}
        if not valgte: sys.exit('Ukendt enhed: ' + arg.enheder)

    proc = None
    if arg.url:
        base = arg.url.rstrip('/')
        stier = sider_fra_sitemap(base)
    else:
        port = ledig_port()
        proc = subprocess.Popen([sys.executable, '-I', os.path.join(ROD, 'build', 'preview.py'), str(port)], cwd=ROD, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        base = f'http://127.0.0.1:{port}'
        for _ in range(50):
            try: urllib.request.urlopen(base + '/', timeout=1); break
            except Exception: time.sleep(0.1)
        stier = sider_fra_filer() + ['/findes-ikke-skaermtest/']
    if arg.kun: stier = [s.strip() for s in arg.kun.split(',') if s.strip()]

    fejl, adv, linjer = 0, 0, []
    try:
        with sync_playwright() as pw:
            browser = pw.chromium.launch(executable_path=arg.chromium or os.environ.get('SKAERMTEST_CHROMIUM') or None)
            for enhed, e in valgte.items():
                os.makedirs(os.path.join(UD, enhed), exist_ok=True)
                ctx = browser.new_context(viewport={'width': e['width'], 'height': e['height']}, device_scale_factor=e['scale'],
                                          is_mobile=e['touch'] and e['gruppe'] == 'telefon', has_touch=e['touch'], reduced_motion='reduce')
                side = ctx.new_page()
                js_fejl = []
                side.on('pageerror', lambda x: js_fejl.append(str(x)[:160]))
                for sti in stier:
                    js_fejl.clear()
                    svar = side.goto(base + sti, wait_until='networkidle', timeout=30000)
                    side.wait_for_timeout(300)
                    m = side.evaluate(MAAL)
                    side.screenshot(path=os.path.join(UD, enhed, filnavn(sti)), full_page=True)
                    status = svar.status if svar else 0
                    F, A = [], []
                    if status != 200 and 'findes-ikke' not in sti: F.append(f'svarer {status}')
                    if m['bredde'] > m['skaerm'] + 1: F.append(f'vandret scroll: siden er {m["bredde"]} px bred på en {m["skaerm"]} px skærm')
                    F += ['stikker ud: ' + x for x in m['ud']]
                    F += ['billede ' + x for x in m['billeder']]
                    F += ['JavaScript-fejl: ' + x for x in js_fejl]
                    if e['touch']: A += ['lille trykflade: ' + x for x in m['smaa']]
                    A += ['lille tekst: ' + x for x in m['lille']]
                    fejl += len(F); adv += len(A)
                    tegn = '✗' if F else ('!' if A else '✓')
                    print(f'{tegn} {enhed:<14} {sti}')
                    for x in F: print('    FEJL', x)
                    for x in A: print('    advarsel', x)
                    linjer.append((enhed, sti, F, A))
                ctx.close()
            browser.close()
    finally:
        if proc: proc.terminate()

    with open(os.path.join(UD, 'rapport.md'), 'w', encoding='utf-8') as f:
        f.write(f'# Skærmtest\n\nTestet: {base} · {time.strftime("%Y-%m-%d %H:%M")} · {fejl} fejl, {adv} advarsler.\n\n')
        f.write('| Enhed | Størrelse |\n|---|---|\n' + ''.join(f'| {k} | {v["width"]} × {v["height"]} |\n' for k, v in valgte.items()) + '\n')
        for enhed, sti, F, A in linjer:
            if F or A:
                f.write(f'## {enhed} · {sti}\n\nSkærmbillede: skaermtest/{enhed}/{filnavn(sti)}\n\n' + ''.join(f'- FEJL: {x}\n' for x in F) + ''.join(f'- advarsel: {x}\n' for x in A) + '\n')
    print(f'\nSkærmtest: {len(stier)} sider × {len(valgte)} enheder, {fejl} fejl, {adv} advarsler. Skærmbilleder og rapport i skaermtest/.')
    sys.exit(1 if fejl else 0)


if __name__ == '__main__':
    main()
