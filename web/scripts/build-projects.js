/* Generates the blog-style projects listing and one detail page per project.
   No dependencies: node scripts/build-projects.js */
const fs = require('fs');
const path = require('path');
const CMS = require('../assets/render-core.js');

const web = path.resolve(__dirname, '..');
const dataPath = path.join(web, 'data', 'site-content.json');
const c = JSON.parse(fs.readFileSync(dataPath, 'utf8'));

// Update the listing block in content
c.rawBlocks['projects.html'].PROJECTS_GALLERY = CMS.blogListing(c);

// Generate listing page
const listing = fs.readFileSync(path.join(web, 'projects.html'), 'utf8');
fs.writeFileSync(path.join(web, 'projects.html'), CMS.renderPage('projects.html', listing, c), 'utf8');

// Clean and rebuild detail pages
const dir = path.join(web, 'projects');
fs.rmSync(dir, { recursive: true, force: true });
fs.mkdirSync(dir, { recursive: true });

const slugs = new Set();
(c.projects.items || []).forEach((item) => {
  const slug = String(item.slug || '').toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-|-$/g, '');
  if (!slug || slugs.has(slug)) return;
  slugs.add(slug);
  item.slug = slug;
  const folder = path.join(dir, slug);
  fs.mkdirSync(folder, { recursive: true });
  fs.writeFileSync(path.join(folder, 'index.html'), CMS.renderProjectDetail(item, c, c.projects.items), 'utf8');
  console.log('detail:', '/projects/' + slug);
});

c.projectPages = Array.from(slugs).map((s) => 'projects/' + s + '/index.html');
c.oldProjectPages = c.projectPages.slice();
fs.writeFileSync(dataPath, JSON.stringify(c, null, 2) + '\n', 'utf8');
console.log('Done:', slugs.size, 'project detail pages');
