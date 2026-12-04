# W24Labs Free Site Kit

*Dansk: se [README.md](README.md).*

A free template for your own website on Cloudflare. Built on the Wi24rd Site Kit engine – the same engine as [w24labs.com](https://w24labs.com/en/) – but without content: you make it your own with Claude. No server to look after, no PHP, no plugins and no CMS – you change the site by telling an AI what you want, and you see the change before it goes live.

**The easy way:** [Get started](https://w24labs.com/en/get-started/) has ready-made prompts you paste into Claude one at a time. They follow the steps below.
**See it first:** [demo.w24labs.com](https://demo.w24labs.com/en/) shows the kit exactly as it looks before you make it your own.

- One Cloudflare Worker serves the pages. A small middleware inserts the shared top bar and footer with HTMLRewriter (no build step).
- Danish, English or both: you choose during setup. For an English-only site, use `--sprog en`.
- SEO is built in from the start: titles, descriptions, canonical, hreflang, share cards, sitemap, structured data and a check that catches mistakes before you publish.
- Security headers (HSTS, CSP, nosniff and more) are on from the start, and the footer shows live seals for DNSSEC, CAA, SPF and DMARC.
- Contact form with Turnstile and double opt-in: the message is emailed to the owner via Resend only once the sender has confirmed their address.
- Every page can be fetched as Markdown by AI agents (`Accept: text/markdown` or `/<path>/index.md`), and errors answer in a structured way (RFC 9457).

## What the kit contains

The kit is an empty template with placeholders – not a finished site.

- **Pages:** front page (hero, services, about, questions, contact form), **Services** (one box per service with “what you get”, process and a closing call to action), **Prices** (three packages, VAT note and price questions), privacy, 404 and offline. Shared top bar with language switch, and footer.
- **Languages:** every page exists in Danish (at the root) and English (under `/en/`). During setup you choose both, Danish only or English only.
- **Text:** placeholders marked `[KLADDE]` (Danish for “draft”), which you rewrite with your own facts. The privacy text and the contact form explanation are already written in both languages.
- **Images:** placeholders only (an “E” logo, share image and favicons). No photos.
- **Fonts:** Inter and JetBrains Mono, self-hosted, with their licences (SIL OFL) in `assets/fonts/`.
- **SEO:** a full `<head>` on every page (title, description, canonical, hreflang, Open Graph and Twitter card), sitemap.xml with language pairs, robots.txt, llms.txt for AI search, breadcrumbs as structured data, and automatic FAQ, service and price data (schema.org) built from the text on the page.
- **Cloudflare Web Analytics:** cookie-free visitor statistics that switch on once you set your token (see below).
- **Engine, contact form, measurements:** as in the Danish README – one Worker, security headers, Markdown for agents, double opt-in via Resend, live seals.
- **Tools:** `build/opsaet.py` (setup), `build/preview.py`, `build/sitemap.py`, `build/seo.py`, `bump.sh` and 23 tests. The code comments are in Danish; Claude reads them fine.

## What you need

Mac or Windows, a Claude subscription with the Claude app on your computer, free accounts with GitHub, Cloudflare and Resend, and a domain. Tools: git, Node.js (LTS), Python 3 and GitHub CLI (`gh`). On Windows, run the commands in Git Bash and use `py` instead of `python3`.

## Make it yours

```bash
git clone --depth 1 https://github.com/wi24rd-com/w24labs-free-site-kit ~/Website/example.com
cd ~/Website/example.com && rm -rf .git                                   # your own copy without our history
python3 -I build/opsaet.py --domaene example.com --navn "Example Ltd" --sprog en   # or --sprog begge (both) / da
python3 -I build/sitemap.py && sh bump.sh
cd site-worker && npm test && cd ..
python3 -I build/preview.py 8787                                          # http://127.0.0.1:8787/
```

`--sprog en` puts the English pages at the root (`/services/`, `/prices/`, `/privacy/`) and removes the Danish ones. `--sprog begge` keeps Danish at the root and English under `/en/` with a language switch. `--sprog da` removes the English pages. Make the choice once, right after copying.

## SEO

- Every page has its own title (10–65 characters) and description (50–160 characters). These are what Google and shares show – write them for people.
- `python3 -I build/sitemap.py` builds `sitemap.xml` and the page list in `llms.txt`, and updates each page’s structured data so it always matches the text: questions in `.faq` become FAQPage, boxes with `data-ydelse` become Service, and packages with a price in `data-pris` (e.g. `data-pris="1500"`) become Offer.
- `python3 -I build/seo.py --streng` checks every page and fails if something is missing, if hreflang pairs do not point at each other, or if any `[KLADDE]` text is left. Run it before your first publish.
- After your first publish: add the site in Google Search Console and Bing Webmaster Tools, and submit `https://your-domain/sitemap.xml`.

## Remember: how you publish

This is everyday life once the site runs. Keep this section – and skip no steps.

1. **Tell Claude** what you want changed, in plain words.
2. **See the change first** in the preview on your own computer (`http://127.0.0.1:8787/`). Nothing is published yet.
3. **Type “publish”** (or “udgiv”) when you are happy. Claude runs the tests and the SEO check, saves the change in git and sends it to your private GitHub repo. Cloudflare picks it up from there and puts the site live within a minute or two.
4. **Check the real site** afterwards. If something is wrong, ask Claude to roll back the latest change and publish again.

And always remember:

- **You type secrets yourself** in Cloudflare (Worker → Settings → Variables and Secrets) – never in the chat, in a file or in git. Claude asks you when one is needed.
- **Cloudflare gets access to one repo only**: the one for your site. Choose “Only select repositories” when you connect GitHub.
- **The repo is private**, and two-factor authentication is on for GitHub and Cloudflare.
- **Only what you approve goes out.** Claude never publishes until you have typed “publish”.

## Put the site on Cloudflare

1. Private GitHub repo: `git init -b main && git add -A && git commit -m "First version"` and `gh repo create example.com --private --source . --push`.
2. `cd site-worker && npx wrangler login`, then `npx wrangler kv namespace create bekraeft` and `npx wrangler kv namespace create bekraeft --preview`. Put the two ids in `wrangler.toml`.
3. Cloudflare → Workers & Pages → Create → Import a repository. Give Cloudflare’s GitHub app access to this repo only. *Root directory* `site-worker`, deploy command `npx wrangler deploy`. Custom domains are in `wrangler.toml`; wrangler creates DNS and the certificate. If the domain is not active yet: set `workers_dev = true` for now, and comment out `routes`.

## Cloudflare Web Analytics

Cookie-free statistics from Cloudflare: no cookies, no localStorage and no IP addresses stored, so no cookie banner is needed.

1. Cloudflare → Analytics & Logs → Web Analytics → Add a site. Enter your domain and choose the manual setup with a JavaScript snippet.
2. Copy the token from the snippet (32 characters after `"token":`). It is public – not a secret.
3. Put it in `site-worker/wrangler.toml` under `[vars]`: `WEB_ANALYTICS_TOKEN = "…"`, and publish.

The site worker inserts the beacon on every page itself, but only when the token is set, and only in production – not in previews. The CSP already allows it.

## Contact form

1. Cloudflare → Turnstile → Add widget (hostnames: the domain and www). Set the public site key as `TURNSTILE_SITEKEY` under `[vars]` and `[previews.vars]`.
2. Resend: verify the domain, and set `BESKED_FRA` (sender).
3. You type the secrets yourself in Cloudflare (Worker → Settings → Variables and Secrets): `TURNSTILE_SECRET`, `RESEND_API_KEY` and `BESKED_TIL` (your own email). Until `TURNSTILE_SECRET` is set, the form is closed.

## DNS security and accounts

Switch on DNSSEC, add CAA, SPF and DMARC, and check the seals in the footer. Switch on two-factor authentication for GitHub and Cloudflare.

## Credit

The footer says “Made with W24Labs Free Site Kit” with a link here. It is not a requirement, but please leave it: every site that shows the line helps spread the method – sites without a server, PHP or plugins, secure from the start – and so helps make the internet a little more secure.

## Licence

W24Labs Free Site Kit is released under the Apache License 2.0 (see LICENSE and NOTICE). You may use, change and share the code, also commercially. If you share the code itself, LICENSE and NOTICE must go with it. The content you write on your site is yours.
