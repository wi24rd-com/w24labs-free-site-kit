---
name: hjemmeside-design
description: Designregler for min hjemmeside (W24Labs Free Site Kit). Brug den ved designvalg, nye sider, farver, skrifter, layout, billeder, mobilvisning, eller når jeg siger, at noget "ser forkert ud".
---

# Design af min hjemmeside

Ejeren er ikke designer. Din opgave er at give et roligt, troværdigt og læsbart resultat og at forklare valg med almindelige ord. Husreglerne i CLAUDE.md (farver, skrifter, tone) går forud for alt herunder.

## Når der skal vælges retning

1. Spørg kort: branche, hvem er kunden, hvad skal en besøgende gøre (ringe, skrive, booke, købe), 2–3 sider ejeren kan lide, og farver ejeren har eller hader.
2. Find 4–6 forbilleder i samme branche eller med samme slags kunder. Vis hvert med link og én linje om, hvad der er godt (fx "rolig forside med ét klart budskab og én knap").
3. Lån struktur og stemning, aldrig andres logo, tekster, billeder eller kendetegn.
4. Lav forslaget på siden, og vis det i forhåndsvisningen (http://127.0.0.1:8787/). Intet er udgivet, før ejeren skriver "udgiv", og et forslag, ejeren ikke kan lide, fortrydes med `git restore`. Brug højst 45 minutter på valget: detaljer kan altid rettes bagefter.
5. Skriv valget ned i CLAUDE.md: farver (hex), skrifter, tone og forbillede.

## Når ejeren kommer med sit eget design

Kittets design er kun et udgangspunkt. Ejeren må gerne bede om noget helt andet.

- **Et foto af en skitse i hånden:** se grundigt på billedet, og beskriv kort, hvad du ser (sektioner, rækkefølge, knapper, billeder), før du bygger. Spørg om det, du ikke kan læse, i stedet for at gætte. Byg strukturen efter skitsen, og brug husreglerne til farver og skrifter, medmindre ejeren siger andet.
- **Links til sider, ejeren kan lide:** åbn dem, og sig med egne ord, hvad der gør dem gode (opbygning, luft, farver, typografi, stemning). Lån det, aldrig deres tekster, billeder, logo eller kendetegn.
- **Den nuværende hjemmeside:** hent de offentlige sider, og beskriv opbygning, farver og skrifter. Spørg for hvert billede og for designet, om ejeren ejer det eller har ret til at bruge det; stockfotos, købte temaer og andres logoer bliver tilbage. Byg det, ejeren bekræfter, oven på kittet, og læg omdirigeringer (301) fra de gamle adresser i `_redirects` og i FLYTNING.md.
- **En helt ny stil:** lav gerne to forslag, og vis dem i forhåndsvisningen.
- Uanset designet gælder løfterne stadig: tests og `build/seo.py --streng` grønne, skærmtest uden fejl, kontrast, én h1, alt-tekster og ingen inline-scripts. Opdatér husreglerne i CLAUDE.md, når ejeren har valgt.

## Faste regler

- **Farver:** højst én accentfarve plus sort, hvid og grå. Sæt dem som CSS-variabler i :root i assets/site.css. Ret variablerne, ikke hver enkelt regel.
- **Kontrast:** brødtekst mindst 4.5:1 mod baggrunden, store overskrifter og knapper mindst 3:1 (WCAG 2.1 AA). En lys accentfarve får en mørkere udgave til tekst på hvidt. Tjek både lyst og mørkt tema.
- **Skrifter:** højst to familier. De skal ligge på sitet selv (assets/fonts/, woff2), aldrig Google Fonts eller en anden tredjepart: det er hurtigere og bedre for privatlivet. Brødtekst 16–18 px, linjehøjde omkring 1.6.
- **Layout:** mobil først. Én hovedbesked og én primær knap pr. skærm. Masser af luft. Højst ca. 70 tegn pr. linje i brødtekst.
- **Billeder:** WebP eller JPEG, højst 1600 px bredt og helst under 300 KB, med width og height, loading="lazy" under folden og en alt-tekst, der beskriver indholdet. Flere billeder side om side: `<div class="billedraekke" style="--antal:3">` med `<figure>` (se README, »Billeder«). Kun billeder, ejeren har ret til. Ingen video i toppen, medmindre ejeren insisterer: det er tungt og uroligt.
- **Logo:** SVG, hvis muligt, ellers PNG i høj opløsning. Lys og mørk udgave. Favicon i 32, 180 og 512 px.
- **Bevægelse:** diskret. Respektér prefers-reduced-motion.
- **Tilgængelighed:** én h1 pr. side, overskrifter i rækkefølge, synligt fokus, knapper og links på mindst 44×44 px på mobil, og formularfelter med label.
- **Teknik:** CSS i assets/site.css, JavaScript i assets/ (CSP tillader ikke inline-scripts). Efter en ændring i CSS eller JS: `sh bump.sh`.

## Skærmtest

Kør `.venv/bin/python build/skaermtest.py` (Windows: `.venv/Scripts/python`) efter hver designændring. Den åbner alle sider i 7 størrelser og lægger skærmbilleder og rapport i skaermtest/. Se selv på billederne, også dem uden fejl, ret fejlene, og kør igen til 0 fejl.

## Når ejeren siger "det ser forkert ud"

1. Spørg, hvilken side det er, og om det er på mobil eller computer, eller kør skærmtesten på siden (`--kun /sti/`), og se på billederne.
2. Beskriv, hvad du ser, og foreslå én konkret rettelse. Ret, vis igen, og spørg, om det er bedre.
