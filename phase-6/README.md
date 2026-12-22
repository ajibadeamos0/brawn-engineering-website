# Phase 6 — Launch & Handover

**Status:** everything that can be prepared locally is complete. Actual deployment requires
your Vercel login/authorisation.

---

## 1. Deploy to Vercel

```bash
cd web
npm i -g vercel        # once
vercel login
vercel link            # link to a new/existing project; set Root Directory = web
vercel --prod
```

Vercel settings:
- **Root Directory:** `web`
- **Build Command:** *(leave empty)*
- **Output Directory:** *(leave empty)*
- **Node version:** 18 or newer (uses built-in `fetch`)

Environment variables — add under **Settings → Environment Variables** (Production):

| Variable | Value |
|---|---|
| `RESEND_API_KEY` | your Resend key (already in local `.env.local`, never commit it) |
| `ENQUIRY_FROM_EMAIL` | `Brawn Website <onboarding@resend.dev>` for testing; after domain verification, `Brawn Website <website@brawnengineering.com>` |
| `ENQUIRY_TO_EMAIL` | test: account email; production: `info@brawnengineering.com` |
| `WHATSAPP_ACCESS_TOKEN` | *(omit — not used at launch)* |
| `WHATSAPP_PHONE_NUMBER_ID` | *(omit — not used at launch)* |
| `WHATSAPP_TO_NUMBER` | *(optional, defaults to `2348116981422`)* |

Domain:
1. Add `brawnengineering.com` and `www.brawnengineering.com` in **Settings → Domains**.
2. Apply the DNS records Vercel provides at your registrar.
3. Verify `brawnengineering.com` in **Resend → Domains** (SPF/DKIM) so email can be sent to
   `info@brawnengineering.com`. Then update `ENQUIRY_FROM_EMAIL` / `ENQUIRY_TO_EMAIL` and
   redeploy.

Analytics:
- Enable **Vercel Web Analytics** in the project dashboard (cookieless, no banner needed).
  No code changes are required.

---

## 2. Post-launch test checklist

- [ ] Homepage, all 7 pages and `/privacy-policy` load over HTTPS with no console errors.
- [ ] Mobile hamburger menu opens/closes; floating call and WhatsApp buttons work.
- [ ] Submit a test quote → email arrives; confirm success message on screen.
- [ ] Submit a test contact message → email arrives.
- [ ] Confirm the confirmation message invites WhatsApp follow-up (expected fallback).
- [ ] Try an invalid email → form shows validation/error state.
- [ ] Check `/robots.txt`, `/sitemap.xml`, favicon and custom 404 page.
- [ ] Confirm TikTok link on Contact page and in footer points to `@adebrown380`.

---

## 3. Handover — where to make future changes

| Need | File |
|---|---|
| Brand colours, type, surfaces, components | `design-system/tokens.css` and `DESIGN_SYSTEM.md` |
| Page copy | `phase-2/COPY_DECK.md` → update HTML in `web/` |
| Page layouts | `web/assets/site.css`; page files in `web/*.html` |
| Contact details / TikTok | `web/contact.html` and the footer block in every page |
| Registration number, address, hours, team, projects | Add to the relevant HTML; any element with `data-awaiting` stays hidden until that attribute is removed |
| Form behaviour | `web/assets/form.js` and `web/api/enquiry.js` |
| Secrets | `web/.env.local` locally; Vercel dashboard in production — **never commit keys** |
| Privacy Policy text | `web/privacy-policy.html` (and `phase-2/privacy-policy.md`) |

To add real projects later: replace the notice in `web/projects.html` and the teaser on
`web/index.html` with project cards using the `.card.project-card` pattern from
`phase-3/assets/site.css`. Use real photos only.

To add team members later: replace the notice in `web/team.html` with `.card` profile cards
using `.img-ph--avatar` until real photos exist.

---

## 4. Known limitations (v1)

- No automatic WhatsApp notification until a WhatsApp Cloud API token is configured.
- Attachments are recorded by filename only; files are not uploaded/stored.
- Rate limiting is per serverless instance, not global.
- Content still pending from you: registration number, office address, working hours, team
  profiles, real project photos/details, and confirmation of the Privacy Policy retention
  period (24 months enquiries / 5 years project records).

---

## 5. What was delivered

Seven-page website + Privacy Policy, enhanced vector topographic texture, navy/gold/white
design system, responsive layouts, click-to-call and WhatsApp integration, TikTok link,
email enquiry delivery, SEO/social metadata, accessibility features, custom 404, sitemap and
robots file, and full deployment documentation.

From inception through to launch-ready handover — all phases complete except the final
Vercel deploy action, which needs your authorisation.
