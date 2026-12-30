/* Brawn Website Studio - static Git-backed CMS. No database. */
(function () {
  'use strict';
  var CMS = window.BrawnCMS;
  var STORE = 'brawn_cms_draft_v1';
  var AUTH = 'brawn_cms_github_v1';
  var state = { content: null, files: {}, dirty: false, tab: 'site', uploads: [], auth: {} };

  var PAGES = ['index.html','about.html','services.html','projects.html','team.html','quote.html','contact.html','privacy-policy.html','404.html','admin.html'];
  var ACTIVE = {'index.html':'/','about.html':'/about','services.html':'/services','projects.html':'/projects','team.html':'/team','quote.html':'/quote','contact.html':'/contact','privacy-policy.html':'/privacy-policy','404.html':'/404'};

  function el(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }
  function status(msg) { el('admin-status').textContent = msg; }
  function dirty() { state.dirty = true; status('Unsaved changes'); saveDraft(); }
  function saveDraft() { try { localStorage.setItem(STORE, JSON.stringify(state.content)); } catch (e) {} }
  function get(path) { return path.split('.').reduce(function (o, k) { return o == null ? undefined : o[k]; }, state.content); }
  function set(path, val) {
    var keys = path.split('.'), o = state.content;
    for (var i = 0; i < keys.length - 1; i++) {
      if (o[keys[i]] == null) o[keys[i]] = {};
      o = o[keys[i]];
    }
    o[keys[keys.length - 1]] = val;
  }

  function field(label, path, opts) {
    opts = opts || {};
    var val = get(path);
    var id = 'f_' + path.replace(/[^a-zA-Z0-9]/g, '_');
    var cls = 'admin-field' + (opts.full ? ' admin-field--full' : '');
    var control;
    if (opts.type === 'textarea' || opts.type === 'code') {
      control = '<textarea data-path="' + path + '" class="' + (opts.type === 'code' ? 'code' : '') + '">' + esc(val) + '</textarea>';
    } else if (opts.type === 'select') {
      control = '<select data-path="' + path + '">' + opts.options.map(function (o) {
        return '<option value="' + esc(o) + '"' + (o === val ? ' selected' : '') + '>' + esc(o) + '</option>';
      }).join('') + '</select>';
    } else {
      control = '<input type="' + (opts.type || 'text') + '" data-path="' + path + '" value="' + esc(val) + '">';
    }
    return '<div class="' + cls + '"><label for="' + id + '">' + esc(label) + '</label>' + control + '</div>';
  }

  function mediaPicker() {
    var items = (state.content.media || []).map(function (m) {
      return '<div class="media-item" data-pick="' + esc(m) + '"><img src="' + esc(m) + '" alt=""><span>' + esc(m.split('/').pop()) + '</span></div>';
    }).join('');
    return '<div class="admin-field admin-field--full"><label>Media library (click to copy path)</label><div class="media-list">' + items + '</div></div>';
  }

  function listEditor(path, label, fields, blank) {
    var arr = get(path) || [];
    var cards = arr.map(function (item, idx) {
      var inner = fields.map(function (f) { return field(f.label, path + '.' + idx + '.' + f.key, f.opts || {}); }).join('');
      return '<div class="admin-card" data-list="' + path + '" data-index="' + idx + '">' +
        '<div class="admin-card__head"><strong>' + esc(label) + ' ' + (idx + 1) + '</strong>' +
        '<div><button class="admin-btn admin-btn--sm admin-btn--ghost" data-move="-1">Up</button> ' +
        '<button class="admin-btn admin-btn--sm admin-btn--ghost" data-move="1">Down</button> ' +
        '<button class="admin-btn admin-btn--sm admin-btn--danger" data-remove="1">Remove</button></div></div>' +
        '<div class="admin-grid">' + inner + '</div></div>';
    }).join('');
    return cards + '<div class="admin-actions"><button class="admin-btn admin-btn--gold" data-add="' + path + '">Add ' + esc(label) + '</button></div>';
  }

  function tabsHtml() {
    var c = state.content;
    switch (state.tab) {
      case 'site':
        return '<h2>Site &amp; Contact</h2><p class="admin-help">Core identity and contact details shown across every page.</p>' +
          '<div class="admin-grid">' +
          field('Company name','site.name',{full:true}) +
          field('Tagline','site.tagline',{full:true}) +
          field('Email','site.email') + field('Phone 1','site.phone1') +
          field('Phone 2','site.phone2') + field('Locations strip','site.locations') +
          field('Phones strip','site.stripPhones') + field('Quote button label','site.quoteLabel') +
          field('TikTok URL','site.tiktok') + field('TikTok handle','site.tiktokHandle') +
          field('Header logo path','site.headerLogo') + field('Footer logo path','site.footerLogo') +
          field('Registration number (optional)','site.registration',{full:true}) +
          '</div><div class="admin-actions"><button class="admin-btn" data-sync="global">Apply global changes</button></div>';

      case 'hero':
        return '<h2>Home Hero</h2><p class="admin-help">Headline, copy, buttons and the framed image.</p>' +
          '<div class="admin-grid">' +
          field('Eyebrow','hero.eyebrow',{full:true}) +
          field('Headline (HTML spans allowed)','hero.headline',{type:'textarea',full:true}) +
          field('Lead paragraph','hero.lead',{type:'textarea',full:true}) +
          field('Primary button text','hero.primaryCta') + field('Primary button link','hero.primaryHref') +
          field('Secondary button text','hero.secondaryCta') + field('Secondary button link','hero.secondaryHref') +
          field('Frame tag','hero.frameTag') + field('Frame caption','hero.frameCaption') +
          field('Hero image path or URL','hero.image',{full:true}) +
          field('Hero image alt text','hero.imageAlt',{full:true}) +
          '</div>' + mediaPicker();

      case 'services':
        return '<h2>Services</h2><p class="admin-help">Add, edit, reorder or remove services. Changes also update the Home service cards.</p>' +
          listEditor('services', 'Service', [
            {label:'Code',key:'code'}, {label:'Title',key:'title'},
            {label:'Summary',key:'summary',opts:{full:true}},
            {label:'Image path or URL',key:'image'}, {label:'Image alt',key:'alt'},
            {label:'Bullet points (one per line)',key:'items',opts:{type:'textarea',full:true}}
          ]) + mediaPicker() + '<div class="admin-actions"><button class="admin-btn" data-sync="services">Apply services</button></div>';

      case 'projects':
        return '<h2>Projects</h2><p class="admin-help">Blog-style project articles. Each project gets its own detail page at /projects/your-slug.</p>' +
          '<div class="admin-field admin-field--full"><label>Projects intro</label><textarea data-path="projects.intro">' + esc(c.projects.intro) + '</textarea></div>' +
          listEditor('projects.items', 'Project', [
            {label:'Title',key:'title'}, {label:'URL slug (lowercase, hyphens)',key:'slug'},
            {label:'Category',key:'category'}, {label:'Location (optional)',key:'location'},
            {label:'Date (optional)',key:'date'},
            {label:'Excerpt (shown on listing)',key:'excerpt',opts:{type:'textarea',full:true}},
            {label:'Image path or URL',key:'image'}, {label:'Alt text',key:'alt'},
            {label:'Full article (HTML allowed)',key:'body',opts:{type:'textarea',full:true}}
          ]) + mediaPicker() + '<div class="admin-actions"><button class="admin-btn" data-sync="projects">Apply projects</button></div>';

      case 'team':
        return '<h2>Team</h2><p class="admin-help">Edit the Team section image and intro, or add individual team members.</p>' +
          '<div class="admin-grid">' +
          field('Team intro','team.intro',{type:'textarea',full:true}) +
          field('Team image','team.image',{full:true}) + field('Team image alt','team.alt',{full:true}) +
          '</div>' + mediaPicker() +
          listEditor('team.members', 'Member', [
            {label:'Name',key:'name'}, {label:'Role',key:'role'},
            {label:'Bio',key:'bio',opts:{type:'textarea',full:true}},
            {label:'Photo',key:'image'}
          ]);

      case 'home':
        return '<h2>Home &amp; CTA Bands</h2><p class="admin-help">Selected work teaser and call-to-action sections.</p>' +
          '<div class="admin-grid">' +
          field('Selected work heading','homeTeaser.heading',{full:true}) +
          field('Selected work intro','homeTeaser.intro',{type:'textarea',full:true}) +
          field('Home CTA heading','cta.home.heading') + field('Home CTA text','cta.home.text') +
          field('Services CTA heading','cta.services.heading') + field('Services CTA text','cta.services.text') +
          field('Projects CTA heading','cta.projects.heading') + field('Projects CTA text','cta.projects.text') +
          '</div><div class="admin-actions"><button class="admin-btn" data-sync="home">Apply home changes</button></div>';

      case 'heroes':
        return '<h2>Page Heroes</h2><p class="admin-help">Headlines and intro copy on the Services and Projects hero banners.</p>' +
          '<div class="admin-grid">' +
          field('Services headline (HTML allowed)','heroPages.services.headline',{type:'textarea',full:true}) +
          field('Services lead','heroPages.services.lead',{type:'textarea',full:true}) +
          field('Projects headline (HTML allowed)','heroPages.projects.headline',{type:'textarea',full:true}) +
          field('Projects lead','heroPages.projects.lead',{type:'textarea',full:true}) +
          '</div><div class="admin-actions"><button class="admin-btn" data-sync="heroes">Apply hero changes</button></div>';

      case 'pages':
        return '<h2>Page Sections</h2><p class="admin-help">Edit the HTML of any other section directly. Keep the existing classes to preserve styling.</p>' +
          '<div class="admin-field admin-field--full"><label>Select section</label><select id="raw-select">' +
          Object.keys(c.rawBlocks).map(function (f) {
            return Object.keys(c.rawBlocks[f]).map(function (b) {
              return '<option value="' + f + '|' + b + '">' + esc(f + ' / ' + b) + '</option>';
            }).join('');
          }).join('') + '</select></div>' +
          '<div class="admin-field admin-field--full"><label>Section HTML</label><textarea id="raw-code" class="code"></textarea></div>' +
          '<div class="admin-actions"><button class="admin-btn" id="raw-apply">Apply section</button></div>';

      case 'seo':
        return '<h2>SEO Metadata</h2><p class="admin-help">Page titles and meta descriptions.</p>' +
          Object.keys(c.seo).map(function (f) {
            return '<div class="admin-card"><div class="admin-card__head"><strong>' + esc(f) + '</strong></div>' +
              '<div class="admin-grid">' + field('Title','seo.' + f + '.title',{full:true}) +
              field('Description','seo.' + f + '.description',{full:true}) + '</div></div>';
          }).join('');

      case 'media':
        return '<h2>Media</h2><p class="admin-help">Upload images to the repository or copy an existing asset path. Uploads are included in your next publish.</p>' +
          mediaPicker() +
          '<div class="admin-field admin-field--full"><label>Upload new image (JPG, PNG, SVG, WebP)</label><input type="file" id="media-upload" accept="image/*"></div>' +
          '<div id="media-queue"></div>';

      case 'publish':
        return '<h2>Publish</h2><p class="admin-help">Connect GitHub to save changes directly to your repository. Vercel redeploys automatically.</p>' +
          '<div class="admin-grid">' +
          field('GitHub Personal Access Token','auth.token',{type:'password',full:true}) +
          '</div>' +
          '<div class="admin-actions"><button class="admin-btn" id="btn-load-github">Load published content</button>' +
          '<button class="admin-btn admin-btn--gold" id="btn-publish-2">Publish</button></div>' +
          '<div class="admin-field admin-field--full" style="margin-top:1.5rem"><label>Activity log</label><div class="admin-log" id="publish-log">No activity yet.</div></div>';
    }
    return '';
  }

  function renderTab() {
    el('admin-main').innerHTML = tabsHtml();
    el('admin-main').querySelectorAll('[data-path]').forEach(function (input) {
      input.addEventListener('change', function () {
        var val = input.value;
        if (input.dataset.path.indexOf('services.') === 0 && input.dataset.path.endsWith('.items')) {
          val = val.split('\n').map(function (s) { return s.trim(); }).filter(Boolean);
        }
        set(input.dataset.path, val);
        dirty();
      });
    });
    var rawSel = el('raw-select');
    if (rawSel) {
      var loadRaw = function () {
        var parts = rawSel.value.split('|');
        el('raw-code').value = (state.content.rawBlocks[parts[0]] || {})[parts[1]] || '';
      };
      rawSel.addEventListener('change', loadRaw);
      loadRaw();
      el('raw-apply').addEventListener('click', function () {
        var parts = rawSel.value.split('|');
        if (!state.content.rawBlocks[parts[0]]) state.content.rawBlocks[parts[0]] = {};
        state.content.rawBlocks[parts[0]][parts[1]] = el('raw-code').value;
        dirty(); status('Section applied');
      });
    }
    var upload = el('media-upload');
    if (upload) {
      upload.addEventListener('change', function () {
        var f = upload.files[0];
        if (!f) return;
        var reader = new FileReader();
        reader.onload = function () {
          state.uploads.push({ path: 'web/assets/' + f.name, base64: String(reader.result).split(',')[1] });
          if (!state.content.media.includes('assets/' + f.name)) state.content.media.push('assets/' + f.name);
          renderUploads(); dirty(); status('Queued ' + f.name + ' for publish');
        };
        reader.readAsDataURL(f);
      });
      renderUploads();
    }
    if (el('btn-load-github')) el('btn-load-github').addEventListener('click', loadFromGitHub);
    if (el('btn-publish-2')) el('btn-publish-2').addEventListener('click', publish);
  }

  function renderUploads() {
    var box = el('media-queue');
    if (!box) return;
    box.innerHTML = state.uploads.length ? '<p>Queued for publish: ' + state.uploads.map(function (u) { return esc(u.path); }).join(', ') + '</p>' : '';
  }

  function syncAll() {
    var c = state.content;
    Object.keys(c.rawBlocks).forEach(function (file) {
      var b = c.rawBlocks[file];
      ['HEADER','FOOTER','FAB','HOME_STRIP','HOME_HERO','HOME_CARDS','HOME_TEASER','HOME_CTA',
       'SERVICES_HERO','SERVICES_STACK','SERVICES_CTA','PROJECTS_HERO','PROJECTS_GALLERY','PROJECTS_CTA'
      ].forEach(function (name) {
        if (b[name] !== undefined && CMS.generators[name]) b[name] = CMS.generate(name, c, ACTIVE[file]);
      });
    });
    // Sync home service cards from structured services list
    c.homeCards = c.services.map(function (s, i) {
      return { number: String(i + 1).padStart(2, '0'), title: s.title, description: s.summary, image: s.image, alt: s.alt };
    });
    // Sync home project teaser gallery from first 3 projects
    c.homeTeaser.gallery = c.projects.items.slice(0, 3).map(function (p) { return { image: p.image, alt: p.alt }; });
    // Team members, when supplied
    if (c.team.members && c.team.members.length && c.rawBlocks['team.html']) {
      c.rawBlocks['team.html'].TEAM_BODY =
        '<section class="section surface--ivory on-light">\n    <div class="container">\n      <div class="grid grid--3">' +
        c.team.members.map(function (m) {
          return '<article class="card center">' + (m.image ? '<img src="' + CMS.attr(m.image) + '" alt="' + CMS.attr(m.name) + '" style="width:140px;height:140px;object-fit:cover;border-radius:50%;margin:0 auto 1rem;">' : '') +
            '<h3>' + CMS.esc(m.name) + '</h3><p>' + CMS.esc(m.role) + '</p><p>' + CMS.esc(m.bio) + '</p></article>';
        }).join('') +
        '</div>\n    </div>\n  </section>';
    }
  }

  function generateFiles() {
    syncAll();
    var c = state.content;
    if (c.rawBlocks['projects.html']) c.rawBlocks['projects.html'].PROJECTS_GALLERY = CMS.blogListing(c);
    var out = CMS.renderAll(c, state.files);
    c.projectPages = [];
    (c.projects.items || []).forEach(function (item) {
      var slug = String(item.slug || '').toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-|-$/g, '');
      if (!slug) return;
      item.slug = slug;
      var key = 'projects/' + slug + '/index.html';
      out[key] = CMS.renderProjectDetail(item, c, c.projects.items);
      c.projectPages.push(key);
    });
    return out;
  }

  function b64(str) {
    var bytes = new TextEncoder().encode(str);
    var out = '';
    for (var i = 0; i < bytes.length; i += 8192) {
      out += String.fromCharCode.apply(null, bytes.slice(i, i + 8192));
    }
    return btoa(out);
  }

  function authHeaders() {
    return { Authorization: 'Bearer ' + state.auth.token, 'Content-Type': 'application/json', Accept: 'application/vnd.github+json' };
  }

  function log(msg) {
    var box = el('publish-log');
    if (box) box.textContent += '\n' + msg;
    status(msg);
  }

  function getAuth() {
    try { state.auth = JSON.parse(localStorage.getItem(AUTH) || '{}'); } catch (e) { state.auth = {}; }
    var token = (state.content && state.content.auth && state.content.auth.token) || state.auth.token || '';
    state.auth = Object.assign({ owner: 'ajibadeamos0', repo: 'brawn-engineering-website', branch: 'main' }, state.auth, { token: token });
    if (state.content && state.content.auth) state.content.auth.token = '';
    if (token) localStorage.setItem(AUTH, JSON.stringify(state.auth));
  }

  function wait(ms) { return new Promise(function (resolve) { setTimeout(resolve, ms); }); }

  async function gh(path, method, body) {
    var url = 'https://api.github.com/repos/' + state.auth.owner + '/' + state.auth.repo + path;
    var lastErr;
    for (var attempt = 1; attempt <= 3; attempt++) {
      try {
        var r = await fetch(url, {
          method: method || 'GET', cache: 'no-store',
          headers: authHeaders(), body: body ? JSON.stringify(body) : undefined
        });
        var text = await r.text();
        if (!r.ok) throw new Error('GitHub ' + r.status + ': ' + text.slice(0, 220));
        return JSON.parse(text);
      } catch (e) {
        lastErr = e;
        if (e.message && e.message.indexOf('GitHub ') === 0) throw e;
        if (attempt < 3) { log('Network retry ' + attempt + '/2...'); await wait(800 * attempt); }
      }
    }
    throw new Error('Could not reach GitHub (' + (lastErr && lastErr.message) + '). Check your connection or token and try again.');
  }

  async function loadFromGitHub() {
    try {
      getAuth();
      if (!state.auth.token) throw new Error('Enter your GitHub token first.');
      var res = await gh('/contents/web/data/site-content.json?ref=' + state.auth.branch);
      var b64clean = res.content.replace(/\s/g, '');
      state.content = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(b64clean), function (ch) { return ch.charCodeAt(0); })));
      state.content.auth = state.content.auth || {};
      state.content.auth.token = state.auth.token;
      saveDraft(); renderTab();
      log('Loaded published content from GitHub');
    } catch (e) { log('ERROR: ' + e.message); }
  }

  async function publish() {
    try {
      getAuth();
      var tokenInput = document.getElementById('f_auth_token');
      if (tokenInput && tokenInput.value.trim()) {
        state.auth.token = tokenInput.value.trim();
        localStorage.setItem(AUTH, JSON.stringify(state.auth));
      }
      if (!state.auth.token) throw new Error('Enter your GitHub Personal Access Token in the Publish tab.');
      log('Generating pages...');
      var rendered = generateFiles();
      var changes = [];
      changes.push({ path: 'web/data/site-content.json', content: b64(JSON.stringify(state.content, null, 2) + '\n') });
      Object.keys(rendered).forEach(function (f) {
        if (rendered[f] !== state.files[f]) changes.push({ path: 'web/' + f, content: b64(rendered[f]) });
      });
      state.uploads.forEach(function (u) { changes.push({ path: u.path, content: u.base64 }); });
      if (changes.length === 1) { log('No page changes to publish.'); return; }

      log('Creating ' + changes.length + ' blobs...');
      var ref = await gh('/git/ref/heads/' + state.auth.branch);
      var commit = await gh('/git/commits/' + ref.object.sha);
      var treeItems = [];
      for (var i = 0; i < changes.length; i++) {
        var blob = await gh('/git/blobs', 'POST', { content: changes[i].content, encoding: 'base64' });
        treeItems.push({ path: changes[i].path, mode: '100644', type: 'blob', sha: blob.sha });
      }
      var oldPages = state.content.oldProjectPages || state.content.projectPages || [];
      var newPages = state.content.projectPages || [];
      oldPages.forEach(function (p) {
        if (newPages.indexOf(p) === -1) treeItems.push({ path: 'web/' + p, mode: '100644', type: 'blob', sha: null });
      });
      state.content.oldProjectPages = newPages.slice();
      var tree = await gh('/git/trees', 'POST', { base_tree: commit.tree.sha, tree: treeItems });
      var newCommit = await gh('/git/commits', 'POST', {
        message: 'Update website content via Website Studio',
        tree: tree.sha,
        parents: [ref.object.sha]
      });
      await gh('/git/refs/heads/' + state.auth.branch, 'PATCH', { sha: newCommit.sha });
      state.files = rendered;
      state.uploads = [];
      state.dirty = false;
      status('Published');
      log('SUCCESS: commit ' + newCommit.sha.slice(0, 7) + '. Vercel will deploy shortly.');
    } catch (e) { log('ERROR: ' + e.message); }
  }

  function preview() {
    var rendered = generateFiles();
    var w = window.open();
    if (!w) { status('Allow popups to preview'); return; }
    w.document.open();
    w.document.write('<base href="/">' + rendered['index.html']);
    w.document.close();
    status('Preview opened');
  }

  function bindGlobal() {
    el('admin-tabs').addEventListener('click', function (e) {
      var btn = e.target.closest('[data-tab]');
      if (!btn) return;
      state.tab = btn.dataset.tab;
      document.querySelectorAll('.admin-tab').forEach(function (b) { b.classList.toggle('is-active', b === btn); });
      renderTab();
    });

    el('admin-main').addEventListener('click', function (e) {
      var add = e.target.closest('[data-add]');
      if (add) {
        var path = add.dataset.add;
        var arr = get(path);
        var blank = path === 'services' ? { code: String.fromCharCode(65 + arr.length), title: 'New Service', summary: '', image: '', alt: '', drawing: false, items: ['New service item.'] }
          : path === 'projects.items' ? { slug: 'new-project-' + (arr.length + 1), title: 'New Project', category: 'General', location: '', date: '', excerpt: '', image: '', alt: '', body: '<p>Project details coming soon.</p>' }
          : { name: '', role: '', bio: '', image: '' };
        arr.push(blank); dirty(); renderTab(); return;
      }
      var rm = e.target.closest('[data-remove]');
      if (rm) {
        var card = rm.closest('[data-list]');
        get(card.dataset.list).splice(Number(card.dataset.index), 1);
        dirty(); renderTab(); return;
      }
      var mv = e.target.closest('[data-move]');
      if (mv) {
        var c2 = mv.closest('[data-list]'), arr2 = get(c2.dataset.list), i = Number(c2.dataset.index), j = i + Number(mv.dataset.move);
        if (j >= 0 && j < arr2.length) { var tmp = arr2[i]; arr2[i] = arr2[j]; arr2[j] = tmp; dirty(); renderTab(); }
        return;
      }
      var syncBtn = e.target.closest('[data-sync]');
      if (syncBtn) { syncAll(); saveDraft(); status('Changes applied. Preview or publish to go live.'); return; }
      var pick = e.target.closest('[data-pick]');
      if (pick) {
        if (navigator.clipboard) navigator.clipboard.writeText(pick.dataset.pick);
        status('Copied ' + pick.dataset.pick);
      }
    });

    var logout = el('btn-logout');
    if (logout) logout.addEventListener('click', async function () {
      await fetch('/api/admin-auth', { method: 'DELETE' });
      location.replace('/login');
    });
    el('btn-save').addEventListener('click', function () { saveDraft(); status('Draft saved locally'); });
    el('btn-preview').addEventListener('click', preview);
    el('btn-publish').addEventListener('click', function () {
      if (state.tab !== 'publish') {
        state.tab = 'publish';
        document.querySelectorAll('.admin-tab').forEach(function (b) { b.classList.toggle('is-active', b.dataset.tab === 'publish'); });
        renderTab();
      }
      publish();
    });
  }

  async function init() {
    try {
      var auth = await (await fetch('/api/admin-auth')).json();
      if (!auth.authenticated) { location.replace('/login?next=/admin'); return; }
    } catch (e) { location.replace('/login?next=/admin'); return; }
    getAuth();
    try {
      state.content = JSON.parse(localStorage.getItem(STORE) || 'null');
      if (!state.content) throw new Error('no draft');
    } catch (e) { state.content = null; }
    var fresh = await (await fetch('data/site-content.json')).text();
    var published = JSON.parse(fresh);
    if (!state.content || (state.content.auth && state.content.auth.token)) state.content = published;
    state.content.auth = state.content.auth || {};
    state.content.auth.token = state.auth.token || '';
    for (var i = 0; i < PAGES.length; i++) {
      try { state.files[PAGES[i]] = await (await fetch(PAGES[i])).text(); } catch (e) {}
    }
    bindGlobal();
    renderTab();
    status('Loaded. Ready to edit.');
  }

  init();
})();
