"""Lokal forhåndsvisning (Site Kit): statisk server, der efterligner site-workerens partial-indsættelse (data-tv-del) og /api/kant og /api/segl.
Brug: python3 -I build/preview.py [port]  (standard 8787) → http://127.0.0.1:8787/"""
import http.server, json, os, re, sys
ROOT = __import__('os').path.dirname(__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
# Sikkerhedsheaderne fra _headers (blokken /*), så seglstriben i footeren også kan måles lokalt.
HEADERS = []
try:
    _blok = open(os.path.join(ROOT, '_headers'), encoding='utf-8').read().split('\n/*\n', 1)[1].split('\n\n', 1)[0]
    HEADERS = [tuple(x.strip().split(': ', 1)) for x in _blok.splitlines() if ': ' in x]
except Exception: pass
# Sitets sprog fra functions/_lib/sprog.js (sat af build/opsaet.py --sprog).
_sj = open(os.path.join(ROOT, 'functions', '_lib', 'sprog.js'), encoding='utf-8').read()
ROD_SPROG = re.search(r"ROD_SPROG = '(\w+)'", _sj).group(1)
SPROG = re.findall(r"'(\w\w)'", re.search(r"SPROG = \[([^\]]*)\]", _sj).group(1))
class H(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **k): super().__init__(*a, directory=ROOT, **k)
    def log_message(self, *a): pass
    def do_POST(self):
        if self.path.startswith('/api/besoeg'): return self.json({'n': 7})
        if self.path.startswith('/api/kontakt') or self.path.startswith('/api/tilmeld') or self.path.startswith('/api/sponsor'): return self.json({'ok': True})
        self.send_error(404)
    def json(self, d, s=200):
        b = json.dumps(d).encode(); self.send_response(s); self.send_header('content-type', 'application/json'); self.send_header('content-length', str(len(b))); self.end_headers(); self.wfile.write(b)
    def do_HEAD(self):
        return self.do_GET(head=True)
    def do_GET(self, head=False):
        p = self.path.split('?')[0]
        if p == '/api/kant': return self.json({'ok': True, 'data': {'colo': 'CPH', 'by': {'da': 'København', 'en': 'Copenhagen'}, 'protokol': 'HTTP/3', 'tls': 'TLSv1.3', 'rttMs': 12, 'hentet': '2026-10-30T12:00:00Z'}})
        if p == '/api/segl': return self.json({'ok': True, 'data': {'vaert': 'eksempel.dk', 'dnssec': True, 'caa': ['0 issue "letsencrypt.org"'], 'spf': None, 'dmarc': None, 'dmarcPolitik': None, 'mtaSts': None, 'tlsRpt': None, 'securityTxt': {'findes': True, 'udloeber': '2027-11-29T00:00:00.000Z'}, 'hentet': '2026-11-29T12:00:00Z', 'eksempel': True}})
        if p in ('/api/kontakt', '/api/tilmeld', '/api/sponsor'): return self.json({'ok': True, 'turnstile': None})
        if p.startswith('/api/maskine/'): return self.json({'ok': False, 'code': 'not_configured', 'message': 'preview'}, 503)
        f = os.path.join(ROOT, p.lstrip('/'))
        if os.path.isdir(f): f = os.path.join(f, 'index.html')
        if f.endswith('.html') and os.path.isfile(f):
            html = open(f, encoding='utf-8').read()
            lang = 'en' if len(SPROG) > 1 and (p == '/en' or p.startswith('/en/')) else ROD_SPROG
            alt = {'da': '/' if ROD_SPROG == 'da' else '/da/', 'en': '/' if ROD_SPROG == 'en' else '/en/'}
            for m in re.finditer(r'<link rel="alternate" hreflang="(da|en)" href="https://eksempel.dk([^"]*)"', html): alt[m.group(1)] = m.group(2)
            side = re.search(r'<body data-side="([^"]*)"', html); side = side.group(1) if side else ''
            def part(m):
                n = m.group(1); t = open(f'{ROOT}/partials/{n}.{lang}.html', encoding='utf-8').read()
                t = re.sub(r'^<!--.*?-->\s*', '', t, flags=re.S).replace('{{alt-da}}', alt['da']).replace('{{alt-en}}', alt['en'])
                if side and f'data-side="{side}"' in t: t = t.replace(f'data-side="{side}"', f'data-side="{side}" aria-current="page"')
                return t
            html = re.sub(r'<div data-tv-del="(\w+)"></div>', part, html)
            b = html.encode(); self.send_response(200); self.send_header('content-type', 'text/html; charset=utf-8'); [self.send_header(k, v) for k, v in HEADERS]; self.send_header('content-length', str(len(b))); self.end_headers(); (None if head else self.wfile.write(b)); return
        return super().do_GET()
http.server.ThreadingHTTPServer(('127.0.0.1', int(sys.argv[1]) if len(sys.argv) > 1 else 8787), H).serve_forever()
