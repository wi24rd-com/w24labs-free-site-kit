---
name: min-hjemmeside
description: Ret, vis og udgiv min hjemmeside, der er bygget på W24Labs Free Site Kit. Brug den, når jeg beder om en ændring på hjemmesiden, en ny side, et nyt billede eller ny tekst, eller skriver "udgiv".
---

# Min hjemmeside

Hjemmesiden ligger i en mappe under ~/Hjemmeside/ (mappen hedder som domænet; på Windows C:\Users\<navn>\Hjemmeside\). Den er bygget på W24Labs Free Site Kit og udgives via ejerens private GitHub-repo til Cloudflare. Ejeren er ikke programmør: forklar med almindelige ord, og vis resultatet frem for koden.

## Mac og Windows

Kommandoerne virker i Terminal på Mac og i Git Bash på Windows. Eneste forskel: på Windows hedder Python `py` i stedet for `python3`. Tjek med `command -v python3`, hvilken der findes, og brug den rigtige.

## Andre Skills

Brug `hjemmeside-design` ved designvalg, `hjemmeside-tekst` ved tekster, `hjemmeside-seo` ved synlighed på Google og i AI-søgning, `hjemmeside-sikkerhed` ved alt med nøgler, konti, DNS og persondata, `hjemmeside-sundhedstjek`, når ejeren beder om et tjek, og `huginn-muninn` ved spørgsmål om angreb, robotter og besøgende (kun hvis ejeren bruger programmet).

## Før du retter

1. Find projektmappen under ~/Hjemmeside/. Er der flere, så spørg hvilken.
2. Læs CLAUDE.md i projektmappen. Husreglerne der (sprog, farver, tone, skrifter, hvad der må stå på siden) går forud for alt andet.
3. Kør `git status` og `git pull`, så du arbejder på den nyeste udgave. Er der uudgivne ændringer fra sidst, så fortæl det, før du går videre.

## Sådan retter du

- Lav én ændring ad gangen, og kun den, ejeren bad om.
- Skriv kun det, ejeren har givet dig, eller det, der står i projektmappen. Opfind aldrig priser, kunder, anmeldelser, certificeringer eller tal. Mangler du en oplysning, så spørg, eller skriv en tydelig kladde markeret [KLADDE].
- Sprog: står der i CLAUDE.md, at siden er på både dansk og engelsk, så ret begge sider (fx `ydelser/` og `en/services/`), og spørg, hvis du ikke har den engelske tekst.
- Billeder: læg dem i assets/img/, højst 1600 px bredt (WebP eller JPEG), med width, height, loading="lazy" (ikke på hero-billedet) og en alt-tekst, ejeren godkender. Flere billeder side om side: klassen `billedraekke` (se README, »Billeder«).
- Ny side: kopiér en eksisterende side, ret titel, beskrivelse, canonical og og:url, og tilføj den i menuen i partials/ og i assets/sider.json (med begge sprog, hvis siden har to).
- JavaScript skal ligge i assets/ (sikkerhedsreglerne tillader ikke inline-scripts).
- Ret ikke i functions/ og site-worker/, medmindre ejeren har bedt om noget, der kræver det. Hold `_headers` og `functions/_lib/headers.js` ens.

## Vis ændringen

1. Kør `python3 -I build/sitemap.py && sh bump.sh`, `python3 -I build/seo.py` og `cd site-worker && npm test`.
2. Har du ændret design eller layout, så kør skærmtesten: `.venv/bin/python build/skaermtest.py` (Windows: `.venv/Scripts/python`). Er Playwright ikke installeret, så se toppen af build/skaermtest.py.
3. Start forhåndsvisningen: `python3 -I build/preview.py 8787`, og bed ejeren åbne http://127.0.0.1:8787/ på den side, der er ændret.
4. Fortæl kort, hvad du har ændret, og spørg: "Skal jeg udgive?"

## Udgiv (kun når ejeren skriver "udgiv" eller "ja" til den viste ændring)

1. Tests og `python3 -I build/seo.py --streng` skal være grønne. Der må ikke stå `[KLADDE]` nogen steder.
2. Søg i de ændrede filer efter noget, der ligner nøgler eller adgangskoder. Finder du noget: stop, og forklar.
3. Hver kommandoblok starter med cd til den fulde sti:

```bash
cd "$HOME/Hjemmeside/<domæne>" && git add -A && git commit -m "<kort beskrivelse>" && git push
```

Cloudflare lægger den nye udgave ud af sig selv på et minut eller to. Bed ejeren åbne https://<domæne>/ og se, at ændringen er der. Skriv en linje i LOGBOG.md med dato og hvad der blev udgivet.

Har ejeren skrevet i CLAUDE.md, at de selv vil udgive, så giv dem kommandoblokken i stedet for at køre den.

## Hvis noget går galt

- Testene fejler: ret fejlen, eller fortryd ændringen med `git restore`, og forklar, hvad der skete.
- Push afvises: kør `gh auth status`. Er ejeren logget ud, så bed dem godkende `gh auth login` i browseren.
- Siden er nede efter en udgivelse: rul tilbage i Cloudflare (Workers & Pages → workeren → Deployments), og tilbyd at fortryde ændringen med `git revert`.
- Læs OPSAETNING.md og README.md, hvis du skal vide, hvordan noget er sat op.
- Kittet kommer uden support. Find og ret fejlen sammen med ejeren. Er der en fejl i selve kittets kode, kan den meldes på https://github.com/wi24rd-com/w24labs-free-site-kit/issues.

## Aldrig

- Bed aldrig om adgangskoder, koder eller API-nøgler i chatten, og skriv dem aldrig i filer. Hemmeligheder taster ejeren selv ind i Cloudflare.
- Slet aldrig sider, historik eller DNS-poster, uden at ejeren udtrykkeligt har bedt om det.
- Udgiv aldrig, uden at ejeren har sagt ja til den viste ændring.
