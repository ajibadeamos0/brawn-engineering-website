# Phase 6 — Launch & Handover

## ✅ Deployed

| Item | Value |
|---|---|
| GitHub repository | https://github.com/ajibadeamos0/brawn-engineering-website |
| Vercel project | `espandio/brawn-engineering-website` |
| Live production URL | https://brawn-engineering-website.vercel.app |
| Custom domain attached | `brawnengineering.com` (DNS pending — see below) |
| Deployment inspection | https://vercel.com/espandio/brawn-engineering-website |

Deployment protection (Vercel Authentication) was **disabled** so the site is public.
Environment variables were added as Production Secrets in Vercel. The Resend key is stored
only in Vercel and in gitignored `web/.env.local`; it was never committed.

---

## 🔎 Live verification completed

| Check | Result |
|---|---|
| Homepage and all 7 pages + Privacy Policy | HTTP 200 |
| Clean URLs (`/about`, `/services`, `/request-a-quote`, etc.) | all 200 |
| `robots.txt`, `sitemap.xml`, SVG assets | 200 |
| Unknown route | custom branded 404 page served |
| Live quote submission | `200 {"ok":true,"whatsapp":"skipped"}` — email delivered via Resend |
| Deployment Protection | disabled — public access works |

---

## ⚠️ Action required: DNS for `brawnengineering.com`

The domain is attached to the Vercel project but its current nameservers point elsewhere
(`ns1/ns2.hosting.businessidentity.llc`). At your DNS provider, apply **either**:

**Option A — point nameservers to Vercel (recommended):**
- `ns1.vercel-dns.com`
- `ns2.vercel-dns.com`

**Option B — keep current nameservers and add A records:**
- `@` → `216.198.79.1`
- `@` → `64.29.17.1`

Then add a `www` CNAME → `cname.vercel-dns.com`, and run:
```bash
vercel domains verify brawnengineering.com
```
Once verified, Vercel issues the SSL certificate automatically.

---

## 📧 Email delivery note

Resend's test sender (`onboarding@resend.dev`) can only deliver to the account email, so the
production `ENQUIRY_TO_EMAIL` is currently `ajibadeamos0@gmail.com` — live tests succeeded.

To send to `info@brawnengineering.com`:
1. In Resend → Domains, verify `brawnengineering.com` and add the SPF/DKIM records shown.
2. In Vercel → Environment Variables, change:
   - `ENQUIRY_FROM_EMAIL` → `Brawn Website <website@brawnengineering.com>`
   - `ENQUIRY_TO_EMAIL` → `info@brawnengineering.com`
3. Redeploy with `vercel --prod`.

---

## Analytics, WhatsApp and privacy

- **WhatsApp:** automatic server notifications are not configured (no Cloud API token).
  The site's click-to-chat WhatsApp buttons work normally; submissions confirm with a
  WhatsApp follow-up invitation.
- **Analytics:** Vercel Web Analytics is recommended — enable it in the Vercel dashboard
  (cookieless, no consent banner required).
- **Privacy Policy:** retention period confirmed — 24 months for enquiries, 5 years for
  project records.

---

## 🗂️ Handover — where to make changes

| Need | File |
|---|---|
| Brand colours, type, surfaces | `design-system/tokens.css`, `DESIGN_SYSTEM.md` |
| Page copy | `phase-2/COPY_DECK.md`, then HTML in `web/` |
| Layouts/components | `web/assets/site.css` |
| Contact details / TikTok | `web/contact.html` and the footer in every page |
| Registration number, address, hours, team, projects | Add to relevant HTML; `data-awaiting` keeps elements hidden until removed |
| Form behaviour | `web/assets/form.js`, `web/api/enquiry.js` |
| Secrets | Vercel dashboard; `web/.env.local` locally — never commit |

To redeploy after edits: `cd web && vercel --prod` (or push to `main` for a Git deployment).

---

## Known limitations (v1)

- No automatic WhatsApp notification until a Cloud API token is configured.
- Attachments are recorded by filename only; files are not uploaded/stored.
- Rate limiting is per serverless instance, not global.
- Content still pending: registration number, office address, working hours, team profiles
  and real project photos/details.

Project delivered from inception through live deployment and handover.
