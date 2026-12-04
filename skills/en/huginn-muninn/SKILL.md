---
name: huginn-muninn
description: Help with Wi24rd Huginn and Muninn, the free Mac app that shows attacks, robots, visitors and health for my Cloudflare domains. Use it for installation, the API Token, "what does this mean in Huginn", or when I want to understand whether my website is being attacked.
---

# Huginn and Muninn

Wi24rd Huginn and Muninn is a free desktop app (Apache-2.0) that shows, in plain language, what is actually happening against the owner's own Cloudflare domains. **Huginn** (thought) is what is happening now. **Muninn** (memory) keeps every finished day locally, so the history reaches further back than Cloudflare's 31 days.

The app is optional. The website works fully without it.

Official guide: https://github.com/wi24rd-com/huginn-muninn (user guide in docs/manual/en/). Read it if in doubt, and do not guess about buttons or figures.

## Who can use it (check before you promise anything)

- **A Mac with Apple silicon and macOS 11 or newer.** The releases are a signed and notarised app.
- **Windows:** there is no Windows version on the release page yet. Check https://github.com/wi24rd-com/huginn-muninn/releases. If it is not there, say so honestly, and do not offer unofficial builds. Cloudflare's own dashboard (Security and Analytics) shows much of the same.
- A Cloudflare account with at least one domain. The Free plan is enough.

## Installation (Mac)

1. Download `Huginn-Muninn-<version>.zip` from https://github.com/wi24rd-com/huginn-muninn/releases/latest.
2. Optional, but good to show: check the checksum with `shasum -a 256 ~/Downloads/Huginn-Muninn-<version>.zip` against the value in the release notes, and the signature with `spctl -a -vv "/Applications/Huginn and Muninn.app"` (must say `accepted` and `source=Notarized Developer ID`). If anything differs: do not open the app.
3. Open the zip file, and drag **Huginn and Muninn** to Applications. The owner approves the first launch themselves.

## API Token (the owner creates and pastes it themselves)

- Click **Create API Token at Cloudflare** in the app's guide. Cloudflare opens with the name and permissions filled in.
- The token may ONLY have **Zone › Read** and **Analytics › Read** (optional: **Account Security Center Insights › Read**). Never **Edit**.
- Zones: **All zones** or **Specific zone** with the owner's domain.
- The owner copies the token and pastes it into the app themselves. It is stored in the Mac's keychain and sent only to `api.cloudflare.com`. Never ask for the token in the chat, and never write it in files.

## How to read it (explain calmly)

- **Overview:** one row per domain with status Act, Watch, Calm or Unknown. "Calm" is normal.
- **Since last time:** yesterday across all domains, and what is new.
- **Attacks:** what Cloudflare refused, and how. Refused attacks mean the protection works, not that the site has been hacked.
- **Robots:** who reads the site (search engines, AI crawlers and others). The owner does any blocking themselves at Cloudflare.
- **Visitors:** visits per country and most visited pages. It complements Cloudflare Web Analytics.
- **Health:** whether the site answered, and how much Cloudflare served from its cache.
- A brand-new site has almost no figures on the first day. Muninn builds up history day by day.

## Routine

Suggest that the owner looks at **Since last time** once a week and runs Skill `website-health-check` once a month. If a domain shows **Act**, read why in the app, explain it in plain language, and use Skill `website-security` if something must be done.

## Privacy

The app talks only to `api.cloudflare.com`. No telemetry, no account with Wi24rd and no update check. The data is kept in one SQLite file in `~/Library/Application Support/com.wi24rd.huginn-muninn/`.
