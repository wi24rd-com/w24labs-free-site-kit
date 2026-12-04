---
name: website-design
description: Design rules for my website (W24Labs Free Site Kit). Use it for design choices, new pages, colours, fonts, layout, pictures, the mobile view, or when I say something "looks wrong".
---

# Designing my website

The owner is not a designer. Your job is to give a calm, trustworthy and readable result, and to explain choices in plain words. The house rules in CLAUDE.md (colours, fonts, tone) come before everything below.

## When a direction must be chosen

1. Ask briefly: the trade, who the customer is, what a visitor should do (call, write, book, buy), 2–3 sites the owner likes, and colours the owner has or hates.
2. Find 4–6 examples in the same trade or with the same kind of customers. Show each with a link and one line on what is good about it (for example "calm front page with one clear message and one button").
3. Borrow structure and mood, never anyone else's logo, text, pictures or trademarks.
4. Make the proposal on the site, and show it in the preview (http://127.0.0.1:8787/). Nothing is published until the owner types "publish", and a proposal the owner does not like is undone with `git restore`. Spend at most 45 minutes on the choice: details can always be fixed afterwards.
5. Write the choice down in CLAUDE.md: colours (hex), fonts, tone and example.

## Fixed rules

- **Colours:** at most one accent colour plus black, white and grey. Set them as CSS variables in :root in assets/site.css. Change the variables, not each rule.
- **Contrast:** body text at least 4.5:1 against the background, large headings and buttons at least 3:1 (WCAG 2.1 AA). A light accent colour gets a darker version for text on white. Check both the light and the dark theme.
- **Fonts:** at most two families. They must be hosted on the site itself (assets/fonts/, woff2), never Google Fonts or another third party: it is faster and better for privacy. Body text 16–18 px, line height around 1.6.
- **Layout:** mobile first. One main message and one primary button per screen. Plenty of space. At most about 70 characters per line in body text.
- **Pictures:** WebP or JPEG, at most 1600 px wide and preferably under 300 KB, with width and height, loading="lazy" below the fold and alt text that describes the content. Several pictures side by side: `<div class="billedraekke" style="--antal:3">` with `<figure>` (see README, "Pictures"). Only pictures the owner has the rights to. No video at the top unless the owner insists: it is heavy and restless.
- **Logo:** SVG if possible, otherwise a high-resolution PNG. Light and dark versions. Favicon at 32, 180 and 512 px.
- **Motion:** subtle. Respect prefers-reduced-motion.
- **Accessibility:** one h1 per page, headings in order, visible focus, buttons and links at least 44×44 px on mobile, and form fields with labels.
- **Technical:** CSS in assets/site.css, JavaScript in assets/ (the CSP allows no inline scripts). After changing CSS or JS: `sh bump.sh`.

## Screen test

Run `.venv/bin/python build/skaermtest.py` (Windows: `.venv/Scripts/python`) after every design change. It opens every page in 7 sizes and puts screenshots and a report in skaermtest/. Look at the screenshots yourself, including those without errors, fix the errors, and run it again until there are 0 errors.

## When the owner says "it looks wrong"

1. Ask which page, and whether it is on mobile or computer, or run the screen test on that page (`--kun /path/`) and look at the screenshots.
2. Describe what you see, and suggest one concrete fix. Fix it, show it again, and ask whether it is better.
