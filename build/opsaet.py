#!/usr/bin/env python3
"""Udfylder startudgavens pladsholdere med ejerens domæne, navn og mail.

Brug (fra projektmappen):
    python3 -I build/opsaet.py --domaene firma.dk --navn "Firma ApS" [--sprog begge|da|en] [--mail hej@firma.dk] [--worker firma-dk-site]
På Windows: py -I build/opsaet.py ...

--sprog vælger sitets sprog (standard: begge):
    begge  dansk i roden og engelsk under /en/, med sprogskift i topbjælken
    da     kun dansk (de engelske sider fjernes)
    en     kun engelsk, i roden (/services/, /prices/, /privacy/ – de danske sider fjernes)

Erstatter eksempel.dk, Eksempel ApS, hej@eksempel.dk og eksempel-site i alle tekstfiler (ikke fonts/ og img/ som binære filer).
Kør det én gang, lige efter Site Kit er kopieret ind. Bagefter: python3 -I build/sitemap.py && sh bump.sh og cd site-worker && npm test.
Hemmeligheder og KV-id'er sættes ikke her (se site-worker/wrangler.toml og README.md).
"""
import argparse, json, os, re, shutil, sys

ROD = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SPRING = {'.git', 'node_modules', '.wrangler', 'fonts'}
TEKST = re.compile(r'\.(html|js|css|json|txt|toml|webmanifest|md|py|svg|xml|sh)$|^_headers$|^_redirects$|^\.assetsignore$|^\.gitignore$')

p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
p.add_argument('--domaene', required=True, help='fx firma.dk (uden www og https)')
p.add_argument('--navn', required=True, help='virksomhedens navn, fx "Firma ApS"')
p.add_argument('--mail', help='offentlig kontaktadresse (standard: hej@<domæne>)')
p.add_argument('--worker', help='navn på Cloudflare Workeren (standard: <domæne med bindestreger>-site)')
p.add_argument('--sprog', choices=['begge', 'da', 'en'], default='begge', help='begge (standard), da eller en')
a = p.parse_args()

dom = a.domaene.strip().lower().removeprefix('https://').removeprefix('http://').removeprefix('www.').strip('/')
if not re.fullmatch(r'(?:[a-z0-9æøå](?:[a-z0-9æøå-]{0,61}[a-z0-9æøå])?\.)+[a-z]{2,}', dom):
    sys.exit(f'Domænet ser forkert ud: {dom!r}')
navn = a.navn.strip()
if not navn or any(t in navn for t in '\'"\\<>`'):
    sys.exit('Navnet må ikke indeholde \' " \\ < > eller `. Brug fx typografisk apostrof (’).')
mail = (a.mail or f'hej@{dom}').strip().lower()
if not re.fullmatch(r'[^@\s]+@[^@\s]+\.[a-z]{2,}', mail):
    sys.exit(f'Mailadressen ser forkert ud: {mail!r}')
worker = (a.worker or re.sub(r'[^a-z0-9]+', '-', dom).strip('-') + '-site')[:63]
if not re.fullmatch(r'[a-z0-9](?:[a-z0-9-]*[a-z0-9])?', worker):
    sys.exit(f'Worker-navnet må kun have små bogstaver, tal og bindestreger: {worker!r}')

# ── Sprog: fjern det sprog, der ikke skal bruges (kun første gang; derefter er der intet at fjerne).
def laes(sti): return open(sti, encoding='utf-8').read()
def skriv(sti, t): open(sti, 'w', encoding='utf-8').write(t)
def html_filer():
    for rod, mapper, filer in os.walk(ROD):
        mapper[:] = [m for m in mapper if m not in SPRING | {'site-worker', 'functions', 'build'}]
        for f in filer:
            if f.endswith('.html'): yield os.path.join(rod, f)
