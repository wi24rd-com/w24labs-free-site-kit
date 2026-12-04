#!/usr/bin/env python3
"""SEO-tjek og struktureret data for alle sider (W24Labs Free Site Kit).

Brug (fra projektmappen):
    python3 -I build/seo.py            # udfyld struktureret data + vis advarsler
    python3 -I build/seo.py --streng   # som ovenfor, men [KLADDE]-tekster og advarsler tæller som fejl (brug før udgivelse)
På Windows: py -I build/seo.py ...

Hvad den gør:
  1. Bygger hver sides <script type="application/ld+json" data-auto> ud fra det, der faktisk står på siden:
     FAQ (.faq details) → FAQPage, Ydelser ([data-ydelse]) → Service, Priser ([data-pris="1500"]) → Offer.
     Så den strukturerede data altid passer med teksten – ret teksten, kør scriptet, færdig.
  2. Tjekker hver side: titel (10–65 tegn), beskrivelse (50–160 tegn), canonical, og:/twitter:-felter, lang, én <h1>,
     alt-tekst på billeder, hreflang-par der peger på hinanden, og at al JSON-LD kan læses.
Afslutter med kode 1, hvis der er fejl (så den kan bruges før en udgivelse).
build/sitemap.py kører trin 1 af sig selv.
"""
import html as H, json, os, re, sys
from html.parser import HTMLParser

ROD = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SPRING = {'assets', 'partials', 'site-worker', 'functions', 'build', 'node_modules', '.git', '.github', '.wrangler', '.well-known'}


class Side(HTMLParser):
    """Samler det, tjekket og den strukturerede data skal bruge, i én gennemgang."""

    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.lang = ''; self.titel = ''; self.meta = {}; self.canonical = ''; self.hreflang = {}; self.h1 = 0; self.uden_alt = 0
        self.ld = []; self._ld = None; self._i_titel = False
        self.faq = []; self.ydelser = []; self.priser = []
        self._stak = []  # (tag, mærker)
        self._faq_dybde = None; self._details = None; self._i_summary = False
        self._blok = None; self._blok_dybde = None; self._felt = None; self._felt_dybde = None

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag in ('meta', 'link', 'img', 'br', 'hr', 'input', 'source'):
            self._tom(tag, a)
            return
        self._stak.append(tag)
        d = len(self._stak)
        if tag == 'html': self.lang = a.get('lang', '')
        elif tag == 'title': self._i_titel = True
        elif tag == 'h1': self.h1 += 1
        elif tag == 'script' and a.get('type') == 'application/ld+json': self._ld = ['auto' if 'data-auto' in a else 'fast', '']
        cls = (a.get('class') or '').split()
        if 'faq' in cls and self._faq_dybde is None: self._faq_dybde = d
        if self._faq_dybde is not None and tag == 'details': self._details = ['', '']
        if self._details is not None and tag == 'summary': self._i_summary = True
        if 'data-ydelse' in a or 'data-pris' in a:
            self._blok = {'art': 'ydelse' if 'data-ydelse' in a else 'pris', 'id': a.get('id', ''), 'pris': (a.get('data-pris') or '').strip(), 'valuta': a.get('data-valuta') or 'DKK', 'navn': '', 'beskrivelse': ''}
            self._blok_dybde = d
        if self._blok is not None and ('data-navn' in a or 'data-beskrivelse' in a):
            self._felt = 'navn' if 'data-navn' in a else 'beskrivelse'; self._felt_dybde = d

    def _tom(self, tag, a):
        if tag == 'meta':
            k = a.get('name') or a.get('property')
            if k: self.meta[k] = a.get('content', '')
        elif tag == 'link':
            if a.get('rel') == 'canonical': self.canonical = a.get('href', '')
            if a.get('rel') == 'alternate' and a.get('hreflang'): self.hreflang[a['hreflang']] = a.get('href', '')
        elif tag == 'img' and 'alt' not in a: self.uden_alt += 1

    def handle_startendtag(self, tag, attrs):
        self._tom(tag, dict(attrs))

    def handle_endtag(self, tag):
        if tag in ('meta', 'link', 'img', 'br', 'hr', 'input', 'source'): return
        d = len(self._stak)
        if tag == 'title': self._i_titel = False
        if tag == 'script' and self._ld is not None: self.ld.append(tuple(self._ld)); self._ld = None
        if tag == 'summary': self._i_summary = False
        if tag == 'details' and self._details is not None:
            q, s = (re.sub(r'\s+', ' ', x).strip() for x in self._details)
            if q and s: self.faq.append((q, s))
            self._details = None
        if self._felt is not None and d == self._felt_dybde: self._felt = None
        if self._blok is not None and d == self._blok_dybde:
            b = self._blok; b['navn'] = re.sub(r'\s+', ' ', b['navn']).strip(); b['beskrivelse'] = re.sub(r'\s+', ' ', b['beskrivelse']).strip()
            (self.ydelser if b['art'] == 'ydelse' else self.priser).append(b); self._blok = None
        if self._faq_dybde is not None and d == self._faq_dybde: self._faq_dybde = None
        while self._stak:
            if self._stak.pop() == tag: break

    def handle_data(self, data):
        if self._i_titel: self.titel += data
        if self._ld is not None: self._ld[1] += data
        if self._details is not None: self._details[0 if self._i_summary else 1] += data
        if self._felt is not None and self._blok is not None: self._blok[self._felt] += data


