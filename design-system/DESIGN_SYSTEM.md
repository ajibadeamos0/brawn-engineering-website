# Brawn Engineering Services Limited — Design System (v1.0)

**Phase 1 deliverable.** This is the single source of truth for the website's look and feel.
Everything below was extracted from `flier.jpg`, as instructed. **No design inspiration was
taken from the content-strategy PDF** — that document is treated as text-only.

---

## 1. Design pillars

| Pillar | Source in `flier.jpg` | Application |
|---|---|---|
| **Topographic texture** | Dense contour-line navy background | Hero (enhanced), all dark sections (seamless tile), always low-contrast behind content |
| **Colour combination** | Deep navy / indigo + gold-orange + white, with black-orange hazard stripes | All pages, all components, no other accent colours |
| **Typography** | Chunky serif display headline, heavy italic sans pill label, light sans body | Consistent type roles across every page |

The texture is a single-colour, non-crossing dense contour field generated from one smooth
scalar field via marching squares, stroked only in dark navy (`#0B0440`) over the navy base
(`#281B72`). Lines never cross and never vary in colour, and the spacing is tight enough that
no plain blue patch appears. The same pattern is used in both `topo-hero.svg` and
`topo-tile.svg` so heroes, navy sections and footer match exactly.

---

## 2. Colour palette (sampled from the flyer)

### Navy family
| Token | Hex | Use |
|---|---|---|
| `--navy-950` | `#100746` | Deepest areas, footer, shadows |
| `--navy-900` | `#1A0F57` | Default page/section background |
| `--navy-800` | `#22156D` | Panels, cards |
| `--navy-700` | `#281B72` | Primary flyer background — hero |
| `--navy-600` | `#372D63` | Muted surfaces |
| `--navy-line` | `#4B3AA8` | Contour-line highlights |

### Gold / orange accents
| Token | Hex | Use |
|---|---|---|
| `--gold-500` | `#F3A71F` | Primary accent, buttons, headlines, bullets |
| `--gold-400` | `#F9BE3B` | Hover, bright accent |
| `--gold-300` | `#FCD85C` | Seal / badge highlight |
| `--gold-100` | `#F6ECA4` | Pale gold tint |
| `--orange-500` | `#F2AD12` | Hazard stripe orange |
| `--charcoal` | `#23201F` | Hazard stripe dark |

### Neutrals
`--white #FFFFFF` · `--ink #100746` (text on gold and light surfaces) · `--gold-700 #9A6200` (accent on light) · `--surface-ivory #FAF7F0` · `--surface-gold-wash #F6ECA4` · `--white-70 rgba(255,255,255,.70)`

**Rule:** Never introduce a new hue. If a new state is needed, use an existing token.

---

## 3. Typography

The flyer uses a chunky bracketed serif for headlines, a heavy italic sans for the
"Our Services:" pill, and a light geometric sans for body copy. Web equivalents:

| Role | Font | Weight / style | Fallback |
|---|---|---|---|
| Display (headlines) | **Fraunces** | 700, optical size large | Georgia, Times New Roman, serif |
| Sans (body, navigation, UI, italic subheads) | **Montserrat** | 300 / 400 / 600 / 800 italic | Arial, Helvetica, sans-serif |
| Script accent (seal word, sparingly) | **Dancing Script** | 700 | cursive |

> Fraunces is the closest practical web match to the flyer's display serif
> (Abril Fatface / DM Serif Display are acceptable alternates if Fraunces is disliked).

**Type scale (fluid):** display-xl `clamp(3rem, 7vw, 6.5rem)` · display-l `clamp(2.5rem, 5vw, 4.5rem)` ·
h1 `clamp(2.25rem, 4vw, 3.5rem)` · h2 `clamp(1.75rem, 3vw, 2.75rem)` · h3 `1.5rem` ·
subhead `1.25rem` · body `1rem / 1.65` · small `0.875rem`.

**Rules**
- Headlines: serif, weight 700, tight leading (1.05), slight negative tracking.
- Subheads/pill labels: Montserrat 800 *italic*, sentence case with colon.
- Body: Montserrat 400 for readability; descriptive `.lead` paragraphs use Montserrat 500
  (medium) so they remain light in feel but slightly bolder and easier to read.
- **Accent rule:** gold is used on *individual key words only* (e.g. "Reliable", "Lasting"),
  placed where the emphasis belongs in the sentence, and **only on dark navy backgrounds**.
  Do **not** colour the trailing half of a sentence gold — that reads as an AI artefact.
- **Never place orange/gold text on a white or light surface** — all text on light surfaces
  is near-black navy (`--ink`). Gold remains for borders, bullets, buttons and stripes.
