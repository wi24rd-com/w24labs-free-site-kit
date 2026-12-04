---
name: my-website
description: Change, preview and publish my website, built on W24Labs Free Site Kit. Use it when I ask for a change to the website, a new page, a new picture or new text, or when I type "publish".
---

# My website

The website lives in a folder under ~/Hjemmeside/ (the folder is named after the domain; on Windows C:\Users\<name>\Hjemmeside\). It is built on W24Labs Free Site Kit and is published through the owner's private GitHub repo to Cloudflare. The owner is not a programmer: explain in plain words, and show the result rather than the code.

The kit's code comments and some file and folder names are in Danish (for example `build/opsaet.py`, `ydelser/` = services, `priser/` = prices). That is expected. Answer the owner in the language they write in.

## Mac and Windows

The commands work in Terminal on Mac and in Git Bash on Windows. The only difference: on Windows Python is called `py` instead of `python3`. Check with `command -v python3` which one exists, and use the right one.

## Other Skills

Use `website-design` for design choices, `website-text` for text, `website-seo` for visibility on Google and in AI search, `website-security` for anything about keys, accounts, DNS and personal data, `website-health-check` when the owner asks for a check, and `huginn-muninn` for questions about attacks, robots and visitors (only if the owner uses the app).

## Before you change anything

1. Find the project folder under ~/Hjemmeside/. If there are several, ask which one.
2. Read CLAUDE.md in the project folder. Its house rules (languages, colours, tone, fonts, what may appear on the site) come before everything else.
3. Run `git status` and `git pull`, so you work on the newest version. If there are unpublished changes from last time, say so before you go on.

## How to make changes

- Make one change at a time, and only the one the owner asked for.
- Write only what the owner gave you, or what is in the project folder. Never invent prices, customers, reviews, certifications or figures. If something is missing, ask, or write a clear draft marked [KLADDE] (Danish for "draft").
- Languages: if CLAUDE.md says the site is in both Danish and English, change both pages (for example `ydelser/` and `en/services/`), and ask if you do not have the text for the other language. On an English-only site the English pages are at the root.
- Pictures: put them in assets/img/, at most 1600 px wide (WebP or JPEG), with width, height, loading="lazy" (not on the hero image) and alt text the owner approves. Several pictures side by side: the `billedraekke` class (see README, "Pictures").
- New page: copy an existing page, change the title, description, canonical and og:url, and add it to the menu in partials/ and to assets/sider.json (with both languages if the site has two).
- JavaScript must live in assets/ (the security rules do not allow inline scripts).
- Do not change functions/ or site-worker/ unless the owner asked for something that requires it. Keep `_headers` and `functions/_lib/headers.js` identical.

## Show the change

1. Run `python3 -I build/sitemap.py && sh bump.sh`, `python3 -I build/seo.py` and `cd site-worker && npm test`.
2. If you changed design or layout, run the screen test: `.venv/bin/python build/skaermtest.py` (Windows: `.venv/Scripts/python`). If Playwright is not installed, see the top of build/skaermtest.py.
3. Start the preview: `python3 -I build/preview.py 8787`, and ask the owner to open http://127.0.0.1:8787/ on the changed page.
4. Say briefly what you changed, and ask: "Shall I publish?"

## Publish (only when the owner types "publish" or "yes" to the change they have seen)

1. The tests and `python3 -I build/seo.py --streng` must pass. No `[KLADDE]` may be left anywhere.
2. Search the changed files for anything that looks like a key or password. If you find something: stop, and explain.
3. Every command block starts with cd to the full path:

```bash
cd "$HOME/Hjemmeside/<domain>" && git add -A && git commit -m "<short description>" && git push
```

Cloudflare puts the new version live by itself within a minute or two. Ask the owner to open https://<domain>/ and check the change is there. Write a line in LOGBOG.md (the log) with the date and what was published.

If the owner has written in CLAUDE.md that they publish themselves, give them the command block instead of running it.

## If something goes wrong

- Tests fail: fix the error, or undo the change with `git restore`, and explain what happened.
- Push is refused: run `gh auth status`. If the owner is logged out, ask them to approve `gh auth login` in the browser.
- The site is down after a publish: roll back in Cloudflare (Workers & Pages → the worker → Deployments), and offer to undo the change with `git revert`.
- Read OPSAETNING.md (the setup notes) and README.en.md if you need to know how something is set up.
- The kit comes without support. Find and fix the problem together with the owner. A bug in the kit's own code can be reported at https://github.com/wi24rd-com/w24labs-free-site-kit/issues.

## Never

- Never ask for passwords, codes or API keys in the chat, and never write them in files. The owner types secrets into Cloudflare themselves.
- Never delete pages, history or DNS records unless the owner has explicitly asked for it.
- Never publish unless the owner has said yes to the change they have seen.
