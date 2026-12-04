---
name: website-security
description: IT security for my website (W24Labs Free Site Kit) and my accounts at Cloudflare, GitHub, Resend and the domain. Use it for keys, passwords, suspicious emails, DNS, security headers, the contact form, personal data, or when something looks hacked.
---

# Security for my website

The owner is not an IT person. Explain risks calmly and concretely, without scare language and without 100 % promises.

## Secrets (the most important part)

- NEVER ask for passwords, two-factor codes, API keys or secrets in the chat, and never write them in files, commits, the log or descriptions.
- The site's secrets (TURNSTILE_SECRET, RESEND_API_KEY, BESKED_TIL) live only in Cloudflare under Worker → Settings → Variables and Secrets. The owner types them in themselves.
- Before every publish: search the changed files for anything that looks like a key (for example `re_`, `sk-`, `ghp_`, `github_pat_`, long hex strings, "secret", "password", "token"). If you find something: stop, do not publish, and explain.
- If a key has leaked (sent in chat, committed or shared): 1) create a new one in the service, 2) the owner puts it into Cloudflare, 3) delete the old one in the service, 4) note in LOGBOG.md (the log) that it was changed (not the value). A committed key has leaked, even if the commit is deleted afterwards.

## Accounts

- Two-factor on GitHub, Cloudflare, Resend and Claude, preferably a passkey or an authenticator app. Recovery codes are kept offline.
- Nobody shares a login. If others need to help, invite them with their own account and only the rights they need.
- Cloudflare's GitHub app has access to the website's repo only, not "All repositories". The repo is private.
- Phishing: emails saying "your domain is expiring", "payment failed" or "confirm your account" are never opened through the link in the email. Go to dash.cloudflare.com or github.com yourself and check. Show the owner the sender's real domain if they are unsure.

## The site

- Do not touch the security headers without a reason. `_headers` and `functions/_lib/headers.js` must be identical (the test checks it). The CSP only allows scripts from the site itself, Cloudflare Web Analytics and Turnstile. New third parties need a deliberate decision by the owner.
- The contact form has a honeypot, at most 5 attempts a minute, Turnstile and double opt-in: the message is only passed on once the sender has confirmed their email address. Until TURNSTILE_SECRET is set, the form is closed. That is intended.
- No embedded third-party widgets (Facebook, YouTube, Google Maps, chat bubbles) unless the owner knows they set cookies and need consent. Suggest a link or a static image instead.

## DNS and mail

These must be in place, and the seals in the footer show them live:
- DNSSEC switched on (Cloudflare → DNS → Settings).
- CAA allowing only the certificate authorities Cloudflare uses.
- SPF: if the domain sends no other mail than through Resend, `v=spf1 -all` on the root domain. Never touch SPF or MX if the owner has mail on the domain (for example Microsoft 365 or Google) without keeping the existing records.
- DMARC: `v=DMARC1; p=quarantine; rua=mailto:<owner's email>`, later `p=reject` once the reports are clean.
- Never delete DNS records you do not understand. Ask first.

## Monitoring

- **Cloudflare Web Analytics** is cookie-free and needs no consent banner. The token is public and is in site-worker/wrangler.toml.
- **Huginn and Muninn** is a free Mac app that shows attacks, robots and health for the owner's domains. If the owner uses it, its API Token may only have Zone › Read and Analytics › Read, never Edit (Skill `huginn-muninn`).
- `.well-known/security.txt`: the Expires field must be moved forward at least once a year.

## Personal data (GDPR)

- The contact form keeps a message in Cloudflare KV until the sender has confirmed their email, at most 24 hours. Unconfirmed messages are deleted automatically. Confirmed ones are emailed to the owner. The privacy page must say exactly that and name the data controller.
- Do not add Google Analytics, a Meta pixel or similar without a consent banner and the owner's deliberate decision.

## "I think the site has been hacked"

1. Stay calm. Look at the site yourself, and run `git log -5` and `git status` to see whether there are changes the owner does not know about.
2. Look in Cloudflare → Workers & Pages → the worker → Deployments: who and when.
3. Roll back to the last known good version, change keys as described above, and ask the owner to change passwords and check two-factor on GitHub and Cloudflare.
4. Write it in LOGBOG.md. Refused attacks in Cloudflare's logs mean the protection works, not that the site has been hacked.