- Never centre body paragraphs; left-align for readability.

---

## 4. Texture & background system

| File | Dimensions | Use |
|---|---|---|
| `assets/topo-hero.svg` | 1600 × 900 | Dense flyer-matched flowing ridge pattern used in all heroes, especially the Home hero. `background-size: cover`. |
| `assets/topo-tile.svg` | 600 × 600 | Same dense pattern for navy sections and footer. |

**Background rhythm (revised):** the texture is an accent, not a universal background.
Pages alternate between:
- **textured navy hero** (`topo-hero`) on visual pages,
- **solid navy hero** (`.hero--solid`, flat navy gradient, no contour) on About, Team, Quote,
  Contact and Privacy,
- **plain white sections** (`.surface--light`) for most reading content,
- **matching colour sections** — warm ivory (`.surface--ivory`) or pale gold wash
  (`.surface--gold-wash`) with navy text — for one section per page,
- **solid navy sections** (`.surface--navy`) where a dark pause is useful,
- **gold band** (`--gold-500`, navy text) for CTAs and the contact strip, mirroring the
  yellow phone band in the flyer,
- **deep navy footer** (`--navy-950`).

Use `.on-light` on any light surface so text, cards, pills, bullets, inputs and links switch
to their light-surface variants automatically.

**Layering rule:** every blue/navy surface (all heroes, `.surface--navy`, footer) carries
the contour texture beneath a gradient scrim so white and gold text keeps strong contrast.
White, ivory, pale-gold and solid gold-band surfaces stay plain — never textured.

**Layout rules:** compact header (70px tall, 118px logo, 38px quote button) with a 3-column
grid so the menu is centred with generous spacing between links; hero content aligns exactly
with the header/footer container; Home hero uses a two-column layout with a smaller headline
and a blueprint-style framed company image on the right; service cards have aligned media,
titles and bottom-aligned links with readable 0.95rem descriptions; floating WhatsApp and
call actions use real SVG icons.

---

## 5. Logo

`assets/brawn-logo-blue.svg` and `assets/brawn-logo-white.svg` are clean vectors traced from
the supplied PNGs (66 paths each, single flat fill — `#1F0478` navy and `#FFFFFF` respectively).

- On dark/textured backgrounds → **white** logo.
- On white/light backgrounds → **blue** logo.
- Minimum width: 180px on web; clear space = height of the "E" in ENGINEERING.
- Never recolour, stretch, rotate, add effects, or place directly on dense contour lines
  without a scrim/panel.

---

## 6. Core components (defined in `tokens.css`)

- `.pill-label` — gold-outlined pill, white heavy italic text ("Our Services:" treatment).
- `.triangle-list` — gold right-pointing triangle bullets, light white body text.
- `.glass-panel` — navy translucent panel, hairline gold border, blurred backdrop.
- `.btn--primary` — gold fill, navy uppercase text, gold glow.
- `.btn--outline` / `.btn--ghost` — secondary actions.
- `.seal` — gold "100% Quality" seal (navy text + script word), from the flyer badge.
- `.hazard-bar` — repeating orange/charcoal diagonal stripes, used sparingly as a divider
  or section accent.

Spacing scale: 4 / 8 / 12 / 16 / 24 / 32 / 48 / 64 / 96 / 128px.
Radii: pill `999px`, card `16px`, small `8px`.

---

## 7. Content governance (important)

- The **content-strategy PDF is text-only**. Its competitor names, SMART goals, KPI targets,
  customer persona, follower counts and internal campaign metrics are **confidential and must
  never appear on the website**.
- Public-safe from the PDF: positioning statement, brand personality words, USPs, and
  general service descriptions — and these are cross-checked against `brief.docx`.
- Contact details in use: `info@brawnengineering.com`, `08116981422`, `07042014406`,
  Akure & Lagos, nationwide.
- Registration number, office address, working hours, social handles, team and project
  photos are pending and will be inserted when supplied.

---

## 8. Files in this folder

```
design-system/
├── DESIGN_SYSTEM.md          ← this document
├── tokens.css                ← CSS custom properties + component classes
├── preview.html              ← visual style guide (open in a browser)
└── assets/
    ├── topo-hero.svg         ← enhanced hero texture
    ├── topo-tile.svg         ← seamless section texture
    ├── brawn-logo-blue.svg   ← vector logo for light backgrounds
    └── brawn-logo-white.svg  ← vector logo for dark backgrounds
```

---

## 9. Status / next gate

Phase 1 complete pending your approval of: **font choices** (Fraunces + Montserrat),
**texture treatment**, and **component styling**. On approval, Phase 2 (Information
Architecture & Copy) can begin using these tokens.
