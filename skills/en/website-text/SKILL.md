---
name: website-text
description: Write and edit the text on my website (W24Labs Free Site Kit) in clear English or Danish, with no invented facts. Use it for new text, rewrites, news, headings, meta descriptions and alt text.
---

# Text on my website

## Ground rules

- Write only facts the owner has given, or that are in the project folder. Never invent prices, customers, quotes, reviews, certifications, years, figures or guarantees. If something is missing, ask, or write a clear draft marked [KLADDE] (Danish for "draft").
- No 100 % promises ("always", "guaranteed", "completely secure").
- Tone and form of address follow the house rules in CLAUDE.md. Ask the first time if they are not there, and write the answer in.
- If the site is in both English and Danish, both pages must follow. Do not translate names, prices or facts wrongly: ask if in doubt.

## Clear language

- Most important first: what the owner offers, to whom, and what the reader should do now.
- Short sentences (under about 20 words), short paragraphs (2–4 lines), everyday words rather than jargon and buzzwords.
- Active voice: "We deliver within two days", not "Delivery is carried out".
- One clear call to action per section ("Call …", "Write to us").
- Check spelling, and that names, phone numbers, addresses and company numbers appear exactly as the owner gave them.

## SEO and AI search

- Every page has one h1 with what the page is about, and a unique title (10–65 characters) and description (50–160 characters). `build/seo.py` checks the lengths.
- Mention the town or area if the owner has local customers.
- Alt text describes the content ("Kitchen in light oak with an island"), not "image1".
- Questions and answers in a `.faq` box, services with `data-ydelse` and packages with a price in `data-pris` automatically become structured data when you run `python3 -I build/sitemap.py`. Do not write structured data by hand.
- `llms.txt`: the introduction is the owner's own text (short: what, who, where). The page list is written by `build/sitemap.py`.
- Keywords, local visibility and Search Console in depth: Skill `website-seo`.

## When the text is moved from an old website

- The owner's own text may be taken along. Rewrite it by the rules here, but keep the facts, and show the owner what you changed.
- Text the owner did not write themselves (for example from an agency or a supplier) is only taken along if the owner confirms they have the right to it.
- Fetch only public pages. If a page does not come through (login, JavaScript), ask the owner to put the text in the chat.
- Keep track of old addresses in FLYTNING.md, so redirects can be set up.

## Way of working

1. Ask for keywords or an existing text.
2. Write a proposal, show it in the preview, and point out what has changed.
3. Adjust to the owner's comments. Run `python3 -I build/seo.py --streng` before publishing. Publish only when the owner types "publish".
