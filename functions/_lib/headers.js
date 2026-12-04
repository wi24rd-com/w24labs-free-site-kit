// Sikkerheds- og cacheheaders til HTML, der går gennem site-Workeren (functions/_lib/side.js).
// _headers gælder kun de statiske svar, ikke svar fra Worker-koden; derfor står de samme værdier også her.
// Ændres CSP'en eller Permissions-Policy, skal de rettes begge steder (_headers, /* og denne fil); site-worker/test/router.test.js tjekker det.
// connect-src: formularerne sender til /api/* på sitet selv; Web Analytics-beaconen sender til cloudflareinsights.
// challenges.cloudflare.com: Turnstile på kontakt og tilmelding (indlæses kun, når TURNSTILE_SITEKEY er sat). Skrifterne ligger på sitet.
export const SIKKERHED = {
  'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
  'Cross-Origin-Opener-Policy': 'same-origin',
  'Cross-Origin-Resource-Policy': 'same-site',
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'SAMEORIGIN',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=(), interest-cohort=()',
  'Speculation-Rules': '"/assets/spec.json"',
  'Content-Security-Policy': "default-src 'self'; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline'; font-src 'self'; script-src 'self' https://static.cloudflareinsights.com https://challenges.cloudflare.com; frame-src https://challenges.cloudflare.com; connect-src 'self' https://cloudflareinsights.com; worker-src 'self'; manifest-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'self'",
};