if a.sprog != 'begge':
    behold, fjern = a.sprog, ('en' if a.sprog == 'da' else 'da')
    sider_fil = os.path.join(ROD, 'assets', 'sider.json')
    sider = json.loads(laes(sider_fil))
    if a.sprog == 'da':
        if os.path.isdir(os.path.join(ROD, 'en')): shutil.rmtree(os.path.join(ROD, 'en'))
    else:
        for v in sider.values():  # de danske sider væk, de engelske flyttes fra /en/… til roden
            if v.get('da'):
                d = os.path.join(ROD, v['da'].strip('/'))
                if v['da'] == '/':
                    if os.path.isfile(os.path.join(ROD, 'index.html')): os.remove(os.path.join(ROD, 'index.html'))
                elif os.path.isdir(d): shutil.rmtree(d)
        en_rod = os.path.join(ROD, 'en')
        if os.path.isdir(en_rod):
            for x in os.listdir(en_rod): shutil.move(os.path.join(en_rod, x), os.path.join(ROD, x))
            os.rmdir(en_rod)
    for f in os.listdir(os.path.join(ROD, 'partials')):
        if f.endswith(f'.{fjern}.html'): os.remove(os.path.join(ROD, 'partials', f))
    for f in html_filer():
        t = laes(f)
        t = re.sub(r'^<link rel="alternate" hreflang="[^"]+" href="[^"]*">\n', '', t, flags=re.M)
        t = re.sub(r'^<meta property="og:locale:alternate" content="[^"]*">\n', '', t, flags=re.M)
        t = re.sub(r'\s*<a class="sprogskift"[^>]*>.*?</a>', '', t, flags=re.S)
        t = t.replace('"inLanguage": ["da", "en"]', f'"inLanguage": "{behold}"')
        if a.sprog == 'en':
            t = t.replace('https://eksempel.dk/en/', 'https://eksempel.dk/')
            t = re.sub(r'(href=")/en/', r'\1/', t)
        skriv(f, t)
    ny = {}
    for k, v in sider.items():
        if not v.get(behold): continue
        sti = v[behold][3:] if a.sprog == 'en' and v[behold].startswith('/en/') else v[behold]
        ny[k] = {behold: sti, 'navn': {behold: v['navn'][behold]}}
    skriv(sider_fil, json.dumps(ny, ensure_ascii=False) + '\n')
    sj = os.path.join(ROD, 'functions', '_lib', 'sprog.js')
    t = re.sub(r"export const ROD_SPROG = '\w+';", f"export const ROD_SPROG = '{behold}';", laes(sj))
    skriv(sj, re.sub(r"export const SPROG = \[[^\]]*\];", f"export const SPROG = ['{behold}'];", t))
    mf = os.path.join(ROD, 'manifest.webmanifest')
    skriv(mf, re.sub(r'"lang": "\w+"', f'"lang": "{behold}"', laes(mf)))
    lt = os.path.join(ROD, 'llms.txt')
    if os.path.isfile(lt):
        t = laes(lt).replace(' (English: https://eksempel.dk/en/#contact)', '')
        if a.sprog == 'en': t = t.replace('https://eksempel.dk/#kontakt', 'https://eksempel.dk/#contact')
        skriv(lt, t)
    print(f'Sprog: kun {"dansk" if behold == "da" else "engelsk"}.')
else:
    print('Sprog: dansk i roden og engelsk under /en/.')

par = [
    ('hej@eksempel.dk', mail),
    ('eksempel\\.dk', re.escape(dom).replace('\\-', '-')),
    ('eksempel.dk', dom),
    ('Eksempel ApS', navn),
    ('eksempel-site', worker),
    ('eksempel_taelle', worker.replace('-', '_').removesuffix('_site') + '_taelle'),
]
aendret = 0
for rod, mapper, filer in os.walk(ROD):
    mapper[:] = [m for m in mapper if m not in SPRING]
    for f in filer:
        if not TEKST.search(f) or f == 'opsaet.py':
            continue
        sti = os.path.join(rod, f)
        try:
            s = open(sti, encoding='utf-8').read()
        except UnicodeDecodeError:
            continue
        ny = s
        for gammel, nyt in par:
            ny = ny.replace(gammel, nyt)
        if ny != s:
            open(sti, 'w', encoding='utf-8').write(ny)
            aendret += 1

rest, kladder = [], 0
for rod, mapper, filer in os.walk(ROD):
    mapper[:] = [m for m in mapper if m not in SPRING]
    for f in filer:
        if not TEKST.search(f) or f == 'opsaet.py':
            continue
        sti = os.path.join(rod, f)
        try:
            s = open(sti, encoding='utf-8').read()
        except UnicodeDecodeError:
            continue
        if re.search(r'eksempel[.\\_-]|Eksempel ApS', s):
            rest.append(os.path.relpath(sti, ROD))
        if not f.endswith('.md'):
            kladder += s.count('[KLADDE]')

print(f'Udfyldt i {aendret} filer: domæne {dom}, navn {navn}, mail {mail}, worker {worker}.')
if rest:
    print('Pladsholdere tilbage i:', ', '.join(rest))
print(f'[KLADDE]-tekster tilbage: {kladder}. Udfyld dem med ejerens egne fakta.')
print('Næste skridt: python3 -I build/sitemap.py && sh bump.sh, og derefter cd site-worker && npm test.')
print('Mangler stadig i site-worker/wrangler.toml: <KV_ID>, <KV_PREVIEW_ID>, <TURNSTILE_SITEKEY> og WEB_ANALYTICS_TOKEN (se README.md, »Læg siden på Cloudflare« og »Kontaktformularen«).')
