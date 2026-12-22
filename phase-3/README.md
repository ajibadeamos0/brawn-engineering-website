# Phase 3 — Wireframes & Visual Design

This folder contains the complete visual design for the website, built on the approved
Phase 1 design system and the approved Phase 2 copy.

## Files

| File | Purpose |
|---|---|
| `wireframes.html` | Low-fidelity layouts for all 8 routes — structural approval view |
| `home.html` | High-fidelity homepage prototype |
| `about.html` | High-fidelity About Us prototype |
| `services.html` | High-fidelity Our Services prototype |
| `projects.html` | High-fidelity Our Projects prototype (layout placeholders) |
| `team.html` | High-fidelity Our Team prototype (layout placeholders) |
| `quote.html` | High-fidelity Request a Quote prototype + full form |
| `contact.html` | High-fidelity Contact Us prototype + short form + map placeholder |
| `privacy-policy.html` | Privacy Policy page prototype |
| `assets/site.css` | Page layout and component styles (extends `tokens.css`) |
| `assets/site.js` | Mobile nav toggle, footer year, demo form confirmation |

Open any file in a browser. Fonts are loaded from Google Fonts; all other assets are local
(`../design-system/`).

## Design decisions applied

- Every page uses the **same header, navigation, footer, floating call/WhatsApp actions and
  gold contact strip** — consistency across the whole site.
- **Background rhythm (revised):** the contour texture is an accent, not a default. It is
  used in the heroes of Home, Services and Projects; About, Team, Quote, Contact and Privacy
  use a solid navy hero. Reading sections are plain white (`surface--light`), with one
  matching-colour section per page (warm ivory or pale gold wash), a solid navy pause where
  useful, solid gold CTA bands and a deep navy footer. `.on-light` switches all text, cards,
  pills, bullets and form fields to their light-surface variants.
- **Typography:** Fraunces display headlines where gold accents only individual key words
  placed naturally inside the sentence (never the trailing half); Montserrat 800 italic pill
  labels; Montserrat light body copy. Gold text on light surfaces uses `--gold-700`.
- **Components:** glass panels, gold-outlined pills, triangle bullets, numbered steps,
  gold "100% Quality" seal, hazard-stripe accent, gold buttons with outline/ghost variants.
- **Responsive:** layouts collapse to one column on mobile with a hamburger navigation.
  Floating call/WhatsApp buttons remain visible.
- **Accessibility:** semantic landmarks, labelled form fields, focus styles,
  `prefers-reduced-motion` support from `tokens.css`, click-to-call and WhatsApp links.

## Placeholders (must be replaced before launch)

- `[AWAITING INPUT]` markers for registration number, office address, working hours,
  social links, map embed and project/team data.
- Project and team cards are layout-only — no fictional names, projects or data invented.
- Form submission is **simulated** in the prototype; real email + WhatsApp routing is a
  Phase 5/6 implementation item.

## Approval gate

Confirm layout, hierarchy and component treatment per page. On approval, Phase 4
(technical setup: Vercel project, domains, form backend, analytics decision) begins, followed
by Phase 5 (production build from these prototypes).
