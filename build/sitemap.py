#!/usr/bin/env python3
"""Bygger sitemap.xml og sidelisten i llms.txt ud fra sidernes egne <title>, beskrivelse og hreflang.

Brug (fra projektmappen): python3 -I build/sitemap.py   (Windows: py -I build/sitemap.py)
Kører også build/seo.py's første trin, så sidernes strukturerede data (FAQ, ydelser, priser) passer med teksten.
Sider med noindex kommer ikke med.
"""
import datetime, html, importlib.util, os, re

ROD = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
O = 'https://eksempel.dk'

spec = importlib.util.spec_from_file_location('seo', os.path.join(ROD, 'build', 'seo.py'))
seo = importlib.util.module_from_spec(spec); spec.loader.exec_module(seo)
seo.udfyld()

idag = datetime.date.today().isoformat()
sider = []
for f in seo.sider():
    s = seo.Side(); s.feed(open(f, encoding='utf-8').read())
    if 'noindex' in s.meta.get('robots', ''): continue
    rel = '/' + os.path.relpath(os.path.dirname(f), ROD).replace(os.sep, '/') + '/'
    rel = '/' if rel == '/./' else rel
    alts = {k: v for k, v in s.hreflang.items() if k in ('da', 'en')}
    sider.append((rel, alts, s))
sider.sort(key=lambda p: (p[0].startswith('/en/'), p[0].count('/'), p[0]))

ud = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">']
for rel, alts, _ in sider:
    ud.append(f'  <url><loc>{O}{rel}</loc><lastmod>{idag}</lastmod>' + ''.join(f'<xhtml:link rel="alternate" hreflang="{l}" href="{h}"/>' for l, h in alts.items()) + '</url>')
ud.append('</urlset>')
open(os.path.join(ROD, 'sitemap.xml'), 'w', encoding='utf-8').write('\n'.join(ud) + '\n')

# llms.txt: afsnittet »## Pages« skrives om; resten af filen (indledning, kontakt) er ejerens egen tekst.
llms = os.path.join(ROD, 'llms.txt')
if os.path.isfile(llms):
    to_sprog = len({s.lang for _, _, s in sider}) > 1
    sprog = {'da': ' (Danish)', 'en': ' (English)'}
    linjer = []
    for rel, _, s in sider:
        titel = html.unescape(s.titel.strip()).replace('[', '(').replace(']', ')')
        beskr = html.unescape(s.meta.get('description', '')).strip()
        linjer.append(f'- [{titel}{sprog.get(s.lang, "") if to_sprog else ""}]({O}{rel}): {beskr}')
    tekst = open(llms, encoding='utf-8').read()
    ny = re.sub(r'(## Pages\n\n).*?(\n## |\Z)', lambda m: m.group(1) + '\n'.join(linjer) + '\n' + m.group(2), tekst, count=1, flags=re.S)
    if ny != tekst: open(llms, 'w', encoding='utf-8').write(ny)

print(len(sider), 'sider i sitemap.xml og llms.txt')
