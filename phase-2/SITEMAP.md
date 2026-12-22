# Brawn Engineering Services Limited — Sitemap & Information Architecture

**Phase 2 deliverable.** Defines routes, navigation, SEO metadata and content dependencies.
Copy itself lives in `COPY_DECK.md`.

---

## 1. Site structure (7 pages + 1 legal page)

```
/                     Home
/about                About Us
/services             Our Services
/projects             Our Projects
/team                 Our Team
/request-a-quote      Request a Quote
/contact              Contact Us
/privacy-policy       Privacy Policy (legal — footer link)
```

All routes are top-level (no nested pages). Every page uses the same header, footer and
floating contact actions defined in `design-system/tokens.css`.

---

## 2. Primary navigation

`Home · About Us · Our Services · Our Projects · Our Team · Request a Quote · Contact Us`

- Desktop: horizontal nav with the logo at left; **Request a Quote** rendered as a gold
  `.btn--primary` button at right.
- Mobile: hamburger toggle; same order; quote button pinned in the open menu.
- Active page state: gold underline using `--gold-500`.

**Persistent actions (all pages):**
- Floating WhatsApp button (deep link to `https://wa.me/2348116981422`) — bottom right.
- Floating click-to-call button (`tel:+2348116981422`) — bottom right, above WhatsApp.
- Footer: quick links, contact details, Privacy Policy link, gold contact strip.

---

## 3. Page purposes and internal links

| Page | Purpose | Primary CTA | Key inbound links |
|---|---|---|---|
| Home | Intro, services overview, credibility, first contact | Request a Quote / WhatsApp | All pages (logo) |
| About | Company profile, mission/vision/values | Work with us → Quote | Home, footer |
| Services | Detailed engineering service catalogue | Enquire about a service → Quote | Home, Projects |
| Projects | Prove capability with real work | Discuss a similar project → Quote | Home, Services |
| Team | Introduce the people and technical personnel | Contact the team → Contact | About, footer |
| Quote | Capture structured project enquiries | Submit enquiry | Every page (nav/buttons) |
| Contact | Phone, WhatsApp, email, locations, map | Call / WhatsApp / short form | Every page (footer) |
| Privacy Policy | Lawful basis, data use, rights | Email privacy contact | Footer, forms |

---

## 4. SEO metadata (draft — confirm before build)

| Route | Title | Meta description |
|---|---|---|
| `/` | Brawn Engineering Services Ltd — Engineering Reliable Solutions | Professional mechanical, plumbing, MEP, swimming pool, water treatment and biodigester engineering in Akure, Lagos and nationwide. |
| `/about` | About Us — Brawn Engineering Services Limited | Learn about Brawn's approach to engineering design, 3D visualisation and project execution across Nigeria. |
| `/services` | Our Engineering Services — Brawn Engineering Services Ltd | Mechanical and plumbing, MEP design, swimming pools, water treatment, biodigester systems and construction supervision. |
| `/projects` | Our Projects — Brawn Engineering Services Limited | Completed and ongoing engineering, pool, water treatment and building services projects delivered by Brawn. |
| `/team` | Our Team — Brawn Engineering Services Limited | Meet the management and technical personnel behind Brawn's engineering designs and project delivery. |
| `/request-a-quote` | Request a Quote — Brawn Engineering Services Ltd | Tell us about your project. Brawn provides engineering designs, quotations and project execution across Nigeria. |
| `/contact` | Contact Us — Brawn Engineering Services Ltd | Call, WhatsApp or email Brawn Engineering Services Limited. Based in Akure and Lagos, delivering nationwide. |
| `/privacy-policy` | Privacy Policy — Brawn Engineering Services Ltd | How Brawn collects, uses and protects information submitted through its website enquiry forms. |

**Technical SEO notes**
- One `<h1>` per page. Descriptive image `alt` text required for every photo.
- Open Graph title/description/image on all pages (image: logo or project photo once supplied).
- `sitemap.xml` and `robots.txt` at build time.
- Structured data: `LocalBusiness` once the office address is supplied.
- Canonical URLs use `https://brawnengineering.com` as the base (Vercel production domain).

---

## 5. Content dependencies (placeholders in the copy deck)

These items are marked `[AWAITING INPUT]` and must be filled before launch:

1. Physical office address (Akure and/or Lagos) — required for Contact page + Google Maps + LocalBusiness schema.
2. Registration number — required for footer legal line.
3. Team names, roles, photos and short bios.
4. Real project photos, titles, locations, scope and dates.
5. Working hours.
6. Social media handles/URLs — TikTok supplied (`@adebrown380`); others still pending.
7. Mission/vision/values wording — drafted in the copy deck; confirm or amend.

No placeholder text will be presented as fact on the live site; sections with missing data
will be hidden or shown as clearly labelled "coming soon" blocks until supplied.

---

## 6. Content governance — deliberately excluded from the website

The following came from the internal content-strategy PDF and **will not appear anywhere on
the site**: competitor names and handles, follower counts, view targets, 45-video/15-video
plan, 15-qualified-enquiries target, 5% engagement target, customer persona details, content
pillar percentages, campaign names/CTAs, and KPI monitoring schedule. They are internal
marketing planning, not public company information.

Public-safe material from the PDF (positioning, personality words, communication message
"Delivering quality services and MEP solutions", and USPs) has been cross-checked against
`brief.docx` and used in the copy deck.
