/* Brawn CMS render core. Works in browser and Node with zero dependencies.
   Default behaviour is lossless: every marked block renders from content.rawBlocks
   unless the dashboard explicitly regenerates it from structured fields. */
(function (root) {
  'use strict';

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function attr(s) { return esc(s).replace(/'/g, '&#39;'); }

  var PHONE_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.62 10.79a15.05 15.05 0 0 0 6.59 6.59l2.2-2.2a1 1 0 0 1 1.02-.24c1.12.37 2.33.57 3.57.57a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1C10.61 21 3 13.39 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1.02l-2.2 2.2z"/></svg>';
  var WA_SVG = '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16.04 3.2c-7.06 0-12.8 5.74-12.8 12.8 0 2.26.59 4.47 1.71 6.42L3.2 28.8l6.56-1.72a12.74 12.74 0 0 0 6.28 1.64h.01c7.06 0 12.8-5.74 12.8-12.8 0-3.42-1.33-6.64-3.75-9.06A12.72 12.72 0 0 0 16.04 3.2zm0 23.34h-.01a10.6 10.6 0 0 1-5.41-1.48l-.39-.23-3.88 1.02 1.04-3.78-.25-.39a10.58 10.58 0 0 1-1.62-5.65c0-5.86 4.77-10.63 10.64-10.63 2.84 0 5.51 1.11 7.52 3.12a10.55 10.55 0 0 1 3.11 7.52c0 5.86-4.77 10.6-10.75 10.6zm5.83-7.96c-.32-.16-1.9-.94-2.2-1.04-.29-.11-.51-.16-.72.16-.21.32-.82 1.04-1.01 1.25-.19.21-.37.24-.69.08-.32-.16-1.36-.5-2.58-1.59-.95-.85-1.6-1.9-1.79-2.22-.19-.32-.02-.49.14-.65.14-.14.32-.37.48-.56.16-.19.21-.32.32-.53.11-.21.05-.4-.03-.56-.08-.16-.72-1.73-.99-2.37-.26-.62-.52-.54-.72-.55h-.61c-.21 0-.56.08-.85.4-.29.32-1.11 1.08-1.11 2.64s1.14 3.06 1.3 3.27c.16.21 2.24 3.42 5.43 4.79.76.33 1.35.52 1.81.67.76.24 1.45.21 2 .13.61-.09 1.9-.78 2.17-1.53.27-.75.27-1.4.19-1.53-.08-.13-.29-.21-.61-.37z"/></svg>';

  function digits(phone) {
    var d = String(phone || '').replace(/\D/g, '');
    return d.charAt(0) === '0' ? '234' + d.slice(1) : d;
  }
  function tel(phone) { return 'tel:+' + digits(phone); }
  function wa(phone) { return 'https://wa.me/' + digits(phone); }
  function year() { return String(new Date().getFullYear()); }

  var NAV = [
    ['/', 'Home'], ['/about', 'About Us'], ['/services', 'Our Services'],
    ['/projects', 'Our Projects'], ['/team', 'Our Team'], ['/contact', 'Contact Us']
  ];

  var generators = {
    HEADER: function (c, active) {
      var links = NAV.map(function (p) {
        return '<li><a href="' + p[0] + '"' + (p[0] === active ? ' aria-current="page"' : '') + '>' + p[1] + '</a></li>';
      }).join('');
      return '<header class="site-header">\n' +
        '  <div class="container site-header__inner">\n' +
        '    <a href="/" aria-label="Brawn Engineering Services - home"><img class="site-header__logo" src="' + attr(c.site.headerLogo) + '" alt="Brawn Engineering Services"></a>\n' +
        '    <button class="nav__toggle" aria-label="Toggle navigation" aria-expanded="false">☰</button>\n' +
        '    <nav class="nav" id="primary-nav">\n' +
        '      <ul class="nav__links">' + links + '</ul>\n' +
        '      <a class="btn btn--primary nav__cta" href="/request-a-quote">' + esc(c.site.quoteLabel || 'Request a Quote') + '</a>\n' +
        '    </nav>\n' +
        '  </div>\n</header>';
    },
    FOOTER: function (c) {
      return '<footer class="site-footer">\n' +
        '  <div class="container site-footer__grid">\n' +
        '    <div><img src="' + attr(c.site.footerLogo) + '" alt="Brawn Engineering Services" style="width:118px; margin-bottom:var(--s-6);"><p>' + esc(c.site.tagline) + '</p></div>\n' +
        '    <div><h4>Explore</h4><ul><li><a href="/about">About Us</a></li><li><a href="/services">Our Services</a></li><li><a href="/projects">Our Projects</a></li><li><a href="/team">Our Team</a></li><li><a href="/request-a-quote">Request a Quote</a></li></ul></div>\n' +
        '    <div><h4>Contact</h4><ul><li><a href="' + tel(c.site.phone1) + '">' + esc(c.site.phone1) + '</a></li><li><a href="' + tel(c.site.phone2) + '">' + esc(c.site.phone2) + '</a></li><li><a href="mailto:' + attr(c.site.email) + '">' + esc(c.site.email) + '</a></li><li><a href="' + attr(c.site.tiktok) + '" target="_blank" rel="noopener">TikTok: ' + esc(c.site.tiktokHandle) + '</a></li><li>' + esc(c.site.locations) + '</li></ul></div>\n' +
        '  </div>\n' +
        '  <div class="container site-footer__bottom"><span>© <span data-year>' + year() + '</span> ' + esc(c.site.name) + '. All rights reserved.</span><span>' + (c.site.registration ? esc(c.site.registration) + ' · ' : '') + '<a href="/privacy-policy">Privacy Policy</a></span></div>\n' +
        '</footer>';
    },
    FAB: function (c) {
      return '<div class="fab"><a class="fab__call" href="' + tel(c.site.phone1) + '" aria-label="Call Brawn Engineering">' + PHONE_SVG + '</a><a class="fab__wa" href="' + attr(wa(c.site.phone1)) + '" target="_blank" rel="noopener" aria-label="Chat on WhatsApp">' + WA_SVG + '</a></div>';
    },
    HOME_STRIP: function (c) {
      return '<div class="gold-band" style="padding:var(--s-3) 0;">\n' +
        '    <div class="container" style="display:flex; justify-content:space-between; gap:var(--s-4); flex-wrap:wrap; font-weight:var(--fw-bold); font-size:var(--fs-small); letter-spacing:.04em;">\n' +
        '      <span>' + esc(c.site.locations) + '</span>\n' +
        '      <span>' + esc(c.site.stripPhones) + '</span>\n' +
        '    </div>\n  </div>';
    },
    HOME_HERO: function (c) {
      var h = c.hero;
      return '<section class="hero hero--home topo-hero">\n' +
        '    <div class="container">\n' +
        '      <div class="hero__inner">\n' +
        '        <p class="eyebrow">' + esc(h.eyebrow) + '</p>\n' +
        '        <h1 class="display-xl">' + h.headline + '</h1>\n' +
        '        <p class="lead">' + esc(h.lead) + '</p>\n' +
        '        <div class="hero__actions">\n' +
        '          <a class="btn btn--primary" href="' + attr(h.primaryHref) + '">' + esc(h.primaryCta) + '</a>\n' +
        '          <a class="btn btn--outline" href="' + attr(h.secondaryHref) + '" target="_blank" rel="noopener">' + esc(h.secondaryCta) + '</a>\n' +
        '        </div>\n' +
        '      </div>\n' +
        '      <div class="hero-visual">\n' +
        '        <div class="hero-frame">\n' +
        '          <span class="hero-frame__tag">' + esc(h.frameTag) + '</span>\n' +
        '          <img src="' + attr(h.image) + '" alt="' + attr(h.imageAlt) + '">\n' +
        '          <div class="hazard-bar hero-frame__bar"></div>\n' +
        '          <div class="hero-frame__caption">' + esc(h.frameCaption) + '</div>\n' +
        '        </div>\n' +
        '      </div>\n' +
        '    </div>\n  </section>';
    },
    HOME_CARDS: function (c) {
      return '      <div class="grid grid--3">\n' + c.homeCards.map(function (card) {
        return '        <article class="card"><span class="card__num">' + esc(card.number) + '</span><div class="card__media"><img src="' + attr(card.image) + '" alt="' + attr(card.alt) + '" loading="lazy"></div><h3>' + esc(card.title) + '</h3><p>' + esc(card.description) + '</p><a class="card__link" href="/services">Explore →</a></article>';
      }).join('\n') + '\n      </div>';
    },
    HOME_TEASER: function (c) {
      var t = c.homeTeaser;
      return '  <!-- PROJECTS TEASER -->\n  <section class="section surface--light on-light">\n' +
        '    <div class="container">\n' +
        '      <div class="section-head center" style="margin-inline:auto;">\n' +
        '        <p class="eyebrow">Selected work</p>\n' +
        '        <h2 class="h2">' + esc(t.heading) + '</h2>\n' +
        '        <p class="lead" style="margin-inline:auto;">' + esc(t.intro) + '</p>\n' +
        '      </div>\n' +
        '      <div class="grid grid--3 photo-gallery">\n' +
        t.gallery.map(function (i) { return '<figure class="media"><img src="' + attr(i.image) + '" alt="' + attr(i.alt) + '" loading="lazy"></figure>'; }).join('\n') + '\n' +
        '      </div>\n' +
        '      <div class="center" style="margin-top:var(--s-8);"><a class="btn btn--outline" href="/contact">Discuss a project</a></div>\n' +
        '    </div>\n  </section>\n';
    },
    HOME_CTA: function (c) {
      var x = c.cta.home;
      return '  <!-- CTA BAND -->\n  <section class="gold-band cta-band">\n' +
        '    <div class="container cta-band__inner">\n' +
        '      <div><h2 class="h2">' + esc(x.heading) + '</h2><p>' + esc(x.text) + '</p></div>\n' +
        '      <div style="display:flex; gap:var(--s-4); flex-wrap:wrap;">\n' +
        '        <a class="btn btn--primary" href="/request-a-quote">Request a Quote</a>\n' +
        '        <a class="btn btn--outline" style="border-color:var(--ink); color:var(--ink);" href="' + tel(c.site.phone1) + '">Call ' + esc(c.site.phone1) + '</a>\n' +
        '      </div>\n' +
        '    </div>\n  </section>\n';
    },
    SERVICES_HERO: function (c) {
      var x = c.heroPages.services;
      return '<section class="hero hero--compact topo-hero">\n' +
        '    <div class="container hero__inner">\n' +
        '      <span class="pill-label">Our Services:</span>\n' +
        '      <h1 class="display-l" style="margin-top:var(--s-6);">' + x.headline + '</h1>\n' +
        '      <p class="lead">' + esc(x.lead) + '</p>\n' +
        '    </div>\n  </section>';
    },
    SERVICES_STACK: function (c) {
      return '<section class="section section--compact surface--light on-light">\n' +
        '    <div class="container">\n' +
        '      <div class="services-stack">\n' +
        c.services.map(function (s) {
          var cls = s.drawing ? 'service-panel__img service-panel__img--drawing' : 'service-panel__img';
          return '        <article class="service-panel">\n' +
            '          <div class="service-panel__head">\n' +
            '            <span class="service-panel__code">' + esc(s.code) + '</span>\n' +
            '            <div>\n              <h3>' + esc(s.title) + '</h3>\n' +
            '              <p class="service-panel__summary">' + esc(s.summary) + '</p>\n' +
            '            </div>\n          </div>\n' +
            '          <div class="service-panel__body">\n' +
            '            <ul class="triangle-list service-panel__list">\n' +
            s.items.map(function (i) { return '            <li>' + esc(i) + '</li>'; }).join('\n') + '\n' +
            '            </ul>\n' +
            '            <div class="service-panel__media">\n' +
            '              <img class="' + cls + '" src="' + attr(s.image) + '" alt="' + attr(s.alt) + '" loading="lazy">\n' +
            '            </div>\n' +
            '          </div>\n        </article>';
        }).join('\n') + '\n      </div>\n    </div>\n  </section>';
    },
    SERVICES_CTA: function (c) {
      var x = c.cta.services;
      return '  <section class="gold-band cta-band">\n' +
        '    <div class="container cta-band__inner">\n' +
        '      <div><h2 class="h2">' + esc(x.heading) + '</h2><p>' + esc(x.text) + '</p></div>\n' +
        '      <a class="btn btn--primary" href="/request-a-quote">Request a Quote</a>\n' +
        '    </div>\n  </section>\n';
    },
    PROJECTS_HERO: function (c) {
      var x = c.heroPages.projects;
      return '<section class="hero hero--compact topo-hero">\n' +
        '    <div class="container hero__inner">\n' +
        '      <p class="eyebrow">Our Projects</p>\n' +
        '      <h1 class="display-l">' + x.headline + '</h1>\n' +
        '      <p class="lead">' + esc(x.lead) + '</p>\n' +
        '    </div>\n  </section>';
    },
    PROJECTS_GALLERY: function (c) {
      return blogListing(c);
    },
    PROJECTS_CTA: function (c) {
      var x = c.cta.projects;
      return '  <section class="gold-band cta-band">\n' +
        '    <div class="container cta-band__inner">\n' +
        '      <div><h2 class="h2">' + esc(x.heading) + '</h2><p>' + esc(x.text) + '</p></div>\n' +
        '      <a class="btn btn--primary" href="/request-a-quote">Request a Quote</a>\n' +
        '    </div>\n  </section>\n';
    }
  };

  function abs(src) {
    return String(src || '').replace(/(^|["'(])assets\//g, '$1/assets/');
  }

  function blogCard(item) {
    var meta = [item.category, item.location, item.date].filter(Boolean).map(esc).join(' · ');
    return '<article class="blog-card" data-category="' + attr(item.category || '') + '">\n' +
      '  <div class="blog-card__media">\n' +
      '    <img src="' + attr(item.image) + '" alt="' + attr(item.alt || item.title) + '" loading="lazy">\n' +
      '    <span class="blog-card__tag">' + esc(item.category || 'Project') + '</span>\n' +
      '  </div>\n' +
      '  <div class="blog-card__body">\n' +
      '    <div class="blog-meta">' + meta + '</div>\n' +
      '    <h2 class="blog-card__title"><a href="/projects/' + attr(item.slug) + '">' + esc(item.title) + '</a></h2>\n' +
      '    <p class="blog-card__excerpt">' + esc(item.excerpt) + '</p>\n' +
      '    <a class="blog-card__more" href="/projects/' + attr(item.slug) + '">Read more <span aria-hidden="true">→</span></a>\n' +
      '  </div>\n</article>';
  }

  function blogListing(c) {
    var items = c.projects.items || [];
    var cats = [];
    items.forEach(function (i) { if (i.category && cats.indexOf(i.category) === -1) cats.push(i.category); });
    var filters = '<button class="blog-filter is-active" data-filter="all">All projects</button>' +
      cats.map(function (cat) { return '<button class="blog-filter" data-filter="' + attr(cat) + '">' + esc(cat) + '</button>'; }).join('');
    return '<section class="section surface--light on-light">\n' +
      '    <div class="container">\n' +
      '      <div class="section-head">\n' +
      '        <span class="pill-label">Project gallery:</span>\n' +
      '        <p class="lead" style="margin-top:var(--s-6);">' + esc(c.projects.intro) + '</p>\n' +
      '      </div>\n' +
      '      <div class="blog-toolbar">\n' +
      '        <div class="blog-filters" id="blog-filters">' + filters + '</div>\n' +
      '        <span class="blog-count" id="blog-count">' + items.length + ' articles</span>\n' +
      '      </div>\n' +
      '      <div class="blog-grid" id="blog-grid">\n' + items.map(blogCard).join('\n') + '\n      </div>\n' +
      '    </div>\n  </section>\n' +
      '<script>(function(){var f=document.getElementById("blog-filters");if(!f)return;f.addEventListener("click",function(e){var b=e.target.closest("[data-filter]");if(!b)return;f.querySelectorAll(".blog-filter").forEach(function(x){x.classList.toggle("is-active",x===b)});var v=b.dataset.filter,shown=0;document.querySelectorAll("#blog-grid .blog-card").forEach(function(c){var ok=v==="all"||c.dataset.category===v;c.style.display=ok?"":"none";if(ok)shown++});var n=document.getElementById("blog-count");if(n)n.textContent=shown+" article"+(shown===1?"":"s");});})();</script>';
  }

  function renderProjectDetail(item, c, all) {
    var rb = c.rawBlocks['projects.html'] || {};
    var head = abs(rb.HEADER || generators.HEADER(c, '/projects'));
    var foot = abs(rb.FOOTER || generators.FOOTER(c));
    var fab = abs(rb.FAB || generators.FAB(c));
    var cta = abs(rb.PROJECTS_CTA || generators.PROJECTS_CTA(c));
    var related = (all || []).filter(function (x) { return x.slug !== item.slug; }).slice(0, 2);
    var meta = [item.category, item.location, item.date].filter(Boolean).map(esc).join(' · ');
    var title = (item.title || 'Project') + ' - ' + c.site.name;
    var desc = item.excerpt || '';
    return '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">\n' +
      '<title>' + esc(title) + '</title>\n<meta name="description" content="' + attr(desc) + '">\n' +
      '<link rel="canonical" href="https://brawnengineering.com/projects/' + attr(item.slug) + '">\n' +
      '<link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">\n' +
      '<meta property="og:type" content="article">\n<meta property="og:title" content="' + attr(title) + '">\n' +
      '<meta property="og:description" content="' + attr(desc) + '">\n' +
      '<meta property="og:image" content="https://brawnengineering.com' + abs(item.image).replace(/^\/assets/, '/assets') + '">\n' +
      '<meta name="twitter:card" content="summary_large_image">\n' +
      '<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n' +
      '<link href="https://fonts.googleapis.com/css2?family=Dancing+Script:wght@700&family=Fraunces:opsz,wght@9..144,700;9..144,900&family=Montserrat:ital,wght@0,300;0,400;0,600;0,800;0,900;1,800;1,900&display=swap" rel="stylesheet">\n' +
      '<link rel="stylesheet" href="/assets/tokens.css"><link rel="stylesheet" href="/assets/site.css">\n</head>\n<body>\n' +
      '<a class="skip-link" href="#main">Skip to content</a>\n' + head + '\n' +
      '<main id="main">\n' +
      '<section class="hero hero--compact topo-hero article-hero">\n  <div class="container">\n' +
      '    <span class="pill-label">' + esc(item.category || 'Project') + ':</span>\n' +
      '    <h1 class="display-l">' + esc(item.title) + '</h1>\n' +
      '    <div class="article-hero__meta"><span>' + esc(meta || 'Brawn Engineering Services') + '</span><span><a href="/projects" style="color:#F6ECA4;text-decoration:underline;">All projects</a></span></div>\n' +
      '  </div>\n</section>\n' +
      '<section class="article-section surface--light on-light">\n  <div class="container">\n    <div class="article-wrap">\n' +
      '      <a class="article-back" href="/projects">← Back to all projects</a>\n' +
      '      <div class="article-feature"><img src="' + attr(abs(item.image)) + '" alt="' + attr(item.alt || item.title) + '"></div>\n' +
      '      <p class="lead" style="font-weight:var(--fw-medium);color:var(--ink);">' + esc(item.excerpt) + '</p>\n' +
      '      <div class="article-body">' + (item.body || '<p>Project details coming soon.</p>') + '</div>\n' +
      '      <div style="margin-top:var(--s-12);padding-top:var(--s-8);border-top:1px solid var(--ink-40);">' +
      '        <a class="btn btn--primary" href="/request-a-quote">Discuss a similar project</a>\n' +
      '      </div>\n' +
      '      ' + (related.length ? '<div class="related-grid">' + related.map(blogCard).join('\n') + '</div>' : '') + '\n' +
      '    </div>\n  </div>\n</section>\n' + cta + '\n</main>\n' + foot + '\n' + fab + '\n' +
      '<script src="/assets/site.js"></script>\n</body>\n</html>\n';
  }

  function generate(name, c, active) {
    if (generators[name]) return generators[name](c, active);
    return '';
  }

  function renderPage(filename, html, c) {
    var blocks = (c.rawBlocks && c.rawBlocks[filename]) || {};
    var out = html.replace(/<!-- CMS:([A-Z_]+):START -->[\s\S]*?<!-- CMS:\1:END -->/g, function (m, name) {
      var block = blocks[name];
      return block !== undefined && block !== null
        ? '<!-- CMS:' + name + ':START -->\n' + block + '\n<!-- CMS:' + name + ':END -->'
        : m;
    });
    var seo = c.seo && c.seo[filename];
    if (seo) {
      var curTitle = (html.match(/<title>([\s\S]*?)<\/title>/) || [])[1];
      var curDesc = (html.match(/<meta name="description" content="([\s\S]*?)">/) || [])[1];
      if (seo.title && seo.title !== curTitle) {
        out = out.replace(/<title>[\s\S]*?<\/title>/, '<title>' + esc(seo.title) + '</title>');
        out = out.replace(/(<meta property="og:title" content=")[^"]*(">)/, '$1' + attr(seo.title) + '$2');
      }
      if (seo.description && seo.description !== curDesc) {
        out = out.replace(/<meta name="description" content="[\s\S]*?">/, '<meta name="description" content="' + attr(seo.description) + '">');
        out = out.replace(/(<meta property="og:description" content=")[^"]*(">)/, '$1' + attr(seo.description) + '$2');
      }
    }
    return out;
  }

  function renderAll(c, htmlMap) {
    var out = {};
    Object.keys(htmlMap).forEach(function (f) { out[f] = renderPage(f, htmlMap[f], c); });
    return out;
  }

  var api = { generate: generate, renderPage: renderPage, renderAll: renderAll,
              renderProjectDetail: renderProjectDetail, blogListing: blogListing,
              generators: generators, esc: esc, attr: attr, tel: tel, wa: wa };
  root.BrawnCMS = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
