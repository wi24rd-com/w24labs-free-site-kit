---
name: hjemmeside-seo
description: Gør min hjemmeside (W24Labs Free Site Kit) nem at finde på Google, Bing og i AI-assistenter. Brug den ved SEO, "hvorfor kan jeg ikke findes", søgeord, titler og beskrivelser, lokal synlighed, Google Virksomhedsprofil, Search Console, struktureret data og llms.txt.
---

# SEO og synlighed for min hjemmeside

Ejeren er en lille virksomhed. Målet er, at de rigtige kunder kan finde siden, når de søger på det, ejeren tilbyder, dér hvor ejeren arbejder. Det gælder alle brancher: håndværker, frisør, konsulent, butik, klinik osv.

## Ærlighed først

- Lov aldrig placeringer ("nummer 1 på Google"), trafik eller et antal kunder. Ingen kan love det. Sig, at SEO gør det lettere for søgemaskiner og AI at forstå og stole på siden, og at det tager uger til måneder.
- Opfind aldrig anmeldelser, kunder, priser, certificeringer eller adresser, heller ikke i struktureret data. Struktureret data skal svare til det, der står synligt på siden.
- Ingen tricks: intet søgeordsfyld, ingen skjult tekst, ingen købte links og ingen falske bysider for byer, ejeren ikke betjener.

## 1. Find søgeordene sammen med ejeren

1. Spørg: hvad sælger du, til hvem, hvor (by eller område), og hvad ville en kunde skrive i Google? Skriv svarene i CLAUDE.md under "Søgeord".
2. Lav 5–10 søgefraser i kundens sprog, fx "elektriker Odense" eller "bogholder for små virksomheder". Én hovedfrase pr. side.
3. Brug ikke betalte værktøjer eller påståede søgetal. Har ejeren data i Search Console, så brug dem i stedet for gæt.

## 2. Hver side

- Én `<h1>` med sidens emne og gerne hovedfrasen. Overskrifter i rækkefølge.
- Unik titel (10–65 tegn), fx "Ydelse i By – Firmanavn", og unik beskrivelse (50–160 tegn), der får folk til at klikke.
- `canonical`, `og:url` og `hreflang` peger på sidens egen adresse. Er siden på to sprog, peger hreflang-parret på hinanden.
- Teksten svarer på det, kunden spørger om: hvad, hvor, pris eller fra-pris, hvis ejeren vil, og hvordan man booker. Brug Skill `hjemmeside-tekst` til selve teksten.
- Billeder: beskrivende alt-tekst og filnavne (`koekken-eg-odense.webp`), og hold dem små.
- Links mellem siderne med beskrivende linktekst (ikke "klik her").
- Kør `python3 -I build/seo.py --streng`. Den fejler, hvis noget mangler, hvis hreflang-par ikke passer, eller hvis der står `[KLADDE]`.

## 3. Lokal synlighed

- Navn, adresse og telefon skal stå ens overalt: på siden, i footeren, i struktureret data, i Google Virksomhedsprofil og i Krak eller De Gule Sider.
- **Google Virksomhedsprofil** (business.google.com) er ofte det vigtigste for en lokal virksomhed. Ejeren opretter og bekræfter den selv med sin Google-konto. Claude kan vise vejen og skrive beskrivelsen, men taster aldrig ejerens login.
- Bed tilfredse kunder om anmeldelser på Google. Skriv aldrig anmeldelser selv.
- Én side pr. ydelse er bedre end én side pr. by.

## 4. Struktureret data

- Kittet bygger selv FAQPage, Service og Offer ud fra teksten (`.faq`, `data-ydelse`, `data-pris`) i `<script type="application/ld+json" data-auto>`, når du kører `python3 -I build/sitemap.py`. Ret teksten, ikke JSON'en.
- LocalBusiness (eller en mere præcis type som `HairSalon` eller `Electrician`) lægges i forsidens `<head>` i et separat `<script type="application/ld+json">` uden `data-auto`: navn, url, logo, telefon, adresse, åbningstider og `sameAs` med ejerens profiler. Kun oplysninger, der står på siden.
- JSON-LD er data, ikke script, og CSP'en tillader det. Sæt det ind som statisk tekst i HTML'en, aldrig via JavaScript.
- Tjek med validator.schema.org og Googles Rich Results Test. Sig ærligt, at Google selv bestemmer, om der vises ekstra info i resultaterne.

## 5. Teknik (kittet klarer det meste)

- `sitemap.xml` og sidelisten i `llms.txt`: kør `python3 -I build/sitemap.py` (Windows: `py`) efter nye sider.
- `robots.txt` tillader alt og peger på sitemap. Spørg ejeren, før AI-crawlere blokeres: blokering betyder, at AI-assistenter ikke kan anbefale siden.
- HTTPS, hastighed og mobil: Skill `hjemmeside-sundhedstjek` og skærmtesten (`build/skaermtest.py`). Store billeder er den hyppigste synder.
- Ingen `noindex` på sider, der skal findes.

## 6. Bliv fundet af AI-assistenter

- `llms.txt` i roden: indledningen er en kort beskrivelse af virksomheden (hvad, hvem, hvor, kontakt). Hold den opdateret.
- Kittet serverer hver side som Markdown (`/<sti>/index.md`) og `/llms-full.txt`, så AI kan læse indholdet rent.
- AI-assistenter anbefaler virksomheder, der beskrives klart og ens mange steder: samme navn, ydelser og by på siden, i Google Virksomhedsprofil, i Krak og på sociale medier.
- Skriv svar på typiske kundespørgsmål i en FAQ på siden. Det er dét, AI citerer.
- Lov ikke, at siden dukker op i ChatGPT, Claude eller Perplexity. Man kan kun gøre det let for dem.

## 7. Search Console og Bing

- **Google Search Console** (search.google.com/search-console): tilføj domænet, bekræft med en TXT-post i Cloudflare DNS (Claude må oprette den efter ejerens "ja"), og indsend `https://<domæne>/sitemap.xml`. Ejeren logger selv ind.
- **Bing Webmaster Tools** (bing.com/webmasters): importér fra Search Console.
- De første tal kommer efter nogle dage. Se dem igen efter en måned.

## Månedlig rutine (en del af sundhedstjekket)

1. Search Console: hvilke søgninger viser siden, klik, og sider med fejl under "Sider".
2. Er alle sider i sitemap indekseret? Er der nye fejl?
3. Er titler og beskrivelser stadig rigtige? Står der forældede priser, åbningstider eller ydelser?
4. Svarer Google Virksomhedsprofil og siden til hinanden?
5. Foreslå én konkret forbedring ad gangen. Ret intet uden at spørge, og udgiv kun efter "udgiv".
