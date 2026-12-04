---
name: website-health-check
description: Monthly health check of my website (W24Labs Free Site Kit): uptime, seals, links, mobile, speed, domain renewal, contact form, security.txt, visitor figures and SEO. Use it when I type "check my website" or "health check".
---

# Health check of my website

Run the check, and give the owner a short report: what is fine, what needs doing, and what you suggest. Change nothing without asking, and publish only after "publish".

## The checklist

1. **The site answers:** https://<domain>/ and https://www.<domain>/ answer with 200 over HTTPS. Run `curl -sI https://<domain>/`.
2. **The seals in the footer** (DNSSEC, CAA, SPF and DMARC) show ticks. `/api/segl` gives the details.
3. **Links:** go through all internal links from sitemap.xml, and find those that give 404. Check outgoing links with a HEAD request.
4. **Mobile and design:** run the screen test against the real site: `.venv/bin/python build/skaermtest.py --url https://<domain>` (Windows: `.venv/Scripts/python`). Look at the screenshots, and fix the errors.
5. **Speed:** the front page should weigh under about 1 MB. Find pictures over 300 KB, and suggest making them smaller. Optionally run PageSpeed Insights (pagespeed.web.dev) on mobile.
6. **The contact form:** send a test message (marked TEST), confirm the link in the email, and check that it reaches the owner's inbox.
7. **security.txt:** the Expires field in .well-known/security.txt must not have expired or expire within 30 days. Suggest moving it a year ahead.
8. **The domain:** ask the owner to check that automatic renewal is on and the payment card is valid.
9. **Code:** `git status` is clean, `cd site-worker && npm test` and `python3 -I build/seo.py --streng` pass, and the latest deployment in Cloudflare → Deployments is green.
10. **Visitors:** Cloudflare Web Analytics (Analytics & Logs → Web Analytics): visits, most viewed pages and referrers over the last month. If there are no figures, check that `WEB_ANALYTICS_TOKEN` is under `[vars]` in site-worker/wrangler.toml.
11. **Visibility (SEO):** follow the monthly routine in Skill `website-seo`.
12. **Huginn and Muninn** (only if the owner uses the app on their Mac): ask the owner to look at **Since last time** and **Health**. If the domain shows Act or Watch, explain why (Skill `huginn-muninn`).
13. **Content:** is anything out of date (old prices, opening hours, "coming soon", the year in the footer)? Ask the owner.

## Report

Write the report in the chat and as a line in LOGBOG.md (the log) with the date: "Health check: X fine, Y need action".
