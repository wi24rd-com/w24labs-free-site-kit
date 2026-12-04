---
name: website-seo
description: Make my website (W24Labs Free Site Kit) easy to find on Google, Bing and in AI assistants. Use it for SEO, "why can't people find me", keywords, titles and descriptions, local visibility, Google Business Profile, Search Console, structured data and llms.txt.
---

# SEO and visibility for my website

The owner is a small business. The goal is that the right customers can find the site when they search for what the owner offers, where the owner works. It applies to every trade: tradesperson, hairdresser, consultant, shop, clinic and so on.

## Honesty first

- Never promise rankings ("number 1 on Google"), traffic or a number of customers. Nobody can. Say that SEO makes it easier for search engines and AI to understand and trust the site, and that it takes weeks to months.
- Never invent reviews, customers, prices, certifications or addresses, not even in structured data. Structured data must match what is visible on the page.
- No tricks: no keyword stuffing, no hidden text, no bought links and no fake town pages for towns the owner does not serve.

## 1. Find the keywords together with the owner

1. Ask: what do you sell, to whom, where (town or area), and what would a customer type into Google? Write the answers in CLAUDE.md under "Keywords".
2. Make 5–10 search phrases in the customer's language, for example "electrician Bristol" or "bookkeeper for small businesses". One main phrase per page.
3. Do not use paid tools or claimed search volumes. If the owner has data in Search Console, use it instead of guesses.

## 2. Every page

- One `<h1>` with the page's subject, ideally with the main phrase. Headings in order.
- A unique title (10–65 characters), for example "Service in Town – Company name", and a unique description (50–160 characters) that makes people click.
- `canonical`, `og:url` and `hreflang` point at the page's own address. If the site has two languages, the hreflang pair points at each other.
- The text answers what the customer asks: what, where, price or "from" price if the owner wants, and how to book. Use Skill `website-text` for the text itself.
- Pictures: descriptive alt text and file names (`kitchen-oak-bristol.webp`), and keep them small.
- Links between the pages with descriptive link text (not "click here").
- Run `python3 -I build/seo.py --streng`. It fails if something is missing, if hreflang pairs do not match, or if any `[KLADDE]` is left.

## 3. Local visibility

- Name, address and phone number must be the same everywhere: on the site, in the footer, in structured data, in Google Business Profile and in local directories.
- **Google Business Profile** (business.google.com) is often the most important thing for a local business. The owner creates and verifies it with their own Google account. Claude can show the way and write the description, but never types the owner's login.
- Ask happy customers for reviews on Google. Never write reviews yourself.
- One page per service is better than one page per town.

## 4. Structured data

- The kit itself builds FAQPage, Service and Offer from the text (`.faq`, `data-ydelse`, `data-pris`) in `<script type="application/ld+json" data-auto>` when you run `python3 -I build/sitemap.py`. Change the text, not the JSON.
- LocalBusiness (or a more precise type such as `HairSalon` or `Electrician`) goes in the front page `<head>` in a separate `<script type="application/ld+json">` without `data-auto`: name, url, logo, phone, address, opening hours and `sameAs` with the owner's profiles. Only information that is on the page.
- JSON-LD is data, not script, and the CSP allows it. Put it in the HTML as static text, never through JavaScript.
- Check with validator.schema.org and Google's Rich Results Test. Say honestly that Google decides whether extra information is shown in the results.

## 5. Technical (the kit handles most of it)

- `sitemap.xml` and the page list in `llms.txt`: run `python3 -I build/sitemap.py` (Windows: `py`) after new pages.
- `robots.txt` allows everything and points to the sitemap. Ask the owner before blocking AI crawlers: blocking means AI assistants cannot recommend the site.
- HTTPS, speed and mobile: Skill `website-health-check` and the screen test (`build/skaermtest.py`). Large pictures are the most common culprit.
- No `noindex` on pages that should be found.

## 6. Be found by AI assistants

- `llms.txt` at the root: the introduction is a short description of the business (what, who, where, contact). Keep it up to date.
- The kit serves every page as Markdown (`/<path>/index.md`) and `/llms-full.txt`, so AI can read the content cleanly.
- AI assistants recommend businesses that are described clearly and consistently in many places: the same name, services and town on the site, in Google Business Profile, in directories and on social media.
- Write answers to typical customer questions in an FAQ on the site. That is what AI quotes.
- Do not promise that the site will appear in ChatGPT, Claude or Perplexity. You can only make it easy for them.

## 7. Search Console and Bing

- **Google Search Console** (search.google.com/search-console): add the domain, verify with a TXT record in Cloudflare DNS (Claude may create it after the owner's "yes"), and submit `https://<domain>/sitemap.xml`. The owner logs in themselves.
- **Bing Webmaster Tools** (bing.com/webmasters): import from Search Console.
- The first figures arrive after a few days. Look again after a month.

## Monthly routine (part of the health check)

1. Search Console: which searches show the site, clicks, and pages with errors under "Pages".
2. Are all pages in the sitemap indexed? Any new errors?
3. Are titles and descriptions still right? Are there outdated prices, opening hours or services?
4. Do Google Business Profile and the site match?
5. Suggest one concrete improvement at a time. Change nothing without asking, and publish only after "publish".
