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
      var p = c.projects;
      return '<section class="section surface--light on-light">\n' +
        '    <div class="container">\n' +
        '      <div class="section-head">\n' +
        '        <span class="pill-label">Project gallery:</span>\n' +
        '        <p class="lead" style="margin-top:var(--s-6);">' + esc(p.intro) + '</p>\n' +
        '      </div>\n' +
        '      <div class="grid grid--3 photo-gallery">\n' +
        p.items.map(function (i) {
          return '<article class="media"><img src="' + attr(i.image) + '" alt="' + attr(i.alt) + '" loading="lazy"></article>';
        }).join('\n') + '\n      </div>\n    </div>\n  </section>';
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

  var api = { generate: generate, renderPage: renderPage, renderAll: renderAll, generators: generators, esc: esc, attr: attr, tel: tel, wa: wa };
  root.BrawnCMS = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
