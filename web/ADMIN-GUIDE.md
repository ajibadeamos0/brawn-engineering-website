# Website Studio - User Guide

A lightweight, database-free dashboard for customizing the Brawn website. All content lives
in `web/data/site-content.json`. Changes are published as a single commit to GitHub, which
automatically triggers a Vercel deployment.

## Open the dashboard
Visit **https://brawnengineering.com/admin**. You will be redirected to **/login** and must
enter the admin password. A signed, HTTP-only session cookie keeps you signed in for 8 hours;
use **Sign out** when done. The password and session secret are stored as Vercel environment
variables (`ADMIN_PASSWORD` and `ADMIN_SESSION_SECRET`).

## One-time GitHub setup
1. In GitHub, go to **Settings → Developer settings → Personal access tokens → Tokens (classic)**.
2. Generate a token with the **repo** scope (or fine-grained `Contents: Read and write` for
   `ajibadeamos0/brawn-engineering-website`).
3. Paste the token in the dashboard's **Publish** tab. It is stored only in your browser's
   local storage and is never written to the repository or the website.

## Editing
- **Site & Contact:** company name, tagline, phones, email, TikTok, locations, logos. Click
  *Apply global changes* to update header, footer and floating buttons on every page.
- **Home Hero:** eyebrow, headline, lead text, buttons, framed image and frame labels.
- **Services:** add, edit, reorder or delete services. Bullets are one per line. The Home
  service cards stay in sync automatically.
- **Projects:** blog-style articles. Each project has a title, slug, category, optional
  location/date, excerpt, featured image, full article body and a "Read more" link. Publishing
  automatically generates the project detail page at `/projects/<slug>` and updates the Home
  teaser with the first 3 images.
- **Team:** section image/intro, plus optional member cards.
- **Home & CTAs, Page Heroes, SEO:** headings, intro copy, page titles and meta descriptions.
- **Page Sections:** direct HTML editor for any other section (About body, Quote form area,
  Contact body, Privacy Policy, etc.). Keep existing class names to preserve styling.
- **Media:** copy an existing asset path or queue a new image for upload.

## Saving and publishing
- **Save Draft** keeps edits in this browser only.
- **Preview Home** opens a preview of the generated page.
- **Publish to GitHub** commits `site-content.json`, the regenerated HTML pages and any queued
  images in one commit. Vercel redeploys automatically within about 30 seconds.

## Notes
- No database, no server and no monthly CMS fee. Git is the version history and backup.
- The dashboard is hidden from search engines (`Disallow: /admin` in `robots.txt`).
- For safety, only share the GitHub token with the site owner. To revoke it, delete it in
  GitHub settings.
