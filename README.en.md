<p align="center"><img src="docs/banner.png" width="100%" alt="W24Labs Free Site Kit – Your website. Run by a prompt. Serverless, secure by design, free."></p>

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
- **Skills:** seven Skills for Claude in `skills/en/` and `skills/da/`: changing and publishing, design, text, SEO, security, a monthly health check and Huginn and Muninn (Mac only).
- **Tools:** `build/opsaet.py` (setup), `build/preview.py`, `build/sitemap.py`, `build/seo.py`, `build/skaermtest.py` (screen test), `bump.sh` and 23 tests. The code comments are in Danish; Claude reads them fine.

## What you need

Mac or Windows, a Claude subscription with the Claude app on your computer, free accounts with GitHub, Cloudflare and Resend, and a domain. Tools: git, Node.js (LTS), Python 3 and GitHub CLI (`gh`). On Windows, run the commands in Git Bash and use `py` instead of `python3`.

**What does it cost?** Everything from us is free: the kit, the guide and the Skills, and the site can run on Cloudflare's free plan. Cloudflare's DNS is free, so the domain only costs its yearly fee at your registrar (which can also be Cloudflare, at cost price), and Claude costs a subscription while you build and change the site. You pay both directly to the providers, and we earn nothing on them.

**Our recommendation: Claude Desktop.** The prompts are written for Claude, and we recommend the Claude app for your computer ([download it here](https://claude.com/download)). Claude Code is built in as the Code tab: you pick a folder, and Claude reads the files, changes them and runs commands with your permission. Claude Design (designs and prototypes, in beta) is in the app too. The Code tab needs a paid plan, such as Pro, while you build the site and whenever you want to change it. The site keeps running without it. The current price is on [Get started](https://w24labs.com/en/get-started/#det-skal-du-bruge).

**Use a password manager.** It is a program that remembers your passwords for you and makes long, random ones, so you only have to remember one. You may already have one: Passwords on iPhone and Mac, or Google Password Manager in Chrome and on Android. Other well-known ones are Bitwarden, Proton Pass and 1Password. We do not recommend a particular one and get nothing for naming them. Choose one that works on both your computer and your phone before you create the new accounts, and turn on two-factor authentication on all the accounts, preferably with a passkey.

*Not sponsored:* We are neither sponsored nor paid by Anthropic (Claude), Cloudflare, GitHub or Resend. We recommend them because in our experience they work best for exactly this job.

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

### Your own design

You do not have to use the kit's design. Ask Claude for something completely different, give it links to sites you think are great, or draw the page by hand, take a picture with your phone and put it in the chat. The `website-design` Skill tells Claude how to use a sketch and reference sites. Feel free to be inspired by other sites, **but never copy a whole design or anyone else's text, pictures and logo.** The promises still hold, whatever the design: the tests, `build/seo.py --streng`, the screen test, contrast and accessibility must be in order before you publish. Example prompts: [Get started](https://w24labs.com/en/get-started/#eget-design).

### Move your current website

If you already have a website, you can point Claude at it. Claude fetches text, pictures and layout from the pages that are publicly visible and builds them into the kit. Pages behind a login, or built by JavaScript, do not always come through; then you put the text and pictures in the chat yourself. **Take only what you know you have the right to:** your own text is yours, but photos may be licensed to the old agency, and the design may be a bought theme. A webshop, booking, a blog with comments and member login cannot be moved. Claude puts redirects (301) from the old addresses in `_redirects` and lists them in FLYTNING.md, so links and Google results do not break. The prompt is on [Get started](https://w24labs.com/en/get-started/#flyt-side).

## Skills for Claude

`skills/` holds seven Skills – short guides that Claude looks up by itself when the task fits: `my-website` (change, preview and publish), `website-design`, `website-text`, `website-seo`, `website-security`, `website-health-check` and `huginn-muninn` (for the free Mac app Huginn and Muninn; there is no Windows version yet). `skills/da/` has the same in Danish. Install them right after you fetch the kit, so they already help when you make the site yours. `huginn-muninn` only makes sense once the site is on Cloudflare.

```bash
mkdir -p ~/.claude/skills && cp -R skills/en/* ~/.claude/skills/     # the Code tab in Claude Desktop (Claude Code)
```

For the chat in the Claude app, download them as zip files on [Get started](https://w24labs.com/en/get-started/#skills) and upload them under Customize → Skills. `skills/` is kept out of what is published.

## SEO

- Every page has its own title (10–65 characters) and description (50–160 characters). These are what Google and shares show – write them for people.
- `python3 -I build/sitemap.py` builds `sitemap.xml` and the page list in `llms.txt`, and updates each page’s structured data so it always matches the text: questions in `.faq` become FAQPage, boxes with `data-ydelse` become Service, and packages with a price in `data-pris` (e.g. `data-pris="1500"`) become Offer.
- `python3 -I build/seo.py --streng` checks every page and fails if something is missing, if hreflang pairs do not point at each other, or if any `[KLADDE]` text is left. Run it before your first publish.
- After your first publish: add the site in Google Search Console and Bing Webmaster Tools, and submit `https://your-domain/sitemap.xml`.

## Screen test on phone, tablet and computer

`build/skaermtest.py` opens every page in 7 sizes – from a small phone (360 px) to a large screen (1920 px) – takes screenshots and finds typical design mistakes: horizontal scrolling, things sticking out over the edge, pictures without alt text or that cannot load, JavaScript errors and pages that do not answer 200. As warnings it shows buttons that are too small on phone and tablet, and very small text. Run it once you have made the site your own, before your first publish – and again after bigger design changes. The prompt for Claude is on [Get started](https://w24labs.com/en/get-started/#skaermtest).

```bash
python3 -m venv .venv && .venv/bin/pip install playwright && .venv/bin/python -m playwright install chromium   # once
.venv/bin/python build/skaermtest.py                             # the preview, every page
.venv/bin/python build/skaermtest.py --url https://example.com   # the real site, after publishing
```

On Windows: `py -m venv .venv`, and `.venv/Scripts/` instead of `.venv/bin/`. Screenshots and the report go in `skaermtest/`. That folder and `.venv/` are kept out of git and out of what is published.

## SEO once the site is online

Some things can only be done once the site is live: checking the real address from outside, measuring speed, Google Search Console and Bing, Google Business Profile and local visibility. Paste this prompt into Claude in the project folder once the site is online – and again every three months:

```text
SEO review of my website, now that it is online. You work in the folder ~/Hjemmeside/<domain>. Same rules as before: explain each step in one sentence, show me every change in the preview, publish only when I write "publish", and never ask for passwords or codes in the chat.

1. Run python3 -I build/seo.py --streng, and fix everything it finds.
2. Check the real site from outside with curl: the front page, the subpages, /robots.txt, /sitemap.xml and /llms.txt must answer 200; http:// and www. must redirect to https://<domain>/ in one step; canonical and hreflang must point at each page's own address; and sitemap.xml may only contain pages that exist.
3. Keywords: ask me what my customers type into Google to find me (3–5 phrases), and where I work. Then go through every page: one h1, headings in order, a title and description that contain the most important phrase in a natural way, alt text on every image, and links between the front page, Services, Prices and contact. Write only facts I have given you.
4. Speed: run PageSpeed Insights (https://pagespeed.web.dev/) for the front page on mobile, and fix what is about images (size, format, width/height, lazy loading), fonts and layout shifts.
5. Local visibility: if I have an address or an area, add LocalBusiness with name, address, phone and opening hours to the front page's structured data – only with facts I give you – and help me create or correct my Google Business Profile. I sign in myself.
6. Google Search Console and Bing Webmaster Tools: help me verify the domain (you set the DNS record in Cloudflare once I have said yes), submit https://<domain>/sitemap.xml and request indexing of the front page. I sign in myself.
7. The share card: check that og:image is 1200 × 630 and shows my own logo or picture, and that title and description look right when the page is shared.
8. Finally write SEO.md with what you fixed, what is waiting (for example indexing), and 3–5 ideas for new pages or questions that answer what my customers search for. Remind me to run this prompt again in three months, when Search Console has data.
```

## Pictures

Put the pictures in the chat or in the folder, and write for example: *“Add the 3 pictures I have put in the chat to the front page under “About”. Make them the same size and put them side by side.”*. Claude puts them in `assets/img/`, makes them smaller (at most 1600 px wide, WebP or JPEG), gives them `width`, `height`, `loading="lazy"` and alt text you approve, and uses the `billedraekke` class (Danish for picture row), which gives equal-sized pictures side by side and one at a time on mobile:

```html
<div class="billedraekke" style="--antal:3">
  <figure><a href="/assets/img/workshop.webp" data-lysboks><img src="/assets/img/workshop.webp" width="1600" height="1200" loading="lazy" alt="The workshop seen from inside"></a><figcaption>The workshop</figcaption></figure>
  …
</div>
```

`--antal` is the number of pictures per row, and `--format` (e.g. `16/9`) sets the shape; the pictures are cropped neatly to the same size. A click opens the picture large (`data-lysboks`). Only use pictures you hold the rights to.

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

## Tell us how it went

We would be thrilled if you wrote a few lines about how installing and setting up went. Please tell us how long it took, and how used you are to IT – for example beginner, experienced or IT professional – so we can tell the next people what to expect. It takes two minutes in the contact form on [w24labs.com](https://w24labs.com/en/#kontakt).

## Support and bugs

An AI never answers exactly the same way twice. So a step can look a little different for you than for others, even if the result ends up nearly the same. The kit is free and comes without support. If something goes wrong, ask your AI to find and fix the problem – that is also the first thing we would do. If you have questions, ask your AI first; it can read the whole project.

If you have made a prompt work better, or know what could have been better, you are very welcome to send it to us through the contact form on [w24labs.com](https://w24labs.com/en/#kontakt). You can report bugs in the code itself under [Issues](https://github.com/wi24rd-com/w24labs-free-site-kit/issues).

## Credit

The footer says “Made with W24Labs Free Site Kit” with a link here. It is not a requirement, but please leave it: every site that shows the line helps spread the method – sites without a server, PHP or plugins, secure from the start – and so helps make the internet a little more secure.

## Licence

W24Labs Free Site Kit is released under the Apache License 2.0 (see LICENSE and NOTICE). The kit builds on the [Wi24rd Site Kit](https://github.com/wi24rd-com/Wi24rd-Site-Kit) engine, which is released under MIT. You may use, change and share the code, also commercially. If you share the code itself, LICENSE and NOTICE must go with it. The content you write on your site is yours.
