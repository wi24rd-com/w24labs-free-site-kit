---
name: hjemmeside-tekst
description: Skriv og ret tekster på min hjemmeside (W24Labs Free Site Kit) på klart dansk eller engelsk, uden opfundne fakta. Brug den ved nye tekster, omskrivning, nyheder, overskrifter, metabeskrivelser og alt-tekster.
---

# Tekster på min hjemmeside

## Grundregler

- Skriv kun fakta, ejeren har givet, eller som står i projektmappen. Opfind aldrig priser, kunder, citater, anmeldelser, certificeringer, årstal, tal eller garantier. Mangler du noget, så spørg, eller skriv en tydelig kladde markeret [KLADDE].
- Ingen 100 %-løfter ("altid", "garanteret", "fuldstændig sikker").
- Tone og tiltale (du eller I) følger husreglerne i CLAUDE.md. Spørg første gang, hvis det ikke står der, og skriv svaret ind.
- Er siden på både dansk og engelsk, så skal begge sider følge med. Oversæt ikke navne, priser eller fakta forkert: spørg, hvis du er i tvivl.

## Klart sprog

- Det vigtigste først: hvad tilbyder ejeren, til hvem, og hvad skal læseren gøre nu.
- Korte sætninger (under ca. 20 ord), korte afsnit (2–4 linjer), almindelige ord frem for fagsprog og buzzwords.
- Aktiv form: "Vi leverer inden for to dage", ikke "Levering foretages".
- Én tydelig opfordring pr. sektion ("Ring på …", "Skriv til os").
- Tjek stavning og kommaer, og at navne, telefonnumre, adresser og CVR står præcis, som ejeren gav dem.

## SEO og AI-søgning

- Hver side har én h1 med det, siden handler om, og en unik titel (10–65 tegn) og beskrivelse (50–160 tegn). `build/seo.py` tjekker længderne.
- Skriv byen eller området ind, hvis ejeren har lokale kunder.
- Alt-tekst på billeder beskriver indholdet ("Køkken i lys eg med kogeø"), ikke "billede1".
- Spørgsmål og svar i en `.faq`-boks, ydelser med `data-ydelse` og pakker med en pris i `data-pris` bliver automatisk til struktureret data, når du kører `python3 -I build/sitemap.py`. Skriv ikke struktureret data i hånden.
- `llms.txt`: indledningen er ejerens egen tekst (kort: hvad, hvem, hvor). Sidelisten skrives af `build/sitemap.py`.
- Søgeord, lokal synlighed og Search Console i dybden: Skill `hjemmeside-seo`.

## Når teksterne flyttes fra en gammel hjemmeside

- Ejerens egne tekster må tages med. Skriv dem igennem efter reglerne her, men bevar fakta, og vis ejeren, hvad du har ændret.
- Tekster, ejeren ikke selv har skrevet (fx fra et bureau eller en leverandør), tager du kun med, hvis ejeren bekræfter, at de har ret til dem.
- Hent kun offentlige sider. Kommer en side ikke med (login, JavaScript), så bed ejeren lægge teksten i chatten.
- Hold styr på gamle adresser i FLYTNING.md, så der kan laves omdirigeringer.

## Arbejdsgang

1. Spørg efter stikord eller en eksisterende tekst.
2. Skriv et forslag, vis det i forhåndsvisningen, og fremhæv, hvad der er ændret.
3. Ret efter ejerens kommentarer. Kør `python3 -I build/seo.py --streng` før udgivelse. Udgiv først, når ejeren skriver "udgiv".
