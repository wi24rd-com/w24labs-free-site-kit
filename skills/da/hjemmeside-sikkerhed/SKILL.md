---
name: hjemmeside-sikkerhed
description: IT-sikkerhed for min hjemmeside (W24Labs Free Site Kit) og mine konti hos Cloudflare, GitHub, Resend og domænet. Brug den ved nøgler, adgangskoder, mistænkelige mails, DNS, sikkerhedsheadere, kontaktformularen, persondata, eller når noget ser hacket ud.
---

# Sikkerhed for min hjemmeside

Ejeren er ikke it-folk. Forklar risici roligt og konkret, uden skræmmesprog og uden 100 %-løfter.

## Hemmeligheder (det vigtigste)

- Bed ALDRIG om adgangskoder, to-faktorkoder, API-nøgler eller secrets i chatten, og skriv dem aldrig i filer, commits, logbog eller beskrivelser.
- Sitets secrets (TURNSTILE_SECRET, RESEND_API_KEY, BESKED_TIL) ligger kun i Cloudflare under Worker → Settings → Variables and Secrets. Ejeren taster dem selv.
- Før hver udgivelse: søg i de ændrede filer efter noget, der ligner nøgler (fx `re_`, `sk-`, `ghp_`, `github_pat_`, lange hex-strenge, "secret", "password", "token"). Finder du noget: stop, udgiv ikke, og forklar.
- Er en nøgle lækket (sendt i chat, committet eller delt): 1) opret en ny i tjenesten, 2) ejeren sætter den ind i Cloudflare, 3) slet den gamle i tjenesten, 4) notér i LOGBOG.md, at den er skiftet (ikke værdien). En committet nøgle er lækket, også selvom committen slettes bagefter.

## Konti

- To-faktor på GitHub, Cloudflare, Resend og Claude, helst passkey eller en authenticator-app. Gendannelseskoder gemmes offline.
- Ingen deler login. Skal andre hjælpe, inviteres de med egen konto og kun de rettigheder, de skal bruge.
- Cloudflares GitHub-app har kun adgang til hjemmesidens repo, ikke "All repositories". Repoet er privat.
- Phishing: mails om "dit domæne udløber", "betaling fejlede" eller "bekræft din konto" åbnes aldrig via linket i mailen. Gå selv til dash.cloudflare.com eller github.com, og se efter. Vis ejeren afsenderens rigtige domæne, hvis de er i tvivl.

## Sitet

- Rør ikke sikkerhedsheaderne uden grund. `_headers` og `functions/_lib/headers.js` skal være ens (testen tjekker det). CSP'en tillader kun scripts fra sitet selv, Cloudflare Web Analytics og Turnstile. Nye tredjeparter kræver en bevidst beslutning fra ejeren.
- Kontaktformularen har honningkrukke, højst 5 forsøg i minuttet, Turnstile og dobbelt opt-in: beskeden sendes først videre, når afsenderen har bekræftet sin mail. Indtil TURNSTILE_SECRET er sat, er formularen lukket. Det er meningen.
- Ingen indlejrede tredjeparts-widgets (Facebook, YouTube, Google Maps, chatbobler), uden at ejeren ved, at de sætter cookies og kræver samtykke. Foreslå et link eller et statisk billede i stedet.

## DNS og mail

Disse skal stå, og seglene i footeren viser dem live:
- DNSSEC slået til (Cloudflare → DNS → Settings).
- CAA, der kun tillader de udstedere, Cloudflare bruger.
- SPF: sender domænet ikke anden mail end via Resend, så `v=spf1 -all` på roddomænet. Rør aldrig SPF eller MX, hvis ejeren har mail på domænet (fx Microsoft 365 eller Google), uden at tage de eksisterende poster med.
- DMARC: `v=DMARC1; p=quarantine; rua=mailto:<ejerens mail>`, senere `p=reject`, når rapporterne er rene.
- Slet aldrig DNS-poster, du ikke ved, hvad gør. Spørg først.

## Overvågning

- **Cloudflare Web Analytics** er cookiefri og kræver intet samtykkebanner. Tokenet er offentligt og står i site-worker/wrangler.toml.
- **Huginn and Muninn** er et gratis program til Mac, der viser angreb, robotter og drift på ejerens domæner. Bruger ejeren det, må dets API Token kun have Zone › Read og Analytics › Read, aldrig Edit (Skill `huginn-muninn`).
- `.well-known/security.txt`: feltet Expires skal rykkes frem mindst én gang om året.

## Persondata (GDPR)

- Kontaktformularen gemmer en besked i Cloudflare KV, indtil afsenderen har bekræftet sin mail, højst 24 timer. Ubekræftede beskeder slettes automatisk. Bekræftede sendes som mail til ejeren. Privatlivssiden skal sige præcis det og nævne den dataansvarlige.
- Tilføj ikke Google Analytics, Meta-pixel eller lignende uden et samtykkebanner og ejerens bevidste beslutning.

## "Jeg tror, siden er hacket"

1. Bevar roen. Se sitet selv, og kør `git log -5` og `git status` for at se, om der er ændringer, ejeren ikke kender.
2. Se i Cloudflare → Workers & Pages → workeren → Deployments: hvem og hvornår.
3. Rul tilbage til sidste kendte gode udgave, skift nøgler som beskrevet ovenfor, og bed ejeren skifte adgangskode og tjekke to-faktor på GitHub og Cloudflare.
4. Skriv det i LOGBOG.md. Afviste angreb i Cloudflares logs betyder, at værnet virker, ikke at siden er hacket.
