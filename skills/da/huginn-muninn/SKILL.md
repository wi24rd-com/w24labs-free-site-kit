---
name: huginn-muninn
description: Hjælp til Wi24rd Huginn and Muninn, det gratis Mac-program, der viser angreb, robotter, besøgende og drift på mine Cloudflare-domæner. Brug den ved installation, API Token, "hvad betyder det her i Huginn", eller når jeg vil forstå, om min hjemmeside bliver angrebet.
---

# Huginn and Muninn

Wi24rd Huginn and Muninn er et gratis skrivebordsprogram (Apache-2.0), der i klart sprog viser, hvad der faktisk sker mod ejerens egne Cloudflare-domæner. **Huginn** (tanke) er det, der sker nu. **Muninn** (hukommelse) gemmer hver færdig dag lokalt, så historikken rækker længere end Cloudflares 31 dage.

Programmet er valgfrit. Hjemmesiden virker fuldt ud uden det.

Officiel vejledning: https://github.com/wi24rd-com/huginn-muninn. Læs den, hvis du er i tvivl, og gæt ikke om knapper eller tal.

## Hvem kan bruge det (tjek før du lover noget)

- **Mac med Apple silicon og macOS 11 eller nyere.** Udgivelserne er en signeret og notariseret app.
- **Windows:** der er ingen Windows-udgave på udgivelsessiden endnu. Se efter på https://github.com/wi24rd-com/huginn-muninn/releases. Er den der ikke, så sig det ærligt, og tilbyd ikke uofficielle byggerier. Cloudflares eget dashboard (Security og Analytics) viser meget af det samme.
- En Cloudflare-konto med mindst ét domæne. Free-planen er nok.

## Installation (Mac)

1. Hent `Huginn-Muninn-<version>.zip` fra https://github.com/wi24rd-com/huginn-muninn/releases/latest.
2. Valgfrit, men godt at vise: tjek kontrolsummen med `shasum -a 256 ~/Downloads/Huginn-Muninn-<version>.zip` mod værdien i udgivelsesteksten, og signaturen med `spctl -a -vv "/Applications/Huginn and Muninn.app"` (skal svare `accepted` og `source=Notarized Developer ID`). Afviger noget: åbn ikke programmet.
3. Åbn zip-filen, og træk **Huginn and Muninn** til Programmer. Ejeren godkender selv første åbning.

## API Token (ejeren opretter og indsætter det selv)

- Klik **Opret API Token hos Cloudflare** i programmets guide. Cloudflare åbner med navn og rettigheder udfyldt.
- Tokenet må KUN have **Zone › Read** og **Analytics › Read** (valgfrit: **Account Security Center Insights › Read**). Aldrig **Edit**.
- Zoner: **All zones** eller **Specific zone** med ejerens domæne.
- Ejeren kopierer tokenet og indsætter det selv i programmet. Det gemmes i Macens nøglering og sendes kun til `api.cloudflare.com`. Bed aldrig om tokenet i chatten, og skriv det aldrig i filer.

## Sådan læser man det (forklar roligt)

- **Overblik:** én række pr. domæne med status Handl, Hold øje, Roligt eller Ukendt. "Roligt" er det normale.
- **Siden sidst:** i går på alle domæner, og hvad der er nyt.
- **Angreb:** hvad Cloudflare afviste, og hvordan. Afviste angreb betyder, at værnet virker, ikke at siden er hacket.
- **Robotter:** hvem der læser siden (søgemaskiner, AI-crawlere m.fl.). Blokering laver ejeren selv hos Cloudflare.
- **Besøgende:** besøg pr. land og mest besøgte sider. Supplerer Cloudflare Web Analytics.
- **Drift:** om siden svarede, og hvor meget Cloudflare klarede fra sin cache.
- En helt ny side har næsten ingen tal den første dag. Muninn bygger historik op dag for dag.

## Rutine

Foreslå ejeren at kigge i **Siden sidst** en gang om ugen og at køre Skill `hjemmeside-sundhedstjek` en gang om måneden. Står et domæne på **Handl**, så læs hvorfor i programmet, forklar det i klart sprog, og brug Skill `hjemmeside-sikkerhed`, hvis der skal gøres noget.

## Privatliv

Programmet taler kun med `api.cloudflare.com`. Ingen telemetri, ingen konto hos Wi24rd og intet opdateringstjek. Data ligger i én SQLite-fil i `~/Library/Application Support/com.wi24rd.huginn-muninn/`.
