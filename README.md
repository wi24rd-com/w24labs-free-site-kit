<p align="center"><img src="docs/banner.png" width="100%" alt="W24Labs Free Site Kit – Your website. Run by a prompt. Serverless, secure by design, free."></p>

# W24Labs Free Site Kit

*English: see [README.en.md](README.en.md).*

En gratis skabelon til din egen hjemmeside på Cloudflare. Bygget på Wi24rd Site Kit – samme motor som [w24labs.com](https://w24labs.com/) – men uden indhold: du gør den til din egen med Claude. Ingen server at passe, ingen PHP, ingen plugins og intet CMS – du ændrer siden ved at skrive til en AI, hvad du ønsker, og ser ændringen, før den går live.

**Den nemmeste vej:** [Kom i gang](https://w24labs.com/kom-i-gang/) har færdige prompts, du sætter ind i Claude én ad gangen. De følger trinnene herunder.
**Se den først:** [demo.w24labs.com](https://demo.w24labs.com/) viser kittet, præcis som det ser ud, før du gør det til dit eget.

- Én Cloudflare Worker serverer siderne. En lille middleware sætter fælles topbar og footer ind med HTMLRewriter (intet byggetrin).
- Dansk, engelsk eller begge dele: du vælger ved opsætningen.
- SEO er bygget ind fra start: titler, beskrivelser, canonical, hreflang, delingskort, sitemap, struktureret data og et tjek, der fanger fejl før udgivelse.
- Sikkerhedsheadere (HSTS, CSP, nosniff m.fl.) er slået til fra start, og footeren viser live-segl for DNSSEC, CAA, SPF og DMARC.
- Kontaktformular med Turnstile og dobbelt opt-in: beskeden sendes som mail via Resend til ejeren, først når afsenderen har bekræftet sin mail.
- Hver side kan hentes som Markdown af AI-agenter (`Accept: text/markdown` eller `/<sti>/index.md`), og fejl svarer struktureret (RFC 9457).

## Hvad kittet består af

Kittet er en tom skabelon med pladsholdere – ikke en færdig side.

- **Sider:** forside (hero, ydelser, om, spørgsmål, kontaktformular), **Ydelser** (en boks pr. ydelse med »det får du«, forløb og afslutning), **Priser** (tre pakker, momsnote og spørgsmål om pris), privatliv, 404 og offline. Fælles topbar med sprogskift og footer.
- **Sprog:** hver side findes på dansk (i roden) og engelsk (under `/en/`). Ved opsætningen vælger du begge, kun dansk eller kun engelsk.
- **Tekst:** pladsholdere markeret `[KLADDE]`, som skrives om med dine egne fakta. Privatlivsteksten og forklaringen ved kontaktformularen er skrevet på forhånd på begge sprog.
- **Billeder:** kun pladsholdere (logo med et »E«, delingsbillede og favicons). Ingen fotos.
- **Skrifter:** Inter og JetBrains Mono, selvhostet, med deres licenser (SIL OFL) i `assets/fonts/`.
- **SEO:** fuldt `<head>` på hver side (titel, beskrivelse, canonical, hreflang, Open Graph og Twitter-kort), sitemap.xml med sprogpar, robots.txt, llms.txt til AI-søgning, brødkrummer som struktureret data og automatisk FAQ-, ydelses- og prisdata (schema.org) bygget ud fra teksten på siden.
- **Cloudflare Web Analytics:** cookiefri besøgsstatistik, der slår til, når du har sat dit token (se nedenfor).
- **Motoren:** én Cloudflare Worker, sikkerhedsheadere, Markdown til AI-agenter og strukturerede fejl.
- **Kontaktformularen:** Turnstile, dobbelt opt-in, mail via Resend, højst 5 forsøg i minuttet, ubekræftede beskeder slettes efter 24 timer.
- **Målinger:** live-segl for DNSSEC, CAA, SPF og DMARC og linjen »Siden kom til dig fra …«.
- **Skills:** syv Skills til Claude i `skills/da/` og `skills/en/`: rette og udgive, design, tekst, SEO, sikkerhed, månedligt sundhedstjek og Huginn and Muninn (kun Mac).
- **Værktøjer:** `build/opsaet.py`, `build/preview.py`, `build/sitemap.py`, `build/seo.py`, `build/skaermtest.py`, `bump.sh` og 23 tests.

## Det skal du bruge

Mac eller Windows, et Claude-abonnement med Claude-appen på computeren, en gratis konto hos GitHub, Cloudflare og Resend, og et domæne. Værktøjer: git, Node.js (LTS), Python 3 og GitHub CLI (`gh`). På Windows køres kommandoerne i Git Bash, og `py` bruges i stedet for `python3`.

**Hvad koster det?** Alt fra os er gratis: kittet, vejledningen og Skills, og siden kan køre på Cloudflares gratisplan. Cloudflares DNS er gratis, så et .dk-domæne koster kun årsprisen hos Punktum dk eller din forhandler (andre domæner kan også ligge hos Cloudflare til kostpris), og Claude koster et abonnement, mens du bygger og ændrer siden. Begge dele betaler du direkte til udbyderne, og vi tjener intet på dem.

**Vores anbefaling: Claude Desktop.** Promptene er skrevet til Claude, og vi anbefaler Claude-appen til computeren ([hent den her](https://claude.com/download)). Claude Code er bygget ind som fanen Code: du vælger en mappe, og Claude læser filerne, retter dem og kører kommandoer med din tilladelse. Claude Design (designs og prototyper, i beta) ligger også i appen. Code-fanen kræver et betalt abonnement, fx Pro, mens du bygger siden, og når du vil ændre den. Siden kører videre uden. Den aktuelle pris står på [Kom i gang](https://w24labs.com/kom-i-gang/#det-skal-du-bruge).

**Brug en password manager.** Det er et program, der husker dine adgangskoder for dig og laver lange, tilfældige koder, så du kun skal huske én. Du har måske allerede en: Adgangskoder på iPhone og Mac eller Google Adgangskodeadministrator i Chrome og på Android. Andre kendte er Bitwarden, Proton Pass og 1Password. Vi anbefaler ikke en bestemt og får ikke noget for at nævne dem. Vælg en, der virker på både din computer og din telefon, før du opretter de nye konti, og slå to-faktor til på alle kontiene, gerne med en passkey.

*Ikke sponsoreret:* Vi er hverken sponsoreret eller betalt af Anthropic (Claude), Cloudflare, GitHub eller Resend. Vi anbefaler dem, fordi det er vores erfaring, at de virker bedst til netop den her opgave.

## Gør den til din

```bash
git clone --depth 1 https://github.com/wi24rd-com/w24labs-free-site-kit ~/Hjemmeside/firma.dk
cd ~/Hjemmeside/firma.dk && rm -rf .git                                 # din egen kopi uden vores historik
python3 -I build/opsaet.py --domaene firma.dk --navn "Firma ApS" --sprog begge   # eller --sprog da / --sprog en
python3 -I build/sitemap.py && sh bump.sh
cd site-worker && npm test && cd ..
python3 -I build/preview.py 8787                                        # http://127.0.0.1:8787/
```

`--sprog begge` giver dansk i roden og engelsk under `/en/` med et sprogskift i topbjælken. `--sprog da` fjerner de engelske sider. `--sprog en` lægger de engelske sider i roden (`/services/`, `/prices/`, `/privacy/`) og fjerner de danske. Valget træffes én gang, lige efter kopieringen.

### Dit eget design

Du behøver ikke bruge kittets design. Bed Claude om noget helt andet, giv links til sider, du synes er fede, eller tegn siden i hånden, tag et billede med telefonen, og læg det i chatten. Skill'en `hjemmeside-design` fortæller Claude, hvordan en skitse og forbilleder bruges. Lad dig gerne inspirere af andre sider, **men kopiér aldrig et helt design eller andres tekster, billeder og logo.** Løfterne gælder stadig, uanset designet: tests, `build/seo.py --streng`, skærmtesten og kontrast og tilgængelighed skal være i orden, før du udgiver. Eksempelprompts: [Kom i gang](https://w24labs.com/kom-i-gang/#eget-design).

### Flyt din nuværende hjemmeside

Har du allerede en hjemmeside, kan du pege Claude på den. Claude henter tekster, billeder og opbygning fra de sider, der er offentligt synlige, og bygger dem ind i kittet. Sider bag login, eller som først bygges af JavaScript, kommer ikke altid med; så lægger du selv tekst og billeder i chatten. **Tag kun det med, du ved, du har ret til:** dine egne tekster er dine, men fotos kan være købt til det gamle bureau, og designet kan være et købt tema. Webshop, booking, blog med kommentarer og medlemslogin kan ikke flyttes. Claude lægger omdirigeringer (301) fra de gamle adresser i `_redirects` og noterer dem i FLYTNING.md, så links og Google-resultater ikke går i stykker. Prompten står på [Kom i gang](https://w24labs.com/kom-i-gang/#flyt-side).

## Skills til Claude

`skills/` indeholder syv Skills – korte vejledninger, som Claude selv slår op i, når opgaven passer: `min-hjemmeside` (ret, vis og udgiv), `hjemmeside-design`, `hjemmeside-tekst`, `hjemmeside-seo`, `hjemmeside-sikkerhed`, `hjemmeside-sundhedstjek` og `huginn-muninn` (til det gratis Mac-program Huginn and Muninn; der er ingen Windows-udgave endnu). `skills/en/` har de samme på engelsk. Installér dem lige efter, at du har hentet kittet, så hjælper de allerede, når du gør siden til din. `huginn-muninn` giver først mening, når siden ligger på Cloudflare.

```bash
mkdir -p ~/.claude/skills && cp -R skills/da/* ~/.claude/skills/     # Code-fanen i Claude Desktop (Claude Code)
```

Til chatten i Claude-appen kan de hentes som zip på [Kom i gang](https://w24labs.com/kom-i-gang/#skills) og uploades under Customize → Skills. `skills/` er holdt ude af det, der udgives.

## SEO

- Hver side har sin egen titel (10–65 tegn) og beskrivelse (50–160 tegn). Det er dem, Google og delinger viser – skriv dem til mennesker.
- `python3 -I build/sitemap.py` bygger `sitemap.xml` og sidelisten i `llms.txt` og opdaterer sidernes strukturerede data, så den altid passer med teksten: spørgsmål i `.faq` bliver til FAQPage, bokse med `data-ydelse` til Service, og pakker med en pris i `data-pris` (fx `data-pris="1500"`) til Offer.
- `python3 -I build/seo.py --streng` tjekker alle sider og fejler, hvis der mangler noget, hvis hreflang-par ikke peger på hinanden, eller hvis der stadig står `[KLADDE]`. Kør det før første udgivelse.
- Ny side? Kopiér en eksisterende (fx `ydelser/`), ret titel, beskrivelse, canonical og `og:url`, tilføj den i `assets/sider.json` og i menuen i `partials/`, og kør sitemap og tests.
- Efter første udgivelse: tilføj sitet i Google Search Console og Bing Webmaster Tools, og indsend `https://dit-domæne/sitemap.xml`.

## Skærmtest på telefon, tablet og computer

`build/skaermtest.py` åbner alle sider i 7 størrelser – fra en lille telefon (360 px) til en stor skærm (1920 px) – tager skærmbilleder og finder typiske designfejl: vandret scroll, ting der stikker ud over kanten, billeder der mangler alt-tekst eller ikke kan hentes, JavaScript-fejl og sider, der ikke svarer 200. Som advarsler viser den for små knapper på telefon og tablet og meget lille tekst. Kør den, når du har gjort siden til din, før første udgivelse – og igen efter større ændringer af designet. Prompten til Claude står på [Kom i gang](https://w24labs.com/kom-i-gang/#skaermtest).

```bash
python3 -m venv .venv && .venv/bin/pip install playwright && .venv/bin/python -m playwright install chromium   # én gang
.venv/bin/python build/skaermtest.py                         # forhåndsvisningen, alle sider
.venv/bin/python build/skaermtest.py --url https://firma.dk   # den rigtige side, efter udgivelse
```

På Windows: `py -m venv .venv`, og `.venv/Scripts/` i stedet for `.venv/bin/`. Skærmbilleder og rapport lægges i `skaermtest/`. Den mappe og `.venv/` er holdt ude af git og af det, der udgives.

## SEO, når siden er online

Nogle ting kan først gøres, når siden er live: tjekke den rigtige adresse udefra, måle hastigheden, Google Search Console og Bing, Google Virksomhedsprofil og lokal synlighed. Sæt denne prompt ind i Claude i projektmappen, når siden er online – og igen hver tredje måned:

```text
SEO-gennemgang af min hjemmeside, nu hvor den er online. Du arbejder i mappen ~/Hjemmeside/<domæne>. Samme regler som før: forklar hvert trin med én sætning, vis mig hver ændring i forhåndsvisningen, udgiv kun, når jeg skriver "udgiv", og bed aldrig om adgangskoder eller koder i chatten.

1. Kør python3 -I build/seo.py --streng, og ret alt, det finder.
2. Tjek den rigtige side udefra med curl: forsiden, undersiderne, /robots.txt, /sitemap.xml og /llms.txt skal svare 200; http:// og www. skal sende videre til https://<domæne>/ med én omdirigering; canonical og hreflang skal pege på sidens egen adresse; og sitemap.xml må kun indeholde sider, der findes.
3. Søgeord: spørg mig, hvad mine kunder skriver i Google for at finde mig (3–5 fraser), og hvor jeg arbejder. Gennemgå derefter hver side: én h1, overskrifter i rækkefølge, en titel og beskrivelse der rummer den vigtigste frase på en naturlig måde, alt-tekst på alle billeder, og links mellem forside, Ydelser, Priser og kontakt. Skriv kun fakta, jeg har givet.
4. Hastighed: kør PageSpeed Insights (https://pagespeed.web.dev/) for forsiden på mobil, og ret det, der handler om billeder (størrelse, format, width/height, lazy loading), skrifter og layoutskift.
5. Lokal synlighed: har jeg en adresse eller et område, så tilføj LocalBusiness med navn, adresse, telefon og åbningstider i forsidens strukturerede data – kun med oplysninger, jeg giver dig – og hjælp mig med at oprette eller rette min Google Virksomhedsprofil. Jeg logger selv ind.
6. Google Search Console og Bing Webmaster Tools: hjælp mig med at bekræfte domænet (DNS-posten sætter du i Cloudflare, når jeg har sagt ja), indsende https://<domæne>/sitemap.xml og bede om indeksering af forsiden. Jeg logger selv ind.
7. Delingskortet: tjek, at og:image er 1200 × 630 og viser mit eget logo eller billede, og at titel og beskrivelse ser rigtige ud, når siden deles.
8. Skriv til sidst SEO.md med, hvad du har rettet, hvad der venter (fx indeksering), og 3–5 idéer til nye sider eller spørgsmål, der svarer på det, mine kunder søger efter. Mind mig om at køre denne prompt igen om tre måneder, når Search Console har data.
```

## Billeder

Læg billederne i chatten eller i mappen, og skriv fx: *»Indsæt de 3 billeder, jeg har lagt i chatten, på forsiden under »Om os«. Gør dem lige store, og sæt dem ved siden af hinanden.«*. Claude lægger dem i `assets/img/`, gør dem mindre (højst 1600 px bredt, WebP eller JPEG), giver dem `width`, `height`, `loading="lazy"` og en alt-tekst, du godkender, og bruger klassen `billedraekke`, der giver lige store billeder side om side og ét ad gangen på mobil:

```html
<div class="billedraekke" style="--antal:3">
  <figure><a href="/assets/img/vaerksted.webp" data-lysboks><img src="/assets/img/vaerksted.webp" width="1600" height="1200" loading="lazy" alt="Værkstedet set indefra"></a><figcaption>Værkstedet</figcaption></figure>
  …
</div>
```

`--antal` er antal billeder pr. række, og `--format` (fx `16/9`) bestemmer formatet; billederne beskæres pænt til samme størrelse. Klik åbner billedet stort (`data-lysboks`). Brug kun billeder, du selv har rettighederne til.

## Husk: sådan udgiver du

Det her er hverdagen, når siden kører. Gem afsnittet – og spring ingen trin over.

1. **Skriv til Claude**, hvad du vil have ændret, i almindelige ord.
2. **Se ændringen først** i forhåndsvisningen på din egen computer (`http://127.0.0.1:8787/`). Intet er udgivet endnu.
3. **Skriv »udgiv«**, når du er tilfreds. Claude kører tests og SEO-tjek, gemmer ændringen i git og sender den til dit private GitHub-repo. Cloudflare henter den derfra og lægger siden ud på et minut eller to.
4. **Tjek den rigtige side** bagefter. Er noget galt, så bed Claude om at rulle den seneste ændring tilbage og udgive igen.

Og husk altid:

- **Hemmeligheder taster du selv** i Cloudflare (Worker → Settings → Variables and Secrets) – aldrig i chatten, i en fil eller i git. Claude beder dig om det, når der er brug for det.
- **Cloudflare får kun adgang til ét repo**: det til din side. Vælg »Only select repositories«, når du forbinder GitHub.
- **Repoet er privat**, og to-faktor er slået til på GitHub og Cloudflare.
- **Kun det, du siger god for, kommer ud.** Claude udgiver aldrig uden at du har skrevet »udgiv«.

## Læg siden på Cloudflare

1. Privat GitHub-repo: `git init -b main && git add -A && git commit -m "Første udgave"` og `gh repo create firma.dk --private --source . --push`.
2. `cd site-worker && npx wrangler login`, derefter `npx wrangler kv namespace create bekraeft` og `npx wrangler kv namespace create bekraeft --preview`. Sæt de to id'er i `wrangler.toml`.
3. Cloudflare → Workers & Pages → Create → Import a repository. Giv Cloudflares GitHub-app adgang til kun dette repo. *Root directory* `site-worker`, deploy-kommando `npx wrangler deploy`. Custom domains står i `wrangler.toml`; wrangler opretter DNS og certifikat. Er domænet ikke aktivt endnu: sæt `workers_dev = true` midlertidigt, og kommentér `routes` ud.

## Cloudflare Web Analytics

Cookiefri besøgsstatistik fra Cloudflare: ingen cookies, ingen localStorage og ingen IP-adresser gemt, så der skal ikke være et cookiebanner.

1. Cloudflare → Analytics & Logs → Web Analytics → Add a site. Skriv dit domæne, og vælg den manuelle opsætning med et JavaScript-snippet.
2. Kopiér tokenet fra snippet'et (32 tegn efter `"token":`). Det er offentligt – det er ikke en hemmelighed.
3. Sæt det i `site-worker/wrangler.toml` under `[vars]`: `WEB_ANALYTICS_TOKEN = "…"`, og udgiv.

Site-workeren sætter selv beaconen ind på alle sider, men kun når tokenet er sat, og kun i produktion – ikke i previews. CSP'en tillader den allerede. Privatlivssiden fortæller det på begge sprog.

## Kontaktformularen

1. Cloudflare → Turnstile → Add widget (værtsnavne: domænet og www). Det offentlige site-key sættes som `TURNSTILE_SITEKEY` under `[vars]` og `[previews.vars]`.
2. Resend: verificér domænet, og sæt `BESKED_FRA`.
3. Secrets taster du selv i Cloudflare (Worker → Settings → Variables and Secrets): `TURNSTILE_SECRET`, `RESEND_API_KEY` og `BESKED_TIL` (din egen mail). Indtil `TURNSTILE_SECRET` er sat, er formularen lukket.

## Struktur

```
index.html, en/                Forsiden på dansk og engelsk
ydelser/, en/services/         Sideskabelon: ydelser
priser/, en/prices/            Sideskabelon: priser
privatliv/, en/privacy/        Privatliv (dataansvarlig udfyldes)
404.html, offline.html         Fejlside (begge sprog i én fil) og offline-side
partials/                      topbar, sidenav og footer pr. sprog (.da.html / .en.html) – sættes ind af site-workeren
assets/                        site.css (farver i :root), site.js, kontakt.js, tema.js, sider.json (sidekort og sprogpar), fonts/, img/
functions/_lib/                Middlewaren: side.js, sprog.js, headers.js, markdown.js, fejl.js, tael.js, ip.js, vaern.js, bekraeft.js, besked.js
functions/api/                 kant.js, segl.js, kontakt.js, bekraeft.js
site-worker/                   Site-workeren (router, wrangler.toml, tests)
build/                         opsaet.py, preview.py, sitemap.py, seo.py
```

## DNS-sikkerhed

Slå DNSSEC til, tilføj CAA, SPF og DMARC, og tjek seglene i footeren.

## Sikkerhed

Slå to-faktor til på GitHub og Cloudflare. Skriv aldrig adgangskoder, nøgler eller koder i en chat eller i filer – de hører kun hjemme i Cloudflare som secrets.

## Fortæl os, hvordan det gik

Vi bliver vanvittigt glade, hvis du skriver et par linjer om, hvordan installationen og opsætningen gik. Skriv gerne, hvor lang tid det tog, og hvor vant du er til it – fx nybegynder, øvet eller it-professionel – så vi kan fortælle de næste, hvad de kan regne med. Det tager to minutter i kontaktformularen på [w24labs.com](https://w24labs.com/#kontakt).

## Support og fejl

En AI svarer aldrig helt ens to gange. Derfor kan et trin se lidt anderledes ud hos dig end hos andre, selvom resultatet ender næsten det samme. Kittet er gratis og kommer uden support. Går noget galt, så bed din AI om at finde og rette fejlen – det er også det første, vi selv ville gøre. Har du spørgsmål, så stil dem til din AI først; den kan læse hele projektet.

Har du fået en prompt til at virke bedre, eller ved du, hvad der kunne have været bedre, må du meget gerne sende os det via kontaktformularen på [w24labs.com](https://w24labs.com/#kontakt). Fejl i selve koden kan du melde under [Issues](https://github.com/wi24rd-com/w24labs-free-site-kit/issues).

## Kreditering

Footeren siger »Lavet med W24Labs Free Site Kit« med et link hertil. Det er ikke et krav, men lad den gerne stå: hver side, der viser linjen, hjælper med at udbrede metoden – sider uden server, PHP og plugins, der er sikre fra start – og dermed med at gøre internettet lidt mere sikkert.

## Licens

W24Labs Free Site Kit er udgivet under Apache License 2.0 (se LICENSE og NOTICE). Kittet bygger på motoren [Wi24rd Site Kit](https://github.com/wi24rd-com/Wi24rd-Site-Kit), som er udgivet under MIT. Du må bruge, ændre og videregive koden, også kommercielt. Videregiver du selve koden, skal LICENSE og NOTICE følge med. Indholdet, du skriver på din side, er dit.
