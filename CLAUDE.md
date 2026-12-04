# CLAUDE.md – eksempel.dk

Dette er en skabelon. Claude udfylder den sammen med ejeren, når siden gøres til ejerens egen (prompt 3 på https://w24labs.com/kom-i-gang/ – engelsk: https://w24labs.com/en/get-started/). Svar ejeren på det sprog, ejeren skriver på.

- Bygget på W24Labs Free Site Kit (Wi24rd Site Kit-motoren). Ret functions/ og site-worker/ varsomt; hold `_headers` og `functions/_lib/headers.js` ens – testen tjekker det.
- Sprog: [udfyldes: begge / da / en – sat med build/opsaet.py --sprog]. Ved begge skal hver ændring laves på både den danske og den engelske side (fx `ydelser/` og `en/services/`), og nye sider står i `assets/sider.json` med begge stier.
- Farver: [udfyldes, hex]. Skrifter: [udfyldes], selvhostet i assets/fonts/. Tone: [du/I, stemning]. Forbillede: [link].
- Skriv kun fakta, ejeren har givet. Ingen 100 %-løfter. Kladder markeres [KLADDE]. Priser kun med tal, ejeren selv har givet.
- SEO: hver side har egen titel (10–65 tegn) og beskrivelse (50–160 tegn); canonical, og:url og hreflang skal passe med sidens adresse. Struktureret data bygges af build/seo.py ud fra teksten – skriv den ikke i hånden.
- Billeder: i assets/img/, højst 1600 px bredt (WebP eller JPEG; Mac: `sips -Z 1600`, ellers Python Pillow, hvis det findes), altid width, height, loading="lazy" (ikke på hero-billedet) og en alt-tekst, ejeren godkender. Flere billeder side om side: `<div class="billedraekke" style="--antal:3">` med `<figure>` (se README, »Billeder«). Kun billeder, ejeren har rettighederne til.
- Skærmtest: kør `.venv/bin/python build/skaermtest.py` (Playwright i .venv, se toppen af filen) efter designændringer og før første udgivelse. Se selv på skærmbillederne i skaermtest/, ret fejl, og kør igen til 0 fejl.
- Skills: skills/da/ og skills/en/ (installeres i ~/.claude/skills/). Er de installeret, så følg dem.
- SEO, når siden er online: prompten i README, »SEO, når siden er online«.
- CSP tillader ingen inline-scripts: JavaScript i assets/.
- Efter ændringer: `python3 -I build/sitemap.py && sh bump.sh`, `python3 -I build/seo.py` og `cd site-worker && npm test` (Windows: `py` i stedet for `python3`).

## Sådan udgives der (husk hver gang)
1. Lav ændringen, og vis den i forhåndsvisningen (`python3 -I build/preview.py 8787` → http://127.0.0.1:8787/). Udgiv ikke endnu.
2. Udgiv (commit + push til ejerens private GitHub-repo) kun når ejeren skriver "udgiv" eller "publish". Først skal tests og `build/seo.py` være grønne.
3. Cloudflare bygger fra repoet. Bed ejeren tjekke den rigtige side bagefter.
4. Hver kommandoblok starter med cd til den fulde sti.
5. Ingen hemmeligheder i filer, git eller chat. Secrets ligger kun i Cloudflare, og ejeren taster dem selv. Cloudflares GitHub-app har kun adgang til dette ene repo.
