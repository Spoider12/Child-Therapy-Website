# Active Learning CDC — production launch
This pull request is preparation, not a live deployment or regulatory certification. Keep indexing and patient photographs/review publishing off until the clinic signs off. Do not use real patient records in tests.

## Before merging
- Rotate any real credentials that were ever committed or used as defaults. The old login form prefilled demo credentials, and committed review text included identifiable family/child details. Removing text from current code does not purge Git history. Ask the clinic to review historic commits and public assets, remove sensitive material, and consider restricting repo visibility. Coordinate any history rewrite; it is not done automatically.
- Confirm actual clinic name, address, phone, therapist qualifications, all service descriptions, outcomes/medical claims, and images. Use only images and testimonials with appropriate permission. Review applicable India privacy/data protection duties with the clinic's qualified advisor; the privacy information page and consent checkbox are not a complete legal policy or legal advice.
- Approve a real privacy policy covering the operator, processing purposes, service providers, retention/deletion, parental consent, grievances, contact and security procedures. Implement the clinic's retention and deletion process. Existing records require separate review.
- Test the production/staging flow with synthetic data: admin login/logout, invalid/expired token, contact and booking forms, email, upload and delete, review attribution, mobile dropdown/keyboard nav, accessibility, and every route.
- Review `npm audit` and provider-specific settings; repeat after lockfile updates. Source tests use mocked MongoDB and do not exercise real email, Cloudinary or the Google API.

## Deployment order
1. Configure MongoDB Atlas: dedicated least-privilege database user, allow only backend egress IPs/private access where possible, TLS, encryption, automated backups with tested recovery and retention. Keep separate staging and production databases.
2. Deploy the `server` directory as a Node web service (Render or equivalent), using a commercial-eligible plan with sufficient availability. Use Node 22.12+ (prefer a supported LTS version). Build `npm ci`; start `npm start`; health check `/api/health`. Set variables from `server/.env.example` securely in the hosting dashboard. Do not commit secret values. Configure trusted proxy hop count for the actual provider. The health check returns 503 while MongoDB is disconnected.
3. Run `npm run seed:admin` once from a secure environment pointing to the production database, with an approved strong unique password. Remove the seed password from environment variables afterwards. Consider MFA/access restrictions on the admin portal and account-based rate limiting with a shared store if using multiple replicas.
4. Deploy `client` as a static frontend (Vercel, commercial-eligible plan, or Cloudflare Pages). Root `client`, build `npm run build`, output `dist`, install `npm ci`. Set `VITE_API_URL` to the HTTPS backend origin **including /api**. Never put keys/private values in VITE variables. Set `VITE_SITE_URL` to the final HTTPS website origin. Keep `VITE_ALLOW_INDEXING=false` in previews.
5. Buy domain in client's account, connect it to frontend, and configure an API subdomain under the same registrable domain (e.g. clinic.example and api.clinic.example). Set `CLIENT_URL` to the exact trusted frontend origin(s), comma-separated, and leave `COOKIE_SAME_SITE=lax`. If testing cross-site hosts, `COOKIE_SAME_SITE=none` is available but browser third-party cookie restrictions may still break authentication. Do not wildcard CORS. Verify HTTPS, redirects, DNS ownership and renewals.
6. Set real clinic and home booking URLs using `VITE_CLINIC_BOOKING_URL` and `VITE_HOME_BOOKING_URL` (optional). If absent, booking buttons route to the site's appointment request with visit type selected. Confirm availability with clinic. Configure SMTP via server vars; the email contains an alert only, not personal data. Check email delivery failures via logs/admin queue.
7. For public forms, enable Turnstile in both server and frontend (`TURNSTILE_SECRET_KEY`, `VITE_TURNSTILE_SITE_KEY`, `TURNSTILE_HOSTNAMES`) and test with the real domain. Rate limiting and a honeypot work by default. Use a shared store/WAF for multi-instance protection. No secrets in frontend.
8. Gallery and testimonials are disabled by default. Enable `PUBLISH_GALLERY=true` only after verifying all visible images in the database have permission for public publication. Review existing static assets too. Enable `PUBLISH_TESTIMONIALS=true` only after reviewing stored/live reviews for disclosure of children's health info and Google's terms/attribution; do not assume a Google review is consent to republish it on another website.
9. Verify pre-rendered HTML for service and about pages and actual server HTTP 404. The build generates a sitemap and robots.txt; it sets noindex until `VITE_ALLOW_INDEXING=true` and a valid `VITE_SITE_URL`. Noindex is not access control. Admin data still requires authenticated requests.
10. Once clinic approves content/consent/security, enable indexing only in the production environment and rebuild. Register the domain in Google Search Console, verify DNS TXT, submit `/sitemap.xml`, inspect URLs. Set up/verify Google Business Profile with accurate local details. Google indexing/ranking is not guaranteed.
11. Configure uptime alert for `/api/health`, host error monitoring, billing alerts, backup/restore drills and periodic dependency updates. Avoid PII in logs, analytics or third-party trackers. Agree on maintenance/handover responsibilities.

## Local commands
```sh
cd server
npm ci
npm test
npm audit --omit=dev
# Set local .env from .env.example before running npm start.
cd ../client
npm ci
npm run build
npm audit
```
The static build renders public pages using existing React components and supplies page metadata in the initial HTML. Homepage metadata saved by the admin is fetched at build time from the configured HTTPS backend, with checked-in defaults if unavailable; rebuild after saving metadata. CSS/JS is shared and admin routes are lazy-loaded. Public blog/service content still uses the existing checked-in data; a full database-backed publishing system would require separate content changes and validation.

## Additional production checks still required
- Validate real credentials/infrastructure, verify DB backup/restore, fully test browser login/session expiry and uploads.
- Lighthouse/PageSpeed on the actual URL; review image permissions and further compress any remaining large assets. Confirm responsive layout and keyboard navigation on real devices.
- Confirm exact Google locations/booking links, clinician approval, privacy/legal and consent, and verify Search Console after publishing.