def sider():
    for rod, mapper, filer in os.walk(ROD):
        mapper[:] = sorted(m for m in mapper if m not in SPRING and not m.startswith('.'))
        if 'index.html' in filer:
            yield os.path.join(rod, 'index.html')


def auto_ld(s, url, origin):
    graf = []
    if s.faq:
        graf.append({'@type': 'FAQPage', '@id': url + '#faq', 'url': url, 'inLanguage': s.lang,
                     'mainEntity': [{'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': a}} for q, a in s.faq]})
    for b in s.ydelser:
        if b['navn']:
            graf.append({'@type': 'Service', '@id': url + '#' + (b['id'] or re.sub(r'\W+', '-', b['navn'].lower())), 'name': b['navn'], 'description': b['beskrivelse'],
                         'provider': {'@id': origin + '/#org'}, 'url': url + ('#' + b['id'] if b['id'] else ''), 'inLanguage': s.lang})
    for b in s.priser:
        if b['navn'] and re.fullmatch(r'\d+(?:[.,]\d{1,2})?', b['pris']):
            graf.append({'@type': 'Offer', '@id': url + '#' + (b['id'] or 'pris'), 'name': b['navn'], 'description': b['beskrivelse'], 'price': b['pris'].replace(',', '.'),
                         'priceCurrency': b['valuta'], 'seller': {'@id': origin + '/#org'}, 'url': url + ('#' + b['id'] if b['id'] else '')})
    return {'@context': 'https://schema.org', '@graph': graf}


def udfyld(stille=False):
    """Trin 1: skriv den automatiske JSON-LD ind i hver side. Returnerer antal ændrede sider."""
    aendret = 0
    for f in sider():
        tekst = open(f, encoding='utf-8').read()
        if 'data-auto' not in tekst: continue
        s = Side(); s.feed(tekst)
        url = s.canonical or ''
        origin = re.match(r'https?://[^/]+', url).group(0) if re.match(r'https?://[^/]+', url) else ''
        data = json.dumps(auto_ld(s, url, origin), ensure_ascii=False).replace('</', '<\\/')
        ny = re.sub(r'<script type="application/ld\+json" data-auto>.*?</script>', lambda m: f'<script type="application/ld+json" data-auto>{data}</script>', tekst, count=1, flags=re.S)
        if ny != tekst:
            open(f, 'w', encoding='utf-8').write(ny); aendret += 1
    if not stille: print(f'Struktureret data opdateret i {aendret} sider.')
    return aendret


def tjek(streng=False):
    fejl, adv = [], []
    alle = {}
    for f in sider():
        s = Side(); s.feed(open(f, encoding='utf-8').read())
        alle[os.path.relpath(f, ROD)] = s
    canon = {s.canonical: r for r, s in alle.items()}
    for r, s in alle.items():
        noindex = 'noindex' in s.meta.get('robots', '')
        F = lambda m: fejl.append(f'{r}: {m}')
        A = lambda m: adv.append(f'{r}: {m}')
        if not s.lang: F('<html lang> mangler')
        t = H.unescape(s.titel.strip())
        if not t: F('<title> mangler')
        elif not 10 <= len(t) <= 65: A(f'titlen er {len(t)} tegn (bedst 10–65)')
        d = s.meta.get('description', '')
        if not d: F('meta description mangler')
        elif not 50 <= len(d) <= 160: A(f'beskrivelsen er {len(d)} tegn (bedst 50–160)')
        if noindex: continue
        if not s.canonical: F('canonical mangler')
        for k in ('og:title', 'og:description', 'og:url', 'og:image', 'twitter:card'):
            if not s.meta.get(k): F(f'{k} mangler')
        if s.meta.get('og:url') and s.canonical and s.meta['og:url'] != s.canonical: F('og:url og canonical er forskellige')
        if s.h1 != 1: F(f'{s.h1} <h1> på siden (skal være præcis én)')
        if s.uden_alt: F(f'{s.uden_alt} billede(r) uden alt-tekst')
        for art, indhold in s.ld:
            try: json.loads(indhold)
            except ValueError: F(f'JSON-LD ({art}) kan ikke læses')
        for sprog, href in s.hreflang.items():
            if sprog == 'x-default': continue
            if href not in canon: F(f'hreflang="{sprog}" peger på {href}, som ikke er en side her')
            elif s.canonical not in alle[canon[href]].hreflang.values(): F(f'hreflang="{sprog}" → {href} peger ikke tilbage')
        for b in s.priser:
            if not b['pris']: A(f'prisen »{b["navn"][:40]}« har ingen data-pris (kommer ikke med i struktureret data)')
        if '[KLADDE]' in open(os.path.join(ROD, r), encoding='utf-8').read(): (F if streng else A)('har stadig [KLADDE]-tekst')
    for r in ('partials',):
        for f in sorted(os.listdir(os.path.join(ROD, r))) if os.path.isdir(os.path.join(ROD, r)) else []:
            if '[KLADDE]' in open(os.path.join(ROD, r, f), encoding='utf-8').read(): (fejl if streng else adv).append(f'{r}/{f}: har stadig [KLADDE]-tekst')
    if streng: fejl, adv = fejl + adv, []
    for m in adv: print('  advarsel:', m)
    for m in fejl: print('  FEJL:', m)
    print(f'SEO-tjek: {len(alle)} sider, {len(fejl)} fejl, {len(adv)} advarsler.')
    return not fejl


if __name__ == '__main__':
    udfyld()
    sys.exit(0 if tjek('--streng' in sys.argv) else 1)
