# Phase 5 — Production Build & Hardening

**Status:** production build complete in `web/`. Live deployment awaits your credentials.

---

## What was finalised

### Public-facing content
- Removed every internal marker from the website — no `[AWAITING INPUT]`, "prototype note",
  "draft" or invented project/team data remains in any page.
- Projects and Team now show honest "portfolio / profiles being updated" notices instead of
  fake cards. The homepage project teaser was replaced with a direct "Discuss a project" CTA.
- Contact page no longer shows blank address/hours/social rows or the map placeholder.
- Privacy Policy was finalised with an effective date of 22 December 2026 and concrete
  retention wording (24 months for enquiries, 5 years for project records). **Please confirm
  that retention period** — it was a sensible default I set, not something you supplied.

### SEO & sharing
- Canonical URLs, Open Graph tags, Twitter card and per-page descriptions added to all pages.
- `assets/og-image.svg` — branded 1200×630 social preview image.
- `assets/favicon.svg` — navy/gold brand monogram.
- `Organization` JSON-LD on the homepage.
- `robots.txt` and `sitemap.xml` with all 8 public URLs.
- Custom branded `404.html`.

### Accessibility & polish
- Skip-to-content link and `id="main"` landmark on all pages.
- Form status messages use `role="status"`.
- `[data-awaiting]` helper class available for any future content that is not yet supplied —
  add the attribute to keep an element hidden until its data arrives.
- Headline emphasis rule and revised background rhythm carried through unchanged.

### Forms
- Quote and Contact forms post to `/api/enquiry`.
- `assets/form.js` handles loading, success and error states; if WhatsApp is not configured,
  the confirmation message invites the client to reach the team on WhatsApp.

---

## Verification performed

| Check | Result |
|---|---|
| Internal links (all pages) | 0 broken links |
| Placeholder text in public HTML | 0 occurrences |
| Canonical / OG / favicon / skip link / JSON-LD on Home | present |
| `node --check web/api/enquiry.js` | passes |
| API: GET request | 405 Method Not Allowed |
| API: invalid submission | 400 with validation message |
| API: valid submission without credentials | 503 with phone fallback |

---

## Status update

- Resend key supplied and stored in `web/.env.local`; live test delivery succeeded to the
  Resend account address. Production delivery to `info@brawnengineering.com` needs domain
  verification in Resend.
- TikTok (@adebrown380) added to Contact page and footer.
- WhatsApp Cloud API not used — server notifications are skipped by design; the site's
  click-to-chat WhatsApp links remain fully functional.
- Vercel Web Analytics recommended but must be switched on in the Vercel dashboard.
- Privacy Policy retention period confirmed by the client: 24 months (enquiries) / 5 years
  (project records).

## Outstanding before launch

1. **Resend domain verification** (SPF/DKIM) and Vercel DNS records.
2. **Content still to supply** — registration number, office address, working hours, team
   profiles and real project photos/details.
3. **Analytics toggle** in the Vercel dashboard (recommended).
4. ~~Privacy retention period~~ — confirmed (24 months / 5 years).

---

## Next

**Phase 6 — Launch & handover**: connect the environment variables, deploy to Vercel, run a
live end-to-end form test (email + WhatsApp), verify DNS/HTTPS, and hand over the project.
