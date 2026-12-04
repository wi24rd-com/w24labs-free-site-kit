#!/bin/sh
# Kør efter ændringer i assets/*.css, assets/*.js eller assets/sider.json: opdaterer ?v= i alle html-filer (undtagen gammel/).
# Versionen er en hash af alle css/js/json-filer direkte i assets/, så én ændring giver ny ?v= overalt.
cd "$(dirname "$0")" || exit 1
if command -v md5 >/dev/null 2>&1; then h() { md5 -q "$1"; }; else h() { md5sum "$1" | cut -c1-32; }; fi
filer=$(find assets -maxdepth 1 -type f \( -name '*.css' -o -name '*.js' -o -name '*.json' \) | sort)
v=$(for f in $filer; do h "$f"; done | ( command -v md5 >/dev/null 2>&1 && md5 -q || md5sum | cut -c1-32 ) | cut -c1-8)
# Regulært udtryk over de filnavne, der findes (punktum escapes)
navne=$(for f in $filer; do basename "$f" | sed 's/\./\\./g'; done | paste -sd'|' -)
for f in $(find . -name '*.html' -not -path './node_modules/*' -not -path './worker/*' -not -path './site-worker/*' -not -path './.wrangler/*'); do
  if sed --version >/dev/null 2>&1; then sed -i -E "s#(/assets/($navne))(\?v=[0-9a-zA-Z]+)?\"#\1?v=$v\"#g" "$f"; else sed -i '' -E "s#(/assets/($navne))(\?v=[0-9a-zA-Z]+)?\"#\1?v=$v\"#g" "$f"; fi
done
if [ -f sitemap.xml ]; then d=$(date +%F); if sed --version >/dev/null 2>&1; then sed -i -E "s#<lastmod>[0-9-]+</lastmod>#<lastmod>$d</lastmod>#g" sitemap.xml; else sed -i '' -E "s#<lastmod>[0-9-]+</lastmod>#<lastmod>$d</lastmod>#g" sitemap.xml; fi; fi
echo "v=$v"
