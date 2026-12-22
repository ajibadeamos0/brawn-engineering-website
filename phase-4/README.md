# Phase 4 — Technical Setup (Vercel)

**Status:** scaffold prepared and deployment-ready. Credentials/DNS actions remain with you.

---

## 1. Stack decision

| Area | Choice | Why |
|---|---|---|
| Pages | Static HTML + CSS + vanilla JS | The approved Phase 3 prototypes are already production-quality; no framework rebuild needed. Fast, cheap and reliable on Vercel. |
| Hosting | Vercel, project root `web/` | Static files served from the edge; serverless function for form handling. |
| Domain | `brawnengineering.com` (already owned) | Add as production domain in Vercel. |
| Form backend | `web/api/enquiry.js` serverless function | Sends every enquiry to **email and WhatsApp**, as agreed. No third-party form service. |
| Email provider | Resend (REST API) | Simple API, verified-domain sending, good developer experience. Swappable. |
| WhatsApp | Meta WhatsApp Cloud API | Direct business notification to 08116981422. |
| Analytics | **Not enabled yet** | Recommend Vercel Web Analytics (cookieless, no banner needed). Awaiting your go-ahead. |

No npm dependencies are required — the API uses Node 18's built-in `fetch`.

---

## 2. What was created in `web/`

```
web/
├── index.html              ← Home (from phase-3/home.html)
├── about.html
├── services.html
├── projects.html
├── team.html
├── quote.html              ← form posts to /api/enquiry
├── contact.html            ← form posts to /api/enquiry
├── privacy-policy.html
├── api/enquiry.js          ← validation, email + WhatsApp delivery
├── assets/
│   ├── tokens.css          ← Phase 1 design system
│   ├── site.css            ← page layouts
│   ├── site.js             ← navigation + footer year
│   ├── form.js             ← AJAX form submission
│   └── *.svg               ← textures and logos
├── vercel.json             ← clean URLs and security headers
├── package.json
├── .env.example
├── robots.txt
└── sitemap.xml
```

Clean URLs: `/about`, `/services`, `/projects`, `/team`, `/request-a-quote`, `/contact`,
`/privacy-policy` (rewritten by `vercel.json`).

---

## 3. Your setup checklist

### Vercel
1. Push the `web/` folder as the project source (or import the repo and set **Root Directory = `web`**).
2. Leave **Build Command** and **Output Directory** empty — pure static + functions.
3. Add the environment variables below under **Settings → Environment Variables** for
   Production (and Preview if you want test submissions).
4. In **Settings → Domains**, add `brawnengineering.com` and `www.brawnengineering.com`, then
   apply the DNS records Vercel gives you at your registrar.
5. Confirm HTTPS is issued for both.

### Email (Resend)
1. Create a Resend account and verify `brawnengineering.com` (add the SPF/DKIM records).
2. Create an API key and set:
   - `RESEND_API_KEY`
   - `ENQUIRY_FROM_EMAIL` — e.g. `Brawn Website <website@brawnengineering.com>`
   - `ENQUIRY_TO_EMAIL` — `info@brawnengineering.com`
3. Until the domain is verified, `onboarding@resend.dev` works for testing only.

### WhatsApp
1. In Meta for Developers, create an app and add the **WhatsApp** product.
2. Obtain the test/business phone number ID and a temporary or permanent access token.
3. Set:
   - `WHATSAPP_ACCESS_TOKEN`
   - `WHATSAPP_PHONE_NUMBER_ID`
   - `WHATSAPP_TO_NUMBER` — `2348116981422`
4. If these are omitted, the site still works: email is sent and the confirmation message
   directs the client to WhatsApp. Nothing fails silently.

### Local development
```bash
cd web
npm i -g vercel        # once
cp .env.example .env.local
vercel dev             # runs site + /api/enquiry locally on port 3000
```

---

## 4. Security and robustness built in

- Server validates required fields and email format; all values sanitised and length-capped.
- Honeypot field + basic per-IP rate limit (5 enquiries / 10 minutes per instance).
- Security headers in `vercel.json` (`nosniff`, `Referrer-Policy`, `X-Frame-Options`,
  `Permissions-Policy`).
- API errors are logged server-side; clients get a friendly message with a phone fallback.
- Privacy Policy linked from every form via consent checkbox.

**Note:** attachments are recorded by filename only in v1 — actual file upload/storage is a
later enhancement.

---

## 5. Status update

- **Resend key:** provided and stored locally in `web/.env.local` (gitignored — never commit
  it). A test email to the Resend account address returned HTTP 200. Delivery to
  `info@brawnengineering.com` requires verifying `brawnengineering.com` in Resend first;
  until then the test sender only delivers to the account owner's email.
- **TikTok:** https://www.tiktok.com/@adebrown380 added to the Contact page and site footer.
- **WhatsApp Cloud API token — what is it for?** It would let the *server* post an automatic
  notification to 08116981422 whenever a client submits a form, in addition to the email.
  It is **not needed for the website's WhatsApp buttons** — those click-to-chat links already
  work. Since no token was available, launch uses the recommended fallback: email delivery,
  plus click-to-chat WhatsApp and a confirmation message inviting WhatsApp follow-up.
- **Analytics:** recommended Vercel Web Analytics (cookieless, no consent banner). It is
  enabled in the Vercel dashboard, not in code; no analytics script has been added.
- **Deployed:** GitHub repo created, Vercel project deployed and verified live; domain added
  to Vercel but DNS records still need to be applied at the registrar. Resend domain
  verification is also still pending, so production email currently goes to the Resend
  account address.
- **Still pending:** DNS for Vercel, Resend domain verification, registration number, office
  address, working hours, team and project assets. See `phase-6/README.md`.

---

## 6. Next

Once the above credentials are in place, **Phase 5** connects the real service, runs live
form tests, and finalises content before launch.
