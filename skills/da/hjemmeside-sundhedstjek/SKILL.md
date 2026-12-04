---
name: hjemmeside-sundhedstjek
description: Månedligt sundhedstjek af min hjemmeside (W24Labs Free Site Kit): oppetid, segl, links, mobil, hastighed, domænefornyelse, kontaktformular, security.txt, besøgstal og SEO. Brug den, når jeg skriver "tjek min hjemmeside" eller "sundhedstjek".
---

# Sundhedstjek af min hjemmeside

Kør tjekket, og giv ejeren en kort rapport: hvad er i orden, hvad skal gøres, og hvad du foreslår. Ret intet uden at spørge, og udgiv kun efter "udgiv".

## Tjeklisten

1. **Siden svarer:** https://<domæne>/ og https://www.<domæne>/ svarer med 200 og HTTPS. Kør `curl -sI https://<domæne>/`.
2. **Seglene i footeren** (DNSSEC, CAA, SPF og DMARC) viser flueben. `/api/segl` giver detaljerne.
3. **Links:** gå alle interne links igennem fra sitemap.xml, og find dem, der giver 404. Tjek udgående links med et HEAD-kald.
4. **Mobil og design:** kør skærmtesten mod den rigtige side: `.venv/bin/python build/skaermtest.py --url https://<domæne>` (Windows: `.venv/Scripts/python`). Se på skærmbillederne, og ret fejlene.
5. **Hastighed:** forsiden bør veje under ca. 1 MB. Find billeder over 300 KB, og foreslå at gøre dem mindre. Kør eventuelt PageSpeed Insights (pagespeed.web.dev) på mobil.
6. **Kontaktformularen:** send en testbesked (mærket TEST), bekræft linket i mailen, og tjek, at den når ejerens indbakke.
7. **security.txt:** feltet Expires i .well-known/security.txt må ikke være udløbet eller udløbe inden for 30 dage. Foreslå at rykke det et år frem.
8. **Domænet:** bed ejeren se efter, at automatisk fornyelse er slået til, og at betalingskortet er gyldigt.
9. **Kode:** `git status` er ren, `cd site-worker && npm test` og `python3 -I build/seo.py --streng` er grønne, og sidste udgivelse i Cloudflare → Deployments er grøn.
10. **Besøgende:** Cloudflare Web Analytics (Analytics & Logs → Web Analytics): besøg, mest sete sider og henvisninger den seneste måned. Er der ingen tal, så tjek, at `WEB_ANALYTICS_TOKEN` står under `[vars]` i site-worker/wrangler.toml.
11. **Synlighed (SEO):** følg den månedlige rutine i Skill `hjemmeside-seo`.
12. **Huginn and Muninn** (kun hvis ejeren bruger programmet på sin Mac): bed ejeren se **Siden sidst** og **Drift**. Står domænet på Handl eller Hold øje, så forklar hvorfor (Skill `huginn-muninn`).
13. **Indhold:** står der noget forældet (gamle priser, åbningstider, "kommer snart", årstal i footeren)? Spørg ejeren.

## Rapport

Skriv rapporten i chatten og som en linje i LOGBOG.md med dato: "Sundhedstjek: X i orden, Y kræver handling".
